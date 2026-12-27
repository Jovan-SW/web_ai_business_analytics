from __future__ import annotations

import logging

from fastapi import BackgroundTasks, Depends, FastAPI, HTTPException, status
from fastapi.responses import StreamingResponse

from .config import get_settings
from .copilot_schemas import CopilotChatRequest
from .copilot_service import stream_copilot_chat
from .llm_provider import LlmProviderError, LlmQuotaExhaustedError, LlmTimeoutError
from .parsers import DocumentParseError
from .pipeline import execute_analysis_core, run_ingest_job
from .schemas import EnrichedAnalysisPayload, IngestAcceptedResponse, IngestRequest
from .security import SecurityValidationError, verify_internal_secret

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)

app = FastAPI(
    title="Jovix AI Engine",
    version="0.1.0",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)


@app.get("/health")
async def health() -> dict[str, object]:
    settings = get_settings()
    return {
        "status": "ok",
        "service": "jovix-ai-engine",
        "gemini_configured": bool(settings.gemini_api_key),
        "internal_secret_configured": len(settings.internal_api_secret) >= 16,
        "storage_host_allowlisted": bool(settings.allowed_storage_host),
        "models": {
            "chat": settings.gemini_chat_model,
            "primary": settings.gemini_primary_model,
            "lite": settings.gemini_lite_model,
            "fallback": settings.gemini_fallback_model,
        },
    }


@app.post(
    "/internal/v1/ingest",
    response_model=IngestAcceptedResponse,
    status_code=status.HTTP_202_ACCEPTED,
    dependencies=[Depends(verify_internal_secret)],
)
async def ingest_business_data(
    payload: IngestRequest,
    background_tasks: BackgroundTasks,
) -> IngestAcceptedResponse:
    """
    Accepts an authenticated internal job from Next.js BFF and processes documents +
    business narrative asynchronously, delivering progress & final results via callback.
    """
    settings = get_settings()
    if not settings.gemini_api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GEMINI_API_KEY is not configured on AI engine.",
        )

    background_tasks.add_task(run_ingest_job, payload, settings)
    return IngestAcceptedResponse(job_id=payload.job_id)


@app.post(
    "/internal/v1/analyze-sync",
    response_model=EnrichedAnalysisPayload,
    dependencies=[Depends(verify_internal_secret)],
)
async def analyze_sync(payload: IngestRequest) -> EnrichedAnalysisPayload:
    """Internal synchronous fallback/diagnostic endpoint protected by X-Internal-Secret."""
    settings = get_settings()
    try:
        return await execute_analysis_core(payload, settings)
    except LlmQuotaExhaustedError as exc:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=str(exc)) from exc
    except LlmTimeoutError as exc:
        raise HTTPException(status_code=status.HTTP_504_GATEWAY_TIMEOUT, detail=str(exc)) from exc
    except (SecurityValidationError, DocumentParseError) as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc
    except LlmProviderError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc


@app.post(
    "/internal/v1/chat/stream",
    dependencies=[Depends(verify_internal_secret)],
)
async def copilot_chat_stream(payload: CopilotChatRequest) -> StreamingResponse:
    """
    Streams grounded business copilot answers via Google's Interactions API
    (default gemini-3.5-flash with automatic fallback & deterministic tools).
    """
    settings = get_settings()
    if not settings.gemini_api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GEMINI_API_KEY is not configured on AI engine.",
        )

    return StreamingResponse(
        stream_copilot_chat(payload, settings),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "X-Accel-Buffering": "no",
        },
    )
