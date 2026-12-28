"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUp,
  Brain,
  Check,
  Loader2,
  Mic,
  X,
} from "lucide-react";
import { SharkMascotSvg } from "@/components/dashboard/copilot/SharkMascotSvg";
import type { SharkPose } from "@/components/dashboard/copilot/shark-mascot-types";
import type { SharkMascotGsapHandle } from "@/components/dashboard/copilot/useSharkMascotGsap";

export interface ChatSubmitData {
  prompt: string;
  inputMode?: "text" | "voice";
}

export interface AiMascotInputProps {
  /** Callback fired when user submits a message */
  onSubmit?: (data: ChatSubmitData) => void | Promise<void>;
  /** Optional cancel handler when parent controls processing state */
  onCancel?: () => void;
  /** Optional controlled thinking/processing state */
  isProcessing?: boolean;
  /** Optional controlled prompt text */
  value?: string;
  /** Optional change handler for controlled prompt text */
  onChange?: (value: string) => void;
  /** Optional external Hammerhead Shark pose override (e.g. `happy`, `caution`) */
  mascotPoseOverride?: SharkPose | null;
  /** Disable the entire input */
  disabled?: boolean;
  /** Initial or default placeholder */
  placeholder?: string;
  /** Welcome title displayed initially */
  title?: string;
  /** Welcome subtitle */
  subtitle?: string;
  /** Whether to show the welcome banner with centered greeting Shark */
  showWelcome?: boolean;
  /** Toggle voice input */
  enableVoice?: boolean;
  /** Extra CSS classes for the inner input card */
  className?: string;
  /** Extra CSS classes for the outer wrapper */
  containerClassName?: string;
}

const MAX_DICTATION_DURATION_MS = 90_000;
const MAX_DICTATION_BYTES = 3_800_000; // Auto-commit safely below 4 MB server cap

interface BrowserSpeechAlternative {
  transcript: string;
}

interface BrowserSpeechResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: BrowserSpeechAlternative;
}

interface BrowserSpeechEvent {
  readonly results: ArrayLike<BrowserSpeechResult>;
}

interface BrowserSpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: BrowserSpeechEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognitionInstance;

function getBrowserSpeechRecognitionCtor(): BrowserSpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: BrowserSpeechRecognitionConstructor;
    webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function joinSpeechSegments(base: string, addition: string): string {
  const b = base.trim();
  const a = addition.trim();
  if (!b) return a;
  if (!a) return b;
  return `${b} ${a}`;
}

function pickSupportedAudioMime(): string {
  if (typeof MediaRecorder === "undefined") return "audio/webm";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return "";
}

export function AiMascotInput({
  onSubmit,
  onCancel,
  isProcessing: controlledProcessing,
  value: controlledValue,
  onChange: onControlledChange,
  mascotPoseOverride = null,
  disabled = false,
  placeholder = "Tanya strategi, prediksi bisnis, atau klik mikrofon...",
  title = "Ada yang bisa Agent bantu analisis hari ini?",
  subtitle = "",
  showWelcome = true,
  enableVoice = true,
  className = "",
  containerClassName = "",
}: AiMascotInputProps) {
  const layoutGroupId = useId();
  const [internalPrompt, setInternalPrompt] = useState("");
  const [internalSending, setInternalSending] = useState(false);

  const isControlledValue = controlledValue !== undefined;
  const promptText = isControlledValue ? controlledValue : internalPrompt;

  const handlePromptChange = useCallback(
    (val: string) => {
      if (onControlledChange) onControlledChange(val);
      if (!isControlledValue) setInternalPrompt(val);
    },
    [isControlledValue, onControlledChange]
  );

  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isInputEngaged, setIsInputEngaged] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [micLevel, setMicLevel] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sharkMascotRef = useRef<SharkMascotGsapHandle>(null);
  const sendTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Monotonic dictation session counter eliminates every Start / Stop / Cancel race condition
  const dictationSessionIdRef = useRef(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const maxDurationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speechRecognitionRef = useRef<BrowserSpeechRecognitionInstance | null>(null);
  const transcribeAbortRef = useRef<AbortController | null>(null);

  const audioChunksRef = useRef<Blob[]>([]);
  const audioBytesTotalRef = useRef(0);
  const audioMimeRef = useRef<string>("audio/webm");
  const transcribeInFlightRef = useRef(false);
  const speechEnergyDetectedRef = useRef(false);
  const nativeTranscriptRef = useRef("");

  const isListeningRef = useRef(false);
  const usedVoiceRef = useRef(false);
  const preDictationPromptRef = useRef("");
  const committedBaseRef = useRef("");
  const latestPromptRef = useRef(promptText);

  useEffect(() => {
    latestPromptRef.current = promptText;
  }, [promptText]);

  const isSending =
    controlledProcessing !== undefined ? controlledProcessing : internalSending;

  const cleanupMediaResources = useCallback(() => {
    if (maxDurationTimerRef.current) {
      clearTimeout(maxDurationTimerRef.current);
      maxDurationTimerRef.current = null;
    }
    if (speechRecognitionRef.current) {
      const rec = speechRecognitionRef.current;
      speechRecognitionRef.current = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        // Ignore if already stopped
      }
    }
    if (meterRafRef.current !== null) {
      cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }
    if (audioContextRef.current) {
      void audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setMicLevel(0);
  }, []);

  const uploadAudioForTranscription = useCallback(
    async (sessionId: number) => {
      if (sessionId !== dictationSessionIdRef.current) return;
      if (audioChunksRef.current.length === 0) return;

      const mime = audioMimeRef.current || "audio/webm";
      const blob = new Blob(audioChunksRef.current, { type: mime });
      if (blob.size < 1200) return;

      if (transcribeAbortRef.current) {
        transcribeAbortRef.current.abort();
      }

      const controller = new AbortController();
      transcribeAbortRef.current = controller;
      transcribeInFlightRef.current = true;
      setIsTranscribing(true);

      try {
        const ext = mime.includes("mp4")
          ? "m4a"
          : mime.includes("ogg")
            ? "ogg"
            : "webm";
        const form = new FormData();
        form.append("audio", blob, `dictation.${ext}`);

        const resp = await fetch("/api/dashboard/chat/transcribe", {
          method: "POST",
          body: form,
          signal: controller.signal,
        });

        if (sessionId !== dictationSessionIdRef.current) return;

        if (!resp.ok) {
          let msg = "Gagal mengubah suara menjadi teks. Coba ulangi.";
          try {
            const errJson = (await resp.json()) as { error?: string };
            if (errJson?.error) msg = errJson.error;
          } catch {
            // Ignore
          }
          setVoiceError(msg);
          return;
        }

        const data = (await resp.json()) as { transcript?: string };
        if (sessionId !== dictationSessionIdRef.current) return;

        const cleanText = (data.transcript ?? "").trim();
        if (cleanText) {
          usedVoiceRef.current = true;
          handlePromptChange(
            joinSpeechSegments(committedBaseRef.current, cleanText)
          );
          if (textareaRef.current) {
            textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
          }
        }
      } catch (err) {
        if (
          !controller.signal.aborted &&
          sessionId === dictationSessionIdRef.current
        ) {
          setVoiceError(
            err instanceof Error
              ? err.message
              : "Koneksi transkripsi suara terputus."
          );
        }
      } finally {
        if (transcribeAbortRef.current === controller) {
          transcribeAbortRef.current = null;
        }
        transcribeInFlightRef.current = false;
        if (sessionId === dictationSessionIdRef.current) {
          setIsTranscribing(false);
        }
      }
    },
    [handlePromptChange]
  );

  /**
   * Stops recording cleanly, turns off mic hardware, commits live browser speech
   * immediately when available, or performs a single bounded `/transcribe` call on Done.
   */
  const stopAndCommitListening = useCallback(() => {
    const activeSessionId = dictationSessionIdRef.current;
    isListeningRef.current = false;
    setIsListening(false);

    const hasNativeSpeech = nativeTranscriptRef.current.trim().length > 0;
    const recorder = mediaRecorderRef.current;
    mediaRecorderRef.current = null;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = () => {
        cleanupMediaResources();
        if (activeSessionId !== dictationSessionIdRef.current) return;
        if (hasNativeSpeech) {
          usedVoiceRef.current = true;
          handlePromptChange(
            joinSpeechSegments(
              committedBaseRef.current,
              nativeTranscriptRef.current
            )
          );
          return;
        }
        if (audioChunksRef.current.length > 0) {
          void uploadAudioForTranscription(activeSessionId);
        }
      };
      try {
        recorder.stop();
      } catch {
        cleanupMediaResources();
      }
    } else {
      cleanupMediaResources();
    }
  }, [cleanupMediaResources, handlePromptChange, uploadAudioForTranscription]);

  /**
   * Cancels microphone dictation IMMEDIATELY: aborts any active upload,
   * turns off microphone hardware without transcribing, and restores
   * the textarea to its exact pre-dictation content.
   */
  const cancelListening = useCallback(
    (restorePreDictationText = true) => {
      dictationSessionIdRef.current += 1;
      isListeningRef.current = false;
      setIsListening(false);
      setIsTranscribing(false);
      setVoiceError(null);
      usedVoiceRef.current = false;
      audioChunksRef.current = [];
      audioBytesTotalRef.current = 0;
      nativeTranscriptRef.current = "";
      speechEnergyDetectedRef.current = false;

      if (speechRecognitionRef.current) {
        const rec = speechRecognitionRef.current;
        speechRecognitionRef.current = null;
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        try {
          rec.abort();
        } catch {
          // Ignore abort errors
        }
      }

      if (transcribeAbortRef.current) {
        transcribeAbortRef.current.abort();
        transcribeAbortRef.current = null;
      }
      transcribeInFlightRef.current = false;

      const recorder = mediaRecorderRef.current;
      mediaRecorderRef.current = null;
      if (recorder) {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        if (recorder.state !== "inactive") {
          try {
            recorder.stop();
          } catch {
            // Ignore stop errors if already inactive
          }
        }
      }
      cleanupMediaResources();

      if (restorePreDictationText) {
        handlePromptChange(preDictationPromptRef.current);
      }
    },
    [cleanupMediaResources, handlePromptChange]
  );

  useEffect(() => {
    return () => {
      if (sendTimeoutRef.current) {
        clearTimeout(sendTimeoutRef.current);
      }
      cancelListening(false);
    };
  }, [cancelListening]);

  // Allow pressing Escape while dictating or transcribing to cancel cleanly
  useEffect(() => {
    if (!isListening && !isTranscribing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cancelListening(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cancelListening, isListening, isTranscribing]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollH = textareaRef.current.scrollHeight;
      const newHeight = Math.max(38, Math.min(scrollH, 152));
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, [promptText]);

  /**
   * Starts real-time, auto-language microphone dictation via `MediaRecorder` +
   * live RMS audio meter + incremental `/api/dashboard/chat/transcribe` streaming.
   * Works identically across Chrome, Edge, Brave, Firefox, and Safari in ALL languages.
   */
  const startListening = useCallback(async () => {
    if (disabled || isTranscribing || isListeningRef.current) return;

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setVoiceError(
        "Browser Anda belum mendukung akses mikrofon. Gunakan Chrome, Edge, Firefox, atau Safari terbaru."
      );
      return;
    }

    dictationSessionIdRef.current += 1;
    const mySessionId = dictationSessionIdRef.current;

    cleanupMediaResources();
    setVoiceError(null);
    preDictationPromptRef.current = latestPromptRef.current;
    committedBaseRef.current = latestPromptRef.current.trim();
    audioChunksRef.current = [];
    audioBytesTotalRef.current = 0;
    nativeTranscriptRef.current = "";
    speechEnergyDetectedRef.current = false;

    setIsListening(true);
    isListeningRef.current = true;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // If user clicked Cancel while the browser permission dialog was open, release immediately
      if (
        !isListeningRef.current ||
        mySessionId !== dictationSessionIdRef.current
      ) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      mediaStreamRef.current = stream;

      // Live audio RMS meter + speech-activity detector
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          audioContextRef.current = ctx;

          const dataArr = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            if (
              !isListeningRef.current ||
              mySessionId !== dictationSessionIdRef.current
            ) {
              return;
            }
            analyser.getByteTimeDomainData(dataArr);
            let sumSq = 0;
            for (let i = 0; i < dataArr.length; i++) {
              const norm = (dataArr[i] - 128) / 128;
              sumSq += norm * norm;
            }
            const rms = Math.sqrt(sumSq / dataArr.length);
            if (rms > 0.014) {
              speechEnergyDetectedRef.current = true;
            }
            setMicLevel(Math.min(1, rms * 5.8));
            meterRafRef.current = requestAnimationFrame(tick);
          };
          meterRafRef.current = requestAnimationFrame(tick);
        }
      } catch {
        // Optional progressive audio meter enhancement
      }

      const preferredMime = pickSupportedAudioMime();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      audioMimeRef.current = recorder.mimeType || preferredMime || "audio/webm";
      recorder.ondataavailable = (ev: BlobEvent) => {
        if (
          ev.data &&
          ev.data.size > 0 &&
          mySessionId === dictationSessionIdRef.current
        ) {
          audioChunksRef.current.push(ev.data);
          audioBytesTotalRef.current += ev.data.size;
          if (
            audioBytesTotalRef.current >= MAX_DICTATION_BYTES &&
            isListeningRef.current
          ) {
            stopAndCommitListening();
          }
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(800);

      // Zero-quota progressive browser SpeechRecognition for instant live preview;
      // falls back to a single final `/api/dashboard/chat/transcribe` call on Done.
      const SpeechCtor = getBrowserSpeechRecognitionCtor();
      if (SpeechCtor) {
        try {
          const recognition = new SpeechCtor();
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.onresult = (event: BrowserSpeechEvent) => {
            if (
              !isListeningRef.current ||
              mySessionId !== dictationSessionIdRef.current
            ) {
              return;
            }
            const parts: string[] = [];
            for (let i = 0; i < event.results.length; i++) {
              const res = event.results[i];
              const chunk = res?.[0]?.transcript?.trim();
              if (chunk) parts.push(chunk);
            }
            const combined = parts.join(" ").trim();
            if (combined) {
              nativeTranscriptRef.current = combined;
              usedVoiceRef.current = true;
              handlePromptChange(
                joinSpeechSegments(committedBaseRef.current, combined)
              );
              if (textareaRef.current) {
                textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
              }
            }
          };
          recognition.onerror = () => {
            // Silent fallback to single on-stop `/api/dashboard/chat/transcribe`
          };
          speechRecognitionRef.current = recognition;
          recognition.start();
        } catch {
          // Browser disallowed SpeechRecognition; MediaRecorder fallback handles Done
        }
      }

      maxDurationTimerRef.current = setTimeout(() => {
        if (
          isListeningRef.current &&
          mySessionId === dictationSessionIdRef.current
        ) {
          stopAndCommitListening();
        }
      }, MAX_DICTATION_DURATION_MS);
    } catch (err) {
      if (mySessionId !== dictationSessionIdRef.current) return;
      cleanupMediaResources();
      isListeningRef.current = false;
      setIsListening(false);
      const errName = err instanceof DOMException ? err.name : "";
      if (
        errName === "NotAllowedError" ||
        errName === "PermissionDeniedError"
      ) {
        setVoiceError(
          "Izin mikrofon ditolak browser. Klik ikon gembok di address bar lalu izinkan akses mikrofon."
        );
      } else if (errName === "NotFoundError") {
        setVoiceError(
          "Perangkat mikrofon tidak ditemukan. Pastikan mikrofon terhubung."
        );
      } else {
        setVoiceError("Tidak dapat mengakses mikrofon saat ini.");
      }
    }
  }, [
    cleanupMediaResources,
    disabled,
    handlePromptChange,
    isTranscribing,
    stopAndCommitListening,
  ]);

  const hasDraftText = promptText.trim().length > 0;
  const isTyping =
    promptText.length > 0 || isListening || isTranscribing || isSending;
  const showDockedShark = !showWelcome || isTyping;

  // Deterministic mascot state machine aligned with user & AI activity:
  // 1. AI thinking/generating -> "thinking"
  // 2. Mic active / transcribing -> "listening"
  // 3. Backend/chat error ("caution") stays visible even if failed draft is restored until edited
  // 4. User typing/writing a question -> "hello"
  // 5. Backend/parent celebration (e.g. "happy" on answer complete) -> mascotPoseOverride
  // 6. Voice permission/device error -> "caution"
  // 7. User actively focused/clicked input ready to write -> "hello"
  // 8. Quiet resting state -> "idle"
  const activeSharkPose: SharkPose = isSending
    ? "thinking"
    : isListening || isTranscribing
      ? "listening"
      : mascotPoseOverride === "caution"
        ? "caution"
        : hasDraftText
          ? "hello"
          : mascotPoseOverride
            ? mascotPoseOverride
            : voiceError
              ? "caution"
              : isInputEngaged
                ? "hello"
                : "idle";

  const handleSend = async () => {
    if (disabled || !promptText.trim() || isSending || isTranscribing) return;
    setIsInputEngaged(false);
    if (isListening) {
      // Stop hardware mic without discarding current text and immediately submit
      dictationSessionIdRef.current += 1;
      isListeningRef.current = false;
      setIsListening(false);
      const recorder = mediaRecorderRef.current;
      mediaRecorderRef.current = null;
      if (recorder) {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        if (recorder.state !== "inactive") {
          try {
            recorder.stop();
          } catch {
            // Ignore
          }
        }
      }
      cleanupMediaResources();
    }
    setVoiceError(null);

    const submitData: ChatSubmitData = {
      prompt: promptText.trim(),
      inputMode: usedVoiceRef.current ? "voice" : "text",
    };
    usedVoiceRef.current = false;

    if (onSubmit) {
      setInternalSending(true);
      try {
        await onSubmit(submitData);
      } finally {
        setInternalSending(false);
        if (!isControlledValue) setInternalPrompt("");
      }
    } else {
      setInternalSending(true);
      sendTimeoutRef.current = setTimeout(() => {
        setInternalSending(false);
        if (!isControlledValue) setInternalPrompt("");
        sendTimeoutRef.current = null;
      }, 1600);
    }
  };

  const handleCancelGeneration = () => {
    cancelListening(false);
    if (sendTimeoutRef.current) {
      clearTimeout(sendTimeoutRef.current);
      sendTimeoutRef.current = null;
    }
    setInternalSending(false);
    onCancel?.();
  };

  const canSubmit = !disabled && !isTranscribing && Boolean(promptText.trim());

  return (
    <LayoutGroup id={layoutGroupId}>
      <div
        className={`relative flex w-full flex-col items-center ${containerClassName}`}
      >
        {/* Persistent SR live status region */}
        <span className="sr-only" role="status" aria-live="polite">
          {isListening
            ? "Mikrofon aktif, sedang mendengarkan suara Anda"
            : isTranscribing
              ? "Sedang memproses transkripsi suara"
              : isSending
                ? "Agent sedang menganalisis pertanyaan Anda"
                : ""}
        </span>

        {/* Centered Welcome Hero (Empty State Only) */}
        <AnimatePresence initial={false}>
          {showWelcome && !isTyping && (
            <motion.div
              key="welcome-header"
              initial={{ opacity: 0, y: -8, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{
                opacity: 0,
                y: -8,
                height: 0,
                transition: { duration: 0.22 },
              }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="mb-4 flex w-full select-none flex-col items-center justify-center text-center sm:mb-5"
            >
              <motion.button
                type="button"
                layoutId="jovix-shark-mascot-container"
                onClick={() => sharkMascotRef.current?.triggerSpin()}
                onPointerEnter={() => sharkMascotRef.current?.triggerGreet()}
                aria-label="Agent Hammerhead Mascot — klik untuk berputar"
                className="mb-1.5 shrink-0 cursor-pointer border-0 bg-transparent p-0 focus-visible:rounded-3xl focus-visible:outline-2 focus-visible:outline-[var(--jv-primary)] sm:mb-2"
              >
                <span className="jv-chat-mascot-hero block">
                  <SharkMascotSvg
                    ref={sharkMascotRef}
                    pose={activeSharkPose}
                    variant="full"
                    trackCursor
                    className="relative z-10 h-44 w-44 sm:h-64 sm:w-64"
                  />
                </span>
              </motion.button>

              <div className="mx-auto max-w-lg px-2">
                <h2 className="text-balance text-[20px] font-bold leading-snug tracking-[-0.02em] text-[var(--jv-text,#18221E)] sm:text-[26px] sm:leading-[1.2]">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-1 text-xs font-medium leading-relaxed text-[var(--jv-muted,#4B5953)] sm:text-sm">
                    {subtitle}
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Slim Minimalist Composer — Larger Active Mascot Perched Cleanly Above & Outward Right */}
        <motion.div
          className={`pointer-events-none relative w-full ${
            showDockedShark ? "jv-chat-composer-docked" : ""
          }`}
          transition={{ type: "spring", stiffness: 300, damping: 26 }}
        >
          <div className="relative w-full">
            {showDockedShark && (
              <div className="pointer-events-none absolute bottom-[calc(100%+4px)] -right-1 z-10 sm:-right-8 lg:-right-14 xl:-right-20">
                <motion.button
                  type="button"
                  layoutId="jovix-shark-mascot-container"
                  transition={{ type: "spring", stiffness: 300, damping: 26 }}
                  onClick={() => sharkMascotRef.current?.triggerSpin()}
                  onPointerEnter={() => sharkMascotRef.current?.triggerGreet()}
                  aria-label="Agent Hammerhead Mascot — klik untuk berputar"
                  className="pointer-events-auto block cursor-pointer border-0 bg-transparent p-0 focus-visible:rounded-2xl focus-visible:outline-2 focus-visible:outline-[var(--jv-primary)]"
                >
                  <span className="jv-chat-mascot-perch block">
                    <SharkMascotSvg
                      ref={sharkMascotRef}
                      pose={activeSharkPose}
                      variant="full"
                      trackCursor
                      className="relative z-10 h-[116px] w-[116px] sm:h-[156px] sm:w-[156px] lg:h-[176px] lg:w-[176px] xl:h-[192px] xl:w-[192px]"
                    />
                  </span>
                </motion.button>
              </div>
            )}

            <div
              className={`jv-chat-composer pointer-events-auto relative z-20 flex w-full items-end gap-1.5 rounded-[22px] px-3 py-2 sm:gap-2 sm:px-4 sm:py-2.5 ${
                disabled ? "cursor-not-allowed opacity-60" : ""
              } ${className}`}
            >
            {/* Compact Auto-Resizing Textarea (16px on mobile prevents iOS Safari auto-zoom) */}
            <textarea
              ref={textareaRef}
              value={promptText}
              onFocus={() => setIsInputEngaged(true)}
              onClick={() => setIsInputEngaged(true)}
              onBlur={() => setIsInputEngaged(false)}
              onChange={(e) => {
                setIsInputEngaged(true);
                if (isListening) {
                  committedBaseRef.current = e.target.value;
                }
                handlePromptChange(e.target.value);
              }}
              disabled={disabled}
              rows={1}
              aria-label="Tanya Agent tentang bisnis Anda"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder={
                isListening
                  ? "Bicara dalam bahasa apa saja... suara otomatis menjadi teks"
                  : isTranscribing
                    ? "Menyempurnakan transkripsi suara..."
                    : isSending
                      ? "Agent sedang menganalisis..."
                      : placeholder
              }
              className="jv-scroll max-h-36 min-w-0 flex-1 resize-none overflow-y-auto bg-transparent py-1.5 pl-1 text-[16px] font-medium leading-snug text-[var(--jv-text,#18221E)] caret-[var(--jv-primary)] placeholder:text-[var(--jv-faint,#66756F)] focus:outline-none sm:text-[15px]"
              style={{ minHeight: "38px" }}
            />

            {/* Inline Voice Controls (Active: Wave + Cancel + Done | Idle: Mic) + Send */}
            <div className="flex shrink-0 items-center gap-1.5">
              <AnimatePresence mode="popLayout" initial={false}>
                {(isListening || isTranscribing) && enableVoice ? (
                  <motion.div
                    key="voice-active-controls"
                    initial={{ opacity: 0, scale: 0.92, x: 6 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.92, x: 6 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center gap-1.5"
                  >
                    {/* Live Voice-Reactive Waveform / Finalizing Spinner */}
                    <div
                      className="jv-chat-wave flex h-10 items-center gap-1 rounded-xl px-2.5 max-sm:h-11 max-sm:px-2"
                      aria-hidden="true"
                    >
                      {isTranscribing ? (
                        <Loader2
                          size={15}
                          className="animate-spin text-rose-600 dark:text-rose-300"
                        />
                      ) : (
                        [
                          { min: 4, max: 13, duration: 0.44, scale: 0.75 },
                          { min: 6, max: 18, duration: 0.54, scale: 1.0 },
                          { min: 8, max: 20, duration: 0.38, scale: 1.15 },
                          { min: 5, max: 15, duration: 0.48, scale: 0.9 },
                          { min: 4, max: 11, duration: 0.42, scale: 0.7 },
                        ].map((bar, i) => {
                          const liveH =
                            micLevel > 0.02
                              ? Math.max(
                                  bar.min,
                                  Math.min(
                                    bar.max,
                                    Math.round(
                                      bar.min +
                                        micLevel *
                                          (bar.max - bar.min) *
                                          bar.scale
                                    )
                                  )
                                )
                              : null;
                          return (
                            <motion.span
                              key={i}
                              className="w-1 rounded-full bg-rose-500"
                              animate={
                                liveH !== null
                                  ? { height: `${liveH}px`, opacity: 1 }
                                  : {
                                      height: [
                                        `${bar.min}px`,
                                        `${bar.max}px`,
                                        `${bar.min}px`,
                                      ],
                                      opacity: [0.68, 1, 0.68],
                                    }
                              }
                              transition={
                                liveH !== null
                                  ? { duration: 0.08 }
                                  : {
                                      duration: bar.duration,
                                      repeat: Infinity,
                                      ease: "easeInOut",
                                      delay: i * 0.08,
                                    }
                              }
                            />
                          );
                        })
                      )}
                    </div>

                    {/* Dedicated Cancel Microphone Button (Aborts recording & restores previous input) */}
                    <button
                      type="button"
                      onClick={() => cancelListening(true)}
                      disabled={disabled}
                      aria-label="Batalkan rekaman mikrofon"
                      title="Batalkan rekaman suara (Esc)"
                      className="jv-chat-mic-cancel inline-flex h-10 shrink-0 items-center justify-center gap-1 rounded-xl px-2.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50 max-sm:h-11 max-sm:w-11 max-sm:px-0"
                    >
                      <X size={15} strokeWidth={2.3} aria-hidden="true" />
                      <span className="hidden sm:inline">Batal</span>
                    </button>

                    {/* Done / Stop Microphone Button (Stops recording & keeps transcribed text) */}
                    {isListening && (
                      <button
                        type="button"
                        onClick={stopAndCommitListening}
                        disabled={disabled}
                        aria-label="Selesai merekam suara"
                        title="Selesai merekam & simpan teks"
                        className="jv-chat-mic-done inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl disabled:cursor-not-allowed disabled:opacity-50 max-sm:h-11 max-sm:w-11"
                      >
                        <Check size={16} strokeWidth={2.5} aria-hidden="true" />
                      </button>
                    )}
                  </motion.div>
                ) : (
                  enableVoice && (
                    <motion.button
                      key="voice-idle-mic"
                      type="button"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.14 }}
                      onClick={() => void startListening()}
                      disabled={disabled}
                      aria-pressed={false}
                      aria-label="Nyalakan mikrofon"
                      title="Nyalakan mikrofon (suara ke teks real-time)"
                      className="jv-chat-mic-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all disabled:cursor-not-allowed disabled:opacity-50 max-sm:h-11 max-sm:w-11"
                    >
                      <Mic size={17} aria-hidden="true" />
                    </motion.button>
                  )
                )}
              </AnimatePresence>

              <button
                type="button"
                onClick={
                  isSending ? handleCancelGeneration : () => void handleSend()
                }
                disabled={!isSending && !canSubmit}
                title={isSending ? "Batalkan analisis" : "Kirim pesan"}
                aria-label={isSending ? "Batalkan pesan" : "Kirim pesan"}
                className={`jv-chat-send-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all max-sm:h-11 max-sm:w-11 ${
                  isSending
                    ? "is-sending"
                    : canSubmit
                      ? "is-ready"
                      : "is-idle"
                }`}
              >
                {isSending ? (
                  <Brain
                    size={16}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <ArrowUp size={17} strokeWidth={2.4} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          </div>

          {/* Inline Voice Permission / Mic Error Banner */}
          <AnimatePresence>
            {voiceError && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                role="alert"
                className="pointer-events-auto mt-2 flex items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-800 dark:text-amber-200"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <AlertCircle
                    size={14}
                    className="shrink-0"
                    aria-hidden="true"
                  />
                  <span className="break-words">{voiceError}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setVoiceError(null)}
                  aria-label="Tutup peringatan mikrofon"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg hover:bg-amber-500/15"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </LayoutGroup>
  );
}

export default AiMascotInput;
