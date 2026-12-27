"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  ArrowUp,
  Brain,
  Check,
  ChevronDown,
  FileText,
  Globe,
  Image as ImageIcon,
  Mic,
  MicOff,
  Paperclip,
  X,
} from "lucide-react";
import { SharkMascotSvg } from "@/components/dashboard/copilot/SharkMascotSvg";
import type { SharkPose } from "@/components/dashboard/copilot/shark-mascot-types";
import type { SharkMascotGsapHandle } from "@/components/dashboard/copilot/useSharkMascotGsap";

export const OpenAiIcon = ({
  size = 16,
  className = "",
}: {
  size?: number;
  className?: string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" />
  </svg>
);

export const AnthropicIcon = ({
  size = 16,
  className = "",
}: {
  size?: number;
  className?: string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M17.3041 3.541h-3.6718l6.696 16.918H24Zm-10.6082 0L0 20.459h3.7442l1.3693-3.5527h7.0052l1.3693 3.5528h3.7442L10.5363 3.5409Zm-.3712 10.2232 2.2914-5.9456 2.2914 5.9456Z" />
  </svg>
);

export const GeminiIcon = ({
  size = 16,
  className = "",
}: {
  size?: number;
  className?: string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81" />
  </svg>
);

export const MistralIcon = ({
  size = 16,
  className = "",
}: {
  size?: number;
  className?: string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M17.143 3.429v3.428h-3.429v3.429h-3.428V6.857H6.857V3.43H3.43v13.714H0v3.428h10.286v-3.428H6.857v-3.429h3.429v3.429h3.429v-3.429h3.428v3.429h-3.428v3.428H24v-3.428h-3.43V3.429z" />
  </svg>
);

export interface ReasoningLevel {
  id: string;
  label: string;
  desc: string;
  multiplier: number;
}

export interface AIModel {
  id: string;
  name: string;
  provider: string;
  tag?: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badgeColor: string;
  accentColor: string;
  reasoningTitle: string;
  defaultLevel: string;
  levels: ReasoningLevel[];
}

export interface AttachedFile {
  name: string;
  isImage: boolean;
  file?: File;
}

export interface ChatSubmitData {
  prompt: string;
  model: AIModel;
  effort: string;
  useWebSearch: boolean;
  attachedFile: AttachedFile | null;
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
  /** Whether to show the welcome banner with large greeting Shark */
  showWelcome?: boolean;
  /** Available AI models */
  models?: AIModel[];
  /** Default selected model ID */
  defaultModelId?: string;
  /** Toggle voice input */
  enableVoice?: boolean;
  /** Toggle live web search */
  enableWebSearch?: boolean;
  /** Toggle file attachments */
  enableAttachments?: boolean;
  /** Extra CSS classes for the inner input card */
  className?: string;
  /** Extra CSS classes for the outer wrapper */
  containerClassName?: string;
}

export const DEFAULT_AI_MODELS: AIModel[] = [
  {
    id: "gemini-2-5-flash",
    name: "Gemini 2.5 Flash",
    provider: "Google",
    tag: "Balanced",
    icon: GeminiIcon,
    badgeColor: "text-sky-500",
    accentColor: "#0ea5e9",
    reasoningTitle: "Analysis depth",
    defaultLevel: "medium",
    levels: [
      {
        id: "low",
        label: "Fast",
        desc: "Low-latency answers for quick KPI checks",
        multiplier: 1.4,
      },
      {
        id: "medium",
        label: "Balanced",
        desc: "Quota-efficient business strategy & trend reasoning",
        multiplier: 2.1,
      },
      {
        id: "high",
        label: "Deep",
        desc: "Extended multi-period forecast & scenario synthesis",
        multiplier: 3.0,
      },
    ],
  },
  {
    id: "gemini-2-5-pro",
    name: "Gemini 2.5 Pro",
    provider: "Google",
    tag: "Deep Dive",
    icon: GeminiIcon,
    badgeColor: "text-teal-500",
    accentColor: "#14b8a6",
    reasoningTitle: "Thinking budget",
    defaultLevel: "high",
    levels: [
      {
        id: "medium",
        label: "Balanced",
        desc: "Structured financial diagnosis across documents",
        multiplier: 2.2,
      },
      {
        id: "high",
        label: "Deep",
        desc: "Exhaustive cross-statement strategy & forecast modeling",
        multiplier: 3.2,
      },
    ],
  },
  {
    id: "gpt-5-mini",
    name: "GPT-5 Mini",
    provider: "OpenAI",
    tag: "Reasoning",
    icon: OpenAiIcon,
    badgeColor: "text-emerald-500",
    accentColor: "#10b981",
    reasoningTitle: "Reasoning effort",
    defaultLevel: "medium",
    levels: [
      {
        id: "low",
        label: "Low",
        desc: "Crisp executive summaries with fast turnaround",
        multiplier: 1.5,
      },
      {
        id: "medium",
        label: "Medium",
        desc: "Balanced step-by-step financial reasoning",
        multiplier: 2.3,
      },
      {
        id: "high",
        label: "High",
        desc: "Thorough cashflow & sensitivity checks",
        multiplier: 3.2,
      },
    ],
  },
  {
    id: "claude-sonnet",
    name: "Claude Sonnet",
    provider: "Anthropic",
    tag: "Advisory",
    icon: AnthropicIcon,
    badgeColor: "text-amber-500",
    accentColor: "#d97706",
    reasoningTitle: "Advisory mode",
    defaultLevel: "medium",
    levels: [
      {
        id: "medium",
        label: "Standard",
        desc: "Clear boardroom-ready strategic recommendations",
        multiplier: 2.2,
      },
      {
        id: "high",
        label: "Deep",
        desc: "Comprehensive SWOT, risk & action-plan drafting",
        multiplier: 3.1,
      },
    ],
  },
];

interface ISpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface ISpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: ISpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => ISpeechRecognitionInstance;

const VOICE_DEMO_PROMPTS = [
  "Strategi apa yang paling efektif untuk menaikkan profit margin bulan depan?",
  "Bagaimana prediksi tren pendapatan bisnis saya dalam 3 bulan ke depan?",
  "Pos pengeluaran mana yang paling perlu dioptimalkan berdasarkan laporan terakhir?",
  "Apa risiko cashflow terbesar yang perlu saya waspadai kuartal ini?",
] as const;

export function AiMascotInput({
  onSubmit,
  onCancel,
  isProcessing: controlledProcessing,
  value: controlledValue,
  onChange: onControlledChange,
  mascotPoseOverride = null,
  disabled = false,
  placeholder = "Tanya strategi, prediksi bisnis, atau klik mikrofon untuk bicara...",
  title = "Ada yang bisa Jovix bantu analisis hari ini?",
  subtitle = "Tanyakan strategi pertumbuhan, prediksi tren, atau unggah dokumen bisnis Anda",
  showWelcome = true,
  models = DEFAULT_AI_MODELS,
  defaultModelId = "gemini-2-5-flash",
  enableVoice = true,
  enableWebSearch = true,
  enableAttachments = true,
  className = "",
  containerClassName = "",
}: AiMascotInputProps) {
  const layoutGroupId = useId();
  const [internalPrompt, setInternalPrompt] = useState("");
  const [internalSending, setInternalSending] = useState(false);
  const [useWebSearch, setUseWebSearch] = useState(false);

  const isControlledValue = controlledValue !== undefined;
  const promptText = isControlledValue ? controlledValue : internalPrompt;

  const handlePromptChange = useCallback(
    (val: string) => {
      if (onControlledChange) onControlledChange(val);
      if (!isControlledValue) setInternalPrompt(val);
    },
    [isControlledValue, onControlledChange]
  );

  const initialModel =
    models.find((m) => m.id === defaultModelId) ||
    models[0] ||
    DEFAULT_AI_MODELS[0];
  const [selectedModel, setSelectedModel] = useState<AIModel>(initialModel);
  const [modelEfforts, setModelEfforts] = useState<Record<string, string>>(
    () => {
      const initialMap: Record<string, string> = {};
      models.forEach((m) => {
        initialMap[m.id] = m.defaultLevel;
      });
      return initialMap;
    }
  );

  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [attachedFile, setAttachedFile] = useState<AttachedFile | null>(null);
  const [voiceSampleIndex, setVoiceSampleIndex] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modelMenuRef = useRef<HTMLDivElement>(null);
  const sharkMascotRef = useRef<SharkMascotGsapHandle | null>(null);
  const sendTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recognitionRef = useRef<ISpeechRecognitionInstance | null>(null);
  const isListeningRef = useRef(false);
  const hasReceivedSpeechRef = useRef(false);
  const basePromptRef = useRef("");
  const simIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isSending =
    controlledProcessing !== undefined ? controlledProcessing : internalSending;

  const stopListening = useCallback(() => {
    isListeningRef.current = false;
    setIsListening(false);
    if (simIntervalRef.current) {
      clearInterval(simIntervalRef.current);
      simIntervalRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if already stopped
      }
      recognitionRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (sendTimeoutRef.current) {
        clearTimeout(sendTimeoutRef.current);
      }
      stopListening();
    };
  }, [stopListening]);

  useEffect(() => {
    if (!isModelMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        modelMenuRef.current &&
        !modelMenuRef.current.contains(e.target as Node)
      ) {
        setIsModelMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsModelMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModelMenuOpen]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollH = textareaRef.current.scrollHeight;
      const newHeight = Math.max(54, Math.min(scrollH, 240));
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, [promptText]);

  const runSimulatedSpeech = () => {
    if (disabled) return;
    if (simIntervalRef.current) {
      clearInterval(simIntervalRef.current);
      simIntervalRef.current = null;
    }

    setIsListening(true);
    isListeningRef.current = true;

    const sentence =
      VOICE_DEMO_PROMPTS[voiceSampleIndex % VOICE_DEMO_PROMPTS.length];
    setVoiceSampleIndex((idx) => (idx + 1) % VOICE_DEMO_PROMPTS.length);
    const words = sentence.split(" ");
    let currentIdx = 0;

    const baseText = promptText ? `${promptText.trim()} ` : "";

    simIntervalRef.current = setInterval(() => {
      if (!isListeningRef.current || currentIdx >= words.length) {
        if (simIntervalRef.current) {
          clearInterval(simIntervalRef.current);
          simIntervalRef.current = null;
        }
        setIsListening(false);
        isListeningRef.current = false;
        return;
      }
      currentIdx += 1;
      const currentText = words.slice(0, currentIdx).join(" ");
      handlePromptChange(baseText + currentText);
    }, 180);
  };

  const startListening = () => {
    if (disabled) return;
    hasReceivedSpeechRef.current = false;

    const windowWithSpeech =
      typeof window !== "undefined"
        ? (window as unknown as {
            SpeechRecognition?: SpeechRecognitionConstructor;
            webkitSpeechRecognition?: SpeechRecognitionConstructor;
          })
        : {};

    const SpeechRecognitionClass =
      windowWithSpeech.SpeechRecognition ||
      windowWithSpeech.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      runSimulatedSpeech();
      return;
    }

    setIsListening(true);
    isListeningRef.current = true;
    basePromptRef.current = promptText ? `${promptText.trim()} ` : "";

    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
        recognitionRef.current = null;
      }

      const recognition = new SpeechRecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang =
        typeof navigator !== "undefined" && navigator.language
          ? navigator.language
          : "id-ID";

      recognition.onstart = () => {
        setIsListening(true);
        isListeningRef.current = true;
      };

      recognition.onresult = (event: ISpeechRecognitionEvent) => {
        hasReceivedSpeechRef.current = true;
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          const item = event.results[i];
          if (item && item[0]) {
            transcript += item[0].transcript;
          }
        }
        if (transcript) {
          handlePromptChange(basePromptRef.current + transcript);
        }
      };

      recognition.onerror = (event: { error: string }) => {
        if (event.error === "no-speech") return;
        if (!hasReceivedSpeechRef.current) {
          try {
            recognition.stop();
          } catch {
            // Ignore
          }
          recognitionRef.current = null;
          runSimulatedSpeech();
        } else {
          stopListening();
        }
      };

      recognition.onend = () => {
        if (isListeningRef.current && hasReceivedSpeechRef.current) {
          try {
            recognition.start();
          } catch {
            stopListening();
          }
        } else if (isListeningRef.current) {
          stopListening();
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      runSimulatedSpeech();
    }
  };

  const toggleListening = () => {
    if (disabled) return;
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    const file = e.target.files?.[0];
    if (file) {
      setAttachedFile({
        name: file.name,
        isImage: file.type.startsWith("image/"),
        file,
      });
    }
    e.target.value = "";
  };

  const isTyping =
    promptText.length > 0 ||
    attachedFile !== null ||
    isListening ||
    isSending;

  const showDockedShark = !showWelcome || isTyping;

  const activeSharkPose: SharkPose = isSending
    ? "thinking"
    : isListening
      ? "listening"
      : mascotPoseOverride
        ? mascotPoseOverride
        : showWelcome && !isTyping
          ? "hello"
          : "idle";

  const currentEffortId =
    modelEfforts[selectedModel.id] || selectedModel.defaultLevel;
  const currentEffortObj =
    selectedModel.levels.find((l) => l.id === currentEffortId) ||
    selectedModel.levels[0];

  const handleSelectEffort = (levelId: string) => {
    setModelEfforts((prev) => ({
      ...prev,
      [selectedModel.id]: levelId,
    }));
  };

  const handleSend = async () => {
    if (disabled || (!promptText.trim() && !attachedFile) || isSending) return;
    stopListening();
    setIsModelMenuOpen(false);

    const submitData: ChatSubmitData = {
      prompt: promptText.trim(),
      model: selectedModel,
      effort: currentEffortId,
      useWebSearch,
      attachedFile,
    };

    if (onSubmit) {
      setInternalSending(true);
      try {
        await onSubmit(submitData);
      } finally {
        setInternalSending(false);
        if (!isControlledValue) setInternalPrompt("");
        setAttachedFile(null);
      }
    } else {
      setInternalSending(true);
      const multiplier = currentEffortObj?.multiplier || 2.1;
      const baseDuration = Math.round(multiplier * 1000);
      const finalDuration = useWebSearch ? baseDuration + 700 : baseDuration;

      sendTimeoutRef.current = setTimeout(() => {
        setInternalSending(false);
        if (!isControlledValue) setInternalPrompt("");
        setAttachedFile(null);
        sendTimeoutRef.current = null;
      }, finalDuration);
    }
  };

  const handleCancel = () => {
    stopListening();
    if (sendTimeoutRef.current) {
      clearTimeout(sendTimeoutRef.current);
      sendTimeoutRef.current = null;
    }
    setInternalSending(false);
    onCancel?.();
  };

  const canSubmit = !disabled && (Boolean(promptText.trim()) || Boolean(attachedFile));

  return (
    <LayoutGroup id={layoutGroupId}>
    <div
      className={`relative flex w-full flex-col items-center ${containerClassName}`}
    >
      {/* Persistent SR live status region */}
      <span className="sr-only" role="status" aria-live="polite">
        {isListening
          ? "Voice dictation active"
          : isSending
            ? "Jovix AI is analyzing your question"
            : ""}
      </span>

      {/* Welcome Hero Header with Greeting Hammerhead Shark */}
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
            className="mb-3 flex w-full select-none flex-col items-center justify-center gap-3 text-center sm:mb-4 sm:flex-row sm:justify-start sm:gap-5 sm:text-left"
          >
            <motion.button
              type="button"
              layoutId="jovix-shark-mascot-container"
              onClick={() => sharkMascotRef.current?.triggerSpin()}
              onPointerEnter={() => sharkMascotRef.current?.triggerGreet()}
              aria-label="Jovix AI Hammerhead Mascot"
              className="jv-chat-mascot-hero shrink-0 cursor-pointer border-0 bg-transparent p-0 focus-visible:rounded-2xl focus-visible:outline-2 focus-visible:outline-[var(--jv-primary)]"
            >
              <SharkMascotSvg
                ref={sharkMascotRef}
                pose={activeSharkPose}
                variant="full"
                trackCursor
                className="h-32 w-32 sm:h-36 sm:w-36"
              />
            </motion.button>

            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--jv-text,#18221E)] sm:text-[28px] sm:leading-[1.18]">
                {title}
              </h2>
              {subtitle && (
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-[var(--jv-muted,#4B5953)]">
                  {subtitle}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Composer Container with Smooth Top-Right Perched Hammerhead Shark */}
      <motion.div
        className="relative w-full"
        animate={{ paddingTop: showDockedShark ? 84 : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
      >
        {showDockedShark && (
          <motion.button
            type="button"
            layoutId="jovix-shark-mascot-container"
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            onClick={() => sharkMascotRef.current?.triggerSpin()}
            onPointerEnter={() => sharkMascotRef.current?.triggerGreet()}
            aria-label="Jovix AI Hammerhead Mascot"
            className="jv-chat-mascot-perch absolute right-3 top-0 z-20 cursor-pointer border-0 bg-transparent p-0 sm:right-5"
          >
            <SharkMascotSvg
              ref={sharkMascotRef}
              pose={activeSharkPose}
              variant="full"
              trackCursor
              className="h-[104px] w-[104px] sm:h-[112px] sm:w-[112px]"
            />
          </motion.button>
        )}

        <div
          className={`jv-chat-composer relative z-10 w-full rounded-[26px] p-4 sm:p-5 ${
            disabled ? "cursor-not-allowed opacity-60" : ""
          } ${className}`}
        >
          {/* Attached File Chip */}
          <AnimatePresence>
            {attachedFile && (
              <motion.div
                initial={{ opacity: 0, y: -4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.96 }}
                className="jv-chat-attachment mb-2.5 inline-flex max-w-full items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold"
              >
                {attachedFile.isImage ? (
                  <ImageIcon
                    size={15}
                    className="shrink-0 text-[var(--jv-primary)]"
                    aria-hidden="true"
                  />
                ) : (
                  <FileText
                    size={15}
                    className="shrink-0 text-[var(--jv-primary)]"
                    aria-hidden="true"
                  />
                )}
                <span className="max-w-[180px] truncate sm:max-w-[260px]">
                  {attachedFile.name}
                </span>
                <button
                  type="button"
                  onClick={() => setAttachedFile(null)}
                  disabled={disabled}
                  aria-label="Remove attachment"
                  className="ml-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--jv-muted)] transition-colors hover:bg-[var(--jv-well)] hover:text-[var(--jv-down)]"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Auto-Resizing Prompt Textarea */}
          <div className="relative w-full">
            <textarea
              ref={textareaRef}
              value={promptText}
              onChange={(e) => handlePromptChange(e.target.value)}
              disabled={disabled}
              rows={1}
              aria-label="Ask Jovix AI about your business"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder={
                isListening
                  ? "Mendengarkan suara Anda... Silakan berbicara"
                  : isSending
                    ? useWebSearch
                      ? "Menelusuri referensi pasar dan menganalisis data..."
                      : "Jovix sedang menganalisis pertanyaan bisnis Anda..."
                    : placeholder
              }
              className="jv-scroll max-h-60 w-full resize-none overflow-y-auto bg-transparent text-[15.5px] font-medium leading-relaxed text-[var(--jv-text,#18221E)] placeholder:text-[var(--jv-faint,#66756F)] focus:outline-none"
              style={{ minHeight: "54px" }}
            />
          </div>

          {/* Bottom Toolbar */}
          <div className="mt-2 flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--jv-line,rgba(24,34,30,.09))] pt-3 sm:flex-nowrap">
            {/* Left Controls: Model Picker, Attach, Search */}
            <div className="relative flex min-w-0 flex-wrap items-center gap-1.5 sm:flex-nowrap sm:gap-2">
              <div ref={modelMenuRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModelMenuOpen((prev) => !prev)}
                  disabled={disabled}
                  aria-haspopup="menu"
                  aria-expanded={isModelMenuOpen}
                  className="jv-chat-tool-btn jv-chat-model-btn inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50 max-sm:min-h-11"
                >
                  <selectedModel.icon
                    size={14}
                    className={`${selectedModel.badgeColor} shrink-0`}
                  />
                  <span className="max-w-[104px] truncate sm:max-w-[138px]">
                    {selectedModel.name}
                  </span>
                  <span className="jv-chat-effort-badge rounded-md px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider">
                    {currentEffortObj.label}
                  </span>
                  <ChevronDown
                    size={13}
                    className={`shrink-0 text-[var(--jv-faint)] transition-transform ${
                      isModelMenuOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {isModelMenuOpen && !disabled && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="jv-chat-popover absolute bottom-full left-0 z-30 mb-2.5 w-[min(312px,calc(100vw-44px))] rounded-2xl p-2.5"
                    >
                      <div className="flex items-center justify-between px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--jv-faint)]">
                        <span>Jovix AI Models</span>
                        <span>Quota Smart</span>
                      </div>

                      <div className="mt-0.5 space-y-0.5">
                        {models.map((model) => {
                          const isSelected = selectedModel.id === model.id;
                          const Icon = model.icon;
                          const modelEffort =
                            modelEfforts[model.id] || model.defaultLevel;
                          return (
                            <button
                              key={model.id}
                              type="button"
                              role="menuitemradio"
                              aria-checked={isSelected}
                              onClick={() => setSelectedModel(model)}
                              className={`jv-chat-model-item flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                                isSelected ? "is-selected" : ""
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <Icon
                                  size={16}
                                  className={`${model.badgeColor} shrink-0`}
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 leading-tight">
                                    <span className="truncate font-semibold">
                                      {model.name}
                                    </span>
                                    {model.tag && (
                                      <span className="jv-chat-tag rounded px-1.5 py-0.5 font-mono text-[9px] font-bold">
                                        {model.tag}
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-0.5 font-mono text-[10px] text-[var(--jv-faint)]">
                                    {model.provider} · {modelEffort.toUpperCase()}
                                  </div>
                                </div>
                              </div>
                              {isSelected && (
                                <Check
                                  size={14}
                                  className="shrink-0 text-[var(--jv-primary)]"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-2.5 border-t border-[var(--jv-line)] pt-2.5">
                        <div className="flex items-center justify-between px-2 pb-1.5">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--jv-faint)]">
                            {selectedModel.reasoningTitle}
                          </span>
                          <span className="font-mono text-[10px] font-bold uppercase text-[var(--jv-primary-ink)]">
                            {currentEffortObj.label}
                          </span>
                        </div>

                        <div
                          className="grid gap-1 rounded-xl bg-[var(--jv-well)] p-1"
                          style={{
                            gridTemplateColumns: `repeat(${selectedModel.levels.length}, minmax(0, 1fr))`,
                          }}
                          role="group"
                          aria-label={selectedModel.reasoningTitle}
                        >
                          {selectedModel.levels.map((lvl) => {
                            const isActive = currentEffortId === lvl.id;
                            return (
                              <button
                                key={lvl.id}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => handleSelectEffort(lvl.id)}
                                className={`jv-chat-effort-btn rounded-lg py-1.5 text-center text-xs font-semibold transition-all ${
                                  isActive ? "is-active" : ""
                                }`}
                              >
                                {lvl.label}
                              </button>
                            );
                          })}
                        </div>

                        <p className="px-2 pt-1.5 text-[10.5px] leading-snug text-[var(--jv-muted)]">
                          {currentEffortObj.desc}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {enableAttachments && (
                <>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    disabled={disabled}
                    accept=".pdf,.csv,.xlsx,.xls,image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={disabled}
                    title="Attach report or image"
                    aria-label="Attach report or image"
                    className="jv-chat-tool-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl disabled:cursor-not-allowed disabled:opacity-50 max-sm:h-11 max-sm:w-11"
                  >
                    <Paperclip size={16} aria-hidden="true" />
                  </button>
                </>
              )}

              {enableWebSearch && (
                <button
                  type="button"
                  onClick={() => setUseWebSearch((prev) => !prev)}
                  disabled={disabled}
                  aria-pressed={useWebSearch}
                  title={
                    useWebSearch
                      ? "Market & web search active"
                      : "Enable market & web search"
                  }
                  className={`jv-chat-tool-btn inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50 max-sm:min-h-11 ${
                    useWebSearch ? "is-search-active" : ""
                  }`}
                >
                  <Globe size={15} className="shrink-0" aria-hidden="true" />
                  <span>{useWebSearch ? "Search active" : "Search"}</span>
                </button>
              )}
            </div>

            {/* Right Controls: Voice Equalizer, Mic, Send/Cancel */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <AnimatePresence>
                {isListening && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.88, x: 6 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.88, x: 6 }}
                    transition={{ duration: 0.18 }}
                    className="jv-chat-wave flex h-9 items-center gap-1 rounded-xl px-2.5"
                    aria-hidden="true"
                  >
                    {[
                      { min: 4, max: 14, duration: 0.44 },
                      { min: 6, max: 19, duration: 0.54 },
                      { min: 8, max: 22, duration: 0.38 },
                      { min: 5, max: 16, duration: 0.48 },
                      { min: 4, max: 12, duration: 0.42 },
                    ].map((bar, i) => (
                      <motion.span
                        key={i}
                        className="w-1 rounded-full bg-rose-500"
                        animate={{
                          height: [
                            `${bar.min}px`,
                            `${bar.max}px`,
                            `${bar.min}px`,
                          ],
                          opacity: [0.68, 1, 0.68],
                        }}
                        transition={{
                          duration: bar.duration,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: i * 0.08,
                        }}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {enableVoice && (
                <button
                  type="button"
                  onClick={toggleListening}
                  disabled={disabled}
                  aria-pressed={isListening}
                  aria-label={
                    isListening ? "Stop voice dictation" : "Start voice dictation"
                  }
                  title={isListening ? "Stop voice input" : "Speak with voice"}
                  className={`jv-chat-mic-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all disabled:cursor-not-allowed disabled:opacity-50 max-sm:h-11 max-sm:w-11 ${
                    isListening ? "is-listening" : ""
                  }`}
                >
                  {isListening ? (
                    <MicOff size={16} aria-hidden="true" />
                  ) : (
                    <Mic size={16} aria-hidden="true" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={isSending ? handleCancel : () => void handleSend()}
                disabled={!isSending && !canSubmit}
                title={
                  isSending
                    ? "Cancel analysis"
                    : "Send message"
                }
                aria-label={isSending ? "Cancel message" : "Send message"}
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
                    size={17}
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
      </motion.div>
    </div>
    </LayoutGroup>
  );
}

export default AiMascotInput;
