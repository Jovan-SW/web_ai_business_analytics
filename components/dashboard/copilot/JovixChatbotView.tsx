"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  Copy,
  History,
  KeyRound,
  LineChart,
  Loader2,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  PieChart,
  Pin,
  PinOff,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  SquarePen,
  Target,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import {
  AiMascotInput,
  type ChatSubmitData,
} from "@/components/ui/ai-mascot-input";
import {
  formatMoneyShort,
  formatPercent,
} from "@/lib/dashboard/derive-dashboard";
import type { CurrencyCode } from "@/lib/onboarding/schema";
import type {
  ChatMessageDTO,
  ChatScenarioCardDTO,
  ChatSessionSummaryDTO,
  StarterPromptDTO,
  StarterPromptIconKey,
} from "@/lib/copilot/types";
import {
  ChatMarkdownContent,
  stripMarkdownForCopy,
} from "./ChatMarkdownContent";
import { InteractiveDotGrid } from "./InteractiveDotGrid";
import { SharkMascotSvg } from "./SharkMascotSvg";
import type { SharkPose } from "./shark-mascot-types";

export interface JovixChatbotViewProps {
  workspaceId: string;
  businessName: string;
  industryLabel: string;
  currency: string;
  dataSourcesCount: number;
  revenueSummary?: string | null;
  marginSummary?: string | null;
  hasWarnings?: boolean;
  starterPrompts?: StarterPromptDTO[];
}

interface UiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  followUps?: string[];
  scenarios?: ChatScenarioCardDTO[];
  modelUsed?: string | null;
  isStreaming?: boolean;
}

interface ChatSessionItem {
  id: string;
  title: string;
  groupLabel: "Hari ini" | "Sebelumnya";
  pinned?: boolean;
  updatedAt: string;
  messageCount: number;
  lastPreview?: string | null;
  messagesLoaded: boolean;
  messages: UiChatMessage[];
}

const FALLBACK_STARTER_PROMPTS: StarterPromptDTO[] = [
  {
    id: "fallback-profit",
    label: "Strategi Profit",
    iconKey: "profit",
    prompt:
      "Strategi paling berdampak apa yang harus saya jalankan bulan depan untuk meningkatkan profit bisnis?",
  },
  {
    id: "fallback-forecast",
    label: "Prediksi 3 Bulan",
    iconKey: "forecast",
    prompt:
      "Berdasarkan pola data terakhir, bagaimana prediksi tren pendapatan bisnis saya 3 bulan ke depan?",
  },
  {
    id: "fallback-margin",
    label: "Audit Margin & Biaya",
    iconKey: "margin",
    prompt:
      "Evaluasi rasio pengeluaran terhadap pendapatan saya dan bagian mana yang paling bisa diefisienkan.",
  },
  {
    id: "fallback-risk",
    label: "Risiko & Peluang",
    iconKey: "risk",
    prompt:
      "Ringkas risiko cashflow utama serta peluang pertumbuhan paling realistis untuk bisnis saya sekarang.",
  },
];

function getStarterIcon(iconKey: StarterPromptIconKey) {
  switch (iconKey) {
    case "forecast":
      return LineChart;
    case "margin":
      return PieChart;
    case "risk":
      return ShieldAlert;
    case "target":
      return Target;
    case "product":
      return Sparkles;
    case "unlock":
      return KeyRound;
    case "profit":
    default:
      return TrendingUp;
  }
}

function resolveGroupLabel(isoDate: string): "Hari ini" | "Sebelumnya" {
  const parsed = Date.parse(isoDate);
  if (!Number.isFinite(parsed)) return "Sebelumnya";
  const now = new Date();
  const target = new Date(parsed);
  if (
    now.getFullYear() === target.getFullYear() &&
    now.getMonth() === target.getMonth() &&
    now.getDate() === target.getDate()
  ) {
    return "Hari ini";
  }
  return "Sebelumnya";
}

function toUiMessage(dto: ChatMessageDTO): UiChatMessage {
  return {
    id: dto.id,
    role: dto.role,
    content: dto.content,
    followUps: dto.structuredBlocks?.followUps ?? [],
    scenarios: dto.structuredBlocks?.scenarios ?? [],
    modelUsed: dto.modelUsed ?? null,
  };
}

function toSessionItem(
  dto: ChatSessionSummaryDTO,
  existing?: ChatSessionItem
): ChatSessionItem {
  return {
    id: dto.id,
    title: dto.title,
    groupLabel: resolveGroupLabel(dto.updatedAt),
    pinned: Boolean(dto.pinned),
    updatedAt: dto.updatedAt,
    messageCount: dto.messageCount,
    lastPreview: dto.lastPreview ?? existing?.lastPreview ?? null,
    messagesLoaded: existing?.messagesLoaded ?? false,
    messages: existing?.messages ?? [],
  };
}

function sortSessions(items: ChatSessionItem[]): ChatSessionItem[] {
  return [...items].sort((a, b) => {
    const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
    if (pinDiff !== 0) return pinDiff;
    return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
  });
}

function formatScenarioAmount(value: number | null, currency: string): string {
  if (value === null || !Number.isFinite(value)) return "—";
  const validCurrencies = new Set(["IDR", "USD", "SGD", "MYR", "EUR"]);
  const code = (validCurrencies.has(currency) ? currency : "IDR") as CurrencyCode;
  return formatMoneyShort(value, code);
}

const SHEET_EASE = [0.16, 1, 0.3, 1] as const;

interface MobileHistoryDrawerBodyProps {
  sessions: ChatSessionItem[];
  filteredSessions: ChatSessionItem[];
  activeSessionId: string | null;
  historyQuery: string;
  businessName: string;
  dataSourcesCount: number;
  onQueryChange: (q: string) => void;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onTogglePin: (id: string) => void;
  onRenameSession: (id: string, nextTitle: string) => void;
  onDeleteSession: (id: string) => void;
  onClose: () => void;
}

/**
 * Touch-first mobile/tablet (< lg) counterpart to DesktopChatSidebar:
 * Matches the exact Gemini/ChatGPT typography-first visual language, expandable search,
 * airy Chat Baru row, Disematkan/Hari ini/Terbaru groups, and workspace footer,
 * while replacing hover-only icons with a clean tap-to-reveal `...` action tray
 * (Pin, Rename, Delete) meeting >=44x44px touch targets and 16px anti-zoom inputs.
 */
function MobileHistoryDrawerBody({
  sessions,
  filteredSessions,
  activeSessionId,
  historyQuery,
  businessName,
  dataSourcesCount,
  onQueryChange,
  onNewChat,
  onSelectSession,
  onTogglePin,
  onRenameSession,
  onDeleteSession,
  onClose,
}: MobileHistoryDrawerBodyProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [expandedActionId, setExpandedActionId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }
  }, [searchOpen]);

  const commitRename = (id: string) => {
    const trimmed = editingDraft.trim();
    if (trimmed) {
      onRenameSession(id, trimmed);
    }
    setEditingId(null);
    setEditingDraft("");
    setExpandedActionId(null);
  };

  const pinnedItems = filteredSessions.filter((s) => s.pinned);
  const todayItems = filteredSessions.filter(
    (s) => !s.pinned && s.groupLabel === "Hari ini"
  );
  const olderItems = filteredSessions.filter(
    (s) => !s.pinned && s.groupLabel === "Sebelumnya"
  );

  const sections: Array<{ label: string; items: ChatSessionItem[] }> = [
    { label: "Disematkan", items: pinnedItems },
    { label: "Hari ini", items: todayItems },
    { label: "Terbaru", items: olderItems },
  ].filter((sec) => sec.items.length > 0);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Top Utility Bar: Close Left + Search Toggle Right */}
      <div className="flex items-center justify-between gap-1 px-3 pt-3 pb-1.5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup panel riwayat chat"
          className="jv-chat-dside-iconbtn inline-flex h-11 w-11 items-center justify-center rounded-xl"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            setSearchOpen((prev) => {
              if (prev) onQueryChange("");
              return !prev;
            });
          }}
          aria-pressed={searchOpen}
          aria-label="Cari percakapan"
          className={`jv-chat-dside-iconbtn inline-flex h-11 w-11 items-center justify-center rounded-xl ${
            searchOpen ? "is-active" : ""
          }`}
        >
          <Search size={17} aria-hidden="true" />
        </button>
      </div>

      {/* Primary Airy Row Action: Chat Baru + Collapsible Search */}
      <div className="px-2.5 pb-2">
        <button
          type="button"
          onClick={onNewChat}
          className={`jv-chat-dside-newrow flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] font-semibold transition-all ${
            activeSessionId === null ? "is-fresh" : ""
          }`}
        >
          <span className="jv-chat-dside-newicon flex h-7 w-7 shrink-0 items-center justify-center rounded-lg">
            <SquarePen size={14.5} aria-hidden="true" />
          </span>
          <span className="truncate">Chat Baru</span>
        </button>

        <AnimatePresence initial={false}>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18, ease: SHEET_EASE }}
              className="overflow-hidden"
            >
              <label className="jv-chat-history-search mt-2 flex items-center gap-2 rounded-xl px-3 py-2">
                <Search
                  size={15}
                  className="shrink-0 text-[var(--jv-faint)]"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={historyQuery}
                  onChange={(e) => onQueryChange(e.target.value)}
                  placeholder="Cari percakapan..."
                  aria-label="Cari riwayat percakapan"
                  className="w-full min-w-0 bg-transparent text-[16px] font-medium text-[var(--jv-text)] caret-[var(--jv-primary)] placeholder:text-[var(--jv-faint)] focus:outline-none"
                />
              </label>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Clean Typography-First Scrollable Session List */}
      <div className="jv-scroll flex-1 overflow-y-auto px-2.5 py-1.5">
        {sessions.length === 0 ? (
          <div className="px-3 py-10 text-center">
            <p className="text-sm font-semibold text-[var(--jv-muted)]">
              Belum ada riwayat chat
            </p>
            <p className="jv-faint mt-1 text-xs leading-relaxed">
              Mulai percakapan untuk menyimpan analisis di sini.
            </p>
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="px-3 py-10 text-center">
            <p className="text-sm font-semibold text-[var(--jv-text)]">
              Tidak ada hasil cocok
            </p>
            <button
              type="button"
              onClick={() => onQueryChange("")}
              className="mt-2.5 min-h-11 px-3 text-xs font-semibold text-[var(--jv-primary-ink)]"
            >
              Reset pencarian
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {sections.map((sec) => (
              <div key={sec.label}>
                <p className="jv-faint px-2.5 pb-1.5 text-[11px] font-semibold tracking-wide">
                  {sec.label}
                </p>
                <ul className="m-0 list-none space-y-1 p-0">
                  {sec.items.map((session) => {
                    const isActive = session.id === activeSessionId;
                    const isEditing = editingId === session.id;
                    const isMenuOpen = expandedActionId === session.id;
                    return (
                      <li
                        key={session.id}
                        className={`jv-chat-dside-row rounded-xl transition-colors ${
                          isActive ? "is-active" : ""
                        }`}
                      >
                        {isEditing ? (
                          <div className="flex items-center gap-1.5 px-2 py-1.5">
                            <input
                              type="text"
                              value={editingDraft}
                              autoFocus
                              onChange={(e) => setEditingDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  commitRename(session.id);
                                } else if (e.key === "Escape") {
                                  setEditingId(null);
                                  setEditingDraft("");
                                }
                              }}
                              aria-label="Ubah nama percakapan"
                              className="min-h-11 w-full min-w-0 rounded-xl border border-[var(--jv-primary)] bg-[var(--jv-surface)] px-3 text-[16px] font-medium text-[var(--jv-text)] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => commitRename(session.id)}
                              aria-label="Simpan judul"
                              className="jv-chat-dside-iconbtn is-accent inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                            >
                              <Check size={16} aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                aria-current={isActive ? "true" : undefined}
                                onClick={() => onSelectSession(session.id)}
                                className="jv-chat-dside-titlebtn flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[13.5px]"
                              >
                                {session.pinned && (
                                  <Pin
                                    size={12}
                                    className="shrink-0 text-[var(--jv-primary)]"
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="jv-chat-dside-title block min-w-0 flex-1 whitespace-nowrap">
                                  {session.title}
                                </span>
                              </button>

                              <button
                                type="button"
                                aria-expanded={isMenuOpen}
                                aria-label={`Opsi untuk ${session.title}`}
                                onClick={() =>
                                  setExpandedActionId((prev) =>
                                    prev === session.id ? null : session.id
                                  )
                                }
                                className="jv-chat-dside-iconbtn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                              >
                                <MoreHorizontal size={16} aria-hidden="true" />
                              </button>
                            </div>

                            {/* Touch-Friendly Tap-Revealed Action Strip (Pin / Rename / Delete) */}
                            <AnimatePresence initial={false}>
                              {isMenuOpen && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{
                                    duration: 0.16,
                                    ease: SHEET_EASE,
                                  }}
                                  className="overflow-hidden"
                                >
                                  <div className="grid grid-cols-3 gap-1 px-2 pb-2 pt-0.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onTogglePin(session.id);
                                        setExpandedActionId(null);
                                      }}
                                      className="jv-chat-mside-act inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-[11.5px] font-semibold"
                                    >
                                      {session.pinned ? (
                                        <PinOff size={13} aria-hidden="true" />
                                      ) : (
                                        <Pin size={13} aria-hidden="true" />
                                      )}
                                      <span>
                                        {session.pinned ? "Lepas" : "Semat"}
                                      </span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingId(session.id);
                                        setEditingDraft(session.title);
                                        setExpandedActionId(null);
                                      }}
                                      className="jv-chat-mside-act inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-[11.5px] font-semibold"
                                    >
                                      <Pencil size={13} aria-hidden="true" />
                                      <span>Ubah</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onDeleteSession(session.id);
                                        setExpandedActionId(null);
                                      }}
                                      className="jv-chat-mside-act is-danger inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-[11.5px] font-semibold"
                                    >
                                      <Trash2 size={13} aria-hidden="true" />
                                      <span>Hapus</span>
                                    </button>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quiet Grounded Workspace Footer */}
      <div className="border-t border-[var(--jv-line)] px-3.5 py-3">
        <p className="truncate text-[12.5px] font-semibold text-[var(--jv-text)]">
          {businessName}
        </p>
        <p className="jv-faint text-[11px]">
          {dataSourcesCount} dokumen · {sessions.length} riwayat
        </p>
      </div>
    </div>
  );
}

interface DesktopChatSidebarProps {
  open: boolean;
  sessions: ChatSessionItem[];
  filteredSessions: ChatSessionItem[];
  activeSessionId: string | null;
  historyQuery: string;
  businessName: string;
  dataSourcesCount: number;
  onToggleOpen: () => void;
  onQueryChange: (q: string) => void;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onTogglePin: (id: string) => void;
  onRenameSession: (id: string, nextTitle: string) => void;
  onDeleteSession: (id: string) => void;
}

/**
 * Desktop-only (lg+) collapsible AI chat sidebar inspired by flagship
 * ChatGPT / Gemini web workspaces:
 * - Collapsed: sleek 56px slim icon rail (Expand, New Chat, Search, History)
 * - Expanded: 272px airy typography-first sidebar with expandable search,
 *   pinned + recent sections, smooth title fade, hover Pin/Rename/Delete,
 *   and quiet workspace footer.
 * Mobile drawer (`HistorySidebarBody` + `.jv-chat-sidebar-mobile`) remains 100% separate.
 */
function DesktopChatSidebar({
  open,
  sessions,
  filteredSessions,
  activeSessionId,
  historyQuery,
  businessName,
  dataSourcesCount,
  onToggleOpen,
  onQueryChange,
  onNewChat,
  onSelectSession,
  onTogglePin,
  onRenameSession,
  onDeleteSession,
}: DesktopChatSidebarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && searchOpen) {
      window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }
  }, [open, searchOpen]);

  const handleOpenSearchFromRail = () => {
    if (!open) onToggleOpen();
    setSearchOpen(true);
  };

  const commitRename = (id: string) => {
    const trimmed = editingDraft.trim();
    if (trimmed) {
      onRenameSession(id, trimmed);
    }
    setEditingId(null);
    setEditingDraft("");
  };

  const pinnedItems = filteredSessions.filter((s) => s.pinned);
  const todayItems = filteredSessions.filter(
    (s) => !s.pinned && s.groupLabel === "Hari ini"
  );
  const olderItems = filteredSessions.filter(
    (s) => !s.pinned && s.groupLabel === "Sebelumnya"
  );

  const sections: Array<{ label: string; items: ChatSessionItem[] }> = [
    { label: "Disematkan", items: pinnedItems },
    { label: "Hari ini", items: todayItems },
    { label: "Terbaru", items: olderItems },
  ].filter((sec) => sec.items.length > 0);

  return (
    <motion.aside
      aria-label="Sidebar riwayat chat desktop"
      initial={false}
      animate={{ width: open ? 272 : 56 }}
      transition={{ duration: 0.24, ease: SHEET_EASE }}
      className={`jv-chat-dside sticky top-5 hidden h-[calc(100dvh-152px)] max-h-[760px] shrink-0 overflow-hidden lg:flex lg:flex-col ${
        open ? "is-open" : "is-rail"
      }`}
    >
      {!open ? (
        /* ── COLLAPSED 56px SLIM ICON RAIL (Gemini / ChatGPT style) ───────── */
        <div className="flex h-full w-[56px] flex-col items-center justify-between py-3">
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleOpen}
              aria-expanded={false}
              aria-label="Buka sidebar riwayat chat"
              title="Buka sidebar"
              className="jv-chat-dside-iconbtn inline-flex h-10 w-10 items-center justify-center rounded-xl"
            >
              <PanelLeftOpen size={17} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onNewChat}
              aria-label="Chat baru"
              title="Chat baru"
              className="jv-chat-dside-iconbtn is-accent inline-flex h-10 w-10 items-center justify-center rounded-xl"
            >
              <SquarePen size={16} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleOpenSearchFromRail}
              aria-label="Cari riwayat chat"
              title="Cari riwayat"
              className="jv-chat-dside-iconbtn inline-flex h-10 w-10 items-center justify-center rounded-xl"
            >
              <Search size={16} aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleOpen}
            aria-label={`Lihat ${sessions.length} riwayat chat`}
            title={`${sessions.length} riwayat chat`}
            className="jv-chat-dside-iconbtn relative inline-flex h-10 w-10 items-center justify-center rounded-xl"
          >
            <History size={16} aria-hidden="true" />
            {sessions.length > 0 && (
              <span className="jv-chat-dside-railbadge absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 font-mono text-[9.5px] font-bold">
                {sessions.length}
              </span>
            )}
          </button>
        </div>
      ) : (
        /* ── EXPANDED 272px DESKTOP CHAT SIDEBAR ──────────────────────────── */
        <div className="flex h-full w-[272px] flex-col overflow-hidden">
          {/* Top Utility Bar: Collapse Left + Search Toggle Right */}
          <div className="flex items-center justify-between gap-1 px-3 pt-3 pb-1.5">
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                onToggleOpen();
              }}
              aria-expanded={true}
              aria-label="Tutup sidebar riwayat chat"
              title="Tutup sidebar"
              className="jv-chat-dside-iconbtn inline-flex h-9 w-9 items-center justify-center rounded-xl"
            >
              <PanelLeftClose size={17} aria-hidden="true" />
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen((prev) => {
                    if (prev) onQueryChange("");
                    return !prev;
                  });
                }}
                aria-pressed={searchOpen}
                aria-label="Cari percakapan"
                title="Cari percakapan"
                className={`jv-chat-dside-iconbtn inline-flex h-9 w-9 items-center justify-center rounded-xl ${
                  searchOpen ? "is-active" : ""
                }`}
              >
                <Search size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Primary Clean Row Action: Chat Baru (Gemini / ChatGPT style) */}
          <div className="px-2.5 pb-2">
            <button
              type="button"
              onClick={onNewChat}
              className={`jv-chat-dside-newrow flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-semibold transition-all ${
                activeSessionId === null ? "is-fresh" : ""
              }`}
            >
              <span className="jv-chat-dside-newicon flex h-7 w-7 shrink-0 items-center justify-center rounded-lg">
                <SquarePen size={14} aria-hidden="true" />
              </span>
              <span className="truncate">Chat Baru</span>
            </button>

            {/* Collapsible Search Bar */}
            <AnimatePresence initial={false}>
              {searchOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.18, ease: SHEET_EASE }}
                  className="overflow-hidden"
                >
                  <label className="jv-chat-history-search mt-2 flex items-center gap-2 rounded-xl px-2.5 py-1.5">
                    <Search
                      size={13.5}
                      className="shrink-0 text-[var(--jv-faint)]"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={historyQuery}
                      onChange={(e) => onQueryChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          onQueryChange("");
                          setSearchOpen(false);
                        }
                      }}
                      placeholder="Cari percakapan..."
                      aria-label="Cari riwayat percakapan"
                      className="w-full min-w-0 bg-transparent text-[13px] font-medium text-[var(--jv-text)] caret-[var(--jv-primary)] placeholder:text-[var(--jv-faint)] focus:outline-none"
                    />
                  </label>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Clean Typography-First Scrollable Chat History List */}
          <div className="jv-scroll flex-1 overflow-y-auto px-2.5 py-1.5">
            {sessions.length === 0 ? (
              <div className="px-3 py-8 text-center">
                <p className="text-xs font-semibold text-[var(--jv-muted)]">
                  Belum ada riwayat chat
                </p>
                <p className="jv-faint mt-1 text-[11.5px] leading-relaxed">
                  Mulai percakapan untuk menyimpan analisis di sini.
                </p>
              </div>
            ) : filteredSessions.length === 0 ? (
              <div className="px-3 py-8 text-center">
                <p className="text-xs font-semibold text-[var(--jv-text)]">
                  Tidak ada hasil cocok
                </p>
                <button
                  type="button"
                  onClick={() => onQueryChange("")}
                  className="mt-2 text-xs font-semibold text-[var(--jv-primary-ink)] hover:underline"
                >
                  Reset pencarian
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {sections.map((sec) => (
                  <div key={sec.label}>
                    <p className="jv-faint px-2.5 pb-1.5 text-[11px] font-semibold tracking-wide">
                      {sec.label}
                    </p>
                    <ul className="m-0 list-none space-y-0.5 p-0">
                      {sec.items.map((session) => {
                        const isActive = session.id === activeSessionId;
                        const isEditing = editingId === session.id;
                        return (
                          <li
                            key={session.id}
                            className={`jv-chat-dside-row group relative flex items-center rounded-xl transition-colors ${
                              isActive ? "is-active" : ""
                            }`}
                          >
                            {isEditing ? (
                              <div className="flex w-full items-center gap-1 px-2 py-1">
                                <input
                                  type="text"
                                  value={editingDraft}
                                  autoFocus
                                  onChange={(e) =>
                                    setEditingDraft(e.target.value)
                                  }
                                  onBlur={() => commitRename(session.id)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      commitRename(session.id);
                                    } else if (e.key === "Escape") {
                                      setEditingId(null);
                                      setEditingDraft("");
                                    }
                                  }}
                                  aria-label="Ubah nama percakapan"
                                  className="w-full min-w-0 rounded-lg border border-[var(--jv-primary)] bg-[var(--jv-surface)] px-2 py-1 text-[13px] font-medium text-[var(--jv-text)] focus:outline-none"
                                />
                              </div>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  aria-current={isActive ? "true" : undefined}
                                  onClick={() => onSelectSession(session.id)}
                                  className="jv-chat-dside-titlebtn flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[13px]"
                                >
                                  {session.pinned && (
                                    <Pin
                                      size={11.5}
                                      className="shrink-0 text-[var(--jv-primary)]"
                                      aria-hidden="true"
                                    />
                                  )}
                                  <span className="jv-chat-dside-title block min-w-0 flex-1 whitespace-nowrap">
                                    {session.title}
                                  </span>
                                </button>

                                {/* Hover / Focus-Within Action Tray (Pin, Rename, Delete) */}
                                <div className="jv-chat-dside-actions flex items-center gap-0.5 pr-1">
                                  <button
                                    type="button"
                                    onClick={() => onTogglePin(session.id)}
                                    aria-label={
                                      session.pinned
                                        ? `Lepas sematan ${session.title}`
                                        : `Sematkan ${session.title}`
                                    }
                                    title={
                                      session.pinned
                                        ? "Lepas sematan"
                                        : "Sematkan"
                                    }
                                    className="jv-chat-dside-actbtn inline-flex h-7 w-7 items-center justify-center rounded-lg"
                                  >
                                    {session.pinned ? (
                                      <PinOff size={12.5} aria-hidden="true" />
                                    ) : (
                                      <Pin size={12.5} aria-hidden="true" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingId(session.id);
                                      setEditingDraft(session.title);
                                    }}
                                    aria-label={`Ubah judul ${session.title}`}
                                    title="Ubah judul"
                                    className="jv-chat-dside-actbtn inline-flex h-7 w-7 items-center justify-center rounded-lg"
                                  >
                                    <Pencil size={12.5} aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onDeleteSession(session.id)}
                                    aria-label={`Hapus ${session.title}`}
                                    title="Hapus"
                                    className="jv-chat-dside-actbtn is-danger inline-flex h-7 w-7 items-center justify-center rounded-lg"
                                  >
                                    <Trash2 size={12.5} aria-hidden="true" />
                                  </button>
                                </div>
                              </>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quiet Grounded Workspace Footer */}
          <div className="border-t border-[var(--jv-line)] px-3.5 py-2.5">
            <p className="truncate text-[12px] font-semibold text-[var(--jv-text)]">
              {businessName}
            </p>
            <p className="jv-faint text-[11px]">
              {dataSourcesCount} {dataSourcesCount === 1 ? "dokumen" : "dokumen"} · {sessions.length} riwayat
            </p>
          </div>
        </div>
      )}
    </motion.aside>
  );
}

export function JovixChatbotView({
  workspaceId,
  businessName,
  currency,
  dataSourcesCount,
  hasWarnings = false,
  starterPrompts: propStarterPrompts,
}: JovixChatbotViewProps) {
  const [sessions, setSessions] = useState<ChatSessionItem[]>([]);
  const [loadedWorkspaceId, setLoadedWorkspaceId] = useState<string | null>(null);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [liveStarterPrompts, setLiveStarterPrompts] = useState<
    StarterPromptDTO[] | null
  >(null);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  // Pending thread shown for a brand-new conversation before Turn 1 persists its real UUID
  const [pendingMessages, setPendingMessages] = useState<UiChatMessage[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [lastFailedSubmit, setLastFailedSubmit] =
    useState<ChatSubmitData | null>(null);

  // Separate desktop & mobile sidebar states avoid window.innerWidth SSR hydration mismatches
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [historyQuery, setHistoryQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [celebratePose, setCelebratePose] = useState<SharkPose | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const msgCounterRef = useRef(0);
  const streamAbortRef = useRef<AbortController | null>(null);
  const happyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);
  const mobileToggleBtnRef = useRef<HTMLButtonElement>(null);

  const resolvedStarterPrompts = useMemo(() => {
    if (propStarterPrompts && propStarterPrompts.length > 0) {
      return propStarterPrompts;
    }
    if (liveStarterPrompts && liveStarterPrompts.length > 0) {
      return liveStarterPrompts;
    }
    return FALLBACK_STARTER_PROMPTS;
  }, [liveStarterPrompts, propStarterPrompts]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? null,
    [sessions, activeSessionId]
  );

  const messages = useMemo(() => {
    if (activeSession) return activeSession.messages;
    return pendingMessages;
  }, [activeSession, pendingMessages]);

  const filteredSessions = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.lastPreview ?? "").toLowerCase().includes(q) ||
        s.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [sessions, historyQuery]);

  const sessionsLoading = loadedWorkspaceId !== workspaceId;

  // Hydrate per-user RLS chat history from Neon Postgres whenever workspaceId changes
  useEffect(() => {
    let cancelled = false;

    const loadSessions = async () => {
      try {
        const res = await fetch(
          `/api/dashboard/chat/sessions?workspaceId=${encodeURIComponent(workspaceId)}`,
          { method: "GET", cache: "no-store" }
        );
        if (!res.ok) {
          return;
        }
        const payload = (await res.json()) as {
          sessions?: ChatSessionSummaryDTO[];
          starterPrompts?: StarterPromptDTO[];
        };
        if (cancelled) return;

        const nextList = sortSessions(
          (payload.sessions ?? []).map((dto) => toSessionItem(dto))
        );
        setSessions(nextList);
        if (
          Array.isArray(payload.starterPrompts) &&
          payload.starterPrompts.length > 0
        ) {
          setLiveStarterPrompts(payload.starterPrompts);
        }
      } catch {
        // Keep empty list quietly if offline
      } finally {
        if (!cancelled) setLoadedWorkspaceId(workspaceId);
      }
    };

    void loadSessions();
    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  const closeMobileDrawer = useCallback(() => {
    setMobileDrawerOpen(false);
    window.requestAnimationFrame(() => {
      mobileToggleBtnRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    return () => {
      streamAbortRef.current?.abort();
      if (happyTimerRef.current) clearTimeout(happyTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobileDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeMobileDrawer, mobileDrawerOpen]);

  useEffect(() => {
    if (messages.length > 0 || isProcessing) {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages.length, isProcessing]);

  const handleCancel = useCallback(() => {
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setIsProcessing(false);
    setStatusMessage(null);
  }, []);

  const handleSubmit = async (data: ChatSubmitData) => {
    const cleanPrompt = data.prompt.trim();
    if (!cleanPrompt || isProcessing) return;

    streamAbortRef.current?.abort();
    if (happyTimerRef.current) clearTimeout(happyTimerRef.current);

    const abortController = new AbortController();
    streamAbortRef.current = abortController;

    msgCounterRef.current += 1;
    const tempUserId = `temp-user-${msgCounterRef.current}`;
    const tempAssistantId = `temp-ai-${msgCounterRef.current}`;
    const targetSessionId = activeSessionId;

    const optimisticUserMsg: UiChatMessage = {
      id: tempUserId,
      role: "user",
      content: cleanPrompt,
    };
    const optimisticAssistantMsg: UiChatMessage = {
      id: tempAssistantId,
      role: "assistant",
      content: "",
      isStreaming: true,
    };

    if (targetSessionId) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? {
                ...s,
                messagesLoaded: true,
                messages: [
                  ...s.messages,
                  optimisticUserMsg,
                  optimisticAssistantMsg,
                ],
              }
            : s
        )
      );
    } else {
      setPendingMessages((prev) => [
        ...prev,
        optimisticUserMsg,
        optimisticAssistantMsg,
      ]);
    }

    setDraft("");
    setChatError(null);
    setLastFailedSubmit(null);
    setCelebratePose(null);
    setStatusMessage(null);
    setIsProcessing(true);

    const updateStreamingText = (nextText: string) => {
      if (targetSessionId) {
        setSessions((prev) =>
          prev.map((s) =>
            s.id === targetSessionId
              ? {
                  ...s,
                  messages: s.messages.map((m) =>
                    m.id === tempAssistantId ? { ...m, content: nextText } : m
                  ),
                }
              : s
          )
        );
      } else {
        setPendingMessages((prev) =>
          prev.map((m) =>
            m.id === tempAssistantId ? { ...m, content: nextText } : m
          )
        );
      }
    };

    const removeOptimisticTurn = () => {
      if (targetSessionId) {
        setSessions((prev) =>
          prev.map((s) =>
            s.id === targetSessionId
              ? {
                  ...s,
                  messages: s.messages.filter(
                    (m) => m.id !== tempUserId && m.id !== tempAssistantId
                  ),
                }
              : s
          )
        );
      } else {
        setPendingMessages((prev) =>
          prev.filter((m) => m.id !== tempUserId && m.id !== tempAssistantId)
        );
      }
    };

    try {
      const response = await fetch("/api/dashboard/chat/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          workspaceId,
          sessionId: targetSessionId,
          message: cleanPrompt,
          inputMode: data.inputMode ?? "text",
        }),
        signal: abortController.signal,
      });

      if (!response.ok || !response.body) {
        let errMessage = "Gagal terhubung ke Agent. Coba kirim ulang.";
        try {
          const errJson = (await response.json()) as { error?: string };
          if (errJson?.error) errMessage = errJson.error;
        } catch {
          // Ignore non-JSON error body
        }
        throw new Error(errMessage);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let streamedText = "";
      let receivedDone = false;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
          if (!frame.trim()) continue;
          let eventName = "message";
          const dataLines: string[] = [];
          for (const line of frame.split(/\r?\n/)) {
            if (line.startsWith("event:")) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith("data:")) {
              dataLines.push(line.slice(5).trimStart());
            }
          }
          if (dataLines.length === 0) continue;

          let parsed: Record<string, unknown>;
          try {
            parsed = JSON.parse(dataLines.join("\n")) as Record<string, unknown>;
          } catch {
            continue;
          }

          if (eventName === "status") {
            setStatusMessage(
              String(parsed.message ?? "Memproses analisis bisnis...")
            );
          } else if (eventName === "text_delta") {
            const delta = typeof parsed.delta === "string" ? parsed.delta : "";
            if (delta) {
              streamedText += delta;
              setStatusMessage(null);
              updateStreamingText(streamedText);
            }
          } else if (eventName === "done") {
            receivedDone = true;
            const savedSession = parsed.session as ChatSessionSummaryDTO;
            const savedUserMsg = toUiMessage(
              parsed.userMessage as ChatMessageDTO
            );
            const savedAssistantMsg = toUiMessage(
              parsed.assistantMessage as ChatMessageDTO
            );

            setSessions((prev) => {
              const existing = prev.find((s) => s.id === savedSession.id);
              const baseMessages = existing
                ? existing.messages.filter(
                    (m) => m.id !== tempUserId && m.id !== tempAssistantId
                  )
                : [];
              const mergedItem: ChatSessionItem = {
                ...toSessionItem(savedSession, existing),
                messagesLoaded: true,
                messages: [...baseMessages, savedUserMsg, savedAssistantMsg],
              };
              const others = prev.filter((s) => s.id !== savedSession.id);
              return sortSessions([mergedItem, ...others]);
            });

            setPendingMessages([]);
            setActiveSessionId(savedSession.id);
            setStatusMessage(null);
            setIsProcessing(false);
            setCelebratePose("happy");
            happyTimerRef.current = setTimeout(() => {
              setCelebratePose(null);
            }, 2600);
          } else if (eventName === "error") {
            const msg = String(
              parsed.message ?? "Agent gagal memproses pertanyaan ini."
            );
            throw new Error(msg);
          }
        }
      }

      if (!receivedDone && !abortController.signal.aborted) {
        throw new Error(
          "Koneksi streaming terputus sebelum jawaban selesai disimpan."
        );
      }
    } catch (error) {
      if (abortController.signal.aborted) {
        removeOptimisticTurn();
        setDraft(cleanPrompt);
        setIsProcessing(false);
        setStatusMessage(null);
        return;
      }
      removeOptimisticTurn();
      setIsProcessing(false);
      setStatusMessage(null);
      setChatError(
        error instanceof Error
          ? error.message
          : "Gagal memproses pertanyaan. Silakan coba lagi."
      );
      setLastFailedSubmit({ prompt: cleanPrompt, inputMode: data.inputMode });
      setDraft(cleanPrompt);
    } finally {
      if (streamAbortRef.current === abortController) {
        streamAbortRef.current = null;
      }
    }
  };

  const handleNewChat = () => {
    handleCancel();
    if (happyTimerRef.current) clearTimeout(happyTimerRef.current);
    setActiveSessionId(null);
    setPendingMessages([]);
    setChatError(null);
    setLastFailedSubmit(null);
    setDraft("");
    setMobileDrawerOpen(false);
    setCelebratePose("hello");
    happyTimerRef.current = setTimeout(() => setCelebratePose(null), 2200);
  };

  const handleSelectSession = async (sessionId: string) => {
    handleCancel();
    setChatError(null);
    setLastFailedSubmit(null);
    setPendingMessages([]);
    setActiveSessionId(sessionId);
    setMobileDrawerOpen(false);

    const existing = sessions.find((s) => s.id === sessionId);
    if (existing?.messagesLoaded) return;

    setMessagesLoading(true);
    try {
      const res = await fetch(
        `/api/dashboard/chat/sessions/${encodeURIComponent(sessionId)}`,
        { method: "GET", cache: "no-store" }
      );
      if (!res.ok) {
        setChatError("Gagal memuat riwayat percakapan ini.");
        return;
      }
      const payload = (await res.json()) as {
        session?: ChatSessionSummaryDTO;
        messages?: ChatMessageDTO[];
      };
      const loadedMessages = (payload.messages ?? []).map(toUiMessage);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...(payload.session ? toSessionItem(payload.session, s) : s),
                messagesLoaded: true,
                messages: loadedMessages,
              }
            : s
        )
      );
    } catch {
      setChatError("Tidak dapat terhubung untuk memuat riwayat percakapan.");
    } finally {
      setMessagesLoading(false);
    }
  };

  const handleTogglePin = async (sessionId: string) => {
    const target = sessions.find((s) => s.id === sessionId);
    if (!target) return;
    const nextPinned = !target.pinned;

    setSessions((prev) =>
      sortSessions(
        prev.map((s) =>
          s.id === sessionId ? { ...s, pinned: nextPinned } : s
        )
      )
    );

    try {
      const res = await fetch(
        `/api/dashboard/chat/sessions/${encodeURIComponent(sessionId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pinned: nextPinned }),
        }
      );
      if (!res.ok) throw new Error("Pin update failed");
    } catch {
      // Revert optimistic pin on failure
      setSessions((prev) =>
        sortSessions(
          prev.map((s) =>
            s.id === sessionId ? { ...s, pinned: target.pinned } : s
          )
        )
      );
      setChatError("Gagal memperbarui sematan percakapan.");
    }
  };

  const handleRenameSession = async (sessionId: string, nextTitle: string) => {
    const target = sessions.find((s) => s.id === sessionId);
    if (!target) return;
    const cleaned = nextTitle.trim().slice(0, 160);
    if (!cleaned || cleaned === target.title) return;

    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, title: cleaned } : s))
    );

    try {
      const res = await fetch(
        `/api/dashboard/chat/sessions/${encodeURIComponent(sessionId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: cleaned }),
        }
      );
      if (!res.ok) throw new Error("Rename failed");
    } catch {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId ? { ...s, title: target.title } : s
        )
      );
      setChatError("Gagal mengubah judul percakapan.");
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    const snapshot = sessions;
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    if (activeSessionId === sessionId) {
      handleCancel();
      setActiveSessionId(null);
      setPendingMessages([]);
    }

    try {
      const res = await fetch(
        `/api/dashboard/chat/sessions/${encodeURIComponent(sessionId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Delete failed");
    } catch {
      setSessions(snapshot);
      setChatError("Gagal menghapus riwayat percakapan.");
    }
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

  const visibleMessages = useMemo(
    () =>
      messages.filter(
        (m) => !(m.isStreaming && m.role === "assistant" && !m.content)
      ),
    [messages]
  );
  const hasConversation = visibleMessages.length > 0 || isProcessing || messagesLoading;
  const derivedPoseOverride: SharkPose | null =
    celebratePose ?? (hasWarnings && !hasConversation ? "caution" : null);

  return (
    <>
      {/* Full-Viewport Theme-Adaptive Interactive Hover Dot Grid */}
      <InteractiveDotGrid />

      <motion.section
        key="view-copilot"
        aria-label="Agent Business Copilot"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: SHEET_EASE }}
        className="jv-chat-shell mx-auto flex w-full max-w-6xl items-stretch gap-5"
      >
        {/* =================================================================
            DESKTOP COLLAPSIBLE CHATGPT/GEMINI-STYLE SIDEBAR RAIL (lg+ ONLY)
           ================================================================= */}
        <DesktopChatSidebar
          open={desktopSidebarOpen}
          sessions={sessions}
          filteredSessions={filteredSessions}
          activeSessionId={activeSessionId}
          historyQuery={historyQuery}
          businessName={businessName}
          dataSourcesCount={dataSourcesCount}
          onToggleOpen={() => setDesktopSidebarOpen((prev) => !prev)}
          onQueryChange={setHistoryQuery}
          onNewChat={handleNewChat}
          onSelectSession={handleSelectSession}
          onTogglePin={handleTogglePin}
          onRenameSession={handleRenameSession}
          onDeleteSession={handleDeleteSession}
        />

        {/* =================================================================
            MAIN AGENT CANVAS (Welcome Stage / Active Chat + Mobile Tab)
           ================================================================= */}
        <div className="relative flex min-w-0 flex-1 flex-col">
          {/* Mobile/Tablet Compact Top Bar: Left History Tab + Quick 1-Tap New Chat */}
          <div className="mb-2 flex items-center justify-between gap-2 lg:hidden">
            <button
              ref={mobileToggleBtnRef}
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-expanded={mobileDrawerOpen}
              aria-controls="jv-agent-mobile-sidebar"
              aria-label="Buka panel chat baru dan riwayat"
              className="jv-chat-action-btn inline-flex min-h-11 items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold"
            >
              <PanelLeftOpen size={15} aria-hidden="true" />
              <span>Riwayat</span>
              {sessions.length > 0 && (
                <span className="jv-chat-count-pill inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[10.5px] font-bold">
                  {sessions.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleNewChat}
              aria-label="Mulai chat baru"
              title="Chat baru"
              className="jv-chat-action-btn inline-flex h-11 w-11 items-center justify-center rounded-full"
            >
              <SquarePen size={16} aria-hidden="true" />
            </button>
          </div>

          {/* Centered Conversation / Welcome Column */}
          <div
            className={`mx-auto flex w-full max-w-2xl flex-1 flex-col ${
              hasConversation ? "" : "justify-center py-1 sm:py-4"
            }`}
          >
            {hasConversation && (
              <div className="flex-1 space-y-3.5 pb-6 sm:space-y-4">
                {messagesLoading && (
                  <div className="flex items-center justify-center gap-2 py-8 text-xs font-medium text-[var(--jv-muted)]">
                    <Loader2
                      size={15}
                      className="animate-spin text-[var(--jv-primary)]"
                      aria-hidden="true"
                    />
                    <span>Memuat riwayat percakapan tersimpan...</span>
                  </div>
                )}

                <AnimatePresence initial={false}>
                  {visibleMessages.map((msg) => (
                    <motion.article
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, ease: SHEET_EASE }}
                      className={`flex gap-2.5 sm:gap-3 ${
                        msg.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      {msg.role === "assistant" && (
                        <span
                          className="jv-chat-avatar mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-2xl sm:h-10 sm:w-10"
                          aria-hidden="true"
                        >
                          <SharkMascotSvg
                            pose={
                              msg.isStreaming
                                ? "thinking"
                                : celebratePose === "happy"
                                  ? "happy"
                                  : "idle"
                            }
                            variant="head"
                            trackCursor={false}
                            className="h-8 w-8 sm:h-9 sm:w-9"
                          />
                        </span>
                      )}

                      <div
                        className={`min-w-0 max-w-[90%] sm:max-w-[82%] ${
                          msg.role === "user"
                            ? "jv-chat-msg-user rounded-2xl rounded-br-md px-3.5 py-2.5 text-[14.5px] leading-relaxed sm:px-4 sm:py-3"
                            : "jv-chat-msg-ai flex-1 rounded-2xl rounded-tl-md p-3.5 sm:p-4"
                        }`}
                      >
                        {msg.role === "assistant" && (
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[var(--jv-text)]">
                              Agent
                            </span>

                            {!msg.isStreaming && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopy(
                                    msg.id,
                                    stripMarkdownForCopy(msg.content)
                                  )
                                }
                                aria-label="Copy response"
                                className="inline-flex min-h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-[var(--jv-muted)] transition-colors hover:bg-[var(--jv-well)] hover:text-[var(--jv-text)] max-sm:min-h-11 max-sm:px-2.5"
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
                            )}
                          </div>
                        )}

                        {msg.role === "assistant" ? (
                          <ChatMarkdownContent
                            content={msg.content}
                            isStreaming={msg.isStreaming}
                          />
                        ) : (
                          <p className="whitespace-pre-line text-[14.5px] leading-relaxed [overflow-wrap:anywhere] sm:text-[15px]">
                            {msg.content}
                          </p>
                        )}

                        {msg.role === "assistant" &&
                          msg.scenarios &&
                          msg.scenarios.length > 0 && (
                            <div className="mt-3 grid gap-2 border-t border-[var(--jv-line)] pt-3 sm:grid-cols-3">
                              {msg.scenarios.slice(0, 3).map((sc) => (
                                <div
                                  key={`${sc.name}-${sc.horizon_label}`}
                                  className="rounded-xl border border-[var(--jv-line)] bg-[var(--jv-well)]/60 p-2.5"
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-[11px] font-bold text-[var(--jv-text)]">
                                      {sc.name}
                                    </span>
                                    <span className="font-mono text-[10px] text-[var(--jv-faint)]">
                                      {sc.horizon_label}
                                    </span>
                                  </div>
                                  <p className="mt-1 font-mono text-xs font-semibold text-[var(--jv-primary-ink)]">
                                    Omzet:{" "}
                                    {formatScenarioAmount(
                                      sc.projected_revenue,
                                      currency
                                    )}
                                  </p>
                                  {sc.projected_profit !== null && (
                                    <p className="font-mono text-[11px] text-[var(--jv-muted)]">
                                      Laba:{" "}
                                      {formatScenarioAmount(
                                        sc.projected_profit,
                                        currency
                                      )}
                                      {sc.projected_margin_pct !== null
                                        ? ` (${formatPercent(sc.projected_margin_pct)})`
                                        : ""}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                        {msg.role === "assistant" &&
                          !msg.isStreaming &&
                          msg.followUps &&
                          msg.followUps.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[var(--jv-line)] pt-2.5">
                              {msg.followUps.map((f) => (
                                <button
                                  key={f}
                                  type="button"
                                  onClick={() => setDraft(f)}
                                  className="jv-chat-followup min-h-9 rounded-full px-3 py-1.5 text-left text-xs font-semibold transition-all max-sm:min-h-11"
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

                {/* Live Thinking / Tool Indicator (shown until first text delta streams in) */}
                {isProcessing &&
                  !visibleMessages.some(
                    (m) => m.isStreaming && m.content.length > 0
                  ) && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-start gap-2.5 sm:gap-3"
                    >
                      <span
                        className="jv-chat-avatar flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-2xl sm:h-10 sm:w-10"
                        aria-hidden="true"
                      >
                        <SharkMascotSvg
                          pose="thinking"
                          variant="head"
                          trackCursor={false}
                          className="h-8 w-8 sm:h-9 sm:w-9"
                        />
                      </span>
                      <div className="jv-chat-msg-ai flex items-center gap-2.5 rounded-2xl rounded-tl-md px-3.5 py-2.5 text-sm font-medium text-[var(--jv-muted)] sm:px-4 sm:py-3">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--jv-primary)]" />
                        <span>
                          {statusMessage ??
                            `Agent sedang menganalisis konteks ${businessName}...`}
                        </span>
                      </div>
                    </motion.div>
                  )}

                <div ref={threadEndRef} />
              </div>
            )}

            {/* Inline Recoverable Error Banner */}
            {chatError && (
              <div
                role="alert"
                className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" aria-hidden="true" />
                  <span className="break-words">{chatError}</span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {lastFailedSubmit && (
                    <button
                      type="button"
                      onClick={() => void handleSubmit(lastFailedSubmit)}
                      className="inline-flex min-h-8 items-center gap-1 rounded-xl bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      <RotateCcw size={12} aria-hidden="true" />
                      <span>Coba Lagi</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setChatError(null)}
                    aria-label="Tutup pesan error"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-rose-500/15"
                  >
                    <X size={13} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* Persistent Composer (Lifted safely above Mobile Bottom Dock on < lg) */}
            <div
              className={
                hasConversation
                  ? "pointer-events-none sticky bottom-[calc(76px+env(safe-area-inset-bottom,0px))] z-20 pt-1 lg:bottom-3"
                  : "w-full"
              }
            >
              <AiMascotInput
                value={draft}
                onChange={setDraft}
                isProcessing={isProcessing}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                mascotPoseOverride={derivedPoseOverride}
                showWelcome={!hasConversation}
                title={`Apa yang ingin dianalisis untuk ${businessName}?`}
                placeholder={
                  hasConversation
                    ? "Lanjutkan pertanyaan atau bicara..."
                    : "Tanya strategi, prediksi bisnis, atau bicara..."
                }
              />
            </div>

            {/* Horizontal Business-Specific Recommendation Pills */}
            {!hasConversation && (
              <div className="jv-noscroll mt-3.5 flex w-full items-center gap-2 max-sm:-mx-1 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-1 max-sm:pb-1 max-sm:snap-x sm:flex-wrap sm:justify-center">
                {resolvedStarterPrompts.map((item) => {
                  const Icon = getStarterIcon(item.iconKey);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDraft(item.prompt)}
                      className="jv-chat-starter group inline-flex min-h-10 shrink-0 snap-start items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition-all max-sm:min-h-11"
                    >
                      <Icon
                        size={13.5}
                        className="shrink-0 text-[var(--jv-primary)] transition-transform group-hover:scale-110"
                        aria-hidden="true"
                      />
                      <span className="whitespace-nowrap text-[var(--jv-text)]">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {sessionsLoading && !hasConversation && (
              <p className="jv-faint mt-2 text-center text-[11px]">
                Menyinkronkan riwayat percakapan aman Anda...
              </p>
            )}
          </div>
        </div>
      </motion.section>

      {/* =====================================================================
          MOBILE / TABLET LEFT SLIDE-OVER CHAT SIDEBAR (Chat Baru + Riwayat)
         ===================================================================== */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <>
            <motion.div
              key="mobile-sidebar-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMobileDrawer}
              className="jv-chat-history-scrim lg:hidden"
              aria-hidden="true"
            />

            <motion.aside
              key="mobile-sidebar-drawer"
              id="jv-agent-mobile-sidebar"
              role="dialog"
              aria-modal="true"
              aria-label="Panel chat baru dan riwayat"
              initial={{ opacity: 0, x: -280 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -280 }}
              transition={{ duration: 0.26, ease: SHEET_EASE }}
              className="jv-chat-sidebar-mobile lg:hidden"
            >
              <MobileHistoryDrawerBody
                sessions={sessions}
                filteredSessions={filteredSessions}
                activeSessionId={activeSessionId}
                historyQuery={historyQuery}
                businessName={businessName}
                dataSourcesCount={dataSourcesCount}
                onQueryChange={setHistoryQuery}
                onNewChat={handleNewChat}
                onSelectSession={handleSelectSession}
                onTogglePin={handleTogglePin}
                onRenameSession={handleRenameSession}
                onDeleteSession={handleDeleteSession}
                onClose={closeMobileDrawer}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
