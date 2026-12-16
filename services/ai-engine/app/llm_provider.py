from __future__ import annotations

import asyncio
import json
import logging
from typing import Any

from google import genai
from google.genai import types

from .config import Settings
from .parsers import ParsedDocument
from .schemas import AiBusinessAnalysis, ComputedBaseline, WorkspaceContextInput

logger = logging.getLogger("jovix.llm")


class LlmQuotaExhaustedError(RuntimeError):
    """Raised when all configured Gemini Free Tier models hit rate/daily limits."""


class LlmProviderError(RuntimeError):
    """Raised when Gemini fails with a non-quota error."""


def _is_quota_or_transient_error(exc: Exception) -> bool:
    text = f"{type(exc).__name__}: {exc}".lower()
    markers = (
        "429",
        "resource_exhausted",
        "quota",
        "rate limit",
        "too many requests",
        "503",
        "unavailable",
        "overloaded",
    )
    return any(marker in text for marker in markers)


def _is_model_unavailable_error(exc: Exception) -> bool:
    text = f"{type(exc).__name__}: {exc}".lower()
    return "404" in text or "not found" in text or "not supported" in text


def build_analysis_prompt(
    workspace: WorkspaceContextInput,
    baseline: ComputedBaseline,
    parsed_docs: list[ParsedDocument],
) -> str:
    """Builds a compact, deterministic prompt grounded in user narrative + Python-extracted docs."""
    existing_kpis = [
        {"key": k.key, "label": k.label, "unit": k.unit}
        for k in workspace.existing_kpis
    ]

    profile_block = {
        "business_name": workspace.business_name,
        "industry": workspace.industry,
        "business_model": workspace.business_model,
        "currency": workspace.currency,
        "reporting_cadence": workspace.reporting_cadence,
        "team_size": workspace.team_size,
        "primary_goal": workspace.primary_goal,
        "business_story": workspace.business_story,
        "key_challenges": workspace.key_challenges,
        "python_computed_baseline": baseline.model_dump(),
        "starter_kpis": existing_kpis,
    }

    doc_sections: list[str] = []
    for doc in parsed_docs:
        header = (
            f"### Document: {doc.file_name} (type={doc.source_type}, "
            f"period={doc.period_label or 'unspecified'}, info={doc.page_or_row_info})"
        )
        if doc.needs_multimodal_pdf:
            doc_sections.append(
                f"{header}\n[Attached as binary PDF part — inspect pages directly to read tables & figures.]"
            )
        else:
            doc_sections.append(
                f"{header}\n"
                f"Python deterministic summary:\n{doc.numeric_summary}\n\n"
                f"Extracted content:\n{doc.extracted_text}"
            )

    docs_blob = "\n\n".join(doc_sections) if doc_sections else "No files attached; rely on business profile and story."

    return (
        "You are Jovix AI, a precision business analytics intake engine.\n"
        "Your job is to read the business owner's profile, written story, and attached business documents, "
        "then produce a structured, 100% grounded intake analysis that will later drive their interactive dashboard.\n\n"
        "STRICT RULES:\n"
        "1. NEVER invent, interpolate, or hallucinate financial numbers, months, or cost splits. Only report numeric "
        "values explicitly present in the documents, user inputs, or `python_computed_baseline`.\n"
        "2. Always preserve the exact `python_computed_baseline` math when referencing monthly profit or net margin.\n"
        "3. Every item in `extracted_metrics`, `period_series`, and `expense_breakdown` MUST cite its exact "
        "`source_reference` (e.g. 'report.pdf (Page 2)', 'sales.xlsx (Sheet: Summary)', or 'Guided business profile').\n"
        "4. Populate `period_series` ONLY when the documents or user narrative explicitly list figures for specific "
        "time periods (months, weeks, quarters). If only a single baseline exists, leave `period_series` empty `[]`.\n"
        "5. Populate `expense_breakdown` ONLY when explicit expense line items (e.g. COGS, payroll, rent, ads) appear "
        "in the inputs. If only a single total expenses figure exists, leave `expense_breakdown` empty `[]`.\n"
        "6. Write clear, plain, executive English matching the business owner's currency.\n"
        "7. Return 4-6 tailored KPIs in `recommended_kpis`, 3-4 grounded `initial_insights`, and up to 3 concise "
        "`missing_data_questions` that identify gaps needed for a richer dashboard.\n\n"
        f"## BUSINESS PROFILE & PYTHON BASELINE\n```json\n{json.dumps(profile_block, ensure_ascii=False)}\n```\n\n"
        f"## UPLOADED DOCUMENTS\n{docs_blob}\n"
    )


class GeminiProvider:
    """
    Adapter around the official `google-genai` SDK with:
    - 2-tier routing (Primary for PDF/complex inputs; Lite for short text-only & 429 fallback)
    - Multimodal PDF support for scanned PDFs
    - 1-shot Structured Output enforcing `AiBusinessAnalysis` Pydantic schema
    """

    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        if not settings.gemini_api_key:
            raise LlmProviderError("GEMINI_API_KEY is not configured.")
        self._client = genai.Client(api_key=settings.gemini_api_key)

    def _select_model_chain(
        self,
        workspace: WorkspaceContextInput,
        parsed_docs: list[ParsedDocument],
    ) -> list[str]:
        has_docs = len(parsed_docs) > 0
        has_multimodal = any(d.needs_multimodal_pdf for d in parsed_docs)
        story_len = len((workspace.business_story or "").strip()) + len(
            (workspace.key_challenges or "").strip()
        )

        # Save Primary Flash daily RPD quota when input is short text-only with no documents
        prefer_lite_first = not has_docs and not has_multimodal and story_len <= 500

        raw_chain = (
            [
                self._settings.gemini_lite_model,
                self._settings.gemini_primary_model,
                self._settings.gemini_fallback_model,
            ]
            if prefer_lite_first
            else [
                self._settings.gemini_primary_model,
                self._settings.gemini_lite_model,
                self._settings.gemini_fallback_model,
            ]
        )

        # Deduplicate while preserving priority order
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

    def _invoke_model_sync(self, model_name: str, contents: list[Any]) -> AiBusinessAnalysis:
        response = self._client.models.generate_content(
            model=model_name,
            contents=contents,
            config=types.GenerateContentConfig(
                temperature=0.2,
                response_mime_type="application/json",
                response_schema=AiBusinessAnalysis,
            ),
        )

        parsed = getattr(response, "parsed", None)
        if isinstance(parsed, AiBusinessAnalysis):
            return parsed

        raw_text = (getattr(response, "text", None) or "").strip()
        if not raw_text:
            raise LlmProviderError(f"Model {model_name} returned an empty response.")
        return AiBusinessAnalysis.model_validate_json(raw_text)

    async def analyze_business(
        self,
        workspace: WorkspaceContextInput,
        baseline: ComputedBaseline,
        parsed_docs: list[ParsedDocument],
    ) -> tuple[AiBusinessAnalysis, str]:
        prompt_text = build_analysis_prompt(workspace, baseline, parsed_docs)
        contents = self._build_contents(prompt_text, parsed_docs)
        model_chain = self._select_model_chain(workspace, parsed_docs)

        last_error: Exception | None = None
        saw_quota = False

        for idx, model_name in enumerate(model_chain):
            try:
                result = await asyncio.wait_for(
                    asyncio.to_thread(self._invoke_model_sync, model_name, contents),
                    timeout=self._settings.ai_request_timeout_seconds,
                )
                return result, model_name
            except asyncio.TimeoutError as exc:
                last_error = exc
                logger.warning("Gemini model %s timed out; trying fallback", model_name)
                continue
            except Exception as exc:
                last_error = exc
                if _is_quota_or_transient_error(exc):
                    saw_quota = True
                    logger.warning("Gemini model %s hit quota/transient limit; falling back", model_name)
                    if idx + 1 < len(model_chain):
                        await asyncio.sleep(0.8)
                    continue
                if _is_model_unavailable_error(exc):
                    logger.warning("Gemini model %s unavailable; falling back", model_name)
                    continue
                logger.error("Gemini model %s failed with non-retryable error: %s", model_name, type(exc).__name__)
                raise LlmProviderError("AI analysis failed while interpreting your inputs.") from exc

        if saw_quota:
            raise LlmQuotaExhaustedError(
                "Gemini Free Tier quota is temporarily reached. Please wait a minute and retry."
            ) from last_error

        raise LlmProviderError("All configured AI models failed to process the request.") from last_error
