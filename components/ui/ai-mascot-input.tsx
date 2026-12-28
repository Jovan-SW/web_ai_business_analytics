"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUp,
  Brain,
  Loader2,
  Mic,
  Square,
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
const MAX_DICTATION_BYTES = 3_800_000; // Auto-stop safely below 4 MB server cap
const MIN_DICTATION_BYTES = 400;

function formatRecordingDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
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

function normalizeClientAudioMime(
  recorderMime: string,
  preferredMime: string
): string {
  const raw = (recorderMime || preferredMime || "audio/webm").trim();
  if (raw.toLowerCase().startsWith("video/")) {
    return `audio/${raw.slice(6)}`;
  }
  if (raw.toLowerCase().startsWith("audio/")) {
    return raw;
  }
  return preferredMime || "audio/webm";
}

export function AiMascotInput({
  onSubmit,
  onCancel,
  isProcessing: controlledProcessing,
  value: controlledValue,
  onChange: onControlledChange,
  mascotPoseOverride = null,
  disabled = false,
  placeholder = "Ask for strategy, forecasts, or use the mic...",
  title = "What can Agent help you analyze today?",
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
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isInputEngaged, setIsInputEngaged] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const visualizerCanvasRef = useRef<HTMLCanvasElement>(null);
  const sharkMascotRef = useRef<SharkMascotGsapHandle>(null);
  const sendTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Monotonic dictation session counter eliminates every Start / Stop race condition
  const dictationSessionIdRef = useRef(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const waveHistoryRef = useRef<number[]>([]);
  const maxDurationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordingTickRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transcribeAbortRef = useRef<AbortController | null>(null);

  const audioChunksRef = useRef<Blob[]>([]);
  const audioBytesTotalRef = useRef(0);
  const audioMimeRef = useRef<string>("audio/webm");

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
    if (recordingTickRef.current) {
      clearTimeout(recordingTickRef.current);
      recordingTickRef.current = null;
    }
    if (maxDurationTimerRef.current) {
      clearTimeout(maxDurationTimerRef.current);
      maxDurationTimerRef.current = null;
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
    waveHistoryRef.current = [];
    setRecordingSeconds(0);
  }, []);

  const dispatchPrompt = useCallback(
    async (cleanPrompt: string, inputMode: "text" | "voice") => {
      if (disabled || !cleanPrompt) return;
      setIsInputEngaged(false);
      setVoiceError(null);
      usedVoiceRef.current = false;

      const submitData: ChatSubmitData = {
        prompt: cleanPrompt,
        inputMode,
      };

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
    },
    [disabled, isControlledValue, onSubmit]
  );

  const uploadAudioForTranscription = useCallback(
    async (sessionId: number, chunks: Blob[], mime: string) => {
      if (sessionId !== dictationSessionIdRef.current) return;

      const blob = new Blob(chunks, { type: mime });
      if (chunks.length === 0 || blob.size < MIN_DICTATION_BYTES) {
        if (sessionId === dictationSessionIdRef.current) {
          setIsTranscribing(false);
          setVoiceError(
            "Recording was too short. Please speak a bit longer and try again."
          );
        }
        return;
      }

      if (transcribeAbortRef.current) {
        transcribeAbortRef.current.abort();
      }

      const controller = new AbortController();
      transcribeAbortRef.current = controller;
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
          let msg = "Couldn't convert speech to text. Please try again.";
          try {
            const errJson = (await resp.json()) as { error?: string };
            if (errJson?.error) msg = errJson.error;
          } catch {
            // Ignore non-JSON response
          }
          setVoiceError(msg);
          return;
        }

        const data = (await resp.json()) as {
          transcript?: string;
          detectedLanguage?: string | null;
        };
        if (sessionId !== dictationSessionIdRef.current) return;

        const cleanText = (data.transcript ?? "").trim();
        if (cleanText) {
          setVoiceError(null);
          usedVoiceRef.current = true;
          const mergedPrompt = joinSpeechSegments(
            committedBaseRef.current,
            cleanText
          );
          handlePromptChange(mergedPrompt);
          window.requestAnimationFrame(() => {
            const el = textareaRef.current;
            if (el) {
              el.focus();
              const end = mergedPrompt.length;
              try {
                el.setSelectionRange(end, end);
              } catch {
                // Ignore selection errors on unsupported elements
              }
              el.scrollTop = el.scrollHeight;
            }
          });
        } else {
          setVoiceError(
            "No speech detected. Please speak clearly and try again."
          );
        }
      } catch (err) {
        if (
          !controller.signal.aborted &&
          sessionId === dictationSessionIdRef.current
        ) {
          setVoiceError(
            err instanceof Error
              ? err.message
              : "Voice transcription connection dropped."
          );
        }
      } finally {
        if (transcribeAbortRef.current === controller) {
          transcribeAbortRef.current = null;
        }
        if (sessionId === dictationSessionIdRef.current) {
          setIsTranscribing(false);
        }
      }
    },
    [handlePromptChange]
  );

  /**
   * Stops voice recording, turns off the microphone immediately, and transcribes
   * the recorded audio into the composer input so the user can review and send.
   */
  const stopRecordingAndTranscribe = useCallback(() => {
    const activeSessionId = dictationSessionIdRef.current;
    isListeningRef.current = false;
    setIsListening(false);

    const recorder = mediaRecorderRef.current;
    mediaRecorderRef.current = null;
    if (recorder && recorder.state !== "inactive") {
      setIsTranscribing(true);
      const mimeSnapshot = audioMimeRef.current || "audio/webm";
      recorder.onstop = () => {
        const chunksSnapshot = audioChunksRef.current.slice();
        audioChunksRef.current = [];
        audioBytesTotalRef.current = 0;
        cleanupMediaResources();
        if (activeSessionId !== dictationSessionIdRef.current) return;
        void uploadAudioForTranscription(
          activeSessionId,
          chunksSnapshot,
          mimeSnapshot
        );
      };
      try {
        recorder.stop();
      } catch {
        cleanupMediaResources();
        if (activeSessionId === dictationSessionIdRef.current) {
          setIsTranscribing(false);
        }
      }
    } else {
      cleanupMediaResources();
    }
  }, [cleanupMediaResources, uploadAudioForTranscription]);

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

      if (transcribeAbortRef.current) {
        transcribeAbortRef.current.abort();
        transcribeAbortRef.current = null;
      }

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
    if (!isListening && !isTranscribing && textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollH = textareaRef.current.scrollHeight;
      const newHeight = Math.max(38, Math.min(scrollH, 152));
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, [promptText, isListening, isTranscribing]);

  /**
   * Starts voice recording via `MediaRecorder` + live audio level meter & timer.
   * When the user clicks Stop, the complete recording is sent once to
   * `/api/dashboard/chat/transcribe` (any-language verbatim ASR) and placed
   * directly into the input box so the user can review and send.
   */
  const startListening = useCallback(async () => {
    if (disabled || isTranscribing || isListeningRef.current) return;

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setVoiceError(
        "Your browser doesn't support microphone access. Try the latest Chrome, Edge, Firefox, or Safari."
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
    setRecordingSeconds(0);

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

      // If user clicked Cancel or Stop while permission prompt was open, release immediately
      if (
        !isListeningRef.current ||
        mySessionId !== dictationSessionIdRef.current
      ) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      mediaStreamRef.current = stream;

      // Real-time 60fps Canvas Audio Visualizer (zero React re-renders per frame)
      waveHistoryRef.current = [];
      let analyser: AnalyserNode | null = null;
      let timeData: Uint8Array<ArrayBuffer> | null = null;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const source = ctx.createMediaStreamSource(stream);
          analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.72;
          source.connect(analyser);
          audioContextRef.current = ctx;
          timeData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        }
      } catch {
        // Fallback gentle ambient wave if AudioContext is unavailable
      }

      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let lastSampleMs = 0;
      let smoothAmp = 0.08;

      const drawVisualizer = (nowMs: number) => {
        if (
          !isListeningRef.current ||
          mySessionId !== dictationSessionIdRef.current
        ) {
          return;
        }

        let liveAmp = 0.14;
        if (analyser && timeData) {
          analyser.getByteTimeDomainData(timeData);
          let sumSq = 0;
          for (let i = 0; i < timeData.length; i++) {
            const norm = (timeData[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / timeData.length);
          // Perceptual curve makes both quiet laptop mics and loud voices expressive
          liveAmp = Math.min(1, Math.pow(Math.min(1, rms * 6.4), 0.75));
        } else {
          liveAmp = 0.18 + Math.abs(Math.sin(nowMs / 320)) * 0.22;
        }

        smoothAmp = smoothAmp * 0.62 + liveAmp * 0.38;

        const canvas = visualizerCanvasRef.current;
        if (canvas) {
          const rect = canvas.getBoundingClientRect();
          const cssW = Math.max(1, Math.round(rect.width));
          const cssH = Math.max(1, Math.round(rect.height));
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const targetW = Math.round(cssW * dpr);
          const targetH = Math.round(cssH * dpr);
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }

          const g = canvas.getContext("2d");
          if (g) {
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.clearRect(0, 0, cssW, cssH);

            const barWidth = 3;
            const barGap = 3.5;
            const step = barWidth + barGap;
            const slotCount = Math.max(8, Math.floor((cssW - 2) / step));

            // Push a new rolling bar sample every ~42ms (Voice Memos / ChatGPT cadence)
            if (!reducedMotion && nowMs - lastSampleMs >= 42) {
              lastSampleMs = nowMs;
              const history = waveHistoryRef.current;
              history.push(Math.max(0.06, smoothAmp));
              if (history.length > slotCount) {
                history.splice(0, history.length - slotCount);
              }
            }

            const history = waveHistoryRef.current;
            const midY = cssH / 2;
            const maxBarH = Math.max(10, cssH - 8);
            const minBarH = 3;
            const startX = cssW - slotCount * step + barGap * 0.5;

            for (let i = 0; i < slotCount; i++) {
              const historyIdx = history.length - slotCount + i;
              const amp = reducedMotion
                ? 0.18 + smoothAmp * 0.45
                : historyIdx >= 0
                  ? history[historyIdx]
                  : 0.05;

              const barH = Math.max(minBarH, Math.min(maxBarH, minBarH + amp * (maxBarH - minBarH)));
              const x = startX + i * step;
              const y = midY - barH / 2;
              const radius = barWidth / 2;

              // Subtle edge feathering on the far left for smooth rolling exit
              const edgeFade = Math.min(1, (i + 1) / 4);
              const isSpoken = historyIdx >= 0 && amp > 0.11;
              const alpha = (isSpoken ? 0.42 + amp * 0.56 : 0.22) * edgeFade;

              g.fillStyle = `rgba(225, 29, 72, ${alpha.toFixed(3)})`;
              g.beginPath();
              if (typeof g.roundRect === "function") {
                g.roundRect(x, y, barWidth, barH, radius);
              } else {
                g.rect(x, y, barWidth, barH);
              }
              g.fill();
            }
          }
        }

        meterRafRef.current = requestAnimationFrame(drawVisualizer);
      };
      meterRafRef.current = requestAnimationFrame(drawVisualizer);

      const preferredMime = pickSupportedAudioMime();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      audioMimeRef.current = normalizeClientAudioMime(
        recorder.mimeType,
        preferredMime
      );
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
            stopRecordingAndTranscribe();
          }
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);

      // Sequential 1s elapsed timer (stops cleanly on Stop/Cancel/unmount)
      const startedAt = Date.now();
      const scheduleElapsedTick = () => {
        if (
          !isListeningRef.current ||
          mySessionId !== dictationSessionIdRef.current
        ) {
          return;
        }
        recordingTickRef.current = setTimeout(() => {
          recordingTickRef.current = null;
          if (
            !isListeningRef.current ||
            mySessionId !== dictationSessionIdRef.current
          ) {
            return;
          }
          setRecordingSeconds(Math.floor((Date.now() - startedAt) / 1000));
          scheduleElapsedTick();
        }, 1000);
      };
      scheduleElapsedTick();

      maxDurationTimerRef.current = setTimeout(() => {
        if (
          isListeningRef.current &&
          mySessionId === dictationSessionIdRef.current
        ) {
          stopRecordingAndTranscribe();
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
          "Microphone permission was blocked. Click the lock icon in your address bar to allow microphone access."
        );
      } else if (errName === "NotFoundError") {
        setVoiceError(
          "No microphone detected. Make sure a microphone is connected."
        );
      } else {
        setVoiceError("Unable to access your microphone right now.");
      }
    }
  }, [
    cleanupMediaResources,
    disabled,
    isTranscribing,
    stopRecordingAndTranscribe,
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
    if (disabled || isSending || isListening || isTranscribing) return;
    if (!promptText.trim()) return;
    await dispatchPrompt(
      promptText.trim(),
      usedVoiceRef.current ? "voice" : "text"
    );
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

  const canSubmit =
    !disabled &&
    !isListening &&
    !isTranscribing &&
    Boolean(promptText.trim());

  return (
    <LayoutGroup id={layoutGroupId}>
      <div
        className={`relative flex w-full flex-col items-center ${containerClassName}`}
      >
        {/* Persistent SR live status region */}
        <span className="sr-only" role="status" aria-live="polite">
          {isListening
            ? "Microphone active, listening to your voice"
            : isTranscribing
              ? "Processing voice transcription"
              : isSending
                ? "Agent is analyzing your question"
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
                aria-label="Agent Hammerhead Mascot — click to spin"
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
                  aria-label="Agent Hammerhead Mascot — click to spin"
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
            {/* Left Surface: Transforms smoothly into Full-Width Audio Visualizer while recording */}
            {isListening ? (
              <div
                className="flex h-[38px] min-w-0 flex-1 items-center gap-2.5 pl-1 pr-1.5"
                role="status"
                aria-label={`Recording audio, ${formatRecordingDuration(recordingSeconds)} elapsed`}
              >
                <span className="inline-flex shrink-0 items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.65)] motion-safe:animate-pulse" />
                  <span className="font-mono text-xs font-semibold tabular-nums text-rose-600 dark:text-rose-300">
                    {formatRecordingDuration(recordingSeconds)}
                  </span>
                </span>
                <canvas
                  ref={visualizerCanvasRef}
                  aria-hidden="true"
                  className="h-[34px] min-w-0 flex-1"
                />
              </div>
            ) : isTranscribing ? (
              <div
                className="flex h-[38px] min-w-0 flex-1 items-center gap-2.5 pl-1.5 text-sm font-medium text-[var(--jv-muted,#4B5953)]"
                role="status"
                aria-label="Converting voice to text"
              >
                <Loader2
                  size={16}
                  className="shrink-0 animate-spin text-[var(--jv-primary)] motion-reduce:animate-none"
                  aria-hidden="true"
                />
                <span className="truncate">Converting voice to text...</span>
              </div>
            ) : (
              /* Compact Auto-Resizing Textarea (16px on mobile prevents iOS Safari auto-zoom) */
              <textarea
                ref={textareaRef}
                value={promptText}
                onFocus={() => setIsInputEngaged(true)}
                onClick={() => setIsInputEngaged(true)}
                onBlur={() => setIsInputEngaged(false)}
                onChange={(e) => {
                  setIsInputEngaged(true);
                  handlePromptChange(e.target.value);
                }}
                disabled={disabled}
                rows={1}
                aria-label="Ask Agent about your business"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
                placeholder={isSending ? "Agent is analyzing..." : placeholder}
                className="jv-scroll max-h-36 min-w-0 flex-1 resize-none overflow-y-auto bg-transparent py-1.5 pl-1 text-[16px] font-medium leading-snug text-[var(--jv-text,#18221E)] caret-[var(--jv-primary)] placeholder:text-[var(--jv-faint,#66756F)] focus:outline-none sm:text-[15px]"
                style={{ minHeight: "38px" }}
              />
            )}

            {/* Inline Voice Control (Recording: Stop only | Idle: Mic) + Send */}
            <div className="flex shrink-0 items-center gap-1.5">
              <AnimatePresence mode="popLayout" initial={false}>
                {isListening && enableVoice ? (
                  <motion.button
                    key="voice-stop-btn"
                    type="button"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    onClick={stopRecordingAndTranscribe}
                    disabled={disabled}
                    aria-label="Stop recording"
                    title="Stop recording & convert to text"
                    className="jv-chat-mic-btn is-listening inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 max-sm:h-11 max-sm:w-11 max-sm:px-0"
                  >
                    <Square
                      size={12}
                      className="fill-current"
                      aria-hidden="true"
                    />
                    <span className="hidden sm:inline">Stop</span>
                  </motion.button>
                ) : (
                  !isTranscribing &&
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
                      aria-label="Start voice recording"
                      title="Record voice (auto-detects any language)"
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
                title={isSending ? "Stop analysis" : "Send message"}
                aria-label={isSending ? "Stop response" : "Send message"}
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
                  aria-label="Dismiss microphone notice"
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
