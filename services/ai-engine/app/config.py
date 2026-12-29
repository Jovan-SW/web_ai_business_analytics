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


def _extract_storage_origin(url_or_host: str) -> tuple[str, str, int | None]:
    raw = (url_or_host or "").strip()
    if not raw:
        return ("https", "", None)
    if "://" not in raw:
        host_part = raw.split("/")[0].lower()
        if ":" in host_part:
            h, p_raw = host_part.rsplit(":", 1)
            try:
                return ("https", h, int(p_raw))
            except ValueError:
                return ("https", h, None)
        return ("https", host_part, None)
    parsed = urlparse(raw)
    scheme = (parsed.scheme or "https").lower()
    host = (parsed.hostname or "").lower()
    try:
        port = parsed.port
    except ValueError:
        port = None
    return (scheme, host, port)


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
    gemini_api_key: str = ""
    gemini_primary_model: str = "gemini-3.8-flash"
    gemini_lite_model: str = "gemini-3.1-flash-lite"
    gemini_fallback_model: str = "gemini-3.5-flash-lite"
    gemini_chat_model: str = "gemini-3.5-flash-lite"
    gemini_chat_max_output_tokens: int = 1400
    internal_api_secret: str = ""
    next_app_callback_url: str = "http://127.0.0.1:3000"
    allowed_storage_host: str = ""
    allowed_storage_scheme: str = "https"
    allowed_storage_port: int | None = None
    max_download_bytes: int = 10 * 1024 * 1024
    ai_request_timeout_seconds: int = 65
    chat_request_timeout_seconds: int = 55
    callback_timeout_seconds: int = 15
    max_concurrent_ingest_jobs: int = 4

    @property
    def callback_endpoint(self) -> str:
        base = self.next_app_callback_url.rstrip("/")
        return f"{base}/api/internal/ai/callback"


def _clean_env(name: str, default: str = "") -> str:
    val = os.getenv(name, default).strip()
    while len(val) >= 2 and ((val[0] == '"' and val[-1] == '"') or (val[0] == "'" and val[-1] == "'")):
        val = val[1:-1].strip()
    return val


def _normalize_callback_base_url(raw: str) -> str:
    val = (raw or "").strip()
    if not val:
        return "http://127.0.0.1:3000"
    if "://" not in val:
        scheme = "http" if val.startswith(("localhost", "127.0.0.1", "[::1]")) else "https"
        val = f"{scheme}://{val}"
    parsed = urlparse(val)
    if parsed.scheme and parsed.netloc:
        return f"{parsed.scheme}://{parsed.netloc}"
    return val.rstrip("/")


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    allowed_scheme, allowed_host, allowed_port = _extract_storage_origin(
        _clean_env("ALLOWED_STORAGE_HOST") or _clean_env("AWS_ENDPOINT_URL_S3") or ""
    )

    return Settings(
        gemini_api_key=_clean_env("GEMINI_API_KEY"),
        gemini_primary_model=_clean_env("GEMINI_PRIMARY_MODEL", "gemini-3.8-flash"),
        gemini_lite_model=_clean_env("GEMINI_LITE_MODEL", "gemini-3.1-flash-lite"),
        gemini_fallback_model=_clean_env("GEMINI_FALLBACK_MODEL", "gemini-3.5-flash-lite"),
        gemini_chat_model=_clean_env("GEMINI_CHAT_MODEL", "gemini-3.5-flash-lite"),
        gemini_chat_max_output_tokens=_parse_int("GEMINI_CHAT_MAX_OUTPUT_TOKENS", 1400, 256, 4096),
        internal_api_secret=_clean_env("INTERNAL_API_SECRET"),
        next_app_callback_url=_normalize_callback_base_url(
            _clean_env("NEXT_APP_CALLBACK_URL", "http://127.0.0.1:3000")
        ),
        allowed_storage_host=allowed_host,
        allowed_storage_scheme=allowed_scheme,
        allowed_storage_port=allowed_port,
        max_download_bytes=_parse_int("MAX_DOWNLOAD_BYTES", 10 * 1024 * 1024, 1024, 25 * 1024 * 1024),
        ai_request_timeout_seconds=_parse_int("AI_REQUEST_TIMEOUT_SECONDS", 65, 5, 120),
        chat_request_timeout_seconds=_parse_int("CHAT_REQUEST_TIMEOUT_SECONDS", 55, 10, 120),
        callback_timeout_seconds=_parse_int("CALLBACK_TIMEOUT_SECONDS", 15, 3, 60),
        max_concurrent_ingest_jobs=_parse_int("MAX_CONCURRENT_INGEST_JOBS", 4, 1, 16),
    )
