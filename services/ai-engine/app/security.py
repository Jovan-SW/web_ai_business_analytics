from __future__ import annotations

import hmac
from urllib.parse import urlparse

import httpx
from fastapi import Header, HTTPException, status

from .config import Settings, get_settings


class SecurityValidationError(ValueError):
    """Raised when an internal download URL or secret fails security validation."""


def verify_internal_secret(
    x_internal_secret: str | None = Header(default=None, alias="X-Internal-Secret"),
) -> None:
    """FastAPI dependency enforcing constant-time verification of X-Internal-Secret."""
    settings = get_settings()
    expected = settings.internal_api_secret
    if not expected or len(expected) < 16:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI engine internal secret is not configured.",
        )

    provided = (x_internal_secret or "").strip()
    if not provided or not hmac.compare_digest(provided.encode("utf-8"), expected.encode("utf-8")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unauthorized internal request.",
        )


def validate_storage_download_url(url: str, allowed_host: str) -> str:
    """
    Strict SSRF guard:
    - Requires an explicitly configured allowed storage hostname.
    - Allows HTTPS scheme only.
    - Rejects embedded credentials and non-matching hostnames.
    """
    normalized_host = (allowed_host or "").strip().lower()
    if not normalized_host:
        raise SecurityValidationError(
            "ALLOWED_STORAGE_HOST (or AWS_ENDPOINT_URL_S3) is not configured."
        )

    parsed = urlparse((url or "").strip())
    if parsed.scheme.lower() != "https":
        raise SecurityValidationError("Only HTTPS storage URLs are permitted.")
    if parsed.username or parsed.password:
        raise SecurityValidationError("Credentials in download URL are not permitted.")

    hostname = (parsed.hostname or "").lower()
    if hostname != normalized_host:
        raise SecurityValidationError("Storage download host is not on the allowlist.")

    return url


async def download_storage_document(url: str, settings: Settings) -> bytes:
    """
    Safely downloads a presigned private object from the allowlisted S3 host
    with redirects disabled, strict timeout, and streaming byte cap.
    """
    safe_url = validate_storage_download_url(url, settings.allowed_storage_host)
    max_bytes = settings.max_download_bytes

    timeout = httpx.Timeout(connect=10.0, read=25.0, write=10.0, pool=10.0)
    async with httpx.AsyncClient(timeout=timeout, follow_redirects=False) as client:
        async with client.stream("GET", safe_url) as response:
            if response.status_code != 200:
                raise SecurityValidationError(
                    f"Private document fetch failed with status {response.status_code}."
                )

            content_length = response.headers.get("content-length")
            if content_length and content_length.isdigit() and int(content_length) > max_bytes:
                raise SecurityValidationError("Document exceeds maximum allowed download size.")

            chunks: list[bytes] = []
            total = 0
            async for chunk in response.aiter_bytes(chunk_size=65536):
                total += len(chunk)
                if total > max_bytes:
                    raise SecurityValidationError("Document exceeds maximum allowed download size.")
                chunks.append(chunk)

    data = b"".join(chunks)
    if not data:
        raise SecurityValidationError("Downloaded document is empty.")
    return data
