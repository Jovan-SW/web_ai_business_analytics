"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  FileText,
  Globe,
  Mic,
  Plus,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  AiMascotInput,
  type ChatSubmitData,
} from "@/components/ui/ai-mascot-input";
import { SharkMascotSvg } from "./SharkMascotSvg";
import type { SharkPose } from "./shark-mascot-types";

export interface JovixChatbotViewProps {
  businessName: string;
  industryLabel: string;
  currency: string;
  dataSourcesCount: number;
  revenueSummary?: string | null;
  marginSummary?: string | null;
  hasWarnings?: boolean;
}

interface PreviewMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  modelName?: string;
  effortLabel?: string;
  useWebSearch?: boolean;
  attachmentName?: string | null;
  followUps?: string[];
}

const STARTER_PROMPTS = [
  {
    label: "Strategi Profit",
    prompt:
      "Strategi paling berdampak apa yang harus saya jalankan bulan depan untuk meningkatkan profit bisnis?",
  },
  {
    label: "Prediksi 3 Bulan",
    prompt:
      "Berdasarkan pola data terakhir, bagaimana prediksi tren pendapatan bisnis saya 3 bulan ke depan?",
  },
  {
    label: "Audit Margin & Biaya",
    prompt:
      "Evaluasi rasio pengeluaran terhadap pendapatan saya dan bagian mana yang paling bisa diefisienkan.",
  },
  {
    label: "Risiko & Peluang",
    prompt:
      "Ringkas risiko cashflow utama serta peluang pertumbuhan paling realistis untuk bisnis saya sekarang.",
  },
] as const;

function buildPreviewAssistantReply(
  data: ChatSubmitData,
  ctx: {
    businessName: string;
    industryLabel: string;
    currency: string;
    dataSourcesCount: number;
    revenueSummary?: string | null;
    marginSummary?: string | null;
  }
): { content: string; followUps: string[] } {
  const lower = data.prompt.toLowerCase();
  const scopeLine = `Konteks aktif: ${ctx.businessName} (${ctx.industryLabel}, ${ctx.dataSourcesCount} dokumen terhubung${ctx.revenueSummary ? `, omzet ${ctx.revenueSummary}` : ""}${ctx.marginSummary ? `, margin ${ctx.marginSummary}` : ""}).`;

  if (lower.includes("prediksi") || lower.includes("forecast") || lower.includes("tren")) {
    return {
      content: `${scopeLine}\n\n[UI Preview — Mode Simulasi]\nSetelah backend Interactions API terhubung, Jovix akan menarik deret historis ${ctx.businessName} (${ctx.currency}) untuk menyusun proyeksi 3 skenario (Konservatif, Baseline, Optimis) lengkap dengan pendorong utama naik/turunnya pendapatan dan estimasi runway kas.`,
      followUps: [
        "Bandingkan skenario konservatif vs optimis",
        "Faktor apa yang paling sensitif ke omzet?",
      ],
    };
  }

  if (lower.includes("margin") || lower.includes("biaya") || lower.includes("pengeluaran")) {
    return {
      content: `${scopeLine}\n\n[UI Preview — Mode Simulasi]\nDi tahap integrasi backend nanti, Jovix akan membedah komponen biaya terbesar per kategori dari laporan Anda, menghitung dampak penghematan 5–10% terhadap net margin, dan menandai pos yang tumbuh lebih cepat daripada pendapatan.`,
      followUps: [
        "Kategori biaya mana yang naik paling cepat?",
        "Simulasikan efisiensi biaya 8%",
      ],
    };
  }

  return {
    content: `${scopeLine}\n\n[UI Preview — Mode Simulasi]\nPertanyaan "${data.prompt || data.attachedFile?.name || "Analisis bisnis"}" siap diproses menggunakan ${data.model.name} (${data.effort.toUpperCase()})${data.useWebSearch ? " + referensi pasar" : ""}. Saat backend chatbot dihubungkan nanti, jawaban di sini akan otomatis mengutip angka terverifikasi langsung dari dashboard Anda.`,
    followUps: [
      "Susun rencana aksi 30 hari ke depan",
      "Cek metrik apa yang masih perlu dilengkapi",
    ],
  };
}

export function JovixChatbotView({
  businessName,
  industryLabel,
  currency,
  dataSourcesCount,
  revenueSummary,
  marginSummary,
  hasWarnings = false,
}: JovixChatbotViewProps) {
  const [messages, setMessages] = useState<PreviewMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [celebratePose, setCelebratePose] = useState<SharkPose | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const msgCounterRef = useRef(0);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const happyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
      if (happyTimerRef.current) clearTimeout(happyTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (messages.length > 0 || isProcessing) {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages.length, isProcessing]);

  const handleSubmit = async (data: ChatSubmitData) => {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    if (happyTimerRef.current) clearTimeout(happyTimerRef.current);

    msgCounterRef.current += 1;
    const userMsg: PreviewMessage = {
      id: `user-${msgCounterRef.current}`,
      role: "user",
      content: data.prompt || `Lampiran: ${data.attachedFile?.name ?? "Dokumen"}`,
      useWebSearch: data.useWebSearch,
      attachmentName: data.attachedFile?.name ?? null,
    };

    setMessages((prev) => [...prev, userMsg]);
    setDraft("");
    setCelebratePose(null);
    setIsProcessing(true);

    // UI-only preview delay so user can inspect the Hammerhead Shark thinking -> happy flow
    const delayMs = data.useWebSearch ? 1850 : 1450;
    await new Promise<void>((resolve) => {
      replyTimerRef.current = setTimeout(() => {
        const preview = buildPreviewAssistantReply(data, {
          businessName,
          industryLabel,
          currency,
          dataSourcesCount,
          revenueSummary,
          marginSummary,
        });
        msgCounterRef.current += 1;
        const assistantMsg: PreviewMessage = {
          id: `assistant-${msgCounterRef.current}`,
          role: "assistant",
          content: preview.content,
          modelName: data.model.name,
          effortLabel: data.effort,
          useWebSearch: data.useWebSearch,
          followUps: preview.followUps,
        };
        setMessages((prev) => [...prev, assistantMsg]);
        setIsProcessing(false);
        setCelebratePose("happy");
        happyTimerRef.current = setTimeout(() => {
          setCelebratePose(null);
        }, 2800);
        replyTimerRef.current = null;
        resolve();
      }, delayMs);
    });
  };

  const handleCancel = () => {
    if (replyTimerRef.current) {
      clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    setIsProcessing(false);
  };

  const handleNewChat = () => {
    handleCancel();
    if (happyTimerRef.current) clearTimeout(happyTimerRef.current);
    setMessages([]);
    setDraft("");
    setCelebratePose("hello");
    happyTimerRef.current = setTimeout(() => setCelebratePose(null), 2200);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const hasConversation = messages.length > 0;
  const derivedPoseOverride: SharkPose | null =
    celebratePose ?? (hasWarnings && !hasConversation ? "caution" : null);

  return (
    <motion.section
      key="view-copilot"
      aria-label="Jovix AI Business Copilot"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
      className="jv-chat-shell mx-auto flex w-full max-w-4xl flex-col"
    >
      {/* Top Workspace Grounding Strip */}
      <div className="jv-pane mb-4 flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--jv-primary-soft)] px-2.5 py-1 font-bold text-[var(--jv-primary-ink)]">
            <Sparkles size={12} aria-hidden="true" />
            Jovix Copilot UI
          </span>
          <span className="truncate font-semibold text-[var(--jv-text)]">
            {businessName}
          </span>
          <span className="jv-faint hidden sm:inline">·</span>
          <span className="jv-muted hidden sm:inline">
            {dataSourcesCount} {dataSourcesCount === 1 ? "file" : "files"} ·{" "}
            {currency}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="jv-faint inline-flex items-center gap-1.5 text-[11.5px] font-semibold">
            <Mic size={13} className="text-[var(--jv-primary)]" aria-hidden="true" />
            Voice ready
          </span>
          {hasConversation && (
            <button
              type="button"
              onClick={handleNewChat}
              className="jv-btn jv-btn-sm"
            >
              <Plus size={14} aria-hidden="true" />
              New chat
            </button>
          )}
        </div>
      </div>

      {/* Main Conversation / Welcome Stage — Single Persistent AiMascotInput */}
      <div
        className={`mx-auto flex w-full max-w-3xl flex-1 flex-col ${
          hasConversation ? "" : "justify-center py-4 sm:py-8"
        }`}
      >
        {hasConversation && (
          <div className="flex-1 space-y-4 pb-6">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.article
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex gap-3 ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <span
                      className="jv-chat-avatar mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl"
                      aria-hidden="true"
                    >
                      <SharkMascotSvg
                        pose={celebratePose === "happy" ? "happy" : "idle"}
                        variant="head"
                        trackCursor={false}
                        className="h-9 w-9"
                      />
                    </span>
                  )}

                  <div
                    className={`min-w-0 max-w-[88%] sm:max-w-[82%] ${
                      msg.role === "user"
                        ? "jv-chat-msg-user rounded-2xl rounded-br-md px-4 py-3 text-sm leading-relaxed"
                        : "jv-chat-msg-ai flex-1 rounded-2xl rounded-tl-md p-4"
                    }`}
                  >
                    {msg.role === "user" &&
                      (msg.attachmentName || msg.useWebSearch) && (
                        <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[11px] opacity-85">
                          {msg.attachmentName && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-black/15 px-2 py-0.5 font-medium">
                              <FileText size={11} aria-hidden="true" />
                              <span className="max-w-[160px] truncate">
                                {msg.attachmentName}
                              </span>
                            </span>
                          )}
                          {msg.useWebSearch && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-black/15 px-2 py-0.5 font-medium">
                              <Globe size={11} aria-hidden="true" />
                              Search
                            </span>
                          )}
                        </div>
                      )}

                    {msg.role === "assistant" && (
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[var(--jv-text)]">
                            Jovix AI
                          </span>
                          {msg.modelName && (
                            <span className="jv-chat-tag rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                              {msg.modelName}
                              {msg.effortLabel
                                ? ` · ${msg.effortLabel.toUpperCase()}`
                                : ""}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleCopy(msg.id, msg.content)}
                          aria-label="Copy response"
                          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-[var(--jv-muted)] transition-colors hover:bg-[var(--jv-well)] hover:text-[var(--jv-text)] max-sm:min-h-11"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check size={12} aria-hidden="true" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy size={12} aria-hidden="true" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    <p className="whitespace-pre-line text-[14.5px] leading-relaxed [overflow-wrap:anywhere]">
                      {msg.content}
                    </p>

                    {msg.role === "assistant" &&
                      msg.followUps &&
                      msg.followUps.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[var(--jv-line)] pt-3">
                          {msg.followUps.map((f) => (
                            <button
                              key={f}
                              type="button"
                              onClick={() => setDraft(f)}
                              className="jv-chat-followup min-h-9 rounded-full px-3 py-1 text-xs font-semibold transition-all max-sm:min-h-11"
                            >
                              {f}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>

            {/* Live Thinking Indicator */}
            {isProcessing && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-3"
              >
                <span
                  className="jv-chat-avatar flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl"
                  aria-hidden="true"
                >
                  <SharkMascotSvg
                    pose="thinking"
                    variant="head"
                    trackCursor={false}
                    className="h-9 w-9"
                  />
                </span>
                <div className="jv-chat-msg-ai flex items-center gap-2.5 rounded-2xl rounded-tl-md px-4 py-3 text-sm font-medium text-[var(--jv-muted)]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--jv-primary)]" />
                  <span>Jovix sedang menganalisis konteks {businessName}...</span>
                </div>
              </motion.div>
            )}

            <div ref={threadEndRef} />
          </div>
        )}

        {/* Persistent Composer (Centered Welcome -> Docked Bottom Thread) */}
        <div className={hasConversation ? "sticky bottom-2 z-20 pt-1" : "w-full"}>
          <AiMascotInput
            value={draft}
            onChange={setDraft}
            isProcessing={isProcessing}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            mascotPoseOverride={derivedPoseOverride}
            showWelcome={!hasConversation}
            title={`Apa yang ingin dianalisis untuk ${businessName}?`}
            subtitle="Tanyakan strategi selanjutnya, prediksi tren bisnis, atau tekan ikon mikrofon untuk langsung berbicara."
            placeholder={
              hasConversation
                ? "Lanjutkan pertanyaan atau ucapkan lewat mikrofon..."
                : "Tanya strategi, prediksi bisnis, atau klik mikrofon untuk bicara..."
            }
          />
        </div>

        {/* Quick Starter Business Prompts (Empty State Only) */}
        {!hasConversation && (
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {STARTER_PROMPTS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setDraft(item.prompt)}
                className="jv-chat-starter group flex min-h-11 items-start gap-3 rounded-2xl p-3.5 text-left transition-all"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--jv-primary-soft)] text-[var(--jv-primary-ink)] transition-transform group-hover:scale-105">
                  <TrendingUp size={15} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-[var(--jv-text)]">
                    {item.label}
                  </span>
                  <span className="jv-muted mt-0.5 line-clamp-2 block text-xs leading-snug">
                    {item.prompt}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.section>
  );
}
