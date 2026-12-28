from __future__ import annotations

import asyncio
import json
import logging
from typing import Any, TypeVar

from google import genai
from google.genai import types
from pydantic import BaseModel

from .accounting import DeterministicProcessingResult
from .config import Settings
from .kpi_registry import format_registry_for_prompt
from .parsers import ParsedDocument
from .schemas import (
    ComputedBaseline,
    GroundedNarrativeOutput,
    RawDocumentExtraction,
    RecommendedKpi,
    TargetedRetryExtraction,
    WorkspaceContextInput,
)

logger = logging.getLogger("jovix.llm")

SchemaT = TypeVar("SchemaT", bound=BaseModel)


class LlmQuotaExhaustedError(RuntimeError):
    """Raised when all configured Gemini models hit rate/daily limits."""


class LlmTimeoutError(RuntimeError):
    """Raised when all configured Gemini models timed out processing the request."""


class LlmProviderError(RuntimeError):
    """Raised when Gemini fails with a non-quota error."""


def _is_timeout_error(exc: Exception) -> bool:
    if isinstance(exc, (asyncio.TimeoutError, TimeoutError)):
        return True
    text = f"{type(exc).__name__}: {exc}".lower()
    markers = (
        "timeoutexception",
        "readtimeout",
        "connecttimeout",
        "writetimeout",
        "pooltimeout",
        "timed out",
        "deadline_exceeded",
    )
    return any(marker in text for marker in markers)


def _is_quota_or_transient_error(exc: Exception) -> bool:
    text = f"{type(exc).__name__}: {exc}".lower()
    markers = (
        "429",
        "resource_exhausted",
        "quota",
        "rate limit",
        "too many requests",
        "500",
        "502",
        "503",
        "504",
        "529",
        "internal",
        "unavailable",
        "overloaded",
        "deadline_exceeded",
        "connecterror",
        "remoteprotocolerror",
        "networkerror",
    )
    return any(marker in text for marker in markers)


def _is_model_unavailable_error(exc: Exception) -> bool:
    text = f"{type(exc).__name__}: {exc}".lower()
    return "404" in text or "not found" in text or "not supported" in text


def _is_schema_or_parse_error(exc: Exception) -> bool:
    text = f"{type(exc).__name__}: {exc}".lower()
    markers = (
        "validationerror",
        "jsondecodeerror",
        "invalid_argument",
        "too many states",
        "schema",
        "unterminated string",
        "empty response",
    )
    return any(marker in text for marker in markers)


def _strip_json_fences(raw_text: str) -> str:
    text = raw_text.strip()
    if text.startswith("```"):
        first_nl = text.find("\n")
        if first_nl != -1:
            text = text[first_nl + 1 :]
        if text.endswith("```"):
            text = text[:-3]
    return text.strip()


def _build_pdf_page_map_note(doc: ParsedDocument) -> str:
    if doc.source_type != "pdf" or not doc.selected_pages:
        return ""
    if doc.selected_pages == list(range(1, doc.total_pages + 1)):
        return f"Attached full PDF ({doc.total_pages} page(s); page 1..{doc.total_pages})."
    mappings = [
        f"attached page {idx + 1} = original PDF page {orig}"
        for idx, orig in enumerate(doc.selected_pages)
    ]
    return (
        f"Attached focused sub-PDF of {len(doc.selected_pages)}/{doc.total_pages} pages. "
        f"ALWAYS report the ORIGINAL PDF page number in `page_number`: "
        + "; ".join(mappings)
        + "."
    )


def build_extraction_prompt(
    workspace: WorkspaceContextInput,
    parsed_docs: list[ParsedDocument],
) -> str:
    """
    Builds a strict, multimodal, anti-hallucination extraction prompt:
    - AI ONLY reads context & extracts verbatim string facts with text evidence & page numbers.
    - AI NEVER calculates KPI ratios, margins, growth, or estimates.
    """
    profile_block = {
        "business_name": workspace.business_name,
        "industry": workspace.industry,
        "business_model": workspace.business_model,
        "workspace_currency": workspace.currency,
        "reporting_cadence": workspace.reporting_cadence,
        "primary_goal": workspace.primary_goal,
        "business_story": workspace.business_story,
        "key_challenges": workspace.key_challenges,
    }

    doc_sections: list[str] = []
    for doc in parsed_docs:
        header = (
            f"### Document: {doc.file_name} (type={doc.source_type}, "
            f"user_period_hint={doc.period_label or 'unspecified'}, info={doc.page_or_row_info})"
        )
        if doc.needs_multimodal_pdf:
            page_map = _build_pdf_page_map_note(doc)
            doc_sections.append(
                f"{header}\n"
                f"[ATTACHED AS MULTIMODAL PDF PART — inspect visual tables, columns, headers, parentheses, and unit notes directly.]\n"
                f"{page_map}"
            )
        else:
            doc_sections.append(
                f"{header}\n"
                f"Python tabular summary:\n{doc.numeric_summary}\n\n"
                f"Tabular content:\n{doc.extracted_text}"
            )

    docs_blob = (
        "\n\n".join(doc_sections)
        if doc_sections
        else "No files attached; rely strictly on business profile & story."
    )
    registry_text = format_registry_for_prompt()

    return (
        "You are Jovix AI's Forensic Financial & Business Document Extractor.\n"
        "Your ONLY job is to classify the document, identify its reporting period/currency/unit scale, "
        "and extract VERBATIM factual numbers proven in the attached document(s).\n\n"
        "NON-NEGOTIABLE RULES:\n"
        "1. VALIDITY FIRST: If the uploaded document is NOT a business/financial document (e.g. a recipe, "
        "random article, brochure, blank scan, or has no verifiable numeric business/financial tables), "
        "set `is_valid_business_document = false`, `document_type = 'non_financial'` (or `'unreadable'`), "
        "and write a clear `invalid_reason`. Do NOT force-extract fake numbers.\n"
        "2. ZERO AI MATH & ZERO ESTIMATION: NEVER calculate margins, ratios, percentages, sums, or differences. "
        "Extract ONLY numbers explicitly printed in the document. Backend code computes all KPI formulas.\n"
        "3. VERBATIM RAW STRINGS + MANDATORY EVIDENCE: For EVERY extracted fact across `metrics`, "
        "`comparison_metrics`, `unmapped_items`, `period_series`, `expense_breakdown`, and `sales_channels`, "
        "copy the EXACT numeric string as printed (including commas, dots, parentheses like '(45,200)', minus signs, or '0'), "
        "provide a verbatim `evidence_quote` containing the label and ALL non-null numbers populated on that entry "
        "(for `period_series`, the quote MUST include every non-null `raw_revenue`, `raw_expenses`, and `raw_profit` string on that period), "
        "and set `source_file_name` plus the ORIGINAL PDF `page_number` (1-indexed) and `period_column` header. "
        "NEVER populate any number without verbatim proof in `evidence_quote`.\n"
        "4. MULTI-COLUMN PERIOD CONSISTENCY: When tables have multiple columns (e.g. 'FY 2025' vs 'FY 2024', "
        "'Q4 2025' vs 'Q3 2025', 'YTD' vs 'Quarter'), choose the MOST RECENT COMPLETE period column as "
        "`selected_period_column` and extract ALL `metrics` consistently from that SAME column. Put matching "
        "prior-period figures (e.g. revenue, net_profit) into `comparison_metrics` and set `has_comparison_period = true`.\n"
        "5. EXPLICIT ZERO VS MISSING: If a line item explicitly shows '0', 'Rp 0', or '0.00', extract `raw_value = '0'` "
        "with its `evidence_quote`. If a line item shows '-', '—', 'N/A', or does not exist in the document, set "
        "`raw_value = null` and provide an honest `missing_reason`.\n"
        "6. UNIT SCALE & NUMBER FORMAT: Inspect table headers/subtitles for scale notes (e.g. 'in thousands', "
        "'in millions', 'dalam ribuan rupiah', 'dalam jutaan rupiah', '(Rp Miliar)'). Set `scale_factor` "
        "(1, 1000, 1000000, or 1000000000) and copy the verbatim `scale_evidence`. Do NOT multiply `raw_value` yourself! "
        "Also accurately report `decimal_separator`, `thousands_separator`, and `currency`. "
        "IMPORTANT: In Indonesian (IDR) and European tables, '.' in '1.200' or '1.250.000' is a THOUSANDS separator (`thousands_separator='.'`, `decimal_separator=','`), NOT a decimal point.\n"
        "7. CROSS-LANGUAGE SYNONYM MAPPING: Map English, Indonesian (PSAK), and international accounting labels "
        "accurately to the canonical registry keys below.\n"
        "8. UNMAPPED SIGNIFICANT ITEMS: Any significant numeric business/financial line item in the document that "
        "does NOT match the canonical registry below MUST be captured in `unmapped_items` with its `original_label`, "
        "`raw_value`, `evidence_quote`, `page_number`, `period_column`, and optional `suggested_metric_key`.\n"
        "9. STRUCTURAL COMPLETENESS: Populate `available_sections`, `missing_sections`, and `completeness_warnings` "
        "honestly (e.g. if pages are truncated or only Balance Sheet is present without P&L).\n\n"
        f"## CANONICAL RAW METRIC REGISTRY (Extract ONLY raw facts, NEVER derived ratios)\n{registry_text}\n\n"
        f"## WORKSPACE CONTEXT\n```json\n{json.dumps(profile_block, ensure_ascii=False)}\n```\n\n"
        f"## UPLOADED DOCUMENTS\n{docs_blob}\n"
    )


def build_targeted_retry_prompt(
    missing_keys: list[str],
    parsed_docs: list[ParsedDocument],
    selected_period_column: str | None,
    detected_period: str | None,
) -> str:
    """
    Focused 1-pass retry prompt sent ONLY for valid financial documents when expected
    core metrics were missed on pass 1. Narrows model attention strictly to missing keys.
    """
    registry_subset = format_registry_for_prompt(tuple(missing_keys))
    page_notes = "\n".join(
        f"- {d.file_name}: {_build_pdf_page_map_note(d)}"
        for d in parsed_docs
        if d.needs_multimodal_pdf
    )

    return (
        "You are performing a SECOND, FOCUSED verification pass on the attached business document pages.\n"
        "In Pass 1, the document was confirmed as valid, but the following expected canonical metrics were NOT found yet.\n"
        "Re-inspect every table row, subtotal, footnote, and highlight box carefully for these SPECIFIC keys ONLY:\n\n"
        f"{registry_subset}\n\n"
        f"TARGET PERIOD COLUMN: {selected_period_column or detected_period or 'Most recent complete period'}\n"
        f"PAGE MAPPING:\n{page_notes or 'Use exact original page numbers.'}\n\n"
        "STRICT RULES:\n"
        "1. Return a metric ONLY if you find explicit verbatim proof in the attached pages.\n"
        "2. Every returned metric MUST include exact `raw_value`, verbatim `evidence_quote`, and ORIGINAL `page_number`.\n"
        "3. Do NOT guess, estimate, or calculate any missing value. If a metric genuinely does not exist on these pages, "
        "omit it (or note why in `still_missing_notes`).\n"
        "4. Stay strictly on the SAME period column selected in Pass 1.\n"
    )


def build_grounded_narrative_prompt(
    workspace: WorkspaceContextInput,
    processed: DeterministicProcessingResult,
) -> str:
    """
    SEPARATED narrative prompt: reads ONLY backend-validated final numbers JSON —
    NEVER raw documents — and strictly forbids citing any number outside this payload.
    """
    validated_metrics_summary = [
        {
            "key": m.key,
            "label": m.label,
            "display_value": m.display_value,
            "source_type": m.source_type,
            "source_reference": m.source_reference,
            "needs_review": m.needs_review,
        }
        for m in processed.verified_metrics.values()
    ]
    unmapped_summary = [
        {
            "label": u.original_label,
            "display_value": u.display_value,
            "source_reference": u.source_reference,
        }
        for u in processed.unmapped_items[:8]
    ]
    locked_summary = [
        {
            "label": lm.label,
            "missing_reason": lm.missing_reason,
        }
        for lm in processed.locked_metrics[:6]
    ]
    warnings_summary = [
        {"title": w.title, "message": w.message}
        for w in processed.warnings[:5]
    ]

    validated_payload = {
        "business_name": workspace.business_name,
        "industry": workspace.industry,
        "currency": processed.diagnostics.currency,
        "primary_goal": workspace.primary_goal,
        "document_type": processed.diagnostics.document_type,
        "detected_period": processed.diagnostics.detected_period,
        "selected_period_column": processed.diagnostics.selected_period_column,
        "display_mode": processed.display_mode,
        "completeness": processed.completeness.model_dump(),
        "validated_final_metrics": validated_metrics_summary,
        "verified_unmapped_items": unmapped_summary,
        "locked_metrics": locked_summary,
        "verification_warnings": warnings_summary,
        "starter_kpis": [k.model_dump() for k in workspace.existing_kpis[:8]],
    }

    return (
        "You are Jovix AI's Executive Narrative Writer.\n"
        "Write a concise, clear executive summary, 3-4 grounded insights, up to 3 missing-data questions, "
        "and 4-6 recommended KPIs based STRICTLY on the backend-validated JSON below.\n\n"
        "HARD ANTI-HALLUCINATION RULES:\n"
        "1. NEVER mention ANY number, percentage, currency amount, or growth rate that is NOT explicitly "
        "present in `validated_final_metrics`, `verified_unmapped_items`, or `completeness`.\n"
        "2. Do NOT perform extra math or invent estimates.\n"
        "3. If `verification_warnings` exist, transparently remind the owner to review the flagged numbers.\n"
        "4. Write plain, executive English matching the workspace currency.\n\n"
        f"## BACKEND-VALIDATED FINAL DATA (SOLE SOURCE OF TRUTH)\n```json\n{json.dumps(validated_payload, ensure_ascii=False)}\n```\n"
    )


def build_deterministic_fallback_narrative(
    workspace: WorkspaceContextInput,
    processed: DeterministicProcessingResult,
) -> GroundedNarrativeOutput:
    """Zero-LLM deterministic narrative fallback when document is invalid or narrative LLM hits quota."""
    diag = processed.diagnostics
    metrics = processed.verified_metrics

    if processed.display_mode == "invalid_document":
        reason = (
            diag.invalid_reason
            or "The uploaded document does not appear to contain verifiable financial or business tables."
        )
        summary = (
            f"Uploaded document for {workspace.business_name} could not be converted into a KPI dashboard. "
            f"{reason}"
        )
        insights = [
            f"Document classified as '{diag.document_type.replace('_', ' ')}' with zero verified financial KPIs.",
            "Upload a financial statement (P&L, Balance Sheet, Cash Flow, or POS sales report) or enter numbers manually.",
        ]
        questions = [
            "Do you have a monthly Profit & Loss (P&L) or sales summary PDF/CSV/Excel for this period?",
            "Would you prefer to enter monthly revenue and expenses manually to unlock core KPIs immediately?",
        ]
    else:
        metric_bits = [
            f"{m.label}: {m.display_value}"
            for m in list(metrics.values())[:4]
        ]
        period_note = f" for {diag.detected_period}" if diag.detected_period else ""
        if metric_bits:
            summary = (
                f"Verified {len(metrics)} financial metric(s) for {workspace.business_name}{period_note}: "
                f"{'; '.join(metric_bits)}."
            )
        else:
            summary = (
                f"Processed workspace context for {workspace.business_name}{period_note}. "
                "Add or map additional financial figures to unlock the full KPI dashboard."
            )

        insights = [
            f"{m.label} stands at {m.display_value} ({m.source_reference})."
            for m in list(metrics.values())[:3]
        ]
        if processed.warnings:
            insights.append(f"Verification notice: {processed.warnings[0].title} — {processed.warnings[0].message}")
        if not insights:
            insights = [
                f"Document read as {diag.document_type.replace('_', ' ')} with {len(processed.unmapped_items)} unmapped numeric item(s)."
            ]

        questions = [
            f"Provide {lm.label}: {lm.missing_reason}"
            for lm in processed.locked_metrics[:3]
        ]

    kpis = [
        RecommendedKpi(
            key=k.key,
            label=k.label,
            unit=k.unit,
            description=k.description or f"Track {k.label} for {workspace.business_name}.",
        )
        for k in workspace.existing_kpis[:6]
    ]
    if not kpis:
        kpis = [
            RecommendedKpi(key="revenue", label="Revenue", unit="currency", description="Top-line income per period."),
            RecommendedKpi(key="total_expenses", label="Total Expenses", unit="currency", description="Combined operating costs."),
            RecommendedKpi(key="net_profit", label="Net Profit", unit="currency", description="Bottom-line earnings."),
            RecommendedKpi(key="net_margin_pct", label="Net Profit Margin", unit="percent", description="Share of revenue kept as profit."),
        ]

    return GroundedNarrativeOutput(
        business_summary=summary,
        initial_insights=insights[:4],
        missing_data_questions=questions[:3],
        recommended_kpis=kpis,
    )


class GeminiProvider:
    """
    Adapter around the official `google-genai` SDK supporting:
    - Multimodal PDF ingestion (full PDF or Stage-1 page-triaged sub-PDF)
    - Strict structured-output extraction (`RawDocumentExtraction`)
    - Conditional 1-pass targeted retry (`TargetedRetryExtraction`)
    - Separated narrative generation strictly from validated backend JSON (`GroundedNarrativeOutput`)
    """

    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        if not settings.gemini_api_key:
            raise LlmProviderError("GEMINI_API_KEY is not configured.")
        self._client = genai.Client(
            api_key=settings.gemini_api_key,
            http_options=types.HttpOptions(
                timeout=settings.ai_request_timeout_seconds * 1000,
            ),
        )

    def _select_model_chain(self, *, prefer_lite: bool) -> list[str]:
        raw_chain = (
            [
                self._settings.gemini_lite_model,
                self._settings.gemini_primary_model,
                self._settings.gemini_fallback_model,
            ]
            if prefer_lite
            else [
                self._settings.gemini_primary_model,
                self._settings.gemini_lite_model,
                self._settings.gemini_fallback_model,
            ]
        )
        chain: list[str] = []
        for model in raw_chain:
            if model and model not in chain:
                chain.append(model)
        return chain

    def _build_contents(
        self,
        prompt_text: str,
        parsed_docs: list[ParsedDocument],
    ) -> list[Any]:
        parts: list[Any] = [prompt_text]
        for doc in parsed_docs:
            if doc.needs_multimodal_pdf and doc.raw_pdf_bytes:
                parts.append(
                    types.Part.from_bytes(
                        data=doc.raw_pdf_bytes,
                        mime_type="application/pdf",
                    )
                )
        return parts

    def _invoke_structured_sync(
        self,
        model_name: str,
        contents: list[Any],
        schema_cls: type[SchemaT],
        temperature: float = 0.0,
        timeout_seconds: int | None = None,
    ) -> SchemaT:
        effective_timeout = timeout_seconds or self._settings.ai_request_timeout_seconds
        response = self._client.models.generate_content(
            model=model_name,
            contents=contents,
            config=types.GenerateContentConfig(
                temperature=temperature,
                max_output_tokens=8192,
                response_mime_type="application/json",
                response_schema=schema_cls,
                http_options=types.HttpOptions(timeout=effective_timeout * 1000),
            ),
        )

        parsed = getattr(response, "parsed", None)
        if isinstance(parsed, schema_cls):
            return parsed

        raw_text = _strip_json_fences(getattr(response, "text", None) or "")
        if not raw_text:
            raise LlmProviderError(f"Model {model_name} returned an empty response.")
        return schema_cls.model_validate_json(raw_text)

    def _invoke_json_mode_fallback_sync(
        self,
        model_name: str,
        contents: list[Any],
        schema_cls: type[SchemaT],
        temperature: float = 0.0,
        timeout_seconds: int | None = None,
    ) -> SchemaT:
        """
        Fallback when a model rejects constrained `response_schema` grammar complexity:
        sends compact JSON schema instructions with plain `response_mime_type="application/json"`
        and validates the returned JSON strictly through Pydantic.
        """
        effective_timeout = timeout_seconds or self._settings.ai_request_timeout_seconds
        schema_json = json.dumps(schema_cls.model_json_schema(), ensure_ascii=False)
        fallback_contents = list(contents)
        fallback_contents[0] = (
            f"{contents[0]}\n\n"
            "OUTPUT FORMAT REQUIREMENT: Return ONLY a single valid JSON object conforming strictly "
            f"to this JSON Schema (no markdown fences, no commentary):\n{schema_json}"
        )
        response = self._client.models.generate_content(
            model=model_name,
            contents=fallback_contents,
            config=types.GenerateContentConfig(
                temperature=temperature,
                max_output_tokens=8192,
                response_mime_type="application/json",
                http_options=types.HttpOptions(timeout=effective_timeout * 1000),
            ),
        )
        raw_text = _strip_json_fences(getattr(response, "text", None) or "")
        if not raw_text:
            raise LlmProviderError(f"Model {model_name} returned an empty JSON response.")
        return schema_cls.model_validate_json(raw_text)

    async def _call_with_fallback(
        self,
        contents: list[Any],
        schema_cls: type[SchemaT],
        *,
        prefer_lite: bool = False,
        temperature: float = 0.0,
        timeout_seconds: int | None = None,
    ) -> tuple[SchemaT, str]:
        model_chain = self._select_model_chain(prefer_lite=prefer_lite)
        effective_timeout = timeout_seconds or self._settings.ai_request_timeout_seconds
        last_error: Exception | None = None
        saw_quota = False
        saw_timeout = False

        for idx, model_name in enumerate(model_chain):
            try:
                result = await asyncio.wait_for(
                    asyncio.to_thread(
                        self._invoke_structured_sync,
                        model_name,
                        contents,
                        schema_cls,
                        temperature,
                        effective_timeout,
                    ),
                    timeout=effective_timeout + 5,
                )
                return result, model_name
            except asyncio.TimeoutError as exc:
                last_error = exc
                saw_timeout = True
                logger.warning("Gemini model %s timed out after %ss; trying fallback", model_name, effective_timeout)
                continue
            except Exception as exc:
                last_error = exc
                err_summary = str(exc).replace("\n", " ")[:280]
                if _is_timeout_error(exc):
                    saw_timeout = True
                    logger.warning(
                        "Gemini model %s timed out (%s): %s; trying fallback",
                        model_name,
                        type(exc).__name__,
                        err_summary,
                    )
                    continue
                if _is_quota_or_transient_error(exc):
                    saw_quota = True
                    logger.warning(
                        "Gemini model %s hit quota/transient error (%s): %s; falling back",
                        model_name,
                        type(exc).__name__,
                        err_summary,
                    )
                    if idx + 1 < len(model_chain):
                        await asyncio.sleep(0.8)
                    continue
                if _is_model_unavailable_error(exc):
                    logger.warning("Gemini model %s unavailable (%s); falling back", model_name, err_summary)
                    continue
                if _is_schema_or_parse_error(exc):
                    logger.warning(
                        "Gemini model %s structured schema/parse issue (%s): %s; attempting JSON-mode fallback",
                        model_name,
                        type(exc).__name__,
                        err_summary,
                    )
                    try:
                        fallback_res = await asyncio.wait_for(
                            asyncio.to_thread(
                                self._invoke_json_mode_fallback_sync,
                                model_name,
                                contents,
                                schema_cls,
                                temperature,
                                effective_timeout,
                            ),
                            timeout=effective_timeout + 5,
                        )
                        return fallback_res, model_name
                    except Exception as fb_exc:
                        last_error = fb_exc
                        logger.warning(
                            "Gemini model %s JSON-mode fallback also failed (%s): %s; trying next model",
                            model_name,
                            type(fb_exc).__name__,
                            str(fb_exc).replace("\n", " ")[:240],
                        )
                        continue

                logger.error(
                    "Gemini model %s failed with non-retryable error (%s): %s",
                    model_name,
                    type(exc).__name__,
                    err_summary,
                )
                raise LlmProviderError("AI analysis failed while interpreting your inputs.") from exc

        if saw_quota:
            raise LlmQuotaExhaustedError(
                "AI service is temporarily busy. Please wait a minute and retry."
            ) from last_error

        if saw_timeout:
            raise LlmTimeoutError(
                "AI reading timed out while inspecting this document. Please retry or upload a smaller report."
            ) from last_error

        raise LlmProviderError("All configured AI models failed to process the request.") from last_error

    async def extract_raw_document_facts(
        self,
        workspace: WorkspaceContextInput,
        parsed_docs: list[ParsedDocument],
    ) -> tuple[RawDocumentExtraction, str]:
        prompt_text = build_extraction_prompt(workspace, parsed_docs)
        contents = self._build_contents(prompt_text, parsed_docs)
        has_docs = len(parsed_docs) > 0
        story_len = len((workspace.business_story or "").strip()) + len((workspace.key_challenges or "").strip())
        prefer_lite = not has_docs and story_len <= 500
        return await self._call_with_fallback(
            contents,
            RawDocumentExtraction,
            prefer_lite=prefer_lite,
            temperature=0.0,
        )

    async def targeted_retry_extraction(
        self,
        missing_keys: list[str],
        parsed_docs: list[ParsedDocument],
        *,
        selected_period_column: str | None,
        detected_period: str | None,
    ) -> TargetedRetryExtraction | None:
        """
        Conditional 1-pass targeted retry for missing expected metrics on relevant pages.
        Gracefully returns None on timeout/quota so Pass 1 verified results are never lost.
        """
        prompt_text = build_targeted_retry_prompt(
            missing_keys=missing_keys,
            parsed_docs=parsed_docs,
            selected_period_column=selected_period_column,
            detected_period=detected_period,
        )
        contents = self._build_contents(prompt_text, parsed_docs)
        try:
            result, _model = await self._call_with_fallback(
                contents,
                TargetedRetryExtraction,
                prefer_lite=False,
                temperature=0.0,
                timeout_seconds=min(30, self._settings.ai_request_timeout_seconds),
            )
            return result
        except Exception as exc:
            logger.warning("Targeted retry skipped due to error: %s", type(exc).__name__)
            return None

    async def generate_grounded_narrative(
        self,
        workspace: WorkspaceContextInput,
        processed: DeterministicProcessingResult,
    ) -> GroundedNarrativeOutput:
        """
        Separated narrative generation reading ONLY backend-validated final metrics.
        Falls back cleanly to deterministic narrative if invalid document or LLM quota/error.
        """
        if processed.display_mode == "invalid_document":
            return build_deterministic_fallback_narrative(workspace, processed)

        prompt_text = build_grounded_narrative_prompt(workspace, processed)
        try:
            result, _model = await self._call_with_fallback(
                [prompt_text],
                GroundedNarrativeOutput,
                prefer_lite=True,
                temperature=0.15,
                timeout_seconds=min(25, self._settings.ai_request_timeout_seconds),
            )
            return result
        except Exception as exc:
            logger.warning(
                "Grounded narrative LLM fallback activated (%s); using deterministic summary.",
                type(exc).__name__,
            )
            return build_deterministic_fallback_narrative(workspace, processed)
