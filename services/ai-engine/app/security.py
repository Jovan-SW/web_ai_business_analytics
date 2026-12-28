from __future__ import annotations

import asyncio
import hmac
import ipaddress
import socket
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


def validate_storage_download_url(
    url: str,
    allowed_host: str,
    *,
    allowed_scheme: str = "https",
    allowed_port: int | None = None,
) -> str:
    """
    Strict SSRF guard:
    - Requires an explicitly configured allowed storage hostname.
    - Enforces exact scheme (HTTPS by default) and exact port match.
    - Rejects embedded credentials, raw private/IMDS IP literals, and non-matching hostnames.
    """
    raw_allowed = (allowed_host or "").strip().lower().rstrip(".")
    if not raw_allowed:
        raise SecurityValidationError(
            "ALLOWED_STORAGE_HOST (or AWS_ENDPOINT_URL_S3) is not configured."
        )

    inferred_port = allowed_port
    normalized_host = raw_allowed
    if ":" in raw_allowed and not raw_allowed.startswith("["):
        host_only, port_str = raw_allowed.rsplit(":", 1)
        normalized_host = host_only
        if inferred_port is None:
            try:
                inferred_port = int(port_str)
            except ValueError as exc:
                raise SecurityValidationError("Configured storage port is invalid.") from exc

    expected_scheme = (allowed_scheme or "https").strip().lower()
    if expected_scheme != "https":
        raise SecurityValidationError("Only HTTPS storage URLs are permitted.")

    parsed = urlparse((url or "").strip())
    if parsed.scheme.lower() != expected_scheme:
        raise SecurityValidationError("Only HTTPS storage URLs are permitted.")
    if parsed.username or parsed.password:
        raise SecurityValidationError("Credentials in download URL are not permitted.")

    hostname = (parsed.hostname or "").lower().rstrip(".")
    if hostname != normalized_host:
        raise SecurityValidationError("Storage download host is not on the allowlist.")

    try:
        actual_port = parsed.port
    except ValueError as exc:
        raise SecurityValidationError("Invalid port in storage download URL.") from exc

    default_port = 443
    expected_port = inferred_port if inferred_port is not None else default_port
    resolved_port = actual_port if actual_port is not None else default_port
    if resolved_port != expected_port:
        raise SecurityValidationError("Storage download port is not on the allowlist.")

    return url


def _check_public_ip_Sync(hostname: str, port: int) -> None:
    try:
        infos = socket.getaddrinfo(hostname, port, type=socket.SOCK_STREAM)
    except OSError as exc:
        raise SecurityValidationError("Unable to resolve storage hostname safely.") from exc

    if not infos:
        raise SecurityValidationError("Storage hostname resolved to zero addresses.")

    for info in infos:
        sockaddr = info[4]
        ip_str = str(sockaddr[0]).split("%", 1)[0]
        try:
            addr = ipaddress.ip_address(ip_str)
        except ValueError as exc:
            raise SecurityValidationError("Storage hostname resolved to invalid IP.") from exc

        if isinstance(addr, ipaddress.IPv6Address) and addr.ipv4_mapped is not None:
            addr = addr.ipv4_mapped

        if (
            not addr.is_global
            or addr.is_loopback
            or addr.is_link_local
            or addr.is_private
            or addr.is_multicast
            or addr.is_reserved
            or addr.is_unspecified
        ):
            raise SecurityValidationError(
                "Storage hostname resolved to a non-public IP address."
            )


async def download_storage_document(url: str, settings: Settings) -> bytes:
    """
    Safely downloads a presigned private object from the allowlisted S3 host
    with DNS public-IP check, redirects disabled, strict timeout, and streaming byte cap.
    """
    safe_url = validate_storage_download_url(
        url,
        settings.allowed_storage_host,
        allowed_scheme=settings.allowed_storage_scheme,
        allowed_port=settings.allowed_storage_port,
    )
    parsed = urlparse(safe_url)
    target_host = (parsed.hostname or "").lower().rstrip(".")
    target_port = parsed.port or settings.allowed_storage_port or 443

    try:
        await asyncio.wait_for(
            asyncio.to_thread(_check_public_ip_Sync, target_host, target_port),
            timeout=5.0,
        )
    except asyncio.TimeoutError as exc:
        raise SecurityValidationError("Storage DNS resolution timed out.") from exc

    max_bytes = settings.max_download_bytes

    timeout = httpx.Timeout(connect=10.0, read=25.0, write=10.0, pool=10.0)
    async with httpx.AsyncClient(
        timeout=timeout,
        follow_redirects=False,
        headers={"Accept-Encoding": "identity"},
    ) as client:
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
