import { NextResponse } from "next/server";
import { getAuthenticatedSessionUser } from "@/lib/neon/rls";
import {
  detectAudioMimeFromMagicBytes,
  hasValidAudioMagicBytes,
} from "@/lib/copilot/audio-validation";
import { parseTranscribeModelOutput } from "@/lib/copilot/transcribe-parser";

export const maxDuration = 60;

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // 4 MB cap (~2-3 minutes WebM Opus)
const MAX_MULTIPART_BYTES = 4_400_000; // Guard safely below Vercel's 4.5 MB serverless body limit
const TRANSCRIBE_TOTAL_TIMEOUT_MS = 25_000;
const TRANSCRIBE_HOP_TIMEOUT_MS = 12_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 45;
const MODEL_QUOTA_COOLDOWN_MS = 3 * 60 * 1000;
const MODEL_OVERLOAD_COOLDOWN_MS = 90 * 1000;

const ALLOWED_AUDIO_MIMES = new Set<string>([
  "audio/webm",
  "audio/mp4",
  "audio/m4a",
  "audio/x-m4a",
  "audio/mpeg",
  "audio/mp3",
  "audio/ogg",
  "audio/wav",
  "audio/x-wav",
]);

const TRANSCRIBE_SYSTEM_INSTRUCTION = [
  "You are a strict, verbatim multilingual Automatic Speech Recognition (ASR) engine.",
  "Your ONLY job is to transcribe the exact human speech heard in the audio clip.",
  "CRITICAL RULES:",
  "1. Automatically detect whatever language(s) the speaker uses — Indonesian (Bahasa Indonesia), English, Malay, Javanese, Sundanese, Mandarin, Japanese, Korean, Arabic, Spanish, French, German, Hindi, Thai, Vietnamese, or any other language worldwide, including mixed code-switching (e.g., Indonesian + English in the same sentence).",
  "2. Transcribe EVERY spoken word verbatim in the EXACT original language(s) and native script heard in the audio.",
  "3. NEVER translate the speech into English or any other language, even though these system instructions are written in English.",
  "4. Preserve casual/colloquial speech, regional terms, brand names, business terms, and numbers exactly as spoken (e.g., 'gw', 'lu', 'omzet', 'biaya', 'profit', 'margin', 'Jovix').",
  "5. NEVER answer, respond to, summarize, explain, or paraphrase what the speaker says.",
  "6. If the audio contains only silence, ambient noise, or no recognizable human speech, return detectedLanguage as 'none' and transcript as an empty string ''.",
  '7. Return strictly valid JSON with two string fields: {"detectedLanguage": string, "transcript": string}.',
].join("\n");

const transcribeRateBuckets = new Map<string, number[]>();
const modelCooldownUntil = new Map<string, number>();

function markModelCooldown(model: string, durationMs: number): void {
  const nextUntil = Date.now() + durationMs;
  const current = modelCooldownUntil.get(model) ?? 0;
  if (nextUntil > current) {
    modelCooldownUntil.set(model, nextUntil);
  }
}

function getTranscribeModelChain(): string[] {
  const candidates = [
    process.env.GEMINI_TRANSCRIBE_MODEL || "",
    process.env.GEMINI_CHAT_MODEL || "gemini-3.5-flash-lite",
    "gemini-3.5-flash-lite",
    process.env.GEMINI_LITE_MODEL || "gemini-3.1-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash",
    process.env.GEMINI_PRIMARY_MODEL || "gemini-3.8-flash",
  ];
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const raw of candidates) {
    const trimmed = raw.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      ordered.push(trimmed);
    }
  }
  const now = Date.now();
  const ready = ordered.filter((m) => (modelCooldownUntil.get(m) ?? 0) <= now);
  const cooled = ordered.filter((m) => (modelCooldownUntil.get(m) ?? 0) > now);
  return [...ready, ...cooled];
}

function checkTranscribeRateLimit(userId: string): number | null {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (transcribeRateBuckets.get(userId) ?? []).filter(
    (ts) => ts > cutoff
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    const retryMs = Math.max(1000, timestamps[0] + RATE_LIMIT_WINDOW_MS - now);
    transcribeRateBuckets.set(userId, timestamps);
    return Math.ceil(retryMs / 1000);
  }
  timestamps.push(now);
  transcribeRateBuckets.set(userId, timestamps);
  if (transcribeRateBuckets.size > 500) {
    for (const [k, list] of transcribeRateBuckets.entries()) {
      if (list.every((ts) => ts <= cutoff)) transcribeRateBuckets.delete(k);
    }
  }
  return null;
}

function normalizeAudioMime(rawMime: string): string {
  const base = rawMime.split(";")[0].trim().toLowerCase();
  if (base === "audio/x-wav") return "audio/wav";
  if (base === "audio/x-m4a" || base === "audio/m4a") return "audio/mp4";
  if (base === "audio/mp3") return "audio/mpeg";
  return base;
}

/**
 * POST /api/dashboard/chat/transcribe
 * Ephemeral, RLS-authenticated multilingual speech-to-text endpoint powered by
 * Gemini multimodal audio understanding. Auto-detects ANY spoken language (including
 * Indonesian, English, regional languages, and mixed code-switching) and transcribes
 * verbatim without translating. Never persists raw audio to disk, object storage, or Postgres.
 */
export async function POST(request: Request) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const retryAfterSec = checkTranscribeRateLimit(sessionUser.id);
  if (retryAfterSec !== null) {
    return NextResponse.json(
      { error: "Too many transcription requests. Please try again shortly." },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(retryAfterSec),
        },
      }
    );
  }

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "Voice transcription service is not configured on the server." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > MAX_MULTIPART_BYTES) {
      return NextResponse.json(
        { error: "Voice recording exceeds the 4 MB limit." },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid audio payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const audioEntry = formData.get("audio");
  if (!(audioEntry instanceof File)) {
    return NextResponse.json(
      { error: "An audio file is required." },
      { status: 422, headers: NO_STORE_HEADERS }
    );
  }

  if (audioEntry.size <= 0) {
    return NextResponse.json(
      { transcript: "", detectedLanguage: null, modelUsed: null },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  if (audioEntry.size > MAX_AUDIO_BYTES) {
    return NextResponse.json(
      { error: "Voice recording exceeds the 4 MB limit." },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  const baseMime = (audioEntry.type || "").split(";")[0].trim().toLowerCase();
  const isOpaqueBrowserMime =
    baseMime === "" || baseMime === "application/octet-stream";
  if (!isOpaqueBrowserMime && !ALLOWED_AUDIO_MIMES.has(baseMime)) {
    return NextResponse.json(
      { error: "Unsupported audio format." },
      { status: 415, headers: NO_STORE_HEADERS }
    );
  }

  const arrayBuffer = await audioEntry.arrayBuffer();
  if (arrayBuffer.byteLength > MAX_AUDIO_BYTES) {
    return NextResponse.json(
      { error: "Voice recording exceeds the 4 MB limit." },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  const audioBytes = new Uint8Array(arrayBuffer);
  const normalizedMime = isOpaqueBrowserMime
    ? detectAudioMimeFromMagicBytes(audioBytes)
    : normalizeAudioMime(baseMime);

  if (!normalizedMime || !hasValidAudioMagicBytes(audioBytes, normalizedMime)) {
    return NextResponse.json(
      { error: "Invalid or mismatched audio file container." },
      { status: 415, headers: NO_STORE_HEADERS }
    );
  }

  const base64Audio = Buffer.from(arrayBuffer).toString("base64");
  const modelChain = getTranscribeModelChain();
  const overallSignal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(TRANSCRIBE_TOTAL_TIMEOUT_MS),
  ]);

  let lastStatus = 502;
  for (let idx = 0; idx < modelChain.length; idx++) {
    const model = modelChain[idx];
    const hasFallbackRemaining = idx < modelChain.length - 1;
    const attemptSignal = hasFallbackRemaining
      ? AbortSignal.any([overallSignal, AbortSignal.timeout(TRANSCRIBE_HOP_TIMEOUT_MS)])
      : overallSignal;

    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: TRANSCRIBE_SYSTEM_INSTRUCTION }],
            },
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: "Transcribe the attached audio verbatim in the exact spoken language(s) without translating. Output JSON only.",
                  },
                  {
                    inlineData: {
                      mimeType: normalizedMime,
                      data: base64Audio,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0,
              maxOutputTokens: 1024,
              responseMimeType: "application/json",
            },
          }),
          signal: attemptSignal,
        }
      );

      if (!resp.ok) {
        lastStatus = resp.status;
        if (resp.status === 429) {
          markModelCooldown(model, MODEL_QUOTA_COOLDOWN_MS);
        } else if (resp.status >= 500) {
          markModelCooldown(model, MODEL_OVERLOAD_COOLDOWN_MS);
        }
        console.warn("[chat/transcribe] upstream error", {
          model,
          status: resp.status,
        });
        if (
          resp.status === 400 ||
          resp.status === 404 ||
          resp.status === 429 ||
          resp.status >= 500
        ) {
          continue;
        }
        return NextResponse.json(
          { error: "Failed to process audio clip." },
          { status: 502, headers: NO_STORE_HEADERS }
        );
      }

      const data = (await resp.json()) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{ text?: string; thought?: boolean }>;
          };
        }>;
      };

      const candidateParts = data.candidates?.[0]?.content?.parts ?? [];
      const nonThoughtParts = candidateParts.filter(
        (p) => !p.thought && typeof p.text === "string"
      );
      const effectiveParts =
        nonThoughtParts.length > 0
          ? nonThoughtParts
          : candidateParts.filter((p) => typeof p.text === "string");
      const rawText = effectiveParts.map((p) => p.text ?? "").join(" ");

      const parsed = parseTranscribeModelOutput(rawText);

      return NextResponse.json(
        {
          transcript: parsed.transcript,
          detectedLanguage: parsed.detectedLanguage,
          modelUsed: model,
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    } catch (err) {
      if (request.signal.aborted) {
        return new NextResponse(null, { status: 499, headers: NO_STORE_HEADERS });
      }
      if (overallSignal.aborted) {
        lastStatus = 504;
        break;
      }
      const errName = err instanceof Error ? err.name : "unknown";
      if (errName === "TimeoutError" || errName === "AbortError") {
        markModelCooldown(model, MODEL_OVERLOAD_COOLDOWN_MS);
        lastStatus = 504;
      }
      console.warn("[chat/transcribe] model attempt failed", {
        model,
        name: errName,
      });
    }
  }

  return NextResponse.json(
    {
      error:
        lastStatus === 429
          ? "Transcription service is busy. Please try again shortly."
          : lastStatus === 504
            ? "Voice transcription timed out. Please try a shorter recording."
            : "Couldn't transcribe your voice right now. Please try again.",
    },
    {
      status: lastStatus === 429 ? 429 : lastStatus === 504 ? 504 : 502,
      headers: NO_STORE_HEADERS,
    }
  );
}
