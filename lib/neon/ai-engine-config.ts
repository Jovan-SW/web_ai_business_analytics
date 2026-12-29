/**
 * Shared, self-healing parser & validator for Next.js <-> Python AI Engine bridge config.
 * Safely strips accidental surrounding quotes, auto-prepends `https://` for bare
 * hostnames (e.g. Railway public domains copied without scheme), normalizes to origin
 * (stripping accidental `/health` or trailing slashes), and detects misconfiguration
 * cleanly without leaking secrets or raw URLs.
 */

export type AiEngineConfigResult =
  | { ok: true; baseUrl: string; host: string }
  | { ok: false; code: string; userMessage: string };

export function stripWrappingQuotes(raw: string | undefined | null): string {
  let val = (raw ?? "").trim();
  while (
    val.length >= 2 &&
    ((val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'")))
  ) {
    val = val.slice(1, -1).trim();
  }
  return val;
}

export function getSanitizedInternalApiSecret(): string {
  return stripWrappingQuotes(process.env.INTERNAL_API_SECRET);
}

export function resolveAiEngineConfig(): AiEngineConfigResult {
  const isVercelProd = process.env.VERCEL === "1";
  const raw = stripWrappingQuotes(process.env.AI_ENGINE_URL);

  if (!raw) {
    if (isVercelProd) {
      return {
        ok: false,
        code: "AI_ENGINE_URL_MISSING",
        userMessage:
          "AI Engine URL is not configured in Vercel Environment Variables (AI_ENGINE_URL). Add your Railway HTTPS URL and redeploy.",
      };
    }
    return { ok: true, baseUrl: "http://127.0.0.1:8000", host: "127.0.0.1:8000" };
  }

  if (
    raw.includes("<") ||
    raw.includes(">") ||
    /DOMAIN_DEFAULT_RAILWAY|placeholder/i.test(raw)
  ) {
    return {
      ok: false,
      code: "AI_ENGINE_URL_PLACEHOLDER",
      userMessage:
        "AI_ENGINE_URL in Vercel still has a placeholder value. Replace it with your live Railway domain (https://...) and redeploy.",
    };
  }

  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(raw);
  const isLocalBare =
    raw.startsWith("localhost") ||
    raw.startsWith("127.0.0.1") ||
    raw.startsWith("[::1]");
  const candidate = hasScheme ? raw : `${isLocalBare ? "http" : "https"}://${raw}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      ok: false,
      code: "AI_ENGINE_URL_INVALID",
      userMessage:
        "AI_ENGINE_URL is malformed. Set it to a valid HTTPS URL (for example https://your-service.up.railway.app) and redeploy.",
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      ok: false,
      code: "AI_ENGINE_URL_INVALID",
      userMessage:
        "AI_ENGINE_URL must use https:// (or http:// for localhost).",
    };
  }

  const hostnameLower = parsed.hostname.toLowerCase();
  if (
    isVercelProd &&
    (hostnameLower === "localhost" ||
      hostnameLower === "127.0.0.1" ||
      hostnameLower === "::1" ||
      hostnameLower === "0.0.0.0")
  ) {
    return {
      ok: false,
      code: "AI_ENGINE_URL_LOCALHOST",
      userMessage:
        "AI_ENGINE_URL is still pointing to localhost on Vercel. Update it to your live Railway HTTPS URL and redeploy.",
    };
  }

  // Strip accidental paths like `/health` or trailing `/` while preserving origin (scheme + host + port)
  return {
    ok: true,
    baseUrl: parsed.origin,
    host: parsed.host,
  };
}
