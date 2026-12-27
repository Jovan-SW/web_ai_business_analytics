from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from urllib.parse import urlparse

from dotenv import load_dotenv

# Load service-local .env first, then monorepo root .env as fallback (never overriding real process env)
_SERVICE_DIR = Path(__file__).resolve().parent.parent
_MONOREPO_ROOT = _SERVICE_DIR.parent.parent
load_dotenv(_SERVICE_DIR / ".env", override=False)
load_dotenv(_MONOREPO_ROOT / ".env", override=False)


def _extract_host(url_or_host: str) -> str:
    raw = (url_or_host or "").strip()
    if not raw:
        return ""
    if "://" not in raw:
        return raw.split("/")[0].lower()
    parsed = urlparse(raw)
    return (parsed.hostname or "").lower()


def _parse_int(name: str, default: int, minimum: int, maximum: int) -> int:
    raw = os.getenv(name, "").strip()
    if not raw:
        return default
    try:
        val = int(raw)
        return max(minimum, min(maximum, val))
    except ValueError:
        return default


@dataclass(frozen=True)
class Settings:
    gemini_api_key: str
    gemini_primary_model: str
    gemini_lite_model: str
    gemini_fallback_model: str
    gemini_chat_model: str
    gemini_chat_max_output_tokens: int
    internal_api_secret: str
    next_app_callback_url: str
    allowed_storage_host: str
    max_download_bytes: int
    ai_request_timeout_seconds: int
    chat_request_timeout_seconds: int
    callback_timeout_seconds: int

    @property
    def callback_endpoint(self) -> str:
        base = self.next_app_callback_url.rstrip("/")
        return f"{base}/api/internal/ai/callback"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    allowed_host = _extract_host(
        os.getenv("ALLOWED_STORAGE_HOST") or os.getenv("AWS_ENDPOINT_URL_S3") or ""
    )

    return Settings(
        gemini_api_key=os.getenv("GEMINI_API_KEY", "").strip(),
        gemini_primary_model=os.getenv("GEMINI_PRIMARY_MODEL", "gemini-3.8-flash").strip(),
        gemini_lite_model=os.getenv("GEMINI_LITE_MODEL", "gemini-3.1-flash-lite").strip(),
        gemini_fallback_model=os.getenv("GEMINI_FALLBACK_MODEL", "gemini-3.5-flash-lite").strip(),
        gemini_chat_model=os.getenv("GEMINI_CHAT_MODEL", "gemini-3.5-flash-lite").strip(),
        gemini_chat_max_output_tokens=_parse_int("GEMINI_CHAT_MAX_OUTPUT_TOKENS", 1400, 256, 4096),
        internal_api_secret=os.getenv("INTERNAL_API_SECRET", "").strip(),
        next_app_callback_url=os.getenv("NEXT_APP_CALLBACK_URL", "http://127.0.0.1:3000").strip(),
        allowed_storage_host=allowed_host,
        max_download_bytes=_parse_int("MAX_DOWNLOAD_BYTES", 10 * 1024 * 1024, 1024, 25 * 1024 * 1024),
        ai_request_timeout_seconds=_parse_int("AI_REQUEST_TIMEOUT_SECONDS", 65, 5, 120),
        chat_request_timeout_seconds=_parse_int("CHAT_REQUEST_TIMEOUT_SECONDS", 55, 10, 120),
        callback_timeout_seconds=_parse_int("CALLBACK_TIMEOUT_SECONDS", 15, 3, 60),
    )
