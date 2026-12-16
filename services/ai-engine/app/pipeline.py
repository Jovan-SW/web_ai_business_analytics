from __future__ import annotations

import asyncio
import logging

import httpx

from .config import Settings
from .llm_provider import GeminiProvider, LlmProviderError, LlmQuotaExhaustedError
from .parsers import ParsedDocument, compute_deterministic_baseline, parse_document_bytes
from .schemas import CallbackPayload, EnrichedAnalysisPayload, IngestRequest
from .security import SecurityValidationError, download_storage_document

logger = logging.getLogger("jovix.pipeline")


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


async def execute_analysis_core(
    request: IngestRequest,
    settings: Settings,
    on_progress=None,
) -> EnrichedAnalysisPayload:
    """
    Core Python-first document reading + Gemini 2-tier structured extraction.
    Shared by both async background ingestion and synchronous internal preview testing.
    """
    parsed_docs: list[ParsedDocument] = []
    parsing_notes: list[str] = []

    if request.documents:
        if on_progress:
            await on_progress("reading", 25, f"Reading {len(request.documents)} uploaded document(s)...")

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
            await on_progress("reading", 25, "Reading your guided business profile and story...")

    if on_progress:
        await on_progress("extracting", 60, "Extracting KPIs and synthesizing business context with Gemini AI...")

    baseline = compute_deterministic_baseline(request.workspace, parsed_docs)
    provider = GeminiProvider(settings)
    analysis, model_used = await provider.analyze_business(
        workspace=request.workspace,
        baseline=baseline,
        parsed_docs=parsed_docs,
    )

    return EnrichedAnalysisPayload(
        analysis=analysis,
        computed_baseline=baseline,
        model_used=model_used,
        parsing_notes=parsing_notes,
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
        enriched = await execute_analysis_core(request, settings, on_progress=notify)
        await post_callback(
            CallbackPayload(
                job_id=request.job_id,
                user_id=request.user_id,
                workspace_id=request.workspace_id,
                status="ready_preview",
                progress_pct=100,
                status_message="AI finished reading your business data.",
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
