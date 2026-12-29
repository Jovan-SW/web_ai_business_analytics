"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Bell,
  Check,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  LayoutGrid,
  Loader2,
  LogOut,
  Moon,
  PencilLine,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Sun,
  Target,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { authClient } from "@/lib/neon/auth-client";
import {
  deriveDashboardData,
  formatIntDeterministic,
  formatMoneyFull,
  serializeCsvRowsSafe,
  formatMoneyShort,
  formatPercent,
  type AdaptiveKpiTileItem,
} from "@/lib/dashboard/derive-dashboard";
import {
  isActiveJobStatus,
  type IngestionJobDTO,
  type MetricConflictCandidateDTO,
  type MetricSourceType,
  type UnmappedItemDTO,
  type VerifiedMetricDTO,
} from "@/lib/onboarding/ai-types";
import {
  DocumentSummaryModeView,
  InvalidDocumentDiagnosticCard,
  LockedMetricsQuickActionPanel,
  MetricProvenanceDetails,
  SourceBadge,
  VerificationWarningBanner,
  VerifiedHighlightsCard,
} from "@/components/dashboard/AdaptiveDashboardBlocks";
import { FloatingSharkMascot } from "@/components/dashboard/copilot/FloatingSharkMascot";
import { JovixChatbotView } from "@/components/dashboard/copilot/JovixChatbotView";
import { SharkMascotSvg } from "@/components/dashboard/copilot/SharkMascotSvg";
import { buildPersonalizedStarterPrompts } from "@/lib/copilot/starter-prompts";
import { CANONICAL_METRIC_META } from "@/lib/dashboard/accounting-engine";
import type {
  DataSourceDTO,
  UserProfileDTO,
  WorkspaceDTO,
} from "@/lib/onboarding/schema";
import {
  notifyWorkspaceMutated,
  readLastWorkspaceMutationTs,
  subscribeWorkspaceMutations,
} from "@/lib/onboarding/workspace-sync";
import {
  DocumentUploadPanel,
  type DocumentMutationSyncState,
} from "@/components/onboarding/DocumentUploadPanel";
import { JOVIX_DASHBOARD_STYLE } from "./jovix-ai-dashboard-styles";
import { useJovixSpatialEngine } from "./jovix-spatial-engine";
import {
  AllocationDonut,
  CashRunwayTargetCard,
  Count,
  CustomerEconomicsCard,
  DeltaPill,
  EXPO,
  Equaliser,
  JovixLogoMark,
  KpiTile,
  Land,
  LiquidDock,
  MiniBars,
  MiniRing,
  MiniSpark,
  NeuralDataFlowCard,
  PalettePicker,
  PerformanceGauge,
  PillTabs,
  RealFinancialChart,
  RealFinancialLineChart,
  RiseTitle,
  SETTLE,
  Segmented,
  Sheet,
  SlotCount,
  type JovixPalette,
  type JovixTheme,
} from "./jovix-ai-dashboard-primitives";

export interface JovixDashboardInitialState {
  profile: UserProfileDTO;
  workspace: WorkspaceDTO;
  dataSources: DataSourceDTO[];
  latestJob: IngestionJobDTO | null;
}

export interface JovixAiDashboardProps {
  initialState: JovixDashboardInitialState;
  initialPalette?: JovixPalette;
  initialTheme?: JovixTheme;
}

type DashboardView =
  | "copilot"
  | "overview"
  | "financials"
  | "insights"
  | "sources"
  | "settings";
type SourceFilter = "all" | "pdf" | "csv" | "xlsx";

const VIEW_ORDER: Record<DashboardView, number> = {
  copilot: 0,
  overview: 1,
  financials: 2,
  insights: 3,
  sources: 4,
  settings: 5,
};

const MAX_POLL_ATTEMPTS = 45;
const POLL_INTERVAL_MS = 2200;

function formatIsoDateDeterministic(iso: string | null | undefined): string {
  if (!iso) return "—";
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return "—";
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const mIdx = Number(match[2]) - 1;
  return `${Number(match[3])} ${months[mIdx] ?? match[2]} ${match[1]}`;
}

function formatFileSize(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function sanitizeAiCopy(raw: string | null | undefined, fallback: string): string {
  const text = (raw ?? "").trim();
  if (!text) return fallback;
  return text
    .replace(/\bwith\s+gemini\s+multimodal\b/gi, "from your documents")
    .replace(/\bwith\s+gemini\s+ai\b/gi, "with Jovix AI")
    .replace(/\bgemini\s+(?:free\s+tier|api)\b/gi, "AI service")
    .replace(/\bgemini\b/gi, "Jovix AI")
    .replace(/\bpython\s+fastapi\b/gi, "Jovix AI")
    .replace(/\bpython\s+ai\s+engine\b/gi, "Jovix AI engine");
}

function sanitizeSlug(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "workspace";
}

export function JovixAiDashboard({
  initialState,
  initialPalette = "jovix",
  initialTheme = "light",
}: JovixAiDashboardProps) {
  const router = useRouter();

  // Workspace live state
  const [profileState, setProfileState] = useState<UserProfileDTO>(
    initialState.profile
  );
  const [workspace, setWorkspace] = useState<WorkspaceDTO>(
    initialState.workspace
  );
  const [dataSources, setDataSources] = useState<DataSourceDTO[]>(
    initialState.dataSources
  );
  const [latestJob, setLatestJob] = useState<IngestionJobDTO | null>(
    initialState.latestJob
  );
  const [pollTimedOut, setPollTimedOut] = useState(false);
  const lastSyncedTsRef = useRef<number>(
    Number.isFinite(Date.parse(initialState.workspace.updatedAt))
      ? Date.parse(initialState.workspace.updatedAt)
      : 0
  );
  const isResyncingRef = useRef<boolean>(false);

  // Sync local React state immediately whenever Server Component initialState refreshes
  const initialStateSignature = `${initialState.workspace.id}:${initialState.workspace.updatedAt}:${initialState.dataSources.map((d) => d.id).join(",")}:${initialState.latestJob?.id ?? "none"}:${initialState.latestJob?.status ?? "none"}:${initialState.latestJob?.updatedAt ?? "0"}`;
  const prevInitialSigRef = useRef<string>(initialStateSignature);

  useEffect(() => {
    if (prevInitialSigRef.current === initialStateSignature) return;
    prevInitialSigRef.current = initialStateSignature;
    setProfileState(initialState.profile);
    setWorkspace(initialState.workspace);
    setDataSources(initialState.dataSources);
    setLatestJob(initialState.latestJob);
    setPollTimedOut(false);
    const parsedTs = Date.parse(initialState.workspace.updatedAt);
    lastSyncedTsRef.current = Math.max(
      Date.now(),
      Number.isFinite(parsedTs) ? parsedTs : 0
    );
  }, [
    initialStateSignature,
    initialState.profile,
    initialState.workspace,
    initialState.dataSources,
    initialState.latestJob,
  ]);

  // Real-time workspace pull for BFCache restores, multi-tab edits, or prefetched Router Cache hits
  const resyncWorkspaceFromServer = useCallback(async () => {
    if (isResyncingRef.current) return;
    isResyncingRef.current = true;
    try {
      const res = await fetch("/api/onboarding", {
        method: "GET",
        cache: "no-store",
      });
      if (!res.ok) return;
      const fresh = (await res.json()) as {
        profile?: UserProfileDTO;
        workspace?: WorkspaceDTO | null;
        dataSources?: DataSourceDTO[];
        latestJob?: IngestionJobDTO | null;
      };
      if (fresh.profile) setProfileState(fresh.profile);
      if (fresh.workspace) {
        setWorkspace(fresh.workspace);
      }
      if (Array.isArray(fresh.dataSources)) {
        setDataSources(fresh.dataSources);
      }
      if (fresh.latestJob !== undefined) {
        setLatestJob(fresh.latestJob);
        setPollTimedOut(false);
      }
      lastSyncedTsRef.current = Date.now();
    } catch {
      // Ignore transient network hiccups during background sync
    } finally {
      isResyncingRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (readLastWorkspaceMutationTs() > lastSyncedTsRef.current) {
      void resyncWorkspaceFromServer();
    }
    return subscribeWorkspaceMutations(
      () => lastSyncedTsRef.current,
      () => {
        void resyncWorkspaceFromServer();
      }
    );
  }, [resyncWorkspaceFromServer]);

  // Navigation & visual preferences
  const [view, setViewState] = useState<DashboardView>("overview");
  const [tabDir, setTabDir] = useState<1 | -1>(1);
  const [dockHoveredKey, setDockHoveredKey] = useState<string | null>(null);
  const [palette, setPalette] = useState<JovixPalette>(initialPalette);
  const [theme, setTheme] = useState<JovixTheme>(initialTheme);
  const dashboardRootRef = useRef<HTMLDivElement>(null);

  const setView = useCallback((next: DashboardView) => {
    setViewState((prev) => {
      if (prev !== next) {
        setTabDir(VIEW_ORDER[next] >= VIEW_ORDER[prev] ? 1 : -1);
      }
      return next;
    });
  }, []);

  // Zero-re-render, lazy rAF 3D spatial pointer engine (0% idle CPU, touch & reduced-motion safe)
  useJovixSpatialEngine(dashboardRootRef);

  // Interactive search & filter controls
  const [metricQuery, setMetricQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [sourceQuery, setSourceQuery] = useState("");

  // Drawers, popovers & transient actions
  const [uploadSheetOpen, setUploadSheetOpen] = useState(false);
  const [selectedSource, setSelectedSource] = useState<DataSourceDTO | null>(
    null
  );
  const [selectedProvenance, setSelectedProvenance] = useState<{
    key: string;
    label: string;
    displayValue: string;
    rawValue: string | null;
    sourceType: MetricSourceType;
    sourceReference: string;
    evidenceQuote: string | null;
    pageNumber: number | null;
    periodLabel: string | null;
    periodColumn: string | null;
    formula: string | null;
    needsReview: boolean;
  } | null>(null);
  const [isSavingMetricOverride, setIsSavingMetricOverride] = useState(false);
  const [signalsOpen, setSignalsOpen] = useState(false);
  const [exported, setExported] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isTriggeringAi, setIsTriggeringAi] = useState(false);
  const [removingDocId, setRemovingDocId] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const toastTimer = useRef<number | null>(null);
  const signalsRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  // Close signals popover on outside click / Escape
  useEffect(() => {
    if (!signalsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (
        signalsRef.current &&
        !signalsRef.current.contains(e.target as Node)
      ) {
        setSignalsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSignalsOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [signalsOpen]);

  // Live polling when an AI job is active (`queued` | `reading` | `extracting`)
  const activePolling = isActiveJobStatus(latestJob?.status) && !pollTimedOut;

  useEffect(() => {
    if (!activePolling) return;
    let cancelled = false;
    let attempts = 0;
    let timerId: number | null = null;

    const poll = async () => {
      if (cancelled) return;
      attempts += 1;
      try {
        const res = await fetch("/api/onboarding/analysis", {
          cache: "no-store",
        });
        if (!res.ok) {
          if (attempts >= MAX_POLL_ATTEMPTS && !cancelled) {
            setPollTimedOut(true);
          } else if (!cancelled) {
            timerId = window.setTimeout(poll, POLL_INTERVAL_MS);
          }
          return;
        }
        const data = (await res.json()) as {
          workspace?: WorkspaceDTO | null;
          dataSources?: DataSourceDTO[];
          job?: IngestionJobDTO | null;
        };
        if (cancelled) return;

        if (data.workspace) setWorkspace(data.workspace);
        if (Array.isArray(data.dataSources)) setDataSources(data.dataSources);
        if (data.job) setLatestJob(data.job);

        if (isActiveJobStatus(data.job?.status)) {
          if (attempts >= MAX_POLL_ATTEMPTS) {
            setPollTimedOut(true);
          } else {
            timerId = window.setTimeout(poll, POLL_INTERVAL_MS);
          }
        } else if (data.job?.status === "ready_preview") {
          lastSyncedTsRef.current = Date.now();
          notifyWorkspaceMutated();
          router.refresh();
          showToast("AI analysis refreshed your dashboard metrics");
        }
      } catch {
        if (!cancelled) {
          if (attempts >= MAX_POLL_ATTEMPTS) {
            setPollTimedOut(true);
          } else {
            timerId = window.setTimeout(poll, POLL_INTERVAL_MS);
          }
        }
      }
    };

    timerId = window.setTimeout(poll, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      if (timerId) window.clearTimeout(timerId);
    };
  }, [activePolling, router, showToast]);

  // 100% grounded derived dashboard model (zero synthetic figures)
  const derived = useMemo(
    () =>
      deriveDashboardData({
        profile: profileState,
        workspace,
        dataSources,
        latestJob,
      }),
    [profileState, workspace, dataSources, latestJob]
  );

  const enrichedAnalysis =
    latestJob?.resultPayload ?? workspace.aiAnalysis ?? null;
  const activeFileNameSet = useMemo(
    () =>
      new Set(
        dataSources
          .map((d) => (d.fileName ?? "").trim().toLowerCase())
          .filter(Boolean)
      ),
    [dataSources]
  );
  const documentSummaries = useMemo(
    () =>
      (enrichedAnalysis?.analysis.documentSummaries ?? []).filter((doc) =>
        activeFileNameSet.has(doc.fileName.trim().toLowerCase())
      ),
    [enrichedAnalysis, activeFileNameSet]
  );

  // Trigger AI re-analysis via Next.js BFF -> FastAPI Gemini engine
  const handleRunAiAnalysis = async () => {
    if (isTriggeringAi || isActiveJobStatus(latestJob?.status)) return;
    setIsTriggeringAi(true);
    setPollTimedOut(false);
    try {
      const res = await fetch("/api/onboarding/analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId: workspace.id }),
      });
      const payload = (await res.json().catch(() => null)) as {
        job?: IngestionJobDTO;
        error?: string;
      } | null;

      if (!res.ok || !payload?.job) {
        showToast(payload?.error || "Could not start AI analysis right now");
        return;
      }
      setLatestJob(payload.job);
      if (payload.job.status === "failed") {
        showToast(
          sanitizeAiCopy(
            payload.job.errorMessage,
            "AI analysis could not start right now. Please try again."
          )
        );
      } else {
        showToast("AI engine is reading your latest workspace data...");
      }
    } catch {
      showToast("Network error starting AI analysis");
    } finally {
      setIsTriggeringAi(false);
    }
  };

  // Remove document from Data Sources sheet
  const handleDeleteDocument = async (doc: DataSourceDTO) => {
    if (removingDocId) return;
    setRemovingDocId(doc.id);
    try {
      const res = await fetch(
        `/api/onboarding/upload?id=${encodeURIComponent(doc.id)}`,
        { method: "DELETE" }
      );
      const data = (await res.json().catch(() => null)) as {
        workspace?: WorkspaceDTO | null;
        dataSources?: DataSourceDTO[];
        latestJob?: IngestionJobDTO | null;
        error?: string;
      } | null;
      if (!res.ok) {
        showToast(data?.error || "Unable to remove document");
        return;
      }
      if (Array.isArray(data?.dataSources)) {
        setDataSources(data.dataSources);
      } else {
        setDataSources((prev) => prev.filter((d) => d.id !== doc.id));
      }
      if (data?.workspace) {
        setWorkspace(data.workspace);
      } else {
        setWorkspace((prev) => ({ ...prev, aiAnalysis: null }));
      }
      setLatestJob(data?.latestJob ?? null);
      setPollTimedOut(false);
      lastSyncedTsRef.current = notifyWorkspaceMutated();
      router.refresh();
      if (selectedSource?.id === doc.id) setSelectedSource(null);
      showToast(`Removed ${doc.fileName || "document"}`);
    } catch {
      showToast("Network error removing document");
    } finally {
      setRemovingDocId(null);
    }
  };

  // Persist micro-manual inputs, 1-click unmapped mappings, conflict resolutions, or override clears
  const applyMetricOverrideRequest = useCallback(
    async (payload: Record<string, unknown>, successToast: string): Promise<boolean> => {
      if (isSavingMetricOverride) return false;
      setIsSavingMetricOverride(true);
      try {
        const res = await fetch("/api/dashboard/metrics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspaceId: workspace.id,
            ...payload,
          }),
        });
        const data = (await res.json().catch(() => null)) as {
          profile?: UserProfileDTO;
          workspace?: WorkspaceDTO | null;
          dataSources?: DataSourceDTO[];
          latestJob?: IngestionJobDTO | null;
          error?: string;
        } | null;

        if (!res.ok) {
          showToast(data?.error || "Could not save metric update");
          return false;
        }
        if (data?.profile) setProfileState(data.profile);
        if (data?.workspace) setWorkspace(data.workspace);
        if (Array.isArray(data?.dataSources)) setDataSources(data.dataSources);
        if (data?.latestJob !== undefined) setLatestJob(data.latestJob);
        lastSyncedTsRef.current = notifyWorkspaceMutated();
        router.refresh();
        showToast(successToast);
        return true;
      } catch {
        showToast("Network error saving metric update");
        return false;
      } finally {
        setIsSavingMetricOverride(false);
      }
    },
    [isSavingMetricOverride, workspace.id, router, showToast]
  );

  const handleSaveManualInputs = useCallback(
    async (entries: Array<{ metricKey: string; value: string }>): Promise<boolean> => {
      return applyMetricOverrideRequest(
        {
          action: "set_manual",
          entries: entries.map((e) => ({
            metricKey: e.metricKey,
            value: e.value,
            periodLabel: derived.documentDiagnostics?.detectedPeriod ?? null,
          })),
        },
        "Saved manual input and recalculated KPIs"
      );
    },
    [applyMetricOverrideRequest, derived.documentDiagnostics?.detectedPeriod]
  );

  const handleMapUnmappedItem = useCallback(
    async (targetKey: string, item: UnmappedItemDTO): Promise<void> => {
      const targetLabel = CANONICAL_METRIC_META[targetKey]?.label ?? targetKey;
      const previousMapped =
        workspace.detailedProfile?.metricOverrides?.mappedUnmappedItems?.[targetKey];
      const successMsg =
        previousMapped && previousMapped.unmappedId !== item.id
          ? `Replaced ${targetLabel} with "${item.originalLabel}" ("${previousMapped.originalLabel}" returned to unmapped)`
          : `Mapped "${item.originalLabel}" to ${targetLabel}`;

      await applyMetricOverrideRequest(
        {
          action: "map_unmapped",
          metricKey: targetKey,
          unmappedId: item.id,
          originalLabel: item.originalLabel,
          value: item.value,
          rawValue: item.rawValue,
          sourceReference: item.sourceReference,
          evidenceQuote: item.evidenceQuote,
          pageNumber: item.pageNumber,
          periodColumn: item.periodColumn,
        },
        successMsg
      );
    },
    [applyMetricOverrideRequest, workspace.detailedProfile?.metricOverrides?.mappedUnmappedItems]
  );

  const handleResolveConflict = useCallback(
    async (metricKey: string, candidate: MetricConflictCandidateDTO): Promise<void> => {
      await applyMetricOverrideRequest(
        {
          action: "resolve_conflict",
          metricKey,
          value: candidate.value,
          sourceReference: candidate.sourceReference,
          evidenceQuote: candidate.evidenceQuote,
          pageNumber: candidate.pageNumber,
          periodColumn: candidate.periodColumn,
        },
        `Selected ${candidate.displayValue} as authoritative source`
      );
    },
    [applyMetricOverrideRequest]
  );

  const handleClearMetricOverride = useCallback(
    async (metricKey: string): Promise<void> => {
      const ok = await applyMetricOverrideRequest(
        { action: "clear_override", metricKey },
        "Removed override and restored document value"
      );
      if (ok) setSelectedProvenance(null);
    },
    [applyMetricOverrideRequest]
  );

  const openProvenanceFromTile = useCallback((tile: AdaptiveKpiTileItem) => {
    setSelectedProvenance({
      key: tile.key,
      label: tile.label,
      displayValue: tile.displayValue,
      rawValue: tile.rawValue,
      sourceType: tile.sourceType,
      sourceReference: tile.sourceReference,
      evidenceQuote: tile.evidenceQuote,
      pageNumber: tile.pageNumber,
      periodLabel: tile.periodLabel,
      periodColumn: tile.periodColumn,
      formula: tile.formula,
      needsReview: tile.needsReview,
    });
  }, []);

  const openProvenanceFromMetric = useCallback((rec: VerifiedMetricDTO) => {
    setSelectedProvenance({
      key: rec.key,
      label: rec.label,
      displayValue: rec.displayValue,
      rawValue: rec.rawValue,
      sourceType: rec.sourceType,
      sourceReference: rec.sourceReference,
      evidenceQuote: rec.evidenceQuote,
      pageNumber: rec.pageNumber,
      periodLabel: rec.periodLabel,
      periodColumn: rec.periodColumn,
      formula: rec.formula,
      needsReview: rec.needsReview,
    });
  }, []);

  // Grounded CSV Export (strictly real figures — zero invented rows)
  const handleExportCsv = () => {
    const rows: (string | number)[][] = [
      [derived.businessName, "Jovix AI Export"],
      ["Industry", derived.industryLabel],
      ["Currency", derived.currency],
      ["Reporting Cadence", derived.reportingCadence],
      [],
      ["Core Metric", "Value", "Source"],
      [
        "Monthly Revenue",
        derived.monthlyRevenue ?? "Not provided",
        derived.revenueSourceLabel,
      ],
      [
        "Monthly Expenses",
        derived.monthlyExpenses ?? "Not provided",
        derived.expensesSourceLabel,
      ],
      [
        "Est. Monthly Profit",
        derived.monthlyProfit ?? "Not provided",
        "Revenue - Expenses",
      ],
      [
        "Net Margin (%)",
        derived.netMarginPct ?? "Not provided",
        "Computed",
      ],
      [
        "Target Margin (%)",
        derived.targetMarginPct ?? "Not set",
        "Onboarding baseline",
      ],
      ["Health Score (/100)", derived.healthScore, "Computed"],
      ["AI Readiness (/100)", derived.readinessScore, "Profile completeness"],
    ];

    if (derived.cashAndTarget.hasAnyData) {
      rows.push([], ["Cash & Targets", "Value", "Source"]);
      if (derived.cashAndTarget.cashOnHand !== null) {
        rows.push(["Cash & Bank Balance", derived.cashAndTarget.cashOnHand, "Onboarding"]);
      }
      if (derived.cashAndTarget.runwayMonths !== null) {
        rows.push([
          derived.cashAndTarget.isDeficitBurn ? "Cash Runway (Months)" : "Cash Reserve (Months)",
          derived.cashAndTarget.runwayMonths,
          "Computed",
        ]);
      }
      if (derived.cashAndTarget.monthlyRevenueTarget !== null) {
        rows.push(["Monthly Revenue Target", derived.cashAndTarget.monthlyRevenueTarget, "Onboarding"]);
      }
      if (derived.cashAndTarget.topProductName) {
        rows.push([
          `Top Product (${derived.cashAndTarget.topProductName})`,
          derived.cashAndTarget.topProductRevenue ?? "",
          "Onboarding",
        ]);
      }
    }

    if (derived.salesChannelStreams.length > 0) {
      rows.push([], ["Sales Channel", "Monthly Revenue", "Share (%)"]);
      for (const ch of derived.salesChannelStreams) {
        rows.push([ch.name, ch.value, `${ch.sharePct}%`]);
      }
    }

    if (derived.customerEconomics.hasAnyData) {
      rows.push([], ["Customer & Unit Metric", "Value", "Source"]);
      const ce = derived.customerEconomics;
      if (ce.activeCustomers !== null) rows.push(["Active Customers / mo", ce.activeCustomers, "Onboarding"]);
      if (ce.newCustomersMonthly !== null) rows.push(["New Customers / mo", ce.newCustomersMonthly, "Onboarding"]);
      if (ce.monthlyOrders !== null) rows.push(["Monthly Orders", ce.monthlyOrders, "Onboarding"]);
      if (ce.avgOrderValue !== null) rows.push(["Average Order Value", ce.avgOrderValue, ce.aovSource ?? "Onboarding"]);
      if (ce.repeatCustomerPct !== null) rows.push(["Repeat Customer Rate (%)", ce.repeatCustomerPct, "Onboarding"]);
      if (ce.estimatedCac !== null) rows.push(["Estimated CAC", ce.estimatedCac, "Marketing ÷ New Customers"]);
    }

    if (derived.expenseBreakdown.length > 0) {
      rows.push([], ["Expense Category", "Amount", "Source"]);
      for (const item of derived.expenseBreakdown) {
        rows.push([item.category, item.amount, item.sourceReference]);
      }
    }

    if (derived.periodSeries.length > 0) {
      rows.push([], ["Period", "Revenue", "Expenses", "Profit", "Source"]);
      for (const pt of derived.periodSeries) {
        rows.push([
          pt.periodLabel,
          pt.revenue ?? "",
          pt.expenses ?? "",
          pt.profit ?? "",
          pt.sourceReference,
        ]);
      }
    }

    if (derived.extractedMetrics.length > 0) {
      rows.push([], ["AI Extracted Metric", "Value", "Period", "Source"]);
      for (const m of derived.extractedMetrics) {
        rows.push([
          m.label,
          m.displayValue,
          m.period ?? "",
          m.sourceReference,
        ]);
      }
    }

    const csv = serializeCsvRowsSafe(rows);

    const fileName = `jovix-${sanitizeSlug(derived.businessName)}-dashboard.csv`;
    try {
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // Fallback confirmation still fires
    }
    setExported(true);
    window.setTimeout(() => setExported(false), 1800);
    showToast(`Exported ${fileName}`);
  };

  // Smooth circular View Transition theme flip
  const toggleTheme = (e?: ReactMouseEvent<HTMLButtonElement>) => {
    const next: JovixTheme = theme === "light" ? "dark" : "light";
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!doc.startViewTransition || reduce || !e) {
      setTheme(next);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const vt = doc.startViewTransition(() => setTheme(next));
    vt.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${maxRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 520,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {
        // View transition interrupted
      });
  };

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await authClient.signOut();
    } catch {
      // Proceed to sign-in
    } finally {
      router.replace("/sign-in");
      router.refresh();
    }
  };

  // Filtered extracted metrics for Financials ledger
  const filteredMetrics = useMemo(() => {
    const q = metricQuery.trim().toLowerCase();
    return derived.extractedMetrics.filter((m) => {
      if (!q) return true;
      return (
        m.label.toLowerCase().includes(q) ||
        m.displayValue.toLowerCase().includes(q) ||
        m.sourceReference.toLowerCase().includes(q) ||
        (m.period ?? "").toLowerCase().includes(q)
      );
    });
  }, [derived.extractedMetrics, metricQuery]);

  // Filtered data sources for Sources view
  const filteredSources = useMemo(() => {
    const q = sourceQuery.trim().toLowerCase();
    return dataSources.filter((d) => {
      if (sourceFilter !== "all" && d.sourceType !== sourceFilter) return false;
      if (!q) return true;
      return (
        (d.fileName ?? "").toLowerCase().includes(q) ||
        (d.periodLabel ?? "").toLowerCase().includes(q) ||
        d.sourceType.toLowerCase().includes(q)
      );
    });
  }, [dataSources, sourceFilter, sourceQuery]);

  // Real notification signals for dock Bell popover
  const signalNotices = useMemo(() => {
    const list: {
      id: string;
      kind: "insight" | "gap" | "status";
      title: string;
      detail: string;
      target: DashboardView;
    }[] = [];

    if (isActiveJobStatus(latestJob?.status)) {
      list.push({
        id: "active-job",
        kind: "status",
        title: `AI analysis running (${latestJob?.progressPct ?? 20}%)`,
        detail: latestJob?.statusMessage || "Reading your latest documents",
        target: "insights",
      });
    } else if (latestJob?.status === "failed") {
      list.push({
        id: "failed-job",
        kind: "gap",
        title: "Last AI analysis run did not finish",
        detail:
          latestJob.errorMessage || "Open AI Insights to retry the analysis.",
        target: "insights",
      });
    }

    derived.initialInsights.slice(0, 2).forEach((text, i) => {
      list.push({
        id: `insight-${i}`,
        kind: "insight",
        title: "AI Business Signal",
        detail: text,
        target: "insights",
      });
    });

    derived.missingDataQuestions.slice(0, 2).forEach((q, i) => {
      list.push({
        id: `gap-${i}`,
        kind: "gap",
        title: "Missing data to improve accuracy",
        detail: q,
        target: "sources",
      });
    });

    return list;
  }, [latestJob, derived.initialInsights, derived.missingDataQuestions]);

  const navItems: {
    id: DashboardView;
    label: string;
    icon: typeof LayoutGrid;
    isMascotHead?: boolean;
    count?: number;
  }[] = [
    {
      id: "copilot",
      label: "Agent",
      icon: Sparkles,
      isMascotHead: true,
    },
    { id: "overview", label: "Overview", icon: LayoutGrid },
    { id: "financials", label: "Financials", icon: BarChart3 },
    {
      id: "insights",
      label: "AI Insights",
      icon: Sparkles,
      count:
        derived.initialInsights.length > 0
          ? derived.initialInsights.length
          : undefined,
    },
    {
      id: "sources",
      label: "Data Sources",
      icon: FolderOpen,
      count: dataSources.length > 0 ? dataSources.length : undefined,
    },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const viewTitle: Record<DashboardView, string> = {
    copilot: "Agent",
    overview: derived.businessName,
    financials: "Financial Statement",
    insights: "AI Insights",
    sources: "Data Sources",
    settings: "Workspace Settings",
  };

  // Strictly real values for KPI mini visuals (zero fake numbers)
  const revenueMiniBars = useMemo(() => {
    const periodRevs = derived.periodSeries
      .map((p) => p.revenue)
      .filter((n): n is number => n !== null && n > 0);
    if (periodRevs.length >= 2) return periodRevs.slice(-3);
    const grossVal = derived.metricsByKey.gross_profit?.value ?? 0;
    const opVal = derived.metricsByKey.operating_profit?.value ?? 0;
    const expVal = derived.monthlyExpenses ?? 0;
    const profVal = Math.max(0, derived.monthlyProfit ?? 0);
    const secondBar = expVal > 0 ? expVal : Math.max(0, grossVal);
    const thirdBar = profVal > 0 ? profVal : Math.max(0, opVal);
    return [derived.monthlyRevenue ?? 0, secondBar, thirdBar].filter((n) => n > 0);
  }, [
    derived.periodSeries,
    derived.monthlyRevenue,
    derived.monthlyExpenses,
    derived.monthlyProfit,
    derived.metricsByKey.gross_profit?.value,
    derived.metricsByKey.operating_profit?.value,
  ]);

  const realProfitPoints = useMemo(
    () =>
      derived.periodSeries
        .map((p) => p.profit)
        .filter((n): n is number => n !== null),
    [derived.periodSeries]
  );

  const marginTargetShare =
    derived.netMarginPct !== null &&
    derived.targetMarginPct !== null &&
    derived.targetMarginPct > 0
      ? Math.max(0, Math.min(1, derived.netMarginPct / derived.targetMarginPct))
      : derived.netMarginPct !== null
        ? Math.max(0, Math.min(1, derived.netMarginPct / 100))
        : 0;

  return (
    <MotionConfig reducedMotion="user">
      <style>{JOVIX_DASHBOARD_STYLE}</style>
      <div
        ref={dashboardRootRef}
        className="jv relative min-h-dvh w-full overflow-x-clip"
        data-theme={theme}
        data-palette={palette}
      >
        {/* Atmospheric Editorial Mesh */}
        <div
          className="jv-mesh pointer-events-none fixed inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
        </div>

        {/* Liquid Floating Navigation Dock (Left vertical pill on lg+, centered bottom pill on mobile) */}
        <LiquidDock
          activeKey={view}
          hoveredKey={dockHoveredKey}
          onHoverLeave={() => setDockHoveredKey(null)}
          ariaLabel="Primary workspace navigation"
          className="jv-dock-shell fixed bottom-[max(14px,env(safe-area-inset-bottom))] left-1/2 z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-full bg-[var(--jv-dock)] p-1.5 text-[var(--jv-on-dock)] shadow-[var(--jv-shadow-pop)] backdrop-blur-md sm:gap-1 lg:bottom-auto lg:left-5 lg:top-1/2 lg:translate-x-0 lg:-translate-y-1/2 lg:flex-col lg:gap-1.5 lg:py-2"
        >
          <Link
            href="/"
            onPointerEnter={() => setDockHoveredKey(null)}
            onFocus={() => setDockHoveredKey(null)}
            aria-label="Jovix AI home"
            className="jv-dock-home hidden h-11 w-11 place-items-center rounded-full text-[#F7F5F0] lg:grid"
          >
            <JovixLogoMark className="h-5 w-5" />
          </Link>
          <span
            aria-hidden="true"
            className="relative z-[2] my-0.5 hidden h-px w-6 bg-white/15 lg:block"
          />

          {navItems.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-dock-item={item.id}
                aria-current={active ? "page" : undefined}
                aria-label={item.label}
                onPointerEnter={() => setDockHoveredKey(item.id)}
                onFocus={() => setDockHoveredKey(item.id)}
                onClick={() => setView(item.id)}
                className={`jv-dock-btn ${item.isMascotHead ? "jv-dock-btn-shark" : ""}`}
              >
                {item.isMascotHead ? (
                  <SharkMascotSvg
                    pose={
                      active
                        ? "happy"
                        : isTriggeringAi || isActiveJobStatus(latestJob?.status)
                          ? "thinking"
                          : "idle"
                    }
                    variant="head"
                    trackCursor={false}
                    className="h-8 w-8"
                  />
                ) : (
                  <Icon size={18} strokeWidth={2} aria-hidden="true" />
                )}
                {item.count ? (
                  <span className="jv-nav-badge absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D97706] px-1 text-[10px] font-bold text-white lg:right-1 lg:top-1">
                    {item.count}
                  </span>
                ) : null}
                <span className="jv-tipr">{item.label}</span>
              </button>
            );
          })}

          <span
            aria-hidden="true"
            className="relative z-[2] mx-0.5 hidden h-5 w-px bg-white/15 sm:block lg:mx-0 lg:my-0.5 lg:h-px lg:w-6"
          />

          {/* Signals Popover Trigger */}
          <div ref={signalsRef} className="relative z-[2] hidden sm:block">
            <button
              type="button"
              data-dock-item="signals"
              data-dock-kind="signals"
              aria-expanded={signalsOpen}
              aria-label={`Signals and notifications (${signalNotices.length})`}
              onPointerEnter={() => setDockHoveredKey("signals")}
              onFocus={() => setDockHoveredKey("signals")}
              onClick={() => setSignalsOpen((o) => !o)}
              className="jv-dock-btn"
            >
              <Bell size={18} strokeWidth={2} aria-hidden="true" />
              <span className="jv-tipr">Signals</span>
            </button>

            <AnimatePresence>
              {signalsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.24, ease: EXPO }}
                  onPointerEnter={() => setDockHoveredKey(null)}
                  className="jv-float absolute bottom-[calc(100%+14px)] right-[-48px] z-40 w-[min(330px,calc(100vw-28px))] rounded-2xl p-4 text-[var(--jv-text)] lg:bottom-0 lg:left-[calc(100%+16px)] lg:right-auto"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-[13.5px] font-bold">
                      Workspace Signals
                    </p>
                    <span className="jv-faint text-[11.5px]">
                      {signalNotices.length} active
                    </span>
                  </div>
                  {signalNotices.length === 0 ? (
                    <p className="jv-muted py-4 text-center text-xs">
                      No alerts yet. Run AI analysis or upload a report to populate executive signals.
                    </p>
                  ) : (
                    <ul className="m-0 grid list-none gap-2 p-0">
                      {signalNotices.map((n) => (
                        <li key={n.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setView(n.target);
                              setSignalsOpen(false);
                            }}
                            className="jv-row flex w-full items-start gap-2.5 rounded-xl p-2 text-left"
                          >
                            <span
                              className={`jv-row-icon mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                n.kind === "gap"
                                  ? "bg-[var(--jv-warn-soft)] text-[var(--jv-warn)]"
                                  : "bg-[var(--jv-primary-soft)] text-[var(--jv-primary-ink)]"
                              }`}
                            >
                              {n.kind === "gap" ? (
                                <AlertCircle size={14} aria-hidden="true" />
                              ) : (
                                <Sparkles size={14} aria-hidden="true" />
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-xs font-semibold">
                                {n.title}
                              </span>
                              <span className="jv-muted mt-0.5 line-clamp-2 block text-[11.5px] leading-snug">
                                {n.detail}
                              </span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            data-dock-item="theme"
            data-dock-kind="theme"
            aria-label={
              theme === "light" ? "Switch to dark mode" : "Switch to light mode"
            }
            onPointerEnter={() => setDockHoveredKey("theme")}
            onFocus={() => setDockHoveredKey("theme")}
            onClick={toggleTheme}
            className="jv-dock-btn"
          >
            {theme === "light" ? (
              <Moon size={18} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Sun size={18} strokeWidth={2} aria-hidden="true" />
            )}
            <span className="jv-tipr">
              {theme === "light" ? "Dark mode" : "Light mode"}
            </span>
          </button>
        </LiquidDock>

        {/* Main Content Canvas */}
        <div
          className={`relative z-10 px-4 pb-28 pt-5 sm:px-6 sm:pt-6 ${
            view === "copilot"
              ? "w-full lg:mx-0 lg:max-w-none lg:pb-6 lg:pl-[90px] lg:pr-6"
              : "mx-auto max-w-[1440px] lg:pb-12 lg:pl-[92px] lg:pr-8"
          }`}
        >
          {/* Top Bar (Hidden on desktop for Agent tab because Agent renders the top nav bar alongside its full-height history sidebar; title hidden on Agent tab everywhere) */}
          <header
            className={`jv-topbar mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-6 max-sm:mb-3 max-sm:flex-nowrap max-sm:gap-2.5 ${
              view === "copilot" ? "lg:hidden" : ""
            }`}
          >
            <div className="flex min-w-0 items-center gap-3 max-sm:gap-2.5">
              <Link
                href="/"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--jv-dock)] text-[var(--jv-on-dock)] lg:hidden max-sm:h-11 max-sm:w-11"
                aria-label="Jovix AI home"
              >
                <JovixLogoMark className="h-5 w-5" />
              </Link>
              {view !== "copilot" && (
                <div className="jv-brand-3d-head min-w-0">
                  <div className="jv-eyebrow-3d flex items-center gap-2 max-sm:gap-1.5">
                    <span className="jv-faint truncate text-[13px] font-semibold max-sm:text-[11.5px]">
                      {derived.detectedBusinessType}
                    </span>
                  </div>
                  <RiseTitle
                    key={view}
                    text={viewTitle[view]}
                    className="jv-title-3d mt-0.5 max-w-full"
                  />
                </div>
              )}
            </div>

            {/* Dual-edge gliding PillTabs (Desktop & Tablet) */}
            <div className="hidden lg:block">
              <PillTabs
                label="Dashboard views"
                items={navItems.map((n) => ({
                  id: n.id,
                  label: n.label,
                  count: n.count,
                }))}
                value={view}
                onSelect={setView}
              />
            </div>

            {/* Owner Pill & Quick Setup Link */}
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/onboarding"
                className="jv-btn jv-btn-sm hidden sm:inline-flex"
              >
                <PencilLine
                  size={14}
                  className="jv-ic-pencil"
                  aria-hidden="true"
                />
                Edit Setup
              </Link>
              <button
                type="button"
                onClick={() => setView("settings")}
                aria-label="Open workspace settings"
                className="jv-owner-btn flex min-h-[42px] items-center gap-2.5 rounded-full bg-[var(--jv-glass-2)] py-1 pl-1.5 pr-3.5 shadow-[inset_0_0_0_1px_var(--jv-line-2)] hover:bg-[var(--jv-glass-3)] max-sm:h-11 max-sm:w-11 max-sm:justify-center max-sm:p-0"
              >
                <span className="jv-owner-avatar flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--jv-primary)] text-xs font-bold text-[var(--jv-on-pill)]">
                  {derived.ownerInitials}
                </span>
                <span className="hidden max-w-[140px] truncate text-[14px] font-semibold sm:inline">
                  {derived.ownerName}
                </span>
              </button>
            </div>
          </header>

          {/* Scrollable PillTabs on Mobile & Tablet (< lg) so Overview / Financials / AI Insights are clearly switchable */}
          <div className="mb-4 lg:hidden">
            <PillTabs
              label="Dashboard views"
              items={navItems.map((n) => ({
                id: n.id,
                label: n.label,
                count: n.count,
              }))}
              value={view}
              onSelect={setView}
            />
          </div>

          {/* Live AI Job Banner */}
          <AnimatePresence>
            {isActiveJobStatus(latestJob?.status) && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: EXPO }}
                className="jv-pane mb-5 flex flex-wrap items-center justify-between gap-3 p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--jv-primary-soft)] text-[var(--jv-primary-ink)]">
                    <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold">
                      AI Engine reading your business data (
                      {latestJob?.progressPct ?? 25}%)
                    </p>
                    <p className="jv-muted truncate text-xs">
                      {sanitizeAiCopy(
                        latestJob?.statusMessage,
                        "Extracting KPIs, citations, and insights..."
                      )}
                    </p>
                  </div>
                </div>
                {pollTimedOut ? (
                  <button
                    type="button"
                    onClick={() => setPollTimedOut(false)}
                    className="jv-btn jv-btn-sm jv-btn-ink"
                  >
                    <RefreshCw size={14} aria-hidden="true" />
                    Check status
                  </button>
                ) : (
                  <div className="jv-well h-2 w-full overflow-hidden rounded-full sm:w-44">
                    <motion.div
                      className="h-full rounded-full bg-[var(--jv-primary)]"
                      animate={{
                        width: `${Math.max(12, latestJob?.progressPct ?? 25)}%`,
                      }}
                      transition={{ duration: 0.45, ease: EXPO }}
                    />
                  </div>
                )}
              </motion.div>
            )}

            {latestJob?.status === "failed" && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--jv-down)]/30 bg-[var(--jv-down-soft)] px-4 py-3.5 text-[var(--jv-down)]"
                role="alert"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
                  <p className="text-[13px] font-semibold">
                    {sanitizeAiCopy(
                      latestJob.errorMessage,
                      "AI analysis stopped before finishing. Retry to refresh insights."
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleRunAiAnalysis()}
                  disabled={isTriggeringAi}
                  className="jv-btn jv-btn-sm jv-btn-ink disabled:opacity-65"
                >
                  {isTriggeringAi ? (
                    <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <RefreshCw size={14} aria-hidden="true" />
                  )}
                  {isTriggeringAi ? "Retrying..." : "Retry AI Analysis"}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ═════════════════════════════════════════════════════════════════
              VIEW 0: JOVIX AI BUSINESS COPILOT (Hammerhead Shark Chatbot UI)
              ═════════════════════════════════════════════════════════════════ */}
          {view === "copilot" && (
            <JovixChatbotView
              workspaceId={workspace.id}
              businessName={derived.businessName}
              industryLabel={derived.industryLabel}
              currency={derived.currency}
              dataSourcesCount={dataSources.length}
              revenueSummary={
                derived.monthlyRevenue !== null
                  ? formatMoneyShort(derived.monthlyRevenue, derived.currency)
                  : null
              }
              marginSummary={
                derived.netMarginPct !== null
                  ? formatPercent(derived.netMarginPct)
                  : null
              }
              hasWarnings={derived.verificationWarnings.length > 0}
              starterPrompts={buildPersonalizedStarterPrompts(derived)}
              desktopTopBar={
                <header className="jv-topbar mb-5 hidden items-center justify-between gap-3 lg:flex">
                  <div className="min-w-0 flex-1 flex justify-center">
                    <PillTabs
                      label="Dashboard views"
                      items={navItems.map((n) => ({
                        id: n.id,
                        label: n.label,
                        count: n.count,
                      }))}
                      value={view}
                      onSelect={setView}
                    />
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href="/onboarding"
                      className="jv-btn jv-btn-sm hidden xl:inline-flex"
                    >
                      <PencilLine
                        size={14}
                        className="jv-ic-pencil"
                        aria-hidden="true"
                      />
                      Edit Setup
                    </Link>
                    <button
                      type="button"
                      onClick={() => setView("settings")}
                      aria-label="Open workspace settings"
                      className="jv-owner-btn flex min-h-[42px] items-center gap-2.5 rounded-full bg-[var(--jv-glass-2)] py-1 pl-1.5 pr-1.5 shadow-[inset_0_0_0_1px_var(--jv-line-2)] hover:bg-[var(--jv-glass-3)] xl:pr-3.5"
                    >
                      <span className="jv-owner-avatar flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--jv-primary)] text-xs font-bold text-[var(--jv-on-pill)]">
                        {derived.ownerInitials}
                      </span>
                      <span className="hidden max-w-[140px] truncate text-[14px] font-semibold xl:inline">
                        {derived.ownerName}
                      </span>
                    </button>
                  </div>
                </header>
              }
            />
          )}

          {/* ═════════════════════════════════════════════════════════════════
              VIEW 1: OVERVIEW (VisionOS 3D Spatial Layered Glass · Zero Empty Cards)
              ═════════════════════════════════════════════════════════════════ */}
          {view === "overview" && (
            <div key="view-overview" className="jv-tab-stage flex flex-col gap-4">
              {/* 3D Spatial Glass Executive Summary Ribbon + Optical Refraction Horizon Rail */}
              <div className="space-y-3">
                <motion.div
                  style={{ transformPerspective: 1100, transformOrigin: "50% 80%" }}
                  initial={{ opacity: 0, y: 12, rotateX: 8 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ duration: 0.48, ease: EXPO }}
                >
                  <div
                    data-jv-3d="wide"
                    className="jv-pane jv-summary-3d-bar flex flex-wrap items-center justify-between gap-3 px-4 py-3 max-sm:px-3.5 max-sm:py-2.5"
                  >
                    <p className="jv-muted jv-z2 flex flex-wrap items-center gap-2 text-[15px] max-sm:text-[14px]">
                      <Sparkles
                        size={15}
                        className="jv-ov-spark jv-z3 shrink-0 text-[var(--jv-primary-ink)]"
                        aria-hidden="true"
                      />
                      <span>Executive summary for</span>
                      <strong className="jv-summary-biz jv-z4 font-bold">
                        {derived.businessName}
                      </strong>
                    </p>
                    <div className="jv-z3 flex w-full gap-2 sm:w-auto">
                      <button
                        type="button"
                        onClick={() => setUploadSheetOpen(true)}
                        className="jv-btn flex-1 sm:flex-none"
                      >
                        <UploadCloud
                          size={15}
                          className="jv-ic-up"
                          aria-hidden="true"
                        />
                        Upload data
                      </button>
                      <button
                        type="button"
                        onClick={handleExportCsv}
                        className="jv-btn jv-btn-ink flex-1 sm:flex-none"
                      >
                        <motion.span
                          key={String(exported)}
                          initial={{ scale: 0.72 }}
                          animate={{ scale: 1 }}
                          transition={{ duration: 0.4, ease: SETTLE }}
                          className="inline-flex"
                        >
                          {exported ? (
                            <Check size={15} aria-hidden="true" />
                          ) : (
                            <Download
                              size={15}
                              className="jv-ic-down"
                              aria-hidden="true"
                            />
                          )}
                        </motion.span>
                        Export CSV
                      </button>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  aria-hidden="true"
                  className="jv-stage-rail origin-left"
                  initial={{ scaleX: 0, opacity: 0.35 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ duration: 0.62, ease: EXPO }}
                >
                  <span className="jv-stage-rail-beam" />
                </motion.div>
              </div>

              {/* Verification & Consistency Warning Banner (Scale mismatch, accounting variance, multi-source conflicts) */}
              <VerificationWarningBanner
                warnings={derived.verificationWarnings}
                conflicts={derived.metricConflicts}
                completeness={derived.completeness}
                diagnostics={derived.documentDiagnostics}
                onResolveConflict={handleResolveConflict}
                onReviewClick={() => setView("financials")}
                isSaving={isSavingMetricOverride}
              />

              {/* MODE 1: INVALID DOCUMENT GATE (blocks empty dashboard) */}
              {derived.displayMode === "invalid_document" && (
                <InvalidDocumentDiagnosticCard
                  diagnostics={derived.documentDiagnostics}
                  businessName={derived.businessName}
                  onUploadClick={() => setUploadSheetOpen(true)}
                  onQuickManualSave={handleSaveManualInputs}
                  isSaving={isSavingMetricOverride}
                />
              )}

              {/* MODE 2: PROPORTIONAL DOCUMENT SUMMARY MODE (valid doc, sparse core KPIs) */}
              {derived.displayMode === "document_summary" && (
                <>
                  <DocumentSummaryModeView
                    businessName={derived.businessName}
                    diagnostics={derived.documentDiagnostics}
                    completeness={derived.completeness}
                    adaptiveTiles={derived.adaptiveKpiTiles}
                    allVerifiedMetrics={derived.verifiedMetrics}
                    mappedTargets={workspace.detailedProfile?.metricOverrides?.mappedUnmappedItems}
                    unmappedItems={derived.unmappedItems}
                    currency={derived.currency}
                    onInspectTile={openProvenanceFromTile}
                    onMapUnmapped={handleMapUnmappedItem}
                    onUploadClick={() => setUploadSheetOpen(true)}
                    isSaving={isSavingMetricOverride}
                  />
                  <LockedMetricsQuickActionPanel
                    lockedMetrics={derived.lockedMetrics}
                    unmappedItems={derived.unmappedItems}
                    completeness={derived.completeness}
                    diagnostics={derived.documentDiagnostics}
                    currency={derived.currency}
                    onSaveManualInputs={handleSaveManualInputs}
                    onMapUnmapped={handleMapUnmappedItem}
                    onUploadComplementary={() => setUploadSheetOpen(true)}
                    isSaving={isSavingMetricOverride}
                  />
                </>
              )}

              {/* MODE 3: ADAPTIVE FULL DASHBOARD (ZERO EMPTY CARDS IN MAIN GRID!) */}
              {derived.displayMode === "full_dashboard" && (() => {
                const hasFinancialBarData =
                  derived.costPillarBars.length >= 2 ||
                  derived.financialBars.length > 0 ||
                  derived.extractedCurrencyBars.length >= 2;
                const hasLineChartData =
                  derived.periodSeries.length >= 2 ||
                  derived.extractedCurrencyBars.length >= 2;
                const hasAllocationData =
                  derived.allocationSegments.length > 0 && derived.allocationTotal > 0;
                const hasChannelStreams = derived.salesChannelStreams.length > 0;
                const hasCashData = derived.cashAndTarget.hasAnyData;
                const hasCustomerData = derived.customerEconomics.hasAnyData;
                const extraVerifiedForHighlights = derived.verifiedMetrics.filter(
                  (vm) => !derived.adaptiveKpiTiles.some((t) => t.key === vm.key)
                );
                const showVerifiedHighlightsCard =
                  extraVerifiedForHighlights.length > 0 || derived.unmappedItems.length > 0;

                const tileCount = derived.adaptiveKpiTiles.length;
                const tileGridClass =
                  tileCount <= 1
                    ? "grid-cols-1"
                    : tileCount === 2
                      ? "grid-cols-1 sm:grid-cols-2"
                      : tileCount === 3
                        ? "grid-cols-1 sm:grid-cols-3"
                        : "grid-cols-2 @[780px]:grid-cols-4";

                return (
                  <div className="@container">
                    <div className="grid grid-cols-12 gap-4 max-sm:gap-3">
                      {/* Adaptive Verified KPI Tiles (ZERO empty/dash tiles; smart substitution + source provenance) */}
                      {tileCount > 0 && (
                        <section
                          aria-label="Verified key business metrics"
                          className={`col-span-12 grid gap-4 max-sm:gap-2.5 ${tileGridClass}`}
                        >
                          {derived.adaptiveKpiTiles.map((tile, idx) => (
                            <KpiTile
                              key={tile.id}
                              i={idx}
                              tone={tile.tone}
                              label={tile.label}
                              tip={tile.tip}
                              value={tile.value}
                              format={(n) =>
                                tile.unit === "currency"
                                  ? formatMoneyShort(n, derived.currency)
                                  : tile.unit === "percent"
                                    ? formatPercent(n, 1)
                                    : tile.unit === "ratio"
                                      ? `${n.toFixed(2)}x`
                                      : formatIntDeterministic(n)
                              }
                              subline={
                                tile.deltaValue !== null && tile.deltaValue !== undefined ? (
                                  <>
                                    <DeltaPill
                                      value={tile.deltaValue}
                                      suffix={tile.deltaSuffix ?? "%"}
                                    />
                                    <span className="whitespace-normal break-words [overflow-wrap:anywhere]">
                                      {tile.sublineText}
                                    </span>
                                  </>
                                ) : (
                                  <span className="whitespace-normal break-words [overflow-wrap:anywhere]">
                                    {tile.sublineText}
                                  </span>
                                )
                              }
                              moreLabel={tile.moreLabel}
                              onMore={() => openProvenanceFromTile(tile)}
                            >
                              {idx === 0 ? (
                                <MiniBars values={revenueMiniBars} delay={0.32} />
                              ) : idx === 1 ? (
                                <MiniSpark
                                  values={realProfitPoints}
                                  ratioPct={
                                    derived.netMarginPct ??
                                    derived.metricsByKey.gross_margin_pct?.value ??
                                    null
                                  }
                                  delay={0.36}
                                />
                              ) : idx === 2 ? (
                                <MiniRing
                                  share={
                                    tile.key === "net_margin_pct"
                                      ? marginTargetShare
                                      : tile.unit === "percent"
                                        ? Math.max(0, Math.min(1, Math.abs(tile.value) / 100))
                                        : derived.completeness.coveragePct / 100
                                  }
                                  delay={0.4}
                                />
                              ) : (
                                <Equaliser
                                  score={
                                    tile.unit === "percent"
                                      ? Math.max(18, Math.min(100, Math.abs(tile.value)))
                                      : derived.completeness.coveragePct
                                  }
                                  delay={0.44}
                                />
                              )}
                            </KpiTile>
                          ))}
                        </section>
                      )}

                      {/* Executive Health Score Gauge (Smoked VisionOS Dark Glass Card) */}
                      <Land
                        i={1}
                        label="Executive health score"
                        spatialProfile="hero"
                        enterDir={tabDir}
                        enterSweep
                        wrapperClassName={`col-span-12 ${
                          hasFinancialBarData || showVerifiedHighlightsCard
                            ? "@[1100px]:col-span-4"
                            : "@[1100px]:col-span-12"
                        }`}
                        className="jv-forest flex flex-col p-5 max-sm:p-4 @[700px]:grid @[700px]:grid-cols-2 @[700px]:items-center @[700px]:gap-x-6 @[1100px]:flex"
                      >
                        <header className="mb-3 flex min-h-8 items-center justify-between @[700px]:col-span-2">
                          <h2 className="jv-z2 jv-z2-title text-[17px] font-bold">
                            Business health score
                          </h2>
                        </header>

                        <PerformanceGauge
                          score={derived.healthScore}
                          badgeText={
                            derived.marginGapPct !== null
                              ? `${derived.marginGapPct >= 0 ? "+" : ""}${derived.marginGapPct.toFixed(1)} pt`
                              : derived.netMarginPct !== null
                                ? `${derived.netMarginPct.toFixed(1)}%`
                                : `${derived.completeness.coveragePct}%`
                          }
                          positive={
                            derived.marginGapPct !== null
                              ? derived.marginGapPct >= 0
                              : derived.netMarginPct !== null
                                ? derived.netMarginPct >= 0
                                : derived.completeness.coveragePct >= 50
                          }
                        />

                        <div className="flex flex-col @[1100px]:contents">
                          <div className="mt-4 grid gap-1.5">
                            <h3 className="jv-z2 text-[16px] font-bold">
                              {derived.healthHeadline}
                            </h3>
                            <p className="jv-muted jv-z1 line-clamp-3 text-[14px] leading-relaxed">
                              {derived.healthSummary}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setView("insights")}
                            className="jv-link-action jv-z3 mt-auto inline-flex items-center gap-1.5 self-start pt-4 text-[13.5px] font-semibold underline decoration-[var(--jv-line-2)] underline-offset-[3px] hover:decoration-current max-sm:mt-4 max-sm:min-h-[44px] max-sm:w-full max-sm:justify-between max-sm:border-t max-sm:border-white/12 max-sm:pt-3 max-sm:no-underline"
                          >
                            Open AI Insights
                            <ArrowRight size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </Land>

                      {/* Real Financial Boxy Bar Chart (ONLY rendered when real data exists; otherwise smartly substituted) */}
                      {hasFinancialBarData ? (
                        <Land
                          i={2}
                          label="Operating cost and profit pillars"
                          spatialProfile="card"
                          enterDir={tabDir}
                          enterSweep
                          wrapperClassName="col-span-12 @[1100px]:col-span-8"
                          className="jv-pane p-5 max-sm:p-4"
                        >
                          <RealFinancialChart
                            costPillarBars={derived.costPillarBars}
                            financialBars={derived.financialBars}
                            periodSeries={derived.periodSeries}
                            extractedCurrencyBars={derived.extractedCurrencyBars}
                            targetProfit={derived.targetProfit}
                            currency={derived.currency}
                            defaultMode={
                              derived.costPillarBars.length >= 2
                                ? "costs"
                                : derived.financialBars.length > 0
                                  ? "core"
                                  : "extracted"
                            }
                            onUploadClick={() => setUploadSheetOpen(true)}
                          />
                        </Land>
                      ) : showVerifiedHighlightsCard ? (
                        <Land
                          i={2}
                          label="Verified document highlights"
                          spatialProfile="card"
                          enterDir={tabDir}
                          enterSweep
                          wrapperClassName="col-span-12 @[1100px]:col-span-8"
                          className="jv-pane p-5 max-sm:p-4"
                        >
                          <VerifiedHighlightsCard
                            metrics={extraVerifiedForHighlights.length > 0 ? extraVerifiedForHighlights : derived.verifiedMetrics}
                            allVerifiedMetrics={derived.verifiedMetrics}
                            mappedTargets={workspace.detailedProfile?.metricOverrides?.mappedUnmappedItems}
                            unmappedItems={derived.unmappedItems}
                            diagnostics={derived.documentDiagnostics}
                            currency={derived.currency}
                            onInspectMetric={openProvenanceFromMetric}
                            onMapUnmapped={handleMapUnmappedItem}
                            isSaving={isSavingMetricOverride}
                          />
                        </Land>
                      ) : null}

                      {/* Multi-Period Trend Line Chart (ONLY when 2+ real periods or 2+ verified currency figures exist) */}
                      {hasLineChartData && (
                        <Land
                          i={3}
                          label="Multi-period trend line chart"
                          spatialProfile="card"
                          enterDir={tabDir}
                          enterSweep
                          wrapperClassName={`col-span-12 ${
                            hasAllocationData ? "@[1100px]:col-span-7" : "@[1100px]:col-span-12"
                          }`}
                          className="jv-pane p-5 max-sm:p-4"
                        >
                          <RealFinancialLineChart
                            periodSeries={derived.periodSeries}
                            periodSeriesSource={derived.periodSeriesSource}
                            extractedCurrencyBars={derived.extractedCurrencyBars}
                            currency={derived.currency}
                            onUploadClick={() => setUploadSheetOpen(true)}
                          />
                        </Land>
                      )}

                      {/* Real Allocation Donut (ONLY when real segments exist) */}
                      {hasAllocationData && (
                        <Land
                          i={4}
                          label="Financial allocation"
                          spatialProfile="card"
                          enterDir={tabDir}
                          wrapperClassName={`col-span-12 ${
                            hasLineChartData ? "@[1100px]:col-span-5" : "@[1100px]:col-span-12"
                          }`}
                          className="jv-pane p-5 max-sm:p-4"
                        >
                          <AllocationDonut
                            title={derived.allocationTitle}
                            total={derived.allocationTotal}
                            segments={derived.allocationSegments}
                            currency={derived.currency}
                          />
                        </Land>
                      )}

                      {/* Sales Channels Neural Convergence (ONLY when real channels exist) OR Verified Document Highlights Substitution */}
                      {hasChannelStreams ? (
                        <Land
                          i={5}
                          label="Sales channels neural convergence"
                          spatialProfile="hero"
                          enterDir={tabDir}
                          enterSweep
                          wrapperClassName="col-span-12 @[1100px]:col-span-7"
                          className="jv-forest p-5 max-sm:p-4"
                        >
                          <NeuralDataFlowCard
                            businessName={derived.businessName}
                            detectedBusinessType={derived.detectedBusinessType}
                            currency={derived.currency}
                            healthScore={derived.healthScore}
                            readinessScore={derived.readinessScore}
                            monthlyRevenue={derived.monthlyRevenue}
                            monthlyProfit={derived.monthlyProfit}
                            netMarginPct={derived.netMarginPct}
                            salesChannelStreams={derived.salesChannelStreams}
                            salesChannelTotal={derived.salesChannelTotal}
                            topProductName={derived.cashAndTarget.topProductName}
                            documentCount={derived.documentCount}
                            latestFileName={dataSources[0]?.fileName ?? null}
                            extractedMetricCount={derived.extractedMetrics.length}
                            insightCount={derived.initialInsights.length}
                            kpiCount={derived.kpiDictionary.length}
                            cashOnHand={derived.cashAndTarget.cashOnHand}
                            onNavigate={(target) => setView(target)}
                          />
                        </Land>
                      ) : hasFinancialBarData && showVerifiedHighlightsCard ? (
                        <Land
                          i={5}
                          label="Verified extra document metrics"
                          spatialProfile="card"
                          enterDir={tabDir}
                          wrapperClassName="col-span-12 @[1100px]:col-span-7"
                          className="jv-pane p-5 max-sm:p-4"
                        >
                          <VerifiedHighlightsCard
                            metrics={extraVerifiedForHighlights}
                            allVerifiedMetrics={derived.verifiedMetrics}
                            mappedTargets={workspace.detailedProfile?.metricOverrides?.mappedUnmappedItems}
                            unmappedItems={derived.unmappedItems}
                            diagnostics={derived.documentDiagnostics}
                            currency={derived.currency}
                            onInspectMetric={openProvenanceFromMetric}
                            onMapUnmapped={handleMapUnmappedItem}
                            isSaving={isSavingMetricOverride}
                          />
                        </Land>
                      ) : null}

                      {/* Business Context & Top AI Signals (only paired nicely; never leaves orphan holes) */}
                      <Land
                        i={6}
                        label="Business context and signals"
                        spatialProfile="card"
                        enterDir={tabDir}
                        wrapperClassName={`col-span-12 ${
                          hasChannelStreams || (hasFinancialBarData && showVerifiedHighlightsCard)
                            ? "@[1100px]:col-span-5"
                            : "@[1100px]:col-span-12"
                        }`}
                        className="jv-pane jv-ov-priorities flex flex-col justify-between gap-4 p-5 max-sm:p-4"
                      >
                        <div>
                          <header className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                            <h2 className="jv-ov-heading jv-z2 jv-z2-title flex items-center gap-2 text-[17px] font-bold">
                              <span className="jv-live-dot" aria-hidden="true" />
                              Grounded business signals
                            </h2>
                            <button
                              type="button"
                              onClick={() => setView("insights")}
                              className="jv-muted jv-link-action jv-z3 text-[13.5px] font-semibold underline underline-offset-2 hover:text-[var(--jv-text)]"
                            >
                              All AI insights
                            </button>
                          </header>

                          {(derived.primaryGoal || derived.keyChallenges) && (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 @[1100px]:grid-cols-1 @[1280px]:grid-cols-2">
                              {derived.primaryGoal && (
                                <div
                                  data-jv-3d="sub"
                                  className="jv-surface-card jv-ov-goal-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-4"
                                >
                                  <p className="jv-faint jv-z2 flex items-center gap-1.5 text-[13px] font-semibold">
                                    <Target
                                      size={14}
                                      className="jv-card-badge jv-target-ic jv-z3"
                                      aria-hidden="true"
                                    />
                                    Primary goal
                                  </p>
                                  <p className="jv-z3 mt-1.5 text-[15px] font-semibold leading-snug">
                                    {derived.primaryGoal}
                                  </p>
                                </div>
                              )}

                              {derived.keyChallenges && (
                                <div
                                  data-jv-3d="sub"
                                  className="jv-surface-card jv-ov-challenge-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-4"
                                >
                                  <p className="jv-faint jv-z2 text-[13px] font-semibold">
                                    Key challenge
                                  </p>
                                  <p className="jv-z3 mt-1.5 line-clamp-3 text-[14.5px] leading-relaxed">
                                    {derived.keyChallenges}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          {derived.initialInsights.length > 0 && (
                            <ul className="m-0 mt-3 grid list-none gap-2 p-0">
                              {derived.initialInsights.slice(0, 3).map((sig, i) => (
                                <li
                                  key={i}
                                  data-jv-3d="sub"
                                  className="jv-surface-card jv-ov-signal-row flex items-start gap-2.5 rounded-xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] px-3.5 py-3 text-[14.5px] leading-relaxed"
                                >
                                  <Sparkles
                                    size={15}
                                    style={{ "--jv-idx": i } as CSSProperties}
                                    className="jv-card-badge jv-ov-spark jv-z3 mt-1 shrink-0 text-[var(--jv-primary-ink)]"
                                    aria-hidden="true"
                                  />
                                  <span className="jv-z2">{sig}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--jv-line)] pt-3 max-sm:flex-col max-sm:items-start max-sm:gap-2.5">
                          <span className="jv-faint jv-z1 text-[13px]">
                            {derived.industryLabel} ·{" "}
                            {derived.businessModel.toUpperCase()}
                            {derived.teamSize ? ` · ${derived.teamSize} people` : ""}
                          </span>
                          <button
                            type="button"
                            onClick={() => setView("financials")}
                            className="jv-link-action jv-z3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--jv-primary-ink)] hover:underline max-sm:min-h-[40px] max-sm:w-full max-sm:justify-between"
                          >
                            Inspect verified ledger
                            <ArrowRight size={13} aria-hidden="true" />
                          </button>
                        </div>
                      </Land>

                      {/* Cash Reserve & Revenue Target Card — ONLY rendered when real cash/target/product data exists! */}
                      {hasCashData && (
                        <Land
                          i={7}
                          label="Cash reserve and revenue goal"
                          spatialProfile="card"
                          enterDir={tabDir}
                          wrapperClassName={`col-span-12 ${
                            hasCustomerData ? "@[1100px]:col-span-6" : "@[1100px]:col-span-12"
                          }`}
                          className="jv-pane jv-ov-cash p-5 max-sm:p-4"
                        >
                          <CashRunwayTargetCard
                            summary={derived.cashAndTarget}
                            monthlyRevenue={derived.monthlyRevenue}
                            currency={derived.currency}
                          />
                        </Land>
                      )}

                      {/* Customer & Unit Economics Card — ONLY rendered when real customer/order metrics exist! */}
                      {hasCustomerData && (
                        <Land
                          i={8}
                          label="Customer and unit economics"
                          spatialProfile="card"
                          enterDir={tabDir}
                          wrapperClassName={`col-span-12 ${
                            hasCashData ? "@[1100px]:col-span-6" : "@[1100px]:col-span-12"
                          }`}
                          className="jv-pane jv-ov-economics p-5 max-sm:p-4"
                        >
                          <CustomerEconomicsCard
                            economics={derived.customerEconomics}
                            currency={derived.currency}
                          />
                        </Land>
                      )}
                    </div>

                    {/* Consolidated Locked KPIs Quick-Action Panel (OUTSIDE Main Grid) */}
                    <LockedMetricsQuickActionPanel
                      lockedMetrics={derived.lockedMetrics}
                      unmappedItems={derived.unmappedItems}
                      completeness={derived.completeness}
                      diagnostics={derived.documentDiagnostics}
                      currency={derived.currency}
                      onSaveManualInputs={handleSaveManualInputs}
                      onMapUnmapped={handleMapUnmappedItem}
                      onUploadComplementary={() => setUploadSheetOpen(true)}
                      isSaving={isSavingMetricOverride}
                    />
                  </div>
                );
              })()}
            </div>
          )}

          {/* ═════════════════════════════════════════════════════════════════
              VIEW 2: FINANCIALS (3D VisionOS Glass P&L Statement, Margin Lab & Verified Numbers)
              ═════════════════════════════════════════════════════════════════ */}
          {view === "financials" && (
            <motion.div
              key="view-financials"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, ease: EXPO }}
              className="jv-fin-deck jv-tab-stage flex flex-col gap-4 overflow-x-clip"
            >
              {/* Financials 3D Glass Action Ribbon + Precision Ledger Ruler Draw */}
              <div className="space-y-3">
                <motion.div
                  style={{ transformPerspective: 1100, transformOrigin: "50% 80%" }}
                  initial={{ opacity: 0, y: 14, rotateX: 8 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ duration: 0.48, ease: EXPO }}
                >
                  <div
                    data-jv-3d="wide"
                    className="jv-pane jv-summary-3d-bar flex flex-wrap items-center justify-between gap-3 px-4 py-3 max-sm:px-3.5 max-sm:py-2.5"
                  >
                    <div className="jv-z2 flex flex-wrap items-center gap-2.5 text-[15px] max-sm:text-[14px]">
                      <span
                        aria-hidden="true"
                        className="jv-fin-deco-bars jv-z3 shrink-0"
                      >
                        <i
                          className="jv-fin-deco-bar h-[56%] bg-[var(--jv-c2)]"
                          style={{ "--jv-idx": 0 } as CSSProperties}
                        />
                        <i
                          className="jv-fin-deco-bar h-[92%] bg-[var(--jv-primary)]"
                          style={{ "--jv-idx": 1 } as CSSProperties}
                        />
                        <i
                          className="jv-fin-deco-bar h-[68%] bg-[var(--jv-c3)]"
                          style={{ "--jv-idx": 2 } as CSSProperties}
                        />
                      </span>
                      <p className="jv-muted flex flex-wrap items-center gap-1.5">
                        <span>Verified P&amp;L numbers and margin diagnostics in</span>
                        <strong className="jv-summary-biz jv-z4 font-bold">
                          {derived.currency}
                        </strong>
                      </p>
                    </div>
                    <div className="jv-z3 flex flex-wrap gap-2 max-sm:grid max-sm:w-full max-sm:grid-cols-2 max-sm:gap-2">
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.42, delay: 0.05, ease: EXPO }}
                      >
                        <Link href="/onboarding" className="jv-btn max-sm:w-full">
                          <PencilLine
                            size={14}
                            className="jv-ic-pencil"
                            aria-hidden="true"
                          />
                          Edit baseline
                        </Link>
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.42, delay: 0.1, ease: EXPO }}
                      >
                        <button
                          type="button"
                          onClick={() => setUploadSheetOpen(true)}
                          className="jv-btn max-sm:w-full"
                        >
                          <UploadCloud
                            size={15}
                            className="jv-ic-up"
                            aria-hidden="true"
                          />
                          Upload P&amp;L
                        </button>
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.42, delay: 0.15, ease: EXPO }}
                        className="max-sm:col-span-2"
                      >
                        <button
                          type="button"
                          onClick={handleExportCsv}
                          className="jv-btn jv-btn-ink max-sm:w-full"
                        >
                          <Download
                            size={15}
                            className="jv-ic-down"
                            aria-hidden="true"
                          />
                          Export CSV
                        </button>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  aria-hidden="true"
                  className="jv-stage-rail origin-left"
                  initial={{ scaleX: 0, opacity: 0.4 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ duration: 0.65, ease: EXPO }}
                >
                  <span className="jv-stage-rail-beam" />
                </motion.div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                {/* Left: Structured P&L Waterfall Statement (col-span-7) — 3D Aperture Reveal + SlotCount Cascade */}
                <motion.div
                  className="lg:col-span-7"
                  style={{ transformPerspective: 1200, transformOrigin: "50% 85%" }}
                  initial={{
                    opacity: 0,
                    y: 24,
                    rotateX: 7,
                    rotateY: tabDir * 4.5,
                    clipPath: "inset(0 0 14% 0 round 22px)",
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    rotateX: 0,
                    rotateY: 0,
                    clipPath: "inset(0 0 0% 0 round 22px)",
                  }}
                  transition={{ duration: 0.66, delay: 0.04, ease: EXPO }}
                >
                  <section
                    aria-label="Income and margin statement"
                    data-jv-3d="card"
                    className="jv-pane jv-fin-card jv-fin-pnl h-full p-5 sm:p-6 max-sm:p-4"
                  >
                    <span
                      aria-hidden="true"
                      className="jv-enter-sweep"
                      style={{ "--jv-enter-delay": "0.14s" } as CSSProperties}
                    />
                    <span aria-hidden="true" className="jv-fx-layer jv-top-laser" />
                    <header className="mb-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="jv-fin-title jv-z2 jv-z2-title text-[18px] font-bold">
                          Income &amp; Expense Statement
                        </h2>
                        <p className="jv-faint jv-z1 mt-0.5 text-[13.5px]">
                          Exact figures from your onboarding baseline and parsed documents
                        </p>
                      </div>
                      {/* Living 3D P&L Waterfall Prism Decorative Indicator */}
                      <div
                        aria-hidden="true"
                        className="jv-fin-deco-bars jv-z3 jv-z3-glow shrink-0 max-sm:hidden"
                      >
                        <i
                          className="jv-fin-deco-bar h-[92%] bg-[var(--jv-primary)]"
                          style={{ "--jv-idx": 0 } as CSSProperties}
                        />
                        <i
                          className="jv-fin-deco-bar h-[64%] bg-[var(--jv-c3)]"
                          style={{ "--jv-idx": 1 } as CSSProperties}
                        />
                        <i
                          className="jv-fin-deco-bar h-[78%] bg-[var(--jv-c2)]"
                          style={{ "--jv-idx": 2 } as CSSProperties}
                        />
                        <i
                          className="jv-fin-deco-bar h-[52%] bg-[var(--jv-up)]"
                          style={{ "--jv-idx": 3 } as CSSProperties}
                        />
                      </div>
                    </header>

                    {derived.hasRealFinancials ? (
                      <div className="divide-y divide-[var(--jv-line)]">
                        {/* Revenue Row */}
                        <motion.div
                          initial={{ opacity: 0, x: -16 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.5, delay: 0.14, ease: EXPO }}
                          className="jv-interactive-line jv-fin-row flex items-center justify-between gap-3 py-4 max-sm:flex-col max-sm:items-start max-sm:gap-1.5 max-sm:py-3.5"
                        >
                          <span aria-hidden="true" className="jv-fx-layer jv-hover-sheen" />
                          <div className="min-w-0">
                            <p className="jv-z2 text-[15.5px] font-bold">Monthly Revenue</p>
                            <p className="jv-faint jv-z1 text-[13px]">
                              {derived.revenueSourceLabel}
                            </p>
                          </div>
                          <b className="jv-fin-num jv-z4 jv-z4-right shrink-0 font-mono text-[20px] font-bold max-sm:text-[18.5px]">
                            {derived.monthlyRevenue !== null ? (
                              <SlotCount
                                value={derived.monthlyRevenue}
                                format={(n) => formatMoneyFull(n, derived.currency)}
                                delay={0.18}
                              />
                            ) : (
                              "—"
                            )}
                          </b>
                        </motion.div>

                        {/* Expenses Row + Itemized Breakdown if extracted */}
                        <motion.div
                          initial={{ opacity: 0, x: -16 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.5, delay: 0.22, ease: EXPO }}
                          className="py-4"
                        >
                          <div className="jv-interactive-line jv-fin-row jv-fin-row-plain flex items-center justify-between gap-3 py-1 max-sm:flex-col max-sm:items-start max-sm:gap-1.5">
                            <span aria-hidden="true" className="jv-fx-layer jv-hover-sheen" />
                            <div className="min-w-0">
                              <p className="jv-z2 text-[15.5px] font-bold">Total Expenses</p>
                              <p className="jv-faint jv-z1 text-[13px]">
                                {derived.expensesSourceLabel}
                                {derived.expenseRatioPct !== null
                                  ? ` · ${derived.expenseRatioPct.toFixed(1)}% of revenue`
                                  : ""}
                              </p>
                            </div>
                            <b className="jv-fin-num jv-z4 jv-z4-right shrink-0 font-mono text-[20px] font-bold text-[var(--jv-warn)] max-sm:text-[18.5px]">
                              {derived.monthlyExpenses !== null ? (
                                <SlotCount
                                  value={derived.monthlyExpenses}
                                  format={(n) =>
                                    `−${formatMoneyFull(n, derived.currency)}`
                                  }
                                  delay={0.26}
                                />
                              ) : (
                                "—"
                              )}
                            </b>
                          </div>

                          {derived.expenseBreakdown.length > 0 && (
                            <ul className="m-0 mt-3 grid list-none gap-1.5 border-l-2 border-[var(--jv-line-2)] pl-3.5">
                              {derived.expenseBreakdown.map((item, idx) => (
                                <motion.li
                                  key={`${item.category}-${item.sourceReference}`}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{
                                    duration: 0.42,
                                    delay: 0.28 + Math.min(idx, 8) * 0.045,
                                    ease: EXPO,
                                  }}
                                  className="jv-interactive-line jv-fin-subrow flex items-center justify-between gap-2 py-1 text-[13.5px]"
                                >
                                  <span className="jv-muted jv-z2 truncate">
                                    {item.category}
                                  </span>
                                  <span className="jv-fin-num jv-z3 shrink-0 font-mono font-semibold">
                                    {formatMoneyFull(
                                      item.amount,
                                      derived.currency
                                    )}
                                  </span>
                                </motion.li>
                              ))}
                            </ul>
                          )}
                        </motion.div>

                        {/* Net Operating Profit Row (3D Spotlight Glass Sub-Card) */}
                        <motion.div
                          initial={{ opacity: 0, y: 12, scale: 0.975 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.56, delay: 0.34, ease: EXPO }}
                          className="py-2"
                        >
                          <div
                            data-jv-3d="sub"
                            className="jv-surface-card jv-fin-net-card flex items-center justify-between gap-3 rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] px-4 py-4 max-sm:flex-col max-sm:items-start max-sm:gap-2 max-sm:px-3.5 max-sm:py-3.5"
                          >
                            <span
                              aria-hidden="true"
                              className="jv-enter-sweep"
                              style={{ "--jv-enter-delay": "0.42s" } as CSSProperties}
                            />
                            <span aria-hidden="true" className="jv-fx-layer jv-top-laser" />
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                aria-hidden="true"
                                className={`jv-fin-deco-aura jv-z3 shrink-0 ${
                                  derived.monthlyProfit !== null && derived.monthlyProfit < 0
                                    ? "is-deficit"
                                    : ""
                                }`}
                              >
                                <i />
                              </span>
                              <div className="min-w-0">
                                <p className="jv-z2 text-[16px] font-bold">
                                  {derived.monthlyProfit !== null &&
                                  derived.monthlyProfit < 0
                                    ? "Net Operating Deficit"
                                    : "Net Operating Profit"}
                                </p>
                                <p className="jv-faint jv-z1 text-[13.5px]">
                                  {derived.netMarginPct !== null
                                    ? `${derived.netMarginPct.toFixed(1)}% net operating margin`
                                    : "Requires both revenue and expenses"}
                                </p>
                              </div>
                            </div>
                            <b
                              className={`jv-fin-num jv-z4 jv-z4-right shrink-0 font-mono text-[23px] font-bold sm:text-[25px] max-sm:text-[21px] ${
                                derived.monthlyProfit !== null &&
                                derived.monthlyProfit < 0
                                  ? "text-[var(--jv-down)]"
                                  : "text-[var(--jv-up)]"
                              }`}
                            >
                              {derived.monthlyProfit !== null ? (
                                <SlotCount
                                  value={derived.monthlyProfit}
                                  format={(n) => formatMoneyFull(n, derived.currency)}
                                  delay={0.36}
                                />
                              ) : (
                                "—"
                              )}
                            </b>
                          </div>
                        </motion.div>

                        {/* Target Profit Comparison (only if user entered Target Margin) */}
                        {derived.targetProfit !== null &&
                          derived.targetMarginPct !== null && (
                            <motion.div
                              initial={{ opacity: 0, x: -12 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                duration: 0.48,
                                delay: 0.42,
                                ease: EXPO,
                              }}
                              className="jv-interactive-line jv-fin-row flex flex-wrap items-center justify-between gap-3 py-4"
                            >
                              <span aria-hidden="true" className="jv-fx-layer jv-hover-sheen" />
                              <div className="min-w-0">
                                <p className="jv-z2 text-[15.5px] font-semibold">
                                  Target Profit ({derived.targetMarginPct}% margin)
                                </p>
                                {derived.profitGapToTarget !== null && (
                                  <p
                                    className={`jv-z1 mt-0.5 text-[13.5px] font-semibold ${
                                      derived.profitGapToTarget >= 0
                                        ? "text-[var(--jv-up)]"
                                        : "text-[var(--jv-down)]"
                                    }`}
                                  >
                                    {derived.profitGapToTarget >= 0
                                      ? `${formatMoneyFull(derived.profitGapToTarget, derived.currency)} ahead of target`
                                      : `${formatMoneyFull(Math.abs(derived.profitGapToTarget), derived.currency)} gap to reach target`}
                                  </p>
                                )}
                              </div>
                              <b className="jv-fin-num jv-z4 jv-z4-right shrink-0 font-mono text-[17px] font-bold">
                                <SlotCount
                                  value={derived.targetProfit}
                                  format={(n) =>
                                    formatMoneyFull(n, derived.currency)
                                  }
                                  delay={0.44}
                                />
                              </b>
                            </motion.div>
                          )}
                      </div>
                    ) : (
                      <div className="jv-fin-empty rounded-2xl border border-dashed border-[var(--jv-line-2)] px-5 py-10 text-center">
                        <p className="jv-z2 text-sm font-bold">
                          No financial baseline entered yet
                        </p>
                        <p className="jv-muted jv-z1 mx-auto mt-1 max-w-sm text-xs leading-relaxed">
                          Add your monthly revenue and expenses in setup or upload a P&amp;L document to populate your real statement.
                        </p>
                        <div className="jv-z3 mt-4 flex flex-wrap justify-center gap-2">
                          <Link href="/onboarding" className="jv-btn jv-btn-ink">
                            Enter baseline numbers
                          </Link>
                          <button
                            type="button"
                            onClick={() => setUploadSheetOpen(true)}
                            className="jv-btn"
                          >
                            Upload P&amp;L report
                          </button>
                        </div>
                      </div>
                    )}
                  </section>
                </motion.div>

                {/* Right: Smoked 3D Dark Margin & Efficiency Diagnostics Card (col-span-5) */}
                <motion.div
                  className="lg:col-span-5"
                  style={{ transformPerspective: 1200, transformOrigin: "50% 85%" }}
                  initial={{
                    opacity: 0,
                    x: 24,
                    rotateY: -6,
                    rotateX: 6,
                    scale: 0.975,
                  }}
                  animate={{ opacity: 1, x: 0, rotateY: 0, rotateX: 0, scale: 1 }}
                  transition={{ duration: 0.68, delay: 0.1, ease: EXPO }}
                >
                  <section
                    aria-label="Margin and efficiency diagnostics"
                    data-jv-3d="hero"
                    className="jv-forest jv-fin-card jv-fin-margin flex h-full flex-col justify-between gap-5 p-5 sm:p-6 max-sm:p-4"
                  >
                    <span
                      aria-hidden="true"
                      className="jv-enter-sweep"
                      style={{ "--jv-enter-delay": "0.22s" } as CSSProperties}
                    />
                    <span aria-hidden="true" className="jv-fx-layer jv-top-laser jv-top-laser-oc" />
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <motion.p
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.42, delay: 0.16, ease: EXPO }}
                            className="jv-faint jv-z1 text-[13px] font-bold uppercase tracking-[0.12em]"
                          >
                            Margin Diagnostics
                          </motion.p>
                          <motion.h2
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.48, delay: 0.2, ease: EXPO }}
                            className="jv-fin-title jv-z2 jv-z2-title mt-2 text-[20px] font-bold"
                          >
                            Cost efficiency &amp; target check
                          </motion.h2>
                        </div>
                        {/* Living 3D Orbital Precision Gyro Decorative Emblem */}
                        <svg
                          viewBox="0 0 48 48"
                          aria-hidden="true"
                          className="jv-fin-deco-gyro jv-z3 jv-z3-glow"
                        >
                          <circle
                            cx="24"
                            cy="24"
                            r="19"
                            fill="none"
                            stroke="rgba(255,255,255,0.12)"
                            strokeWidth="1.5"
                          />
                          <g className="jv-fin-deco-gyro-outer">
                            <circle
                              cx="24"
                              cy="24"
                              r="19"
                              fill="none"
                              stroke="var(--jv-oc-1)"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeDasharray="24 96"
                            />
                            <circle cx="24" cy="5" r="2.2" fill="#FFFFFF" />
                          </g>
                          <g className="jv-fin-deco-gyro-inner">
                            <circle
                              cx="24"
                              cy="24"
                              r="12"
                              fill="none"
                              stroke="var(--jv-oc-2)"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeDasharray="18 58"
                            />
                          </g>
                          <circle
                            cx="24"
                            cy="24"
                            r="7"
                            fill="var(--jv-oc-1)"
                            className="jv-fin-deco-gyro-core"
                          />
                          <circle cx="24" cy="24" r="3.2" fill="#FFFFFF" />
                        </svg>
                      </div>

                      <div className="mt-5 space-y-2.5">
                        {/* Meter 1: Expense Ratio (3D Glass Meter Bar + Living Comet) */}
                        <motion.div
                          initial={{ opacity: 0, x: 14 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.46, delay: 0.24, ease: EXPO }}
                          className="jv-meter-row jv-fin-meter"
                        >
                          <div className="mb-1.5 flex items-center justify-between text-[13.5px]">
                            <span className="jv-muted jv-z2">Expense ratio</span>
                            <b className="jv-z4 jv-z4-right font-mono text-[16px]">
                              {derived.expenseRatioPct !== null ? (
                                <Count
                                  value={derived.expenseRatioPct}
                                  format={(n) => `${n.toFixed(1)}%`}
                                  duration={0.85}
                                  delay={0.26}
                                />
                              ) : (
                                "—"
                              )}
                            </b>
                          </div>
                          <div className="jv-fin-meter-track jv-z3 h-2.5 w-full overflow-hidden rounded-none bg-white/12">
                            <motion.div
                              className="jv-meter-bar h-full rounded-none bg-[#F59E0B]"
                              initial={{ width: 0 }}
                              animate={{
                                width: `${Math.max(
                                  0,
                                  Math.min(100, derived.expenseRatioPct ?? 0)
                                )}%`,
                              }}
                              transition={{
                                duration: 0.82,
                                delay: 0.28,
                                ease: EXPO,
                              }}
                            >
                              <span
                                aria-hidden="true"
                                className="jv-meter-enter-flash"
                                style={{ "--jv-flash-delay": "0.52s" } as CSSProperties}
                              />
                              <span
                                aria-hidden="true"
                                className="jv-fin-meter-comet"
                                style={{ "--jv-idx": 0 } as CSSProperties}
                              />
                            </motion.div>
                          </div>
                        </motion.div>

                        {/* Meter 2: Profit Retention (3D Glass Meter Bar + Living Comet) */}
                        <motion.div
                          initial={{ opacity: 0, x: 14 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.46, delay: 0.32, ease: EXPO }}
                          className="jv-meter-row jv-fin-meter"
                        >
                          <div className="mb-1.5 flex items-center justify-between text-[13.5px]">
                            <span className="jv-muted jv-z2">Net margin retained</span>
                            <b className="jv-z4 jv-z4-right font-mono text-[16px]">
                              {derived.netMarginPct !== null ? (
                                <Count
                                  value={derived.netMarginPct}
                                  format={(n) => `${n.toFixed(1)}%`}
                                  duration={0.85}
                                  delay={0.34}
                                />
                              ) : (
                                "—"
                              )}
                            </b>
                          </div>
                          <div className="jv-fin-meter-track jv-z3 h-2.5 w-full overflow-hidden rounded-none bg-white/12">
                            <motion.div
                              className="jv-meter-bar h-full rounded-none"
                              style={{
                                background:
                                  derived.netMarginPct !== null &&
                                  derived.netMarginPct < 0
                                    ? "#FB923C"
                                    : "#5EEAD4",
                              }}
                              initial={{ width: 0 }}
                              animate={{
                                width: `${Math.max(
                                  0,
                                  Math.min(100, Math.abs(derived.netMarginPct ?? 0))
                                )}%`,
                              }}
                              transition={{
                                duration: 0.82,
                                delay: 0.36,
                                ease: EXPO,
                              }}
                            >
                              <span
                                aria-hidden="true"
                                className="jv-meter-enter-flash"
                                style={{ "--jv-flash-delay": "0.62s" } as CSSProperties}
                              />
                              <span
                                aria-hidden="true"
                                className="jv-fin-meter-comet"
                                style={{ "--jv-idx": 1 } as CSSProperties}
                              />
                            </motion.div>
                          </div>
                        </motion.div>

                        {/* Meter 3: Target Margin Attainment (only if target set) */}
                        {derived.targetMarginPct !== null && (
                          <motion.div
                            initial={{ opacity: 0, x: 14 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.46,
                              delay: 0.4,
                              ease: EXPO,
                            }}
                            className="jv-meter-row jv-fin-meter"
                          >
                            <div className="mb-1.5 flex items-center justify-between text-[13.5px]">
                              <span className="jv-muted jv-z2">
                                Target attainment ({derived.targetMarginPct}%)
                              </span>
                              <b className="jv-z4 jv-z4-right font-mono text-[16px]">
                                {derived.netMarginPct !== null ? (
                                  <Count
                                    value={marginTargetShare * 100}
                                    format={(n) => `${Math.round(n)}%`}
                                    duration={0.85}
                                    delay={0.42}
                                  />
                                ) : (
                                  "—"
                                )}
                              </b>
                            </div>
                            <div className="jv-fin-meter-track jv-z3 h-2.5 w-full overflow-hidden rounded-none bg-white/12">
                              <motion.div
                                className="jv-meter-bar h-full rounded-none bg-[#A7F3D0]"
                                initial={{ width: 0 }}
                                animate={{
                                  width: `${Math.round(marginTargetShare * 100)}%`,
                                }}
                                transition={{
                                  duration: 0.82,
                                  ease: EXPO,
                                  delay: 0.44,
                                }}
                              >
                                <span
                                  aria-hidden="true"
                                  className="jv-meter-enter-flash"
                                  style={
                                    { "--jv-flash-delay": "0.72s" } as CSSProperties
                                  }
                                />
                                <span
                                  aria-hidden="true"
                                  className="jv-fin-meter-comet"
                                  style={{ "--jv-idx": 2 } as CSSProperties}
                                />
                              </motion.div>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </div>

                    {/* Deterministic Takeaway Box — Editorial Horizontal Wipe + 3D Sub-Card */}
                    <motion.div
                      initial={{
                        opacity: 0,
                        clipPath: "inset(0 100% 0 0 round 16px)",
                      }}
                      animate={{
                        opacity: 1,
                        clipPath: "inset(0 0% 0 0 round 16px)",
                      }}
                      transition={{ duration: 0.62, delay: 0.46, ease: EXPO }}
                    >
                      <div
                        data-jv-3d="sub"
                        className="jv-surface-card jv-fin-takeaway rounded-2xl border border-white/12 bg-white/6 p-4 text-[14.5px] leading-relaxed"
                      >
                        {derived.profitGapToTarget !== null &&
                        derived.targetMarginPct !== null ? (
                          derived.profitGapToTarget >= 0 ? (
                            <p className="jv-z2">
                              Your business is generating{" "}
                              <strong className="jv-z3 text-[#6EE7B7]">
                                {formatMoneyFull(
                                  derived.profitGapToTarget,
                                  derived.currency
                                )}
                              </strong>{" "}
                              above your {derived.targetMarginPct}% margin target each period.
                            </p>
                          ) : (
                            <p className="jv-z2">
                              Closing the gap to your {derived.targetMarginPct}% target requires improving monthly profit by{" "}
                              <strong className="jv-z3 text-[#FDBA74]">
                                {formatMoneyFull(
                                  Math.abs(derived.profitGapToTarget),
                                  derived.currency
                                )}
                              </strong>{" "}
                              via higher revenue or lower operating expenses.
                            </p>
                          )
                        ) : derived.monthlyProfit !== null &&
                          derived.monthlyProfit < 0 ? (
                          <p className="jv-z2">
                            Expenses currently exceed revenue by{" "}
                            <strong className="jv-z3 text-[#FDBA74]">
                              {formatMoneyFull(
                                Math.abs(derived.monthlyProfit),
                                derived.currency
                              )}
                            </strong>
                            . Upload itemized cost sheets to pinpoint the largest drivers.
                          </p>
                        ) : (
                          <p className="jv-muted jv-z2">
                            Set a target margin or attach monthly P&amp;L reports so Jovix can benchmark cost efficiency automatically.
                          </p>
                        )}
                      </div>
                    </motion.div>
                  </section>
                </motion.div>

                {/* Adaptive 3D Boxy Prism Bar Chart + 3D Ribbon Line Chart */}
                {(derived.costPillarBars.length >= 2 ||
                  derived.financialBars.length > 0 ||
                  derived.extractedCurrencyBars.length >= 2) && (
                  <motion.div
                    className={
                      derived.periodSeries.length >= 2 ||
                      derived.extractedCurrencyBars.length >= 2
                        ? "lg:col-span-6"
                        : "lg:col-span-12"
                    }
                    style={{ transformPerspective: 1200, transformOrigin: "50% 85%" }}
                    initial={{
                      opacity: 0,
                      y: 26,
                      rotateX: 8,
                      rotateY: 3.5,
                      clipPath: "inset(0 0 12% 0 round 22px)",
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      rotateX: 0,
                      rotateY: 0,
                      clipPath: "inset(0 0 0% 0 round 22px)",
                    }}
                    transition={{ duration: 0.66, delay: 0.22, ease: EXPO }}
                  >
                    <section
                      aria-label="Detailed financial comparison bar chart"
                      data-jv-3d="card"
                      className="jv-pane jv-fin-card jv-fin-chart h-full p-5 sm:p-6 max-sm:p-4"
                    >
                      <span
                        aria-hidden="true"
                        className="jv-enter-sweep"
                        style={{ "--jv-enter-delay": "0.34s" } as CSSProperties}
                      />
                      <span aria-hidden="true" className="jv-fx-layer jv-top-laser" />
                      <RealFinancialChart
                        costPillarBars={derived.costPillarBars}
                        financialBars={derived.financialBars}
                        periodSeries={derived.periodSeries}
                        extractedCurrencyBars={derived.extractedCurrencyBars}
                        targetProfit={derived.targetProfit}
                        currency={derived.currency}
                        defaultMode={
                          derived.costPillarBars.length >= 2
                            ? "costs"
                            : derived.extractedCurrencyBars.length >= 2
                              ? "extracted"
                              : "core"
                        }
                        onUploadClick={() => setUploadSheetOpen(true)}
                      />
                    </section>
                  </motion.div>
                )}

                {(derived.periodSeries.length >= 2 ||
                  derived.extractedCurrencyBars.length >= 2) && (
                  <motion.div
                    className={
                      derived.costPillarBars.length >= 2 ||
                      derived.financialBars.length > 0 ||
                      derived.extractedCurrencyBars.length >= 2
                        ? "lg:col-span-6"
                        : "lg:col-span-12"
                    }
                    style={{ transformPerspective: 1200, transformOrigin: "50% 85%" }}
                    initial={{
                      opacity: 0,
                      y: 26,
                      rotateX: 8,
                      rotateY: -3.5,
                      clipPath: "inset(0 0 12% 0 round 22px)",
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      rotateX: 0,
                      rotateY: 0,
                      clipPath: "inset(0 0 0% 0 round 22px)",
                    }}
                    transition={{ duration: 0.66, delay: 0.3, ease: EXPO }}
                  >
                    <section
                      aria-label="Detailed financial trajectory line chart"
                      data-jv-3d="card"
                      className="jv-pane jv-fin-card jv-fin-chart h-full p-5 sm:p-6 max-sm:p-4"
                    >
                      <span
                        aria-hidden="true"
                        className="jv-enter-sweep"
                        style={{ "--jv-enter-delay": "0.42s" } as CSSProperties}
                      />
                      <span aria-hidden="true" className="jv-fx-layer jv-top-laser" />
                      <RealFinancialLineChart
                        periodSeries={derived.periodSeries}
                        periodSeriesSource={derived.periodSeriesSource}
                        extractedCurrencyBars={derived.extractedCurrencyBars}
                        currency={derived.currency}
                        onUploadClick={() => setUploadSheetOpen(true)}
                      />
                    </section>
                  </motion.div>
                )}

                {/* Verified Metrics & Document Citations Table (col-span-12, 3D Wide Glass Slab + Living Radar) */}
                <motion.div
                  className="lg:col-span-12"
                  style={{ transformPerspective: 1200, transformOrigin: "50% 85%" }}
                  initial={{ opacity: 0, y: 26, rotateX: 7 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ duration: 0.64, delay: 0.36, ease: EXPO }}
                >
                  <section
                    aria-label="Verified metrics and citations"
                    data-jv-3d="wide"
                    className="jv-pane jv-fin-card jv-fin-table-card h-full p-5 sm:p-6 max-sm:p-4"
                  >
                    <span aria-hidden="true" className="jv-fx-layer jv-top-laser" />
                    <header className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-3">
                        {/* Living 3D Verification Scan Radar Decorative Emblem */}
                        <svg
                          viewBox="0 0 36 36"
                          aria-hidden="true"
                          className="jv-fin-deco-radar jv-z3 max-sm:hidden"
                        >
                          <circle
                            cx="18"
                            cy="18"
                            r="15"
                            fill="var(--jv-surface-2)"
                            stroke="var(--jv-line-2)"
                            strokeWidth="1.2"
                          />
                          <circle
                            cx="18"
                            cy="18"
                            r="9.5"
                            fill="none"
                            stroke="var(--jv-line)"
                            strokeWidth="1"
                            strokeDasharray="2.5 2.5"
                          />
                          <g className="jv-fin-deco-radar-sweep">
                            <path
                              d="M18 18 L18 3 A15 15 0 0 1 31 10.5 Z"
                              fill="var(--jv-primary)"
                              fillOpacity="0.28"
                            />
                            <line
                              x1="18"
                              y1="18"
                              x2="18"
                              y2="3"
                              stroke="var(--jv-primary)"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                            />
                          </g>
                          <circle cx="18" cy="18" r="3" fill="var(--jv-primary)" />
                          <circle cx="18" cy="18" r="1.2" fill="#FFFFFF" />
                        </svg>
                        <div>
                          <h2 className="jv-fin-title jv-z2 jv-z2-title text-[17px] font-bold">
                            Verified figures &amp; citations
                          </h2>
                          <p className="jv-faint jv-z1 mt-0.5 text-[13.5px]">
                            {derived.extractedMetrics.length > 0
                              ? `${filteredMetrics.length} of ${derived.extractedMetrics.length} figures read directly from your workspace & files`
                              : "Upload a financial PDF, CSV, or Excel sheet and run AI analysis to populate line-item citations"}
                          </p>
                        </div>
                      </div>
                      {derived.extractedMetrics.length > 0 ? (
                        <div className="jv-search-wrap jv-z3 relative w-full sm:w-64">
                          <Search
                            size={14}
                            className="jv-faint jv-search-ic pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                            aria-hidden="true"
                          />
                          <input
                            type="search"
                            value={metricQuery}
                            onChange={(e) => setMetricQuery(e.target.value)}
                            placeholder="Search metric, period, or source..."
                            aria-label="Search extracted metrics"
                            className="jv-input !min-h-[38px] pl-8 text-xs"
                          />
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleRunAiAnalysis()}
                          disabled={
                            isTriggeringAi || isActiveJobStatus(latestJob?.status)
                          }
                          className="jv-btn jv-btn-sm jv-btn-ink jv-z3"
                        >
                          <Sparkles
                            size={13}
                            className="jv-ic-sparkle"
                            aria-hidden="true"
                          />
                          Run AI Analysis
                        </button>
                      )}
                    </header>

                    {derived.extractedMetrics.length > 0 ? (
                      filteredMetrics.length === 0 ? (
                        <p className="jv-muted py-8 text-center text-xs">
                          No extracted figures match &ldquo;{metricQuery}&rdquo;.
                        </p>
                      ) : (
                        <div className="overflow-x-auto max-sm:overflow-visible">
                          <table className="jv-fin-table w-full border-collapse text-left text-[14.5px]">
                            <thead>
                              <tr className="border-b border-[var(--jv-line)] text-[13px] text-[var(--jv-faint)]">
                                <th className="py-3 pr-4 font-semibold">
                                  Metric
                                </th>
                                <th className="py-3 pr-4 font-semibold">
                                  Period
                                </th>
                                <th className="py-3 pr-4 font-semibold">
                                  Source Citation
                                </th>
                                <th className="py-3 text-right font-semibold">
                                  Value
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--jv-line)]">
                              {filteredMetrics.map((m, idx) => {
                                const verifiedRec = derived.metricsByKey[m.key];
                                return (
                                  <motion.tr
                                    key={`${m.key}-${m.sourceReference}`}
                                    initial={{ opacity: 0, x: -12 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{
                                      duration: 0.4,
                                      delay: 0.42 + Math.min(idx, 10) * 0.035,
                                      ease: EXPO,
                                    }}
                                    onClick={() => {
                                      if (verifiedRec) {
                                        openProvenanceFromMetric(verifiedRec);
                                      } else {
                                        setSelectedProvenance({
                                          key: m.key,
                                          label: m.label,
                                          displayValue: m.displayValue,
                                          rawValue: m.rawValue ?? null,
                                          sourceType: m.sourceType ?? "verified_document",
                                          sourceReference: m.sourceReference,
                                          evidenceQuote: m.evidenceQuote ?? null,
                                          pageNumber: m.pageNumber ?? null,
                                          periodLabel: m.period,
                                          periodColumn: m.periodColumn ?? null,
                                          formula: m.formula ?? null,
                                          needsReview: false,
                                        });
                                      }
                                    }}
                                    className="jv-row jv-fin-tr cursor-pointer"
                                  >
                                    <td data-label="Metric" className="py-3.5 pr-4 font-semibold">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span>{m.label}</span>
                                        {m.sourceType && (
                                          <SourceBadge
                                            sourceType={m.sourceType}
                                            needsReview={Boolean(verifiedRec?.needsReview)}
                                            compact
                                          />
                                        )}
                                      </div>
                                      {m.evidenceQuote && (
                                        <p className="jv-faint mt-1 line-clamp-1 font-mono text-[11.5px] font-normal">
                                          &ldquo;{m.evidenceQuote}&rdquo;
                                        </p>
                                      )}
                                      {!m.evidenceQuote && m.formula && (
                                        <p className="jv-faint mt-0.5 font-mono text-[11.5px] font-normal">
                                          = {m.formula}
                                        </p>
                                      )}
                                    </td>
                                    <td data-label="Period" className="jv-muted py-3.5 pr-4">
                                      {m.periodColumn || m.period || "—"}
                                    </td>
                                    <td data-label="Source" className="jv-faint py-3.5 pr-4 text-[13px]">
                                      {m.sourceReference}
                                    </td>
                                    <td data-label="Value" className="py-3.5 text-right font-mono text-[15.5px] font-bold">
                                      {m.displayValue}
                                    </td>
                                  </motion.tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )
                    ) : (
                      <div className="jv-fin-empty rounded-2xl border border-dashed border-[var(--jv-line-2)] p-6 text-center text-xs text-[var(--jv-muted)]">
                        No document line items extracted yet. Run AI analysis after adding your business story or uploading a PDF/spreadsheet.
                      </div>
                    )}
                  </section>
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* ═════════════════════════════════════════════════════════════════
              VIEW 3: AI INSIGHTS (3D VisionOS Glass Strategic Intelligence & Document Analysis)
              ═════════════════════════════════════════════════════════════════ */}
          {view === "insights" && (
            <motion.div
              key="view-insights"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, ease: EXPO }}
              className="jv-insights-deck jv-tab-stage grid grid-cols-1 gap-4 overflow-x-clip lg:grid-cols-12"
            >
              {/* Top 3D Glass Action Ribbon + Neural Ignition Beam Rail */}
              <div className="space-y-3 lg:col-span-12">
                <motion.div
                  style={{ transformPerspective: 1100, transformOrigin: "50% 80%" }}
                  initial={{ opacity: 0, y: 14, rotateX: 8 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ duration: 0.48, ease: EXPO }}
                >
                  <div
                    data-jv-3d="wide"
                    className="jv-pane jv-summary-3d-bar flex flex-wrap items-center justify-between gap-3 px-4 py-3 max-sm:px-3.5 max-sm:py-2.5"
                  >
                    <div className="jv-z2 flex flex-wrap items-center gap-2.5 text-[15px] max-sm:text-[14px]">
                      {/* Living 3D Neural Synapse Pulse Emblem */}
                      <svg
                        viewBox="0 0 32 22"
                        aria-hidden="true"
                        className="jv-ins-deco-synapse jv-z3"
                      >
                        <path
                          d="M5 16 L16 6 L27 15 M5 16 L27 15"
                          fill="none"
                          stroke="var(--jv-primary)"
                          strokeWidth="1.4"
                          strokeOpacity="0.45"
                        />
                        <circle
                          cx="5"
                          cy="16"
                          r="2.8"
                          fill="var(--jv-c2)"
                          className="jv-ins-synapse-node"
                          style={{ "--jv-idx": 0 } as CSSProperties}
                        />
                        <circle
                          cx="16"
                          cy="6"
                          r="3.2"
                          fill="var(--jv-primary)"
                          className="jv-ins-synapse-node"
                          style={{ "--jv-idx": 1 } as CSSProperties}
                        />
                        <circle
                          cx="27"
                          cy="15"
                          r="2.8"
                          fill="var(--jv-c3)"
                          className="jv-ins-synapse-node"
                          style={{ "--jv-idx": 2 } as CSSProperties}
                        />
                      </svg>
                      <p className="jv-muted flex flex-wrap items-center gap-1.5">
                        <span>AI understanding generated from your guided context and</span>
                        <strong className="jv-summary-biz jv-z4 font-bold">
                          {dataSources.length}{" "}
                          {dataSources.length === 1 ? "document" : "documents"}
                        </strong>
                      </p>
                    </div>
                    <div className="jv-z3 flex flex-wrap gap-2 max-sm:grid max-sm:w-full max-sm:grid-cols-2 max-sm:gap-2">
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.42, delay: 0.06, ease: EXPO }}
                      >
                        <button
                          type="button"
                          onClick={() => setUploadSheetOpen(true)}
                          className="jv-btn max-sm:w-full"
                        >
                          <UploadCloud
                            size={15}
                            className="jv-ic-up"
                            aria-hidden="true"
                          />
                          Add report
                        </button>
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.42, delay: 0.12, ease: EXPO }}
                      >
                        <button
                          type="button"
                          onClick={() => void handleRunAiAnalysis()}
                          disabled={
                            isTriggeringAi || isActiveJobStatus(latestJob?.status)
                          }
                          className="jv-btn jv-btn-ink disabled:opacity-60 max-sm:w-full"
                        >
                          {isTriggeringAi || isActiveJobStatus(latestJob?.status) ? (
                            <Loader2
                              size={15}
                              className="animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <RefreshCw
                              size={15}
                              className="jv-ic-spin"
                              aria-hidden="true"
                            />
                          )}
                          {isActiveJobStatus(latestJob?.status)
                            ? "Analyzing..."
                            : "Re-analyze with AI"}
                        </button>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  aria-hidden="true"
                  className="jv-stage-rail origin-left"
                  initial={{ scaleX: 0, opacity: 0.4 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ duration: 0.68, ease: EXPO }}
                >
                  <span className="jv-stage-rail-beam" />
                </motion.div>
              </div>

              {/* Executive Brief Smoked 3D Dark Glass Card — 3D Aperture Scale Settle + Counter Roll */}
              <motion.div
                className="lg:col-span-7"
                style={{ transformPerspective: 1200, transformOrigin: "50% 85%" }}
                initial={{
                  opacity: 0,
                  y: 24,
                  rotateX: 8,
                  rotateY: tabDir * 4.5,
                  scale: 0.968,
                  clipPath: "inset(0 0 12% 0 round 22px)",
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  rotateX: 0,
                  rotateY: 0,
                  scale: 1,
                  clipPath: "inset(0 0 0% 0 round 22px)",
                }}
                transition={{ duration: 0.68, delay: 0.06, ease: EXPO }}
              >
                <section
                  aria-label="Executive summary"
                  data-jv-3d="hero"
                  className="jv-forest jv-ins-card jv-ins-brief h-full p-6 max-sm:p-4"
                >
                  <span
                    aria-hidden="true"
                    className="jv-enter-sweep"
                    style={{ "--jv-enter-delay": "0.18s" } as CSSProperties}
                  />
                  <span aria-hidden="true" className="jv-fx-layer jv-top-laser jv-top-laser-oc" />
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <motion.p
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.42, delay: 0.12, ease: EXPO }}
                        className="jv-faint jv-z1 text-[13px] font-bold uppercase tracking-[0.12em]"
                      >
                        Executive Brief
                      </motion.p>

                      <motion.h2
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.52, delay: 0.16, ease: EXPO }}
                        className="jv-ins-title jv-z2 jv-z2-title mt-2.5 text-[23px] font-bold tracking-[-0.02em] sm:text-[25px] max-sm:text-[20px]"
                      >
                        {derived.businessName} · {derived.detectedBusinessType}
                      </motion.h2>
                    </div>
                    {/* Living 3D Neural Core Lattice Emblem */}
                    <svg
                      viewBox="0 0 48 48"
                      aria-hidden="true"
                      className="jv-ins-deco-brain jv-z3 jv-z3-glow"
                    >
                      <polygon
                        points="24,4 41,14 41,34 24,44 7,34 7,14"
                        fill="none"
                        stroke="rgba(255,255,255,0.14)"
                        strokeWidth="1.2"
                      />
                      <g className="jv-fin-deco-gyro-outer">
                        <circle
                          cx="24"
                          cy="24"
                          r="18"
                          fill="none"
                          stroke="var(--jv-oc-1)"
                          strokeWidth="1.8"
                          strokeDasharray="16 20 8 20"
                          strokeLinecap="round"
                        />
                        <circle cx="24" cy="6" r="2.3" fill="#FFFFFF" />
                        <circle cx="40" cy="33" r="2" fill="var(--jv-oc-2)" />
                      </g>
                      <g className="jv-fin-deco-gyro-inner">
                        <circle
                          cx="24"
                          cy="24"
                          r="11.5"
                          fill="none"
                          stroke="var(--jv-oc-2)"
                          strokeWidth="1.6"
                          strokeDasharray="14 18"
                          strokeLinecap="round"
                        />
                        <circle cx="13" cy="24" r="1.9" fill="var(--jv-oc-3)" />
                      </g>
                      <circle
                        cx="24"
                        cy="24"
                        r="6.5"
                        fill="var(--jv-oc-1)"
                        className="jv-fin-deco-gyro-core"
                      />
                      <circle cx="24" cy="24" r="3" fill="#FFFFFF" />
                    </svg>
                  </div>

                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.52, delay: 0.22, ease: EXPO }}
                    className="jv-muted jv-z1 mt-2.5 text-[15.5px] leading-relaxed"
                  >
                    {derived.healthSummary}
                  </motion.p>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {derived.primaryGoal && (
                      <motion.div
                        initial={{ opacity: 0, y: 14, scale: 0.975 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.5, delay: 0.26, ease: EXPO }}
                        className="h-full"
                      >
                        <div
                          data-jv-3d="sub"
                          className="jv-surface-card jv-ins-brief-sub h-full rounded-2xl border border-white/12 bg-white/5 p-4"
                        >
                          <p className="jv-faint jv-ins-sub-label jv-z2 text-[12px] font-semibold uppercase tracking-wider">
                            Primary 90-Day Priority
                          </p>
                          <p className="jv-z3 mt-1.5 text-[15.5px] font-semibold leading-snug">
                            {derived.primaryGoal}
                          </p>
                        </div>
                      </motion.div>
                    )}
                    {derived.keyChallenges && (
                      <motion.div
                        initial={{ opacity: 0, y: 14, scale: 0.975 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.5, delay: 0.33, ease: EXPO }}
                        className="h-full"
                      >
                        <div
                          data-jv-3d="sub"
                          className="jv-surface-card jv-ins-brief-sub h-full rounded-2xl border border-white/12 bg-white/5 p-4"
                        >
                          <p className="jv-faint jv-ins-sub-label jv-z2 text-[12px] font-semibold uppercase tracking-wider">
                            Reported Challenges
                          </p>
                          <p className="jv-z3 mt-1.5 line-clamp-3 text-[15px] leading-snug">
                            {derived.keyChallenges}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/12 pt-4 sm:grid-cols-3 max-sm:gap-2.5">
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.44, delay: 0.34, ease: EXPO }}
                      className="h-full"
                    >
                      <div
                        data-jv-3d="sub"
                        className="jv-stat-box h-full max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-3"
                      >
                        <p className="jv-faint jv-z1 text-[13px] font-medium">Health score</p>
                        <p className="jv-stat-num jv-z4 mt-1 font-mono text-[24px] font-bold leading-tight max-sm:mt-0 max-sm:text-[21px]">
                          <Count
                            value={derived.healthScore}
                            format={(n) => `${Math.round(n)}/100`}
                            duration={0.9}
                            delay={0.34}
                          />
                        </p>
                      </div>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.44, delay: 0.41, ease: EXPO }}
                      className="h-full"
                    >
                      <div
                        data-jv-3d="sub"
                        className="jv-stat-box h-full max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-3"
                      >
                        <p className="jv-faint jv-z1 text-[13px] font-medium">AI readiness</p>
                        <p className="jv-stat-num jv-z4 mt-1 font-mono text-[24px] font-bold leading-tight max-sm:mt-0 max-sm:text-[21px]">
                          <Count
                            value={derived.readinessScore}
                            format={(n) => `${Math.round(n)}/100`}
                            duration={0.9}
                            delay={0.41}
                          />
                        </p>
                      </div>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.44, delay: 0.48, ease: EXPO }}
                      className="h-full"
                    >
                      <div
                        data-jv-3d="sub"
                        className="jv-stat-box h-full max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-3"
                      >
                        <p className="jv-faint jv-z1 text-[13px] font-medium">Metrics extracted</p>
                        <p className="jv-stat-num jv-z4 mt-1 font-mono text-[24px] font-bold leading-tight max-sm:mt-0 max-sm:text-[21px]">
                          <Count
                            value={derived.extractedMetrics.length}
                            format={(n) => String(Math.round(n))}
                            duration={0.8}
                            delay={0.48}
                          />
                        </p>
                      </div>
                    </motion.div>
                  </div>
                </section>
              </motion.div>

              {/* Initial Signals — 3D Lateral Swing + Living Waveform Pulse */}
              <motion.div
                className="lg:col-span-5"
                style={{ transformPerspective: 1200, transformOrigin: "50% 85%" }}
                initial={{ opacity: 0, x: 24, rotateY: -6, rotateX: 6, scale: 0.975 }}
                animate={{ opacity: 1, x: 0, rotateY: 0, rotateX: 0, scale: 1 }}
                transition={{ duration: 0.66, delay: 0.12, ease: EXPO }}
              >
                <section
                  aria-label="Business signals"
                  data-jv-3d="card"
                  className="jv-pane jv-ins-card jv-ins-signals h-full p-5 max-sm:p-4"
                >
                  <span
                    aria-hidden="true"
                    className="jv-enter-sweep"
                    style={{ "--jv-enter-delay": "0.24s" } as CSSProperties}
                  />
                  <span aria-hidden="true" className="jv-fx-layer jv-top-laser" />
                  <div className="mb-3.5 flex items-center justify-between gap-2">
                    <h2 className="jv-ins-title jv-z2 jv-z2-title text-[17px] font-bold">
                      Key business signals
                    </h2>
                    {/* Living 3D Signal Waveform Pulse */}
                    <span aria-hidden="true" className="jv-ins-deco-wave jv-z3">
                      {[0, 1, 2, 3, 4].map((wIdx) => (
                        <i
                          key={wIdx}
                          className="jv-ins-wave-bar"
                          style={{ "--jv-idx": wIdx } as CSSProperties}
                        />
                      ))}
                    </span>
                  </div>
                  {derived.initialInsights.length > 0 ? (
                    <ol className="m-0 grid list-none gap-2.5 p-0">
                      {derived.initialInsights.map((insight, i) => (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, x: 18, scale: 0.98 }}
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          transition={{
                            duration: 0.48,
                            delay: 0.22 + i * 0.085,
                            ease: EXPO,
                          }}
                        >
                          <div
                            data-jv-3d="sub"
                            className="jv-surface-card jv-ins-signal-row flex items-start gap-3 rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-3.5"
                          >
                            <motion.span
                              initial={{ scale: 0.5, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{
                                duration: 0.42,
                                delay: 0.26 + i * 0.085,
                                ease: EXPO,
                              }}
                              className="jv-card-badge jv-ins-num-badge jv-z3 relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--jv-primary)] text-[12px] font-bold text-[var(--jv-on-pill)]"
                            >
                              <span
                                aria-hidden="true"
                                className="jv-signal-sonar"
                                style={{ "--jv-idx": i } as CSSProperties}
                              />
                              {i + 1}
                            </motion.span>
                            <p className="jv-z2 text-[14.5px] leading-relaxed">{insight}</p>
                          </div>
                        </motion.li>
                      ))}
                    </ol>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-[var(--jv-line-2)] p-6 text-center">
                      <p className="jv-z2 text-[15px] font-semibold">
                        No AI signals generated yet
                      </p>
                      <p className="jv-muted jv-z1 mt-1 text-[13.5px]">
                        Click &ldquo;Re-analyze with AI&rdquo; to inspect your profile and documents.
                      </p>
                    </div>
                  )}
                </section>
              </motion.div>

              {/* Missing Data Questions (Data Gaps) — 3D Diagnostic Radar Unfold */}
              <motion.div
                className="lg:col-span-5"
                style={{ transformPerspective: 1200, transformOrigin: "50% 85%" }}
                initial={{
                  opacity: 0,
                  y: 24,
                  rotateX: 8,
                  rotateY: 4,
                  clipPath: "inset(0 0 12% 0 round 22px)",
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  rotateX: 0,
                  rotateY: 0,
                  clipPath: "inset(0 0 0% 0 round 22px)",
                }}
                transition={{ duration: 0.64, delay: 0.2, ease: EXPO }}
              >
                <section
                  aria-label="Data gaps"
                  data-jv-3d="card"
                  className="jv-pane jv-ins-card jv-ins-gaps h-full p-5 max-sm:p-4"
                >
                  <span
                    aria-hidden="true"
                    className="jv-enter-sweep"
                    style={{ "--jv-enter-delay": "0.30s" } as CSSProperties}
                  />
                  <span aria-hidden="true" className="jv-fx-layer jv-top-laser jv-top-laser-warm" />
                  <div className="mb-3.5 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      {/* Living 3D Diagnostic Radar Beacon */}
                      <svg
                        viewBox="0 0 32 32"
                        aria-hidden="true"
                        className="jv-ins-deco-diag jv-z3"
                      >
                        <circle
                          cx="16"
                          cy="16"
                          r="13"
                          fill="var(--jv-surface-2)"
                          stroke={
                            derived.missingDataQuestions.length > 0
                              ? "var(--jv-warn)"
                              : "var(--jv-up)"
                          }
                          strokeOpacity="0.35"
                          strokeWidth="1.2"
                        />
                        <g className="jv-fin-deco-radar-sweep">
                          <path
                            d="M16 16 L16 3 A13 13 0 0 1 27.5 10 Z"
                            fill={
                              derived.missingDataQuestions.length > 0
                                ? "var(--jv-warn)"
                                : "var(--jv-up)"
                            }
                            fillOpacity="0.28"
                          />
                          <line
                            x1="16"
                            y1="16"
                            x2="16"
                            y2="3.5"
                            stroke={
                              derived.missingDataQuestions.length > 0
                                ? "var(--jv-warn)"
                                : "var(--jv-up)"
                            }
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                        </g>
                        <circle
                          cx="16"
                          cy="16"
                          r="2.8"
                          fill={
                            derived.missingDataQuestions.length > 0
                              ? "var(--jv-warn)"
                              : "var(--jv-up)"
                          }
                        />
                      </svg>
                      <h2 className="jv-ins-title jv-z2 jv-z2-title truncate text-[17px] font-bold">
                        Data gaps to improve accuracy
                      </h2>
                    </div>
                    {derived.missingDataQuestions.length > 0 && (
                      <span className="jv-faint jv-z3 shrink-0 font-mono text-[13px] font-semibold">
                        {derived.missingDataQuestions.length} open
                      </span>
                    )}
                  </div>
                  {derived.missingDataQuestions.length > 0 ? (
                    <ul className="m-0 grid list-none gap-2 p-0">
                      {derived.missingDataQuestions.map((q, idx) => (
                        <motion.li
                          key={idx}
                          initial={{ opacity: 0, x: -14 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.44,
                            delay: 0.28 + idx * 0.065,
                            ease: EXPO,
                          }}
                        >
                          <div
                            data-jv-3d="sub"
                            className="jv-surface-card jv-ins-gap-row flex items-start gap-2.5 rounded-xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-3.5 text-[14.5px]"
                          >
                            <AlertCircle
                              size={16}
                              className="jv-card-badge jv-gap-alert jv-z3 mt-0.5 shrink-0 text-[var(--jv-warn)]"
                              aria-hidden="true"
                            />
                            <span className="jv-z2">{q}</span>
                          </div>
                        </motion.li>
                      ))}
                    </ul>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.45, delay: 0.28, ease: EXPO }}
                    >
                      <div
                        data-jv-3d="sub"
                        className="jv-surface-card jv-ins-gap-ok flex items-center gap-2.5 rounded-xl bg-[var(--jv-up-soft)] p-4 text-[var(--jv-up)]"
                      >
                        <CheckCircle2 size={17} className="jv-card-badge jv-z3 shrink-0" aria-hidden="true" />
                        <p className="jv-z2 text-[14px] font-semibold">
                          All key baseline dimensions are covered for this period.
                        </p>
                      </div>
                    </motion.div>
                  )}
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.44, delay: 0.42, ease: EXPO }}
                    onClick={() => setUploadSheetOpen(true)}
                    className="jv-btn jv-z3 mt-4 w-full"
                  >
                    <UploadCloud
                      size={15}
                      className="jv-ic-up"
                      aria-hidden="true"
                    />
                    Upload supporting document
                  </motion.button>
                </section>
              </motion.div>

              {/* Tailored KPI Dictionary — 3D Staggered Editorial Grid Matrix */}
              <motion.div
                className="lg:col-span-7"
                style={{ transformPerspective: 1200, transformOrigin: "50% 85%" }}
                initial={{
                  opacity: 0,
                  y: 24,
                  rotateX: 8,
                  rotateY: -4,
                  clipPath: "inset(0 0 12% 0 round 22px)",
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  rotateX: 0,
                  rotateY: 0,
                  clipPath: "inset(0 0 0% 0 round 22px)",
                }}
                transition={{ duration: 0.64, delay: 0.26, ease: EXPO }}
              >
                <section
                  aria-label="KPI dictionary"
                  data-jv-3d="card"
                  className="jv-pane jv-ins-card jv-ins-kpi-grid h-full p-5 max-sm:p-4"
                >
                  <span
                    aria-hidden="true"
                    className="jv-enter-sweep"
                    style={{ "--jv-enter-delay": "0.36s" } as CSSProperties}
                  />
                  <span aria-hidden="true" className="jv-fx-layer jv-top-laser" />
                  <header className="mb-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="jv-ins-title jv-z2 jv-z2-title text-[17px] font-bold">
                        Recommended KPI dictionary
                      </h2>
                      <span className="jv-faint jv-z1 text-[13px]">
                        {derived.kpiDictionary.length} metrics tracked
                      </span>
                    </div>
                    {/* Living 3D 2x2 Matrix Cube Grid */}
                    <span aria-hidden="true" className="jv-ins-deco-matrix jv-z3">
                      {[0, 1, 2, 3].map((mIdx) => (
                        <i
                          key={mIdx}
                          className="jv-ins-matrix-cell"
                          style={{ "--jv-idx": mIdx } as CSSProperties}
                        />
                      ))}
                    </span>
                  </header>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {derived.kpiDictionary.map((kpi, idx) => (
                      <motion.div
                        key={kpi.key}
                        style={{ transformPerspective: 900, transformOrigin: "50% 85%" }}
                        initial={{ opacity: 0, y: 16, rotateX: 12, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                        transition={{
                          duration: 0.48,
                          delay: 0.32 + Math.min(idx, 8) * 0.055,
                          ease: EXPO,
                        }}
                        className="h-full"
                      >
                        <div
                          data-jv-3d="sub"
                          className="jv-surface-card jv-ins-kpi-card h-full rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-4"
                        >
                          <span aria-hidden="true" className="jv-fx-layer jv-top-laser" />
                          <p className="jv-ins-kpi-label jv-z4 max-w-full truncate text-[15.5px] font-bold">
                            {kpi.label}
                          </p>
                          <p className="jv-muted jv-z1 mt-1.5 text-[13.5px] leading-relaxed">
                            {kpi.description}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </section>
              </motion.div>

              {/* Document Reading Summaries — 3D Staggered Article Cascade + Living Scanner */}
              {documentSummaries.length > 0 && (
                <motion.div
                  className="lg:col-span-12"
                  style={{ transformPerspective: 1200, transformOrigin: "50% 85%" }}
                  initial={{ opacity: 0, y: 26, rotateX: 7 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ duration: 0.64, delay: 0.34, ease: EXPO }}
                >
                  <section
                    aria-label="Documents read by AI"
                    data-jv-3d="wide"
                    className="jv-pane jv-ins-card jv-ins-docs h-full p-5 sm:p-6 max-sm:p-4"
                  >
                    <span aria-hidden="true" className="jv-fx-layer jv-top-laser" />
                    <header className="mb-3.5 flex items-center gap-3">
                      {/* Living 3D AI Document Scanner Emblem */}
                      <span aria-hidden="true" className="jv-ins-deco-docscan jv-z3">
                        <FileText size={14} className="text-[var(--jv-primary-ink)] opacity-75" />
                        <span className="jv-ins-docscan-beam" />
                      </span>
                      <h2 className="jv-ins-title jv-z2 jv-z2-title text-[17px] font-bold">
                        Documents read by AI ({documentSummaries.length})
                      </h2>
                    </header>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      {documentSummaries.map((doc, idx) => (
                        <motion.div
                          key={`${doc.fileName}-${doc.detectedPeriod ?? "na"}`}
                          style={{ transformPerspective: 900, transformOrigin: "50% 85%" }}
                          initial={{ opacity: 0, y: 16, rotateX: 10, scale: 0.975 }}
                          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                          transition={{
                            duration: 0.48,
                            delay: 0.4 + Math.min(idx, 8) * 0.075,
                            ease: EXPO,
                          }}
                          className="h-full"
                        >
                          <article
                            data-jv-3d="sub"
                            className="jv-surface-card jv-ins-doc-card h-full rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-4"
                          >
                            <span aria-hidden="true" className="jv-fx-layer jv-top-laser" />
                            <div className="flex items-center justify-between gap-2 max-sm:flex-wrap">
                              <p className="jv-ins-doc-title jv-z4 max-w-full truncate text-[15.5px] font-bold max-sm:whitespace-normal">
                                {doc.fileName}
                              </p>
                              {doc.detectedPeriod && (
                                <span className="jv-faint jv-ins-doc-period jv-z3 shrink-0 rounded-md px-2 py-0.5 text-[13px] font-medium">
                                  {doc.detectedPeriod}
                                </span>
                              )}
                            </div>
                            <p className="jv-muted jv-z2 mt-2 text-[14.5px] leading-relaxed">
                              {doc.summary}
                            </p>
                            {doc.keyHighlights.length > 0 && (
                              <ul className="jv-z1 m-0 mt-3 grid list-disc gap-1.5 pl-4 text-[13.5px]">
                                {doc.keyHighlights.slice(0, 4).map((h, i) => (
                                  <li key={i} className="jv-muted">
                                    {h}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </article>
                        </motion.div>
                      ))}
                    </div>
                  </section>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* ═════════════════════════════════════════════════════════════════
              VIEW 4: DATA SOURCES (3D VisionOS Glass Vault, 3D Entrance Cascade & Living Deco)
              ═════════════════════════════════════════════════════════════════ */}
          {view === "sources" && (
            <motion.div
              key="view-sources"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, ease: EXPO }}
              className="jv-src-deck jv-tab-stage flex flex-col gap-4 overflow-x-clip"
            >
              {/* Top Optical Refraction Stage Rail */}
              <motion.div
                aria-hidden="true"
                className="jv-stage-rail origin-left"
                initial={{ scaleX: 0, opacity: 0.35 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.62, ease: EXPO }}
              >
                <span className="jv-stage-rail-beam" />
              </motion.div>

              {/* 4-Card 3D Glass Stat Strip (3D Pitch-Unfold Cascade + Living Vault Icons) */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 max-sm:gap-2.5">
                {/* Stat 1: Attached files */}
                <motion.div
                  className="h-full min-w-0"
                  style={{ transformPerspective: 1000, transformOrigin: "50% 90%" }}
                  initial={{
                    opacity: 0,
                    y: 24,
                    rotateX: 15,
                    rotateY: tabDir * -3,
                    scale: 0.945,
                  }}
                  animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.05, ease: EXPO }}
                >
                  <div
                    data-jv-3d="hero"
                    className="jv-pane jv-src-stat h-full p-4 sm:p-5 max-sm:p-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="jv-enter-sweep"
                      style={{ "--jv-enter-delay": "0.16s" } as CSSProperties}
                    />
                    <span aria-hidden="true" className="jv-fx-layer jv-top-laser" />
                    <div className="flex items-start justify-between gap-2">
                      <p className="jv-faint jv-src-stat-label jv-z2 jv-z2-title text-[13.5px] font-semibold max-sm:text-[12.5px]">
                        Attached files
                      </p>
                      {/* Living 3D Stacked Vault Sheets */}
                      <svg
                        viewBox="0 0 28 26"
                        aria-hidden="true"
                        className="jv-src-deco-stack jv-z3"
                      >
                        <path
                          d="M4 18 L14 23 L24 18 L14 13 Z"
                          fill="var(--jv-c2)"
                          fillOpacity="0.45"
                          className="jv-src-stack-layer"
                          style={{ "--jv-idx": 2 } as CSSProperties}
                        />
                        <path
                          d="M4 13 L14 18 L24 13 L14 8 Z"
                          fill="var(--jv-primary)"
                          fillOpacity="0.65"
                          className="jv-src-stack-layer"
                          style={{ "--jv-idx": 1 } as CSSProperties}
                        />
                        <path
                          d="M4 8 L14 13 L24 8 L14 3 Z"
                          fill="var(--jv-primary)"
                          stroke="rgba(255,255,255,0.65)"
                          strokeWidth="0.9"
                          className="jv-src-stack-layer"
                          style={{ "--jv-idx": 0 } as CSSProperties}
                        />
                      </svg>
                    </div>
                    <p className="jv-stat-num jv-src-stat-val jv-z4 mt-1.5 font-mono text-[30px] font-bold leading-none max-sm:text-[clamp(22px,6vw,26px)]">
                      <Count
                        value={dataSources.length}
                        format={(n) => String(Math.round(n))}
                        duration={0.8}
                        delay={0.12}
                      />
                    </p>
                  </div>
                </motion.div>

                {/* Stat 2: PDF reports */}
                <motion.div
                  className="h-full min-w-0"
                  style={{ transformPerspective: 1000, transformOrigin: "50% 90%" }}
                  initial={{
                    opacity: 0,
                    y: 24,
                    rotateX: 15,
                    rotateY: tabDir * -3,
                    scale: 0.945,
                  }}
                  animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.11, ease: EXPO }}
                >
                  <div
                    data-jv-3d="hero"
                    className="jv-pane jv-src-stat h-full p-4 sm:p-5 max-sm:p-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="jv-enter-sweep"
                      style={{ "--jv-enter-delay": "0.22s" } as CSSProperties}
                    />
                    <span aria-hidden="true" className="jv-fx-layer jv-top-laser jv-top-laser-warm" />
                    <div className="flex items-start justify-between gap-2">
                      <p className="jv-faint jv-src-stat-label jv-z2 jv-z2-title text-[13.5px] font-semibold max-sm:text-[12.5px]">
                        PDF reports
                      </p>
                      {/* Living 3D PDF Scanner Micro-Tile */}
                      <span aria-hidden="true" className="jv-src-deco-pdf jv-z3">
                        <FileText size={13} className="text-[var(--jv-warn)]" />
                        <span className="jv-src-pdf-beam" />
                      </span>
                    </div>
                    <p className="jv-stat-num jv-src-stat-val jv-z4 mt-1.5 font-mono text-[30px] font-bold leading-none max-sm:text-[clamp(22px,6vw,26px)]">
                      <Count
                        value={dataSources.filter((d) => d.sourceType === "pdf").length}
                        format={(n) => String(Math.round(n))}
                        duration={0.8}
                        delay={0.18}
                      />
                    </p>
                  </div>
                </motion.div>

                {/* Stat 3: Spreadsheets */}
                <motion.div
                  className="h-full min-w-0"
                  style={{ transformPerspective: 1000, transformOrigin: "50% 90%" }}
                  initial={{
                    opacity: 0,
                    y: 24,
                    rotateX: 15,
                    rotateY: tabDir * -3,
                    scale: 0.945,
                  }}
                  animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.17, ease: EXPO }}
                >
                  <div
                    data-jv-3d="hero"
                    className="jv-pane jv-src-stat h-full p-4 sm:p-5 max-sm:p-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="jv-enter-sweep"
                      style={{ "--jv-enter-delay": "0.28s" } as CSSProperties}
                    />
                    <span aria-hidden="true" className="jv-fx-layer jv-top-laser" />
                    <div className="flex items-start justify-between gap-2">
                      <p className="jv-faint jv-src-stat-label jv-z2 jv-z2-title text-[13.5px] font-semibold max-sm:text-[12.5px]">
                        Spreadsheets
                      </p>
                      {/* Living 3D Spreadsheet Cells Grid */}
                      <span aria-hidden="true" className="jv-src-deco-cells jv-z3">
                        {[0, 1, 2, 3, 4, 5].map((cIdx) => (
                          <i
                            key={cIdx}
                            className="jv-src-cell"
                            style={{ "--jv-idx": cIdx } as CSSProperties}
                          />
                        ))}
                      </span>
                    </div>
                    <p className="jv-stat-num jv-src-stat-val jv-z4 mt-1.5 font-mono text-[30px] font-bold leading-none max-sm:text-[clamp(22px,6vw,26px)]">
                      <Count
                        value={
                          dataSources.filter(
                            (d) =>
                              d.sourceType === "csv" || d.sourceType === "xlsx"
                          ).length
                        }
                        format={(n) => String(Math.round(n))}
                        duration={0.8}
                        delay={0.24}
                      />
                    </p>
                  </div>
                </motion.div>

                {/* Stat 4: Update cadence */}
                <motion.div
                  className="h-full min-w-0"
                  style={{ transformPerspective: 1000, transformOrigin: "50% 90%" }}
                  initial={{
                    opacity: 0,
                    y: 24,
                    rotateX: 15,
                    rotateY: tabDir * -3,
                    scale: 0.945,
                  }}
                  animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.23, ease: EXPO }}
                >
                  <div
                    data-jv-3d="hero"
                    className="jv-pane jv-src-stat h-full p-4 sm:p-5 max-sm:p-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="jv-enter-sweep"
                      style={{ "--jv-enter-delay": "0.34s" } as CSSProperties}
                    />
                    <span aria-hidden="true" className="jv-fx-layer jv-top-laser jv-top-laser-warm" />
                    <div className="flex items-start justify-between gap-2">
                      <p className="jv-faint jv-src-stat-label jv-z2 jv-z2-title text-[13.5px] font-semibold max-sm:text-[12.5px]">
                        Update cadence
                      </p>
                      {/* Living 3D Sync Orbital Ring */}
                      <svg
                        viewBox="0 0 28 28"
                        aria-hidden="true"
                        className="jv-src-deco-sync jv-z3"
                      >
                        <circle
                          cx="14"
                          cy="14"
                          r="10.5"
                          fill="none"
                          stroke="var(--jv-line-2)"
                          strokeWidth="1.5"
                        />
                        <g className="jv-fin-deco-gyro-outer">
                          <circle
                            cx="14"
                            cy="14"
                            r="10.5"
                            fill="none"
                            stroke="var(--jv-c3)"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeDasharray="18 48"
                          />
                          <circle cx="14" cy="3.5" r="2.2" fill="var(--jv-c3)" />
                        </g>
                        <circle cx="14" cy="14" r="2.6" fill="var(--jv-primary)" />
                      </svg>
                    </div>
                    <p className="jv-stat-num jv-src-stat-val jv-z4 mt-1.5 text-[28px] font-bold capitalize leading-none max-sm:text-[clamp(18px,5.2vw,23px)]">
                      {derived.reportingCadence}
                    </p>
                  </div>
                </motion.div>
              </div>

              {/* 3D Spatial Glass Filter & Upload Command Ribbon */}
              <motion.div
                style={{ transformPerspective: 1100, transformOrigin: "50% 80%" }}
                initial={{ opacity: 0, y: 16, rotateX: 8 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.54, delay: 0.22, ease: EXPO }}
              >
                <div
                  data-jv-3d="wide"
                  className="jv-pane jv-summary-3d-bar jv-src-controls flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 max-sm:px-3.5 max-sm:py-2.5"
                >
                  <div className="jv-z3 max-sm:w-full max-sm:[&>div]:w-full">
                    <Segmented
                      small
                      label="Filter document type"
                      items={[
                        { id: "all", label: "All" },
                        { id: "pdf", label: "PDF" },
                        { id: "csv", label: "CSV" },
                        { id: "xlsx", label: "Excel" },
                      ]}
                      value={sourceFilter}
                      onChange={(v) => setSourceFilter(v as SourceFilter)}
                    />
                  </div>

                  <div className="jv-z3 flex w-full items-center gap-2 sm:w-auto">
                    <div className="jv-search-wrap relative flex-1 sm:w-60">
                      <Search
                        size={15}
                        className="jv-faint jv-search-ic pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={sourceQuery}
                        onChange={(e) => setSourceQuery(e.target.value)}
                        placeholder="Search filename or period..."
                        aria-label="Search uploaded documents"
                        className="jv-input pl-9 text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setUploadSheetOpen(true)}
                      className="jv-btn jv-btn-ink shrink-0"
                    >
                      <UploadCloud
                        size={15}
                        className="jv-ic-up"
                        aria-hidden="true"
                      />
                      Upload
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* 3D Glass Sources Vault List Card — Aperture Reveal + Staggered File Cascade */}
              <motion.div
                style={{ transformPerspective: 1200, transformOrigin: "50% 85%" }}
                initial={{
                  opacity: 0,
                  y: 26,
                  rotateX: 8,
                  clipPath: "inset(0 0 12% 0 round 22px)",
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  rotateX: 0,
                  clipPath: "inset(0 0 0% 0 round 22px)",
                }}
                transition={{ duration: 0.66, delay: 0.28, ease: EXPO }}
              >
                <section
                  aria-label="Uploaded data sources"
                  data-jv-3d="wide"
                  className="jv-pane jv-src-list-card overflow-hidden"
                >
                  <span
                    aria-hidden="true"
                    className="jv-enter-sweep"
                    style={{ "--jv-enter-delay": "0.38s" } as CSSProperties}
                  />
                  <span aria-hidden="true" className="jv-fx-layer jv-top-laser" />
                  <div className="jv-row jv-src-profile-row flex flex-wrap items-center justify-between gap-3 border-b border-[var(--jv-line)] bg-[var(--jv-surface-2)] px-5 py-4 max-sm:px-4 max-sm:py-3.5">
                    <span aria-hidden="true" className="jv-fx-layer jv-hover-sheen" />
                    <div className="flex min-w-0 items-center gap-3 max-sm:w-full">
                      <span className="jv-row-icon jv-src-icon jv-src-icon-3d jv-z3 relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--jv-primary-soft)] text-[var(--jv-primary-ink)]">
                        <Database size={18} aria-hidden="true" />
                        <span
                          aria-hidden="true"
                          className="jv-live-dot absolute -right-0.5 -top-0.5 !h-2 !w-2"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="jv-src-row-title jv-z2 truncate text-[15.5px] font-bold max-sm:text-[14.5px]">
                          Guided Business Profile · {derived.businessName}
                        </p>
                        <p className="jv-faint jv-z1 text-[13.5px] max-sm:text-[12.5px]">
                          {derived.industryLabel} ·{" "}
                          {derived.monthlyRevenue !== null
                            ? `Baseline ${formatMoneyFull(derived.monthlyRevenue, derived.currency)}/mo`
                            : "No revenue baseline set yet"}
                        </p>
                      </div>
                    </div>
                    <Link href="/onboarding" className="jv-btn jv-btn-sm jv-z3 max-sm:min-h-[42px] max-sm:w-full">
                      <PencilLine
                        size={14}
                        className="jv-ic-pencil"
                        aria-hidden="true"
                      />
                      Edit baseline
                    </Link>
                  </div>

                  {filteredSources.length === 0 ? (
                    <div className="jv-src-empty px-6 py-12 text-center">
                      <span className="jv-src-empty-ic jv-src-icon-3d jv-z3 mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--jv-well)]">
                        <FolderOpen size={20} aria-hidden="true" />
                      </span>
                      <p className="jv-z2 text-sm font-bold">
                        {dataSources.length === 0
                          ? "No business files uploaded yet"
                          : "No files match your filter"}
                      </p>
                      <p className="jv-muted jv-z1 mx-auto mt-1 max-w-md text-xs leading-relaxed">
                        Upload monthly P&amp;L PDFs, POS sales CSVs, or Excel summaries to keep your KPIs updated every reporting period.
                      </p>
                      <button
                        type="button"
                        onClick={() => setUploadSheetOpen(true)}
                        className="jv-btn jv-btn-ink jv-z3 mt-4"
                      >
                        <UploadCloud size={15} className="jv-ic-up" aria-hidden="true" />
                        Upload first report
                      </button>
                    </div>
                  ) : (
                    <ul className="m-0 list-none divide-y divide-[var(--jv-line)] p-0">
                      {filteredSources.map((doc, idx) => {
                        const isPdf = doc.sourceType === "pdf";
                        return (
                          <motion.li
                            key={doc.id}
                            initial={{ opacity: 0, x: -16 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.44,
                              delay: 0.34 + Math.min(idx, 10) * 0.045,
                              ease: EXPO,
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedSource(doc)}
                              className="jv-row jv-src-file-row flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left max-sm:flex-nowrap max-sm:px-4 max-sm:py-3.5"
                            >
                              <span aria-hidden="true" className="jv-fx-layer jv-hover-sheen" />
                              <div className="flex min-w-0 flex-1 items-center gap-3">
                                <span
                                  className={`jv-row-icon jv-src-icon jv-src-icon-3d jv-z3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                    isPdf
                                      ? "bg-[var(--jv-warn-soft)] text-[var(--jv-warn)]"
                                      : "bg-[var(--jv-primary-soft)] text-[var(--jv-primary-ink)]"
                                  }`}
                                >
                                  {isPdf ? (
                                    <FileText size={18} aria-hidden="true" />
                                  ) : (
                                    <FileSpreadsheet
                                      size={18}
                                      aria-hidden="true"
                                    />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <p className="jv-src-row-title jv-z2 truncate text-[15.5px] font-bold">
                                    {doc.fileName || "Uploaded document"}
                                  </p>
                                  <p className="jv-faint jv-z1 mt-0.5 flex flex-wrap items-center gap-x-2 text-[13.5px]">
                                    <span className="jv-src-type-pill rounded px-1.5 py-0.5 font-semibold uppercase">
                                      {doc.sourceType}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>{formatFileSize(doc.fileSizeBytes)}</span>
                                    {doc.periodLabel && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span>Period: {doc.periodLabel}</span>
                                      </>
                                    )}
                                    <span aria-hidden="true">·</span>
                                    <span>
                                      {formatIsoDateDeterministic(doc.createdAt)}
                                    </span>
                                  </p>
                                </div>
                              </div>

                              <ArrowRight
                                size={15}
                                className="jv-faint jv-row-arrow jv-z3 shrink-0"
                                aria-hidden="true"
                              />
                            </button>
                          </motion.li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              </motion.div>
            </motion.div>
          )}

          {/* ═════════════════════════════════════════════════════════════════
              VIEW 5: SETTINGS (3D VisionOS Glass Appearance Studio & Account Deck)
              ═════════════════════════════════════════════════════════════════ */}
          {view === "settings" && (
            <motion.div
              key="view-settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, ease: EXPO }}
              className="jv-set-deck jv-tab-stage flex flex-col gap-4 overflow-x-clip"
            >
              {/* Top Optical Refraction Stage Rail */}
              <motion.div
                aria-hidden="true"
                className="jv-stage-rail origin-left"
                initial={{ scaleX: 0, opacity: 0.35 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.62, ease: EXPO }}
              >
                <span className="jv-stage-rail-beam" />
              </motion.div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                {/* Left: Appearance & Theme 3D Glass Studio (col-span-7) */}
                <motion.div
                  className="lg:col-span-7"
                  style={{ transformPerspective: 1200, transformOrigin: "50% 85%" }}
                  initial={{
                    opacity: 0,
                    y: 24,
                    rotateY: 6.5,
                    rotateX: 6,
                    clipPath: "inset(0 0 12% 0 round 22px)",
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    rotateY: 0,
                    rotateX: 0,
                    clipPath: "inset(0 0 0% 0 round 22px)",
                  }}
                  transition={{ duration: 0.66, delay: 0.06, ease: EXPO }}
                >
                  <section
                    aria-label="Appearance settings"
                    data-jv-3d="card"
                    className="jv-pane jv-set-card h-full p-5 sm:p-6 max-sm:p-4"
                  >
                    <span
                      aria-hidden="true"
                      className="jv-enter-sweep"
                      style={{ "--jv-enter-delay": "0.18s" } as CSSProperties}
                    />
                    <span aria-hidden="true" className="jv-fx-layer jv-top-laser" />
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--jv-line)] pb-4 max-sm:flex-col max-sm:items-stretch">
                      <div className="flex items-center gap-3">
                        {/* Living 3D Chromatic Prism Orb */}
                        <svg
                          viewBox="0 0 40 40"
                          aria-hidden="true"
                          className="jv-set-deco-prism jv-z3 max-sm:hidden"
                        >
                          <circle
                            cx="20"
                            cy="20"
                            r="16"
                            fill="var(--jv-surface-2)"
                            stroke="var(--jv-line-2)"
                            strokeWidth="1.2"
                          />
                          <g className="jv-fin-deco-gyro-outer">
                            <circle
                              cx="20"
                              cy="20"
                              r="15.5"
                              fill="none"
                              stroke="var(--jv-primary)"
                              strokeWidth="1.8"
                              strokeDasharray="18 32"
                              strokeLinecap="round"
                            />
                            <circle cx="20" cy="4.5" r="2.6" fill="var(--jv-c1)" />
                            <circle cx="33.5" cy="27.5" r="2.3" fill="var(--jv-c3)" />
                          </g>
                          <g className="jv-fin-deco-gyro-inner">
                            <circle
                              cx="20"
                              cy="20"
                              r="9.5"
                              fill="none"
                              stroke="var(--jv-c2)"
                              strokeWidth="1.5"
                              strokeDasharray="14 22"
                              strokeLinecap="round"
                            />
                            <circle cx="10.5" cy="20" r="2" fill="var(--jv-c2)" />
                          </g>
                          <circle cx="20" cy="20" r="3.4" fill="var(--jv-primary)" />
                          <circle cx="19" cy="19" r="1.2" fill="#FFFFFF" />
                        </svg>
                        <div>
                          <h2 className="jv-set-title jv-z2 jv-z2-title text-[18px] font-bold">
                            Appearance &amp; Theme
                          </h2>
                          <p className="jv-muted jv-z1 mt-0.5 text-[13.5px]">
                            Customize light/dark mode and dashboard color tokens.
                          </p>
                        </div>
                      </div>
                      <div className="jv-z3 max-sm:w-full max-sm:[&>div]:w-full">
                        <Segmented
                          small
                          label="Color mode"
                          items={[
                            { id: "light", label: "Light" },
                            { id: "dark", label: "Dark" },
                          ]}
                          value={theme}
                          onChange={(t) => setTheme(t as JovixTheme)}
                        />
                      </div>
                    </div>

                    <div className="mt-5">
                      <p className="jv-z1 mb-3 text-[13px] font-bold uppercase tracking-wider text-[var(--jv-faint)]">
                        Color Palette
                      </p>
                      <PalettePicker value={palette} onChange={setPalette} />
                    </div>
                  </section>
                </motion.div>

                {/* Right: Workspace & Account 3D Glass Card (col-span-5) */}
                <motion.div
                  className="lg:col-span-5"
                  style={{ transformPerspective: 1200, transformOrigin: "50% 85%" }}
                  initial={{
                    opacity: 0,
                    y: 24,
                    rotateY: -6.5,
                    rotateX: 6,
                    clipPath: "inset(0 0 12% 0 round 22px)",
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    rotateY: 0,
                    rotateX: 0,
                    clipPath: "inset(0 0 0% 0 round 22px)",
                  }}
                  transition={{ duration: 0.66, delay: 0.12, ease: EXPO }}
                >
                  <section
                    aria-label="Workspace configuration"
                    data-jv-3d="card"
                    className="jv-pane jv-set-card flex h-full flex-col justify-between gap-5 p-5 sm:p-6 max-sm:p-4"
                  >
                    <span
                      aria-hidden="true"
                      className="jv-enter-sweep"
                      style={{ "--jv-enter-delay": "0.24s" } as CSSProperties}
                    />
                    <span aria-hidden="true" className="jv-fx-layer jv-top-laser jv-top-laser-warm" />
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="jv-set-title jv-z2 jv-z2-title text-[18px] font-bold">
                          Workspace &amp; Account
                        </h2>
                        {/* Living 3D Workspace Identity Orbital Badge */}
                        <svg
                          viewBox="0 0 36 36"
                          aria-hidden="true"
                          className="jv-set-deco-shield jv-z3"
                        >
                          <circle
                            cx="18"
                            cy="18"
                            r="14.5"
                            fill="var(--jv-surface-2)"
                            stroke="var(--jv-line-2)"
                            strokeWidth="1.2"
                          />
                          <g className="jv-fin-deco-radar-sweep">
                            <circle
                              cx="18"
                              cy="18"
                              r="14.5"
                              fill="none"
                              stroke="var(--jv-c3)"
                              strokeWidth="2"
                              strokeDasharray="16 74"
                              strokeLinecap="round"
                            />
                            <circle cx="18" cy="3.5" r="2.2" fill="var(--jv-c3)" />
                          </g>
                          <circle
                            cx="18"
                            cy="18"
                            r="7"
                            fill="var(--jv-primary-soft)"
                            stroke="var(--jv-primary)"
                            strokeWidth="1.4"
                          />
                          <circle cx="18" cy="18" r="2.6" fill="var(--jv-primary)" />
                        </svg>
                      </div>
                      <dl className="mt-4 grid gap-2 text-[15px]">
                        <motion.div
                          initial={{ opacity: 0, x: 14 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.44, delay: 0.2, ease: EXPO }}
                          className="jv-interactive-line jv-set-meta-row flex items-center justify-between gap-3 border-b border-[var(--jv-line)] py-3 max-sm:flex-col max-sm:items-start max-sm:gap-0.5 max-sm:py-2.5"
                        >
                          <span aria-hidden="true" className="jv-fx-layer jv-hover-sheen" />
                          <dt className="jv-faint jv-set-dt jv-z1 max-sm:text-[12.5px]">Business</dt>
                          <dd className="jv-set-dd jv-z4 jv-z4-right m-0 text-[15.5px] font-bold max-sm:break-words">
                            {derived.businessName}
                          </dd>
                        </motion.div>
                        <motion.div
                          initial={{ opacity: 0, x: 14 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.44, delay: 0.25, ease: EXPO }}
                          className="jv-interactive-line jv-set-meta-row flex items-center justify-between gap-3 border-b border-[var(--jv-line)] py-3 max-sm:flex-col max-sm:items-start max-sm:gap-0.5 max-sm:py-2.5"
                        >
                          <span aria-hidden="true" className="jv-fx-layer jv-hover-sheen" />
                          <dt className="jv-faint jv-set-dt jv-z1 max-sm:text-[12.5px]">Industry</dt>
                          <dd className="jv-set-dd jv-z3 m-0 text-[15.5px] font-semibold max-sm:break-words">
                            {derived.industryLabel}
                          </dd>
                        </motion.div>
                        <motion.div
                          initial={{ opacity: 0, x: 14 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.44, delay: 0.3, ease: EXPO }}
                          className="jv-interactive-line jv-set-meta-row flex items-center justify-between gap-3 border-b border-[var(--jv-line)] py-3 max-sm:flex-col max-sm:items-start max-sm:gap-0.5 max-sm:py-2.5"
                        >
                          <span aria-hidden="true" className="jv-fx-layer jv-hover-sheen" />
                          <dt className="jv-faint jv-set-dt jv-z1 max-sm:text-[12.5px]">Currency &amp; Cadence</dt>
                          <dd className="jv-set-dd jv-z3 m-0 text-[15.5px] font-semibold capitalize">
                            {derived.currency} · {derived.reportingCadence}
                          </dd>
                        </motion.div>
                        <motion.div
                          initial={{ opacity: 0, x: 14 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.44, delay: 0.35, ease: EXPO }}
                          className="jv-interactive-line jv-set-meta-row flex items-center justify-between gap-3 border-b border-[var(--jv-line)] py-3 max-sm:flex-col max-sm:items-start max-sm:gap-0.5 max-sm:py-2.5"
                        >
                          <span aria-hidden="true" className="jv-fx-layer jv-hover-sheen" />
                          <dt className="jv-faint jv-set-dt jv-z1 max-sm:text-[12.5px]">Account Owner</dt>
                          <dd className="jv-set-dd jv-z3 m-0 truncate text-[15.5px] font-semibold max-sm:w-full max-sm:break-all max-sm:whitespace-normal">
                            {initialState.profile.email}
                          </dd>
                        </motion.div>
                      </dl>
                    </div>

                    <div className="jv-z3 flex flex-col gap-2.5">
                      <Link href="/onboarding" className="jv-btn jv-btn-ink w-full max-sm:min-h-[46px]">
                        <PencilLine
                          size={15}
                          className="jv-ic-pencil"
                          aria-hidden="true"
                        />
                        Update business profile &amp; baseline
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleSignOut()}
                        disabled={isSigningOut}
                        className="jv-btn w-full max-sm:min-h-[46px]"
                      >
                        {isSigningOut ? (
                          <Loader2
                            size={15}
                            className="animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <LogOut
                            size={15}
                            className="jv-ic-right"
                            aria-hidden="true"
                          />
                        )}
                        Sign out
                      </button>
                    </div>
                  </section>
                </motion.div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Slide-over Sheet: Upload New Periodic Report */}
        <Sheet
          open={uploadSheetOpen}
          onClose={() => setUploadSheetOpen(false)}
          title="Upload business document"
          subtitle="Files are stored privately per account and parsed by Jovix AI."
        >
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#F7F5F0] p-4 text-[#18221E]">
              <DocumentUploadPanel
                workspaceId={workspace.id}
                documents={dataSources}
                compact
                defaultPeriodLabel={derived.documentDiagnostics?.detectedPeriod ?? null}
                onUploaded={(
                  doc: DataSourceDTO,
                  _resolvedWorkspaceId: string,
                  syncState?: DocumentMutationSyncState
                ) => {
                  if (Array.isArray(syncState?.dataSources)) {
                    setDataSources(syncState.dataSources);
                  } else {
                    setDataSources((prev) => [
                      doc,
                      ...prev.filter((d) => d.id !== doc.id),
                    ]);
                  }
                  if (syncState?.workspace) {
                    setWorkspace(syncState.workspace);
                  }
                  if (syncState?.latestJob !== undefined) {
                    setLatestJob(syncState.latestJob);
                    setPollTimedOut(false);
                  }
                  lastSyncedTsRef.current = notifyWorkspaceMutated();
                  router.refresh();
                  showToast(`Uploaded ${doc.fileName || "document"}`);
                }}
                onRemoved={(
                  docId: string,
                  syncState?: DocumentMutationSyncState
                ) => {
                  if (Array.isArray(syncState?.dataSources)) {
                    setDataSources(syncState.dataSources);
                  } else {
                    setDataSources((prev) => prev.filter((d) => d.id !== docId));
                  }
                  if (syncState?.workspace) {
                    setWorkspace(syncState.workspace);
                  } else {
                    setWorkspace((prev) => ({ ...prev, aiAnalysis: null }));
                  }
                  setLatestJob(syncState?.latestJob ?? null);
                  setPollTimedOut(false);
                  lastSyncedTsRef.current = notifyWorkspaceMutated();
                  router.refresh();
                  showToast("Document removed");
                }}
              />
            </div>

            <div className="jv-surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-4">
              <div className="min-w-0">
                <p className="text-sm font-bold">Refresh AI dashboard now</p>
                <p className="jv-muted text-xs">
                  Run AI analysis to extract exact figures and insights from newly uploaded files.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUploadSheetOpen(false);
                  setView("insights");
                  void handleRunAiAnalysis();
                }}
                disabled={
                  isTriggeringAi || isActiveJobStatus(latestJob?.status)
                }
                className="jv-btn jv-btn-ink max-sm:w-full"
              >
                <Sparkles
                  size={15}
                  className="jv-ic-sparkle"
                  aria-hidden="true"
                />
                Analyze with AI
              </button>
            </div>
          </div>
        </Sheet>

        {/* Slide-over Sheet: Document Details */}
        <Sheet
          open={selectedSource !== null}
          onClose={() => setSelectedSource(null)}
          title={selectedSource?.fileName || "Document details"}
          subtitle={
            selectedSource
              ? `${selectedSource.sourceType.toUpperCase()} · ${formatFileSize(selectedSource.fileSizeBytes)}`
              : undefined
          }
        >
          {selectedSource && (
            <div className="space-y-5">
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div
                  data-jv-3d="sub"
                  className="jv-surface-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-3.5"
                >
                  <dt className="jv-faint jv-z1 text-xs">Status</dt>
                  <dd className="jv-z3 m-0 mt-1 font-bold capitalize">
                    {selectedSource.status}
                  </dd>
                </div>
                <div
                  data-jv-3d="sub"
                  className="jv-surface-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-3.5"
                >
                  <dt className="jv-faint jv-z1 text-xs">Period</dt>
                  <dd className="jv-z3 m-0 mt-1 font-bold">
                    {selectedSource.periodLabel || "Auto-detect"}
                  </dd>
                </div>
                <div
                  data-jv-3d="sub"
                  className="jv-surface-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-3.5"
                >
                  <dt className="jv-faint jv-z1 text-xs">Uploaded</dt>
                  <dd className="jv-z3 m-0 mt-1 font-bold">
                    {formatIsoDateDeterministic(selectedSource.createdAt)}
                  </dd>
                </div>
                <div
                  data-jv-3d="sub"
                  className="jv-surface-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-3.5"
                >
                  <dt className="jv-faint jv-z1 text-xs">Storage</dt>
                  <dd className="jv-z3 m-0 mt-1 font-bold">Private bucket</dd>
                </div>
              </dl>

              {(() => {
                const matchSummary = documentSummaries.find(
                  (s) =>
                    s.fileName.toLowerCase() ===
                    (selectedSource.fileName ?? "").toLowerCase()
                );
                if (!matchSummary) {
                  return (
                    <div className="rounded-2xl border border-dashed border-[var(--jv-line-2)] p-4">
                      <p className="text-sm font-semibold">
                        Not summarized yet
                      </p>
                      <p className="jv-muted mt-1 text-xs">
                        Run AI Analysis to extract KPI figures and highlights from this file.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSource(null);
                          setView("insights");
                          void handleRunAiAnalysis();
                        }}
                        className="jv-btn jv-btn-sm jv-btn-ink mt-3"
                      >
                        <Sparkles
                          size={13}
                          className="jv-ic-sparkle"
                          aria-hidden="true"
                        />
                        Analyze document
                      </button>
                    </div>
                  );
                }
                return (
                  <div className="jv-surface-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--jv-primary-ink)]">
                      AI Reading Summary
                    </p>
                    <p className="mt-2 text-sm leading-relaxed">
                      {matchSummary.summary}
                    </p>
                    {matchSummary.keyHighlights.length > 0 && (
                      <ul className="m-0 mt-3 grid list-disc gap-1.5 pl-4 text-xs">
                        {matchSummary.keyHighlights.map((h, i) => (
                          <li key={i} className="jv-muted">
                            {h}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })()}

              <div className="border-t border-[var(--jv-line)] pt-4">
                <button
                  type="button"
                  disabled={removingDocId === selectedSource.id}
                  onClick={() => void handleDeleteDocument(selectedSource)}
                  className="jv-btn w-full !text-[var(--jv-down)]"
                >
                  {removingDocId === selectedSource.id ? (
                    <Loader2
                      size={15}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Trash2 size={15} aria-hidden="true" />
                  )}
                  Remove document from workspace
                </button>
              </div>
            </div>
          )}
        </Sheet>

        {/* Slide-over Sheet: Metric Provenance & Verbatim Evidence */}
        <Sheet
          open={selectedProvenance !== null}
          onClose={() => setSelectedProvenance(null)}
          title={selectedProvenance?.label || "Metric Provenance"}
          subtitle="Source priority, verbatim evidence quote, and calculation trail"
        >
          {selectedProvenance && (
            <MetricProvenanceDetails
              metric={selectedProvenance}
              canClearOverride={derived.overrideKeys.includes(selectedProvenance.key)}
              onClearOverride={handleClearMetricOverride}
              isSaving={isSavingMetricOverride}
            />
          )}
        </Sheet>

        {/* Floating Animated Hammerhead Shark Mascot — Click opens Chatbot Tab directly */}
        <FloatingSharkMascot
          onOpenChatbot={() => setView("copilot")}
          hidden={view === "copilot"}
          isAnalyzing={
            isTriggeringAi || isActiveJobStatus(latestJob?.status)
          }
          hasWarnings={derived.verificationWarnings.length > 0}
        />

        {/* Live Toast */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.3, ease: EXPO }}
              className="jv-tip fixed bottom-24 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-semibold lg:bottom-6 max-lg:bottom-[calc(86px+env(safe-area-inset-bottom))] max-lg:max-w-[calc(100vw-32px)] max-lg:whitespace-normal max-lg:text-center"
            >
              {toastMsg}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
