from __future__ import annotations

import asyncio
import logging
import weakref

import httpx

from .accounting import (
    find_expected_missing_keys_for_retry,
    process_raw_extraction_deterministically,
    resolve_uploaded_file_name,
)
from .config import Settings
from .llm_provider import (
    GeminiProvider,
    LlmProviderError,
    LlmQuotaExhaustedError,
    LlmTimeoutError,
    build_deterministic_fallback_narrative,
)
from .parsers import (
    DocumentParseError,
    ParsedDocument,
    compute_deterministic_baseline,
    parse_document_bytes,
)
from .schemas import (
    AiBusinessAnalysis,
    CallbackPayload,
    ComputedBaseline,
    DocumentReadSummary,
    EnrichedAnalysisPayload,
    ExtractedMetric,
    IngestRequest,
)
from .security import SecurityValidationError, download_storage_document

logger = logging.getLogger("jovix.pipeline")

_LOOP_SEMAPHORES: weakref.WeakKeyDictionary[
    asyncio.AbstractEventLoop, tuple[int, asyncio.Semaphore]
] = weakref.WeakKeyDictionary()


def _get_ingest_semaphore(limit: int) -> asyncio.Semaphore:
    loop = asyncio.get_running_loop()
    safe_limit = max(1, min(int(limit or 4), 16))
    cached = _LOOP_SEMAPHORES.get(loop)
    if cached is None or cached[0] != safe_limit:
        sem = asyncio.Semaphore(safe_limit)
        _LOOP_SEMAPHORES[loop] = (safe_limit, sem)
        return sem
    return cached[1]


async def post_callback(payload: CallbackPayload, settings: Settings) -> None:
    """Delivers job status/result updates to Next.js BFF with X-Internal-Secret & retry."""
    headers = {
        "Content-Type": "application/json",
        "X-Internal-Secret": settings.internal_api_secret,
    }
    body = payload.model_dump(mode="json")
    timeout = httpx.Timeout(
        connect=5.0,
        read=float(settings.callback_timeout_seconds),
        write=10.0,
        pool=5.0,
    )

    for attempt in range(3):
        try:
            async with httpx.AsyncClient(timeout=timeout, follow_redirects=False) as client:
                response = await client.post(
                    settings.callback_endpoint,
                    headers=headers,
                    json=body,
                )
            if response.status_code < 400:
                return
            logger.warning(
                "Callback returned HTTP %s (attempt %s/3) for job %s",
                response.status_code,
                attempt + 1,
                payload.job_id,
            )
            if 400 <= response.status_code < 500:
                return
        except Exception as exc:
            logger.warning(
                "Callback transport error (attempt %s/3) for job %s: %s",
                attempt + 1,
                payload.job_id,
                type(exc).__name__,
            )
        await asyncio.sleep(0.5 * (attempt + 1))


def _assemble_enriched_payload(
    request: IngestRequest,
    parsed_docs: list[ParsedDocument],
    parsing_notes: list[str],
    extraction_detected_type: str,
    extraction_doc_summaries: list[DocumentReadSummary],
    processed,
    narrative,
    model_used: str,
) -> EnrichedAnalysisPayload:
    """Maps verified deterministic results + grounded narrative into backward-compatible EnrichedAnalysisPayload."""
    verified_list = list(processed.verified_metrics.values())

    # Populate legacy `extracted_metrics` array strictly from verified/derived backend records
    compat_extracted_metrics = [
        ExtractedMetric(
            key=m.key,
            label=m.label,
            value=m.value,
            display_value=m.display_value,
            unit=m.unit,
            period=m.period_label or m.period_column,
            source_reference=m.source_reference,
            confidence=m.confidence,
            source_type=m.source_type,
            evidence_quote=m.evidence_quote,
            page_number=m.page_number,
            period_column=m.period_column,
            raw_value=m.raw_value,
            formula=m.formula,
        )
        for m in verified_list
    ]

    # Ensure every uploaded document has a summary entry with canonical filename matching data_sources
    uploaded_names = [doc.file_name for doc in parsed_docs]
    summaries: list[DocumentReadSummary] = []
    summarized_names: set[str] = set()
    for s in extraction_doc_summaries:
        canonical_doc_name = (
            resolve_uploaded_file_name(s.file_name, uploaded_names) or s.file_name
        )
        key_lower = canonical_doc_name.strip().lower()
        if key_lower in summarized_names:
            continue
        summarized_names.add(key_lower)
        summaries.append(s.model_copy(update={"file_name": canonical_doc_name}))
    for doc in parsed_docs:
        if doc.file_name.strip().lower() not in summarized_names:
            summaries.append(
                DocumentReadSummary(
                    file_name=doc.file_name,
                    source_type=doc.source_type,
                    detected_period=processed.diagnostics.detected_period or doc.period_label,
                    summary=doc.numeric_summary,
                    key_highlights=doc.notes[:3],
                )
            )

    # Compute deterministic baseline enriched with verified document numbers (preserving explicit zeros!)
    base = compute_deterministic_baseline(request.workspace, parsed_docs)
    rev_rec = processed.verified_metrics.get("revenue")
    exp_rec = processed.verified_metrics.get("total_expenses")
    prof_rec = processed.verified_metrics.get("net_profit")
    margin_rec = processed.verified_metrics.get("net_margin_pct")

    resolved_rev = rev_rec.value if rev_rec is not None else base.monthly_revenue
    resolved_exp = exp_rec.value if exp_rec is not None else base.monthly_expenses
    resolved_prof = prof_rec.value if prof_rec is not None else base.estimated_monthly_profit
    resolved_margin = margin_rec.value if margin_rec is not None else base.estimated_net_margin_pct
    resolved_gap = (
        round(resolved_margin - request.workspace.target_margin_pct, 2)
        if resolved_margin is not None and request.workspace.target_margin_pct is not None
        else base.margin_gap_pct
    )

    computed_baseline = ComputedBaseline(
        currency=processed.diagnostics.currency or base.currency,
        monthly_revenue=resolved_rev,
        monthly_expenses=resolved_exp,
        estimated_monthly_profit=resolved_prof,
        estimated_net_margin_pct=resolved_margin,
        target_margin_pct=base.target_margin_pct,
        margin_gap_pct=resolved_gap,
        documents_parsed_count=base.documents_parsed_count,
        documents_multimodal_count=base.documents_multimodal_count,
    )

    readiness_score = (
        0
        if processed.display_mode == "invalid_document"
        else max(10, min(100, processed.completeness.coverage_pct))
    )

    analysis = AiBusinessAnalysis(
        business_summary=narrative.business_summary,
        detected_business_type=extraction_detected_type or request.workspace.industry,
        extracted_metrics=compat_extracted_metrics,
        recommended_kpis=narrative.recommended_kpis,
        document_summaries=summaries,
        period_series=processed.period_series,
        expense_breakdown=processed.expense_breakdown,
        sales_channels=processed.sales_channels,
        initial_insights=narrative.initial_insights,
        missing_data_questions=narrative.missing_data_questions,
        readiness_score=readiness_score,
    )

    return EnrichedAnalysisPayload(
        analysis=analysis,
        computed_baseline=computed_baseline,
        model_used=model_used,
        parsing_notes=parsing_notes,
        document_diagnostics=processed.diagnostics,
        verified_metrics=verified_list,
        unmapped_items=processed.unmapped_items,
        locked_metrics=processed.locked_metrics,
        verification_warnings=processed.warnings,
        metric_conflicts=processed.conflicts,
        display_mode=processed.display_mode,
        completeness=processed.completeness,
    )


async def execute_analysis_core(
    request: IngestRequest,
    settings: Settings,
    on_progress=None,
) -> EnrichedAnalysisPayload:
    """
    4-Stage Anti-Hallucination PDF-to-KPI Pipeline:
    1. Stage-1 PDF page triage & multimodal sub-PDF slicing / tabular parsing.
    2. Pass 1: Strict extraction-only multimodal Gemini call (raw strings + verbatim quotes + pages).
    3. Pure Python deterministic accounting engine (parse, evidence-gate, scale-check, derive KPIs)
       + conditional max-1 targeted retry on relevant pages if valid doc missed expected metrics.
    4. Separated grounded narrative generation reading ONLY validated final backend numbers.
    """
    parsed_docs: list[ParsedDocument] = []
    parsing_notes: list[str] = []

    if request.documents:
        if on_progress:
            await on_progress("reading", 20, f"Inspecting and triaging pages for {len(request.documents)} document(s)...")

        for doc in request.documents:
            raw_bytes = await download_storage_document(doc.presigned_url, settings)
            parsed = await asyncio.to_thread(
                parse_document_bytes,
                raw_bytes,
                doc.source_type,
                doc.file_name,
                doc.period_label,
            )
            parsed_docs.append(parsed)
            parsing_notes.extend(parsed.notes)
    else:
        if on_progress:
            await on_progress("reading", 20, "Reading your guided business profile and story...")

    if on_progress:
        await on_progress("extracting", 48, "Extracting figures and table structure from your documents...")

    provider = GeminiProvider(settings)
    extraction, model_used = await provider.extract_raw_document_facts(
        workspace=request.workspace,
        parsed_docs=parsed_docs,
    )

    is_pdf_map = {doc.file_name: (doc.source_type == "pdf") for doc in parsed_docs}
    total_pages_map = {doc.file_name: doc.total_pages for doc in parsed_docs if doc.total_pages > 0}
    pages_analyzed = sorted({p for doc in parsed_docs for p in doc.selected_pages})
    total_pages = sum(doc.total_pages for doc in parsed_docs if doc.source_type == "pdf")

    # Deterministic processing pass 1 (parse -> evidence gate -> scale -> derive)
    processed = process_raw_extraction_deterministically(
        extraction,
        request.workspace,
        is_pdf_map=is_pdf_map,
        total_pages_map=total_pages_map,
        pages_analyzed=pages_analyzed,
        total_pages=total_pages,
    )

    # Conditional max-1 targeted retry ONLY if valid document still missed expected metrics
    has_pdf_docs = any(doc.source_type == "pdf" for doc in parsed_docs)
    missing_for_retry = (
        find_expected_missing_keys_for_retry(processed.diagnostics, processed.verified_metrics)
        if has_pdf_docs
        else []
    )

    if missing_for_retry and processed.diagnostics.is_valid_business_document:
        if on_progress:
            await on_progress(
                "extracting",
                70,
                f"Running focused second pass on financial tables for {len(missing_for_retry)} missing metric(s)...",
            )
        retry_result = await provider.targeted_retry_extraction(
            missing_keys=missing_for_retry,
            parsed_docs=parsed_docs,
            selected_period_column=processed.diagnostics.selected_period_column,
            detected_period=processed.diagnostics.detected_period,
        )
        if retry_result is not None:
            processed = process_raw_extraction_deterministically(
                extraction,
                request.workspace,
                is_pdf_map=is_pdf_map,
                total_pages_map=total_pages_map,
                pages_analyzed=pages_analyzed,
                total_pages=total_pages,
                retry_metrics=retry_result.metrics,
                retry_unmapped=retry_result.unmapped_items,
                retry_performed=True,
            )
            if processed.diagnostics.retry_recovered_keys:
                parsing_notes.append(
                    f"Targeted retry recovered: {', '.join(processed.diagnostics.retry_recovered_keys)}."
                )

    if on_progress:
        await on_progress("extracting", 88, "Generating executive summary strictly from verified numbers...")

    narrative = (
        await provider.generate_grounded_narrative(request.workspace, processed)
        if processed.display_mode != "invalid_document"
        else build_deterministic_fallback_narrative(request.workspace, processed)
    )

    return _assemble_enriched_payload(
        request=request,
        parsed_docs=parsed_docs,
        parsing_notes=parsing_notes,
        extraction_detected_type=extraction.detected_business_type,
        extraction_doc_summaries=extraction.document_summaries,
        processed=processed,
        narrative=narrative,
        model_used=model_used,
    )


async def run_ingest_job(request: IngestRequest, settings: Settings) -> None:
    """Background task that executes AI reading and posts progress + final callback to Next.js."""
    async def notify(status_val: str, pct: int, message: str) -> None:
        await post_callback(
            CallbackPayload(
                job_id=request.job_id,
                user_id=request.user_id,
                workspace_id=request.workspace_id,
                status=status_val,  # type: ignore[arg-type]
                progress_pct=pct,
                status_message=message,
            ),
            settings,
        )

    try:
        semaphore = _get_ingest_semaphore(settings.max_concurrent_ingest_jobs)
        async with semaphore:
            enriched = await execute_analysis_core(request, settings, on_progress=notify)
        await post_callback(
            CallbackPayload(
                job_id=request.job_id,
                user_id=request.user_id,
                workspace_id=request.workspace_id,
                status="ready_preview",
                progress_pct=100,
                status_message="AI finished verifying and analyzing your business data.",
                model_used=enriched.model_used,
                result_payload=enriched,
            ),
            settings,
        )
    except LlmQuotaExhaustedError as exc:
        logger.warning("Job %s hit Gemini quota limit", request.job_id)
        await post_callback(
            CallbackPayload(
                job_id=request.job_id,
                user_id=request.user_id,
                workspace_id=request.workspace_id,
                status="failed",
                progress_pct=100,
                status_message="AI daily/minute quota reached.",
                error_code="AI_QUOTA_EXCEEDED",
                error_message=str(exc),
            ),
            settings,
        )
    except LlmTimeoutError as exc:
        logger.warning("Job %s timed out during AI extraction: %s", request.job_id, exc)
        await post_callback(
            CallbackPayload(
                job_id=request.job_id,
                user_id=request.user_id,
                workspace_id=request.workspace_id,
                status="failed",
                progress_pct=100,
                status_message="AI analysis timed out.",
                error_code="AI_TIMEOUT",
                error_message=str(exc),
            ),
            settings,
        )
    except DocumentParseError as exc:
        logger.warning("Job %s failed document parsing: %s", request.job_id, exc)
        await post_callback(
            CallbackPayload(
                job_id=request.job_id,
                user_id=request.user_id,
                workspace_id=request.workspace_id,
                status="failed",
                progress_pct=100,
                status_message="Document could not be read.",
                error_code="DOCUMENT_PARSE_ERROR",
                error_message=str(exc)[:300],
            ),
            settings,
        )
    except SecurityValidationError as exc:
        logger.warning("Job %s rejected by storage security validation: %s", request.job_id, exc)
        await post_callback(
            CallbackPayload(
                job_id=request.job_id,
                user_id=request.user_id,
                workspace_id=request.workspace_id,
                status="failed",
                progress_pct=100,
                status_message="Document access check failed.",
                error_code="DOCUMENT_ACCESS_ERROR",
                error_message="Unable to securely retrieve the uploaded document. Please re-upload and retry.",
            ),
            settings,
        )
    except (LlmProviderError, Exception) as exc:
        logger.exception("Job %s failed unexpectedly: %s", request.job_id, type(exc).__name__)
        await post_callback(
            CallbackPayload(
                job_id=request.job_id,
                user_id=request.user_id,
                workspace_id=request.workspace_id,
                status="failed",
                progress_pct=100,
                status_message="AI analysis encountered an error.",
                error_code="AI_PROCESSING_ERROR",
                error_message="We could not complete AI reading right now. Click Re-analyze to try again.",
            ),
            settings,
        )
