export interface ParsedTranscriptResult {
  transcript: string;
  detectedLanguage: string | null;
}

const NO_SPEECH_SENTINELS = new Set([
  "none",
  "silence",
  "silent",
  "no speech",
  "no_speech",
  "empty",
  "n/a",
  "[silence]",
  "(silence)",
  "[no speech]",
  "(no speech)",
  "[inaudible]",
  "(inaudible)",
]);

function stripMarkdownFences(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("```")) return trimmed;
  const firstNewline = trimmed.indexOf("\n");
  if (firstNewline === -1) return trimmed.replace(/^```+|```+$/g, "").trim();
  let body = trimmed.slice(firstNewline + 1);
  if (body.trimEnd().endsWith("```")) {
    body = body.trimEnd().slice(0, -3);
  }
  return body.trim();
}

export function normalizeTranscriptText(raw: string): string {
  const cleaned = raw
    .replace(/\r\n/g, " ")
    .replace(/\n+/g, " ")
    .replace(/^["'`]+|["'`]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "";
  if (NO_SPEECH_SENTINELS.has(cleaned.toLowerCase())) {
    return "";
  }
  return cleaned;
}

function normalizeLanguageCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().toLowerCase().slice(0, 32);
  if (!cleaned || cleaned === "none" || cleaned === "unknown" || cleaned === "n/a") {
    return null;
  }
  return cleaned;
}

/**
 * Parses Gemini multimodal STT output (preferred structured JSON `{ detectedLanguage, transcript }`
 * with safe plain-text fallback) without altering native scripts, Indonesian/regional terms,
 * or mixed code-switching.
 */
export function parseTranscribeModelOutput(rawOutput: string): ParsedTranscriptResult {
  const stripped = stripMarkdownFences(rawOutput);
  if (!stripped) {
    return { transcript: "", detectedLanguage: null };
  }

  // Primary path: structured JSON `{ "detectedLanguage": "...", "transcript": "..." }`
  if (stripped.startsWith("{")) {
    try {
      const parsed = JSON.parse(stripped) as Record<string, unknown>;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const lang = normalizeLanguageCode(
          parsed.detectedLanguage ?? parsed.detected_language ?? parsed.language
        );
        const rawTranscript =
          typeof parsed.transcript === "string"
            ? parsed.transcript
            : typeof parsed.text === "string"
              ? parsed.text
              : "";
        return {
          transcript: normalizeTranscriptText(rawTranscript),
          detectedLanguage: lang,
        };
      }
    } catch {
      // Fall through to partial JSON extraction / plain text
      const match = stripped.match(/"transcript"\s*:\s*"((?:[^"\\]|\\.)*)"/);
      if (match) {
        try {
          const decoded = JSON.parse(`"${match[1]}"`) as string;
          const langMatch = stripped.match(
            /"detected(?:_l|L)anguage"\s*:\s*"([^"]{1,32})"/
          );
          return {
            transcript: normalizeTranscriptText(decoded),
            detectedLanguage: normalizeLanguageCode(langMatch?.[1]),
          };
        } catch {
          // Continue to plain text cleanup
        }
      }
    }
  }

  return {
    transcript: normalizeTranscriptText(stripped),
    detectedLanguage: null,
  };
}
