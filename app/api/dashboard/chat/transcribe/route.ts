import { NextResponse } from "next/server";
import { getAuthenticatedSessionUser } from "@/lib/neon/rls";
import { hasValidAudioMagicBytes } from "@/lib/copilot/audio-validation";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // 4 MB cap (~2-3 minutes WebM Opus)
const TRANSCRIBE_TIMEOUT_MS = 15_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;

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

const TRANSCRIBE_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash-lite",
] as const;

const transcribeRateBuckets = new Map<string, number[]>();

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

function cleanTranscriptText(raw: string): string {
  return raw
    .replace(/\r\n/g, " ")
    .replace(/\n+/g, " ")
    .replace(/^["'`]+|["'`]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * POST /api/dashboard/chat/transcribe
 * Ephemeral, RLS-authenticated speech-to-text endpoint used as a real-time
 * fallback when browser-native Web Speech API is unavailable or blocked.
 * Never persists raw audio to disk, object storage, or Postgres.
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
      { error: "Terlalu banyak permintaan transkripsi. Coba sebentar lagi." },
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
      { error: "Layanan transkripsi suara belum dikonfigurasi di server." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Payload audio tidak valid." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const audioEntry = formData.get("audio");
  if (!(audioEntry instanceof File)) {
    return NextResponse.json(
      { error: "File audio wajib dikirimkan." },
      { status: 422, headers: NO_STORE_HEADERS }
    );
  }

  if (audioEntry.size <= 0) {
    return NextResponse.json(
      { transcript: "", modelUsed: null },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  if (audioEntry.size > MAX_AUDIO_BYTES) {
    return NextResponse.json(
      { error: "Rekaman suara melebihi batas maksimum 4 MB." },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  const baseMime = (audioEntry.type || "").split(";")[0].trim().toLowerCase();
  if (!ALLOWED_AUDIO_MIMES.has(baseMime)) {
    return NextResponse.json(
      { error: "Format audio tidak didukung." },
      { status: 415, headers: NO_STORE_HEADERS }
    );
  }

  const arrayBuffer = await audioEntry.arrayBuffer();
  if (arrayBuffer.byteLength > MAX_AUDIO_BYTES) {
    return NextResponse.json(
      { error: "Rekaman suara melebihi batas maksimum 4 MB." },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  const audioBytes = new Uint8Array(arrayBuffer);
  const normalizedMime = normalizeAudioMime(baseMime);
  if (!hasValidAudioMagicBytes(audioBytes, normalizedMime)) {
    return NextResponse.json(
      { error: "Kontainer file audio tidak valid atau tidak sesuai format." },
      { status: 415, headers: NO_STORE_HEADERS }
    );
  }

  const base64Audio = Buffer.from(arrayBuffer).toString("base64");

  // Auto-detect ANY spoken language verbatim (Indonesian, English, Mandarin, Japanese, Korean, Arabic, etc.)
  const instruction =
    "Automatically detect the spoken language(s) in this audio (including any language worldwide or mixed code-switching such as Indonesian-English) and transcribe the exact spoken words verbatim into clean plain text in the original language and script. Do NOT translate, do NOT answer the question, and do NOT add commentary, timestamps, quotation marks, or markdown symbols. If the audio is silent or contains no recognizable speech, return an empty string.";

  let lastStatus = 502;
  for (const model of TRANSCRIBE_MODELS) {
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
            contents: [
              {
                parts: [
                  { text: instruction },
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
              maxOutputTokens: 280,
            },
          }),
          signal: AbortSignal.any([
            request.signal,
            AbortSignal.timeout(TRANSCRIBE_TIMEOUT_MS),
          ]),
        }
      );

      if (!resp.ok) {
        lastStatus = resp.status;
        if (resp.status === 429 || resp.status === 404 || resp.status >= 500) {
          continue;
        }
        return NextResponse.json(
          { error: "Gagal memproses audio suara." },
          { status: 502, headers: NO_STORE_HEADERS }
        );
      }

      const data = (await resp.json()) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{ text?: string }>;
          };
        }>;
      };

      const rawText =
        data.candidates?.[0]?.content?.parts
          ?.map((p) => (typeof p.text === "string" ? p.text : ""))
          .join(" ") ?? "";

      const transcript = cleanTranscriptText(rawText);

      return NextResponse.json(
        { transcript, modelUsed: model },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    } catch (err) {
      if (request.signal.aborted) {
        return new NextResponse(null, { status: 499, headers: NO_STORE_HEADERS });
      }
      console.warn(`[chat/transcribe] model ${model} failed`, err);
    }
  }

  return NextResponse.json(
    {
      error:
        lastStatus === 429
          ? "Layanan transkripsi sedang padat. Coba lagi sebentar."
          : "Gagal mentranskripsi suara saat ini. Coba ulangi.",
    },
    { status: lastStatus === 429 ? 429 : 502, headers: NO_STORE_HEADERS }
  );
}
