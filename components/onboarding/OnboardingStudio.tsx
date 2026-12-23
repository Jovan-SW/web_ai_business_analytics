"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Factory,
  FileUp,
  GitBranch,
  HeartPulse,
  Layers,
  LayoutDashboard,
  LayoutList,
  LineChart,
  Loader2,
  PencilLine,
  Plus,
  ShoppingBag,
  Store,
  Target,
  Trash2,
  TrendingUp,
  Users,
  Utensils,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BUSINESS_MODEL_OPTIONS,
  CURRENCY_OPTIONS,
  GOAL_SUGGESTIONS,
  INDUSTRY_OPTIONS,
  REPORTING_CADENCE_OPTIONS,
  TEAM_SIZE_OPTIONS,
  formatMoneyCompact,
  getCurrencySymbol,
  getIndustryOption,
  hasAnyGuidedWorkspaceInput,
  normalizeDetailedProfile,
  validateOnboardingPayload,
  type BusinessModelId,
  type CurrencyCode,
  type DataSourceDTO,
  type IndustryId,
  type OnboardingMode,
  type ReportingCadence,
  type TeamSizeBand,
  type UserProfileDTO,
  type WorkspaceDTO,
} from "@/lib/onboarding/schema";
import {
  notifyWorkspaceMutated,
  readLastWorkspaceMutationTs,
  subscribeWorkspaceMutations,
} from "@/lib/onboarding/workspace-sync";
import { OnboardingTopBar } from "./OnboardingTopBar";
import {
  DocumentUploadPanel,
  type DocumentMutationSyncState,
} from "./DocumentUploadPanel";
import {
  WorkspacePreviewCard,
  type WorkspacePreviewDetailedSummary,
} from "./WorkspacePreviewCard";
import { AiAnalysisPreview } from "./AiAnalysisPreview";
import { ONBOARDING_STUDIO_CSS } from "./onboarding-studio-styles";
import type { IngestionJobDTO } from "@/lib/onboarding/ai-types";

const EASE_TASTE = [0.16, 1, 0.3, 1] as const;
const PRESET_TEAM_SIZE_IDS = new Set<string>(
  TEAM_SIZE_OPTIONS.map((opt) => opt.id)
);

export interface OnboardingInitialState {
  profile: UserProfileDTO;
  workspace: WorkspaceDTO | null;
  dataSources: DataSourceDTO[];
  latestJob: IngestionJobDTO | null;
}

interface OnboardingStudioProps {
  initialState: OnboardingInitialState;
}

type GuidedChapterId =
  | "identity"
  | "financials"
  | "costs_trend"
  | "channels_customers"
  | "story";

const GUIDED_CHAPTERS: readonly {
  id: GuidedChapterId;
  stepNum: number;
  shortTitle: string;
  fullTitle: string;
  required?: boolean;
  Icon: typeof Building2;
}[] = [
  {
    id: "identity",
    stepNum: 1,
    shortTitle: "Identity",
    fullTitle: "Business profile & setup",
    required: true,
    Icon: Building2,
  },
  {
    id: "financials",
    stepNum: 2,
    shortTitle: "Financials",
    fullTitle: "Monthly revenue, cash & targets",
    Icon: TrendingUp,
  },
  {
    id: "costs_trend",
    stepNum: 3,
    shortTitle: "Costs & Trend",
    fullTitle: "Operating costs & period history",
    Icon: BarChart3,
  },
  {
    id: "channels_customers",
    stepNum: 4,
    shortTitle: "Channels & Users",
    fullTitle: "Sales channels & customer economics",
    Icon: GitBranch,
  },
  {
    id: "story",
    stepNum: 5,
    shortTitle: "Goals & Story",
    fullTitle: "Priorities, context & files",
    Icon: Target,
  },
];

const INDUSTRY_ICONS: Record<IndustryId, typeof Building2> = {
  fnb: Utensils,
  retail: Store,
  ecommerce: ShoppingBag,
  saas: Cpu,
  services: Briefcase,
  manufacturing: Factory,
  healthcare: HeartPulse,
  other: Layers,
};

const BUSINESS_MODEL_META: Record<
  BusinessModelId,
  { short: string; caption: string }
> = {
  b2c: { short: "B2C", caption: "Direct to consumer" },
  b2b: { short: "B2B", caption: "Business clients" },
  hybrid: { short: "Hybrid", caption: "Both B2B & B2C" },
  subscription: { short: "Subscription", caption: "Recurring / retainer" },
  marketplace: { short: "Multi-Channel", caption: "Marketplace & online" },
};

const MARGIN_PRESETS = ["15", "20", "25", "35"] as const;

function parseNumberInput(raw: string): number | null {
  const cleaned = raw.replace(/[\s,]/g, "").trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

/**
 * 60fps pointer spotlight tracker — writes CSS custom properties directly on DOM target
 * with zero React re-renders.
 */
function handleSpotlightMove(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType === "touch") return;
  const rect = e.currentTarget.getBoundingClientRect();
  const x = Math.round(e.clientX - rect.left);
  const y = Math.round(e.clientY - rect.top);
  e.currentTarget.style.setProperty("--ox", `${x}px`);
  e.currentTarget.style.setProperty("--oy", `${y}px`);
}

function resolveChapterForErrorKey(key: string): GuidedChapterId {
  if (key === "businessName" || key === "industry") return "identity";
  if (
    key === "monthlyRevenue" ||
    key === "monthlyExpenses" ||
    key === "targetMarginPct" ||
    key === "detailedProfile.cashOnHand" ||
    key === "detailedProfile.monthlyRevenueTarget"
  ) {
    return "financials";
  }
  if (
    key.startsWith("detailedProfile.costBreakdown") ||
    key.startsWith("detailedProfile.recentPeriods")
  ) {
    return "costs_trend";
  }
  if (
    key.startsWith("detailedProfile.salesChannels") ||
    key.startsWith("detailedProfile.topProduct") ||
    key.startsWith("detailedProfile.customerMetrics")
  ) {
    return "channels_customers";
  }
  return "story";
}

function formatTeamSizeDisplay(teamSize: string | null): string {
  if (!teamSize) return "";
  const preset = TEAM_SIZE_OPTIONS.find((opt) => opt.id === teamSize);
  return preset ? preset.label : teamSize;
}

export function OnboardingStudio({ initialState }: OnboardingStudioProps) {
  const router = useRouter();
  const initialWs = initialState.workspace;
  const hasSavedActiveWorkspace = Boolean(
    initialState.profile.onboardingCompleted &&
      initialWs &&
      initialWs.status === "active"
  );

  const initialHasCustomTeamSize = Boolean(
    initialWs?.teamSize && !PRESET_TEAM_SIZE_IDS.has(initialWs.teamSize)
  );

  const formAnchorRef = useRef<HTMLDivElement>(null);

  const [profile, setProfile] = useState<UserProfileDTO>(initialState.profile);
  const [workspaceId, setWorkspaceId] = useState<string | null>(
    initialWs?.id ?? null
  );
  const [documents, setDocuments] = useState<DataSourceDTO[]>(
    initialState.dataSources
  );

  // Input mode: 'document' (PDF/CSV/Excel first) vs 'guided' (structured interactive studio)
  const [selectedTab, setSelectedTab] = useState<"document" | "guided">(
    initialWs?.onboardingMode === "document" ? "document" : "guided"
  );
  // Guided Studio presentation: 'chapters' (calm step-by-step default) vs 'all' (full scroll)
  const [guidedLayoutMode, setGuidedLayoutMode] = useState<"chapters" | "all">(
    "chapters"
  );
  const [activeChapter, setActiveChapter] =
    useState<GuidedChapterId>("identity");

  const [showExtraUploadInGuided, setShowExtraUploadInGuided] = useState(
    initialState.dataSources.length > 0
  );
  const [showExtraStoryInDocument, setShowExtraStoryInDocument] = useState(
    Boolean(initialWs?.businessStory || initialWs?.primaryGoal)
  );
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  // Form fields (100% preserved contract with `/api/onboarding`)
  const [businessName, setBusinessName] = useState(
    initialWs && initialWs.businessName !== "Untitled Business"
      ? initialWs.businessName
      : ""
  );
  const [industry, setIndustry] = useState<IndustryId>(
    initialWs?.industry ?? "fnb"
  );
  const [businessModel, setBusinessModel] = useState<BusinessModelId>(
    initialWs?.businessModel ?? "b2c"
  );
  const [currency, setCurrency] = useState<CurrencyCode>(
    initialWs?.currency ?? "IDR"
  );
  const [reportingCadence, setReportingCadence] = useState<ReportingCadence>(
    initialWs?.reportingCadence ?? "monthly"
  );
  const [teamSize, setTeamSize] = useState<TeamSizeBand>(
    initialHasCustomTeamSize ? "2-10" : (initialWs?.teamSize ?? "2-10")
  );
  const [isCustomTeamSize, setIsCustomTeamSize] = useState<boolean>(
    initialHasCustomTeamSize
  );
  const [customTeamSize, setCustomTeamSize] = useState<string>(
    initialHasCustomTeamSize && initialWs?.teamSize ? initialWs.teamSize : ""
  );

  const [monthlyRevenueRaw, setMonthlyRevenueRaw] = useState(
    initialWs?.monthlyRevenue != null ? String(initialWs.monthlyRevenue) : ""
  );
  const [monthlyExpensesRaw, setMonthlyExpensesRaw] = useState(
    initialWs?.monthlyExpenses != null ? String(initialWs.monthlyExpenses) : ""
  );
  const [targetMarginRaw, setTargetMarginRaw] = useState(
    initialWs?.targetMarginPct != null ? String(initialWs.targetMarginPct) : ""
  );
  const initialDetailed = normalizeDetailedProfile(initialWs?.detailedProfile);

  const [primaryGoal, setPrimaryGoal] = useState(initialWs?.primaryGoal ?? "");
  const [businessStory, setBusinessStory] = useState(
    initialWs?.businessStory ?? ""
  );
  const [keyChallenges, setKeyChallenges] = useState(
    initialWs?.keyChallenges ?? ""
  );

  // Expanded specific onboarding inputs (100% optional, strictly user-entered)
  const [cashOnHandRaw, setCashOnHandRaw] = useState(
    initialDetailed.cashOnHand != null ? String(initialDetailed.cashOnHand) : ""
  );
  const [monthlyRevenueTargetRaw, setMonthlyRevenueTargetRaw] = useState(
    initialDetailed.monthlyRevenueTarget != null
      ? String(initialDetailed.monthlyRevenueTarget)
      : ""
  );
  const [topProductName, setTopProductName] = useState(
    initialDetailed.topProductName ?? ""
  );
  const [topProductRevenueRaw, setTopProductRevenueRaw] = useState(
    initialDetailed.topProductRevenue != null
      ? String(initialDetailed.topProductRevenue)
      : ""
  );

  // Cost Breakdown (powers Boxy Bar Chart & Allocation Donut)
  const [cogsRaw, setCogsRaw] = useState(
    initialDetailed.costBreakdown.cogs != null
      ? String(initialDetailed.costBreakdown.cogs)
      : ""
  );
  const [payrollRaw, setPayrollRaw] = useState(
    initialDetailed.costBreakdown.payroll != null
      ? String(initialDetailed.costBreakdown.payroll)
      : ""
  );
  const [marketingRaw, setMarketingRaw] = useState(
    initialDetailed.costBreakdown.marketing != null
      ? String(initialDetailed.costBreakdown.marketing)
      : ""
  );
  const [operationsRaw, setOperationsRaw] = useState(
    initialDetailed.costBreakdown.operations != null
      ? String(initialDetailed.costBreakdown.operations)
      : ""
  );

  // 2–6 Month Historical Trend (powers Interactive Line Chart — empty values by default)
  const [periodRows, setPeriodRows] = useState<
    { periodLabel: string; revenue: string; expenses: string }[]
  >(() =>
    initialDetailed.recentPeriods.length > 0
      ? initialDetailed.recentPeriods.map((p) => ({
          periodLabel: p.periodLabel,
          revenue: p.revenue != null ? String(p.revenue) : "",
          expenses: p.expenses != null ? String(p.expenses) : "",
        }))
      : [
          { periodLabel: "Month 1", revenue: "", expenses: "" },
          { periodLabel: "Month 2", revenue: "", expenses: "" },
          { periodLabel: "Month 3", revenue: "", expenses: "" },
        ]
  );

  // Sales Channels (powers Neural Impulse Beam Hub — empty values by default)
  const [channelRows, setChannelRows] = useState<
    { name: string; monthlyRevenue: string }[]
  >(() =>
    initialDetailed.salesChannels.length > 0
      ? initialDetailed.salesChannels.map((c) => ({
          name: c.name,
          monthlyRevenue: String(c.monthlyRevenue),
        }))
      : [
          { name: "", monthlyRevenue: "" },
          { name: "", monthlyRevenue: "" },
          { name: "", monthlyRevenue: "" },
        ]
  );

  // Customer & Order Metrics (powers Customer & Unit Economics Card)
  const [activeCustomersRaw, setActiveCustomersRaw] = useState(
    initialDetailed.customerMetrics.activeCustomers != null
      ? String(initialDetailed.customerMetrics.activeCustomers)
      : ""
  );
  const [newCustomersRaw, setNewCustomersRaw] = useState(
    initialDetailed.customerMetrics.newCustomersMonthly != null
      ? String(initialDetailed.customerMetrics.newCustomersMonthly)
      : ""
  );
  const [monthlyOrdersRaw, setMonthlyOrdersRaw] = useState(
    initialDetailed.customerMetrics.monthlyOrders != null
      ? String(initialDetailed.customerMetrics.monthlyOrders)
      : ""
  );
  const [avgOrderValueRaw, setAvgOrderValueRaw] = useState(
    initialDetailed.customerMetrics.avgOrderValue != null
      ? String(initialDetailed.customerMetrics.avgOrderValue)
      : ""
  );
  const [repeatCustomerPctRaw, setRepeatCustomerPctRaw] = useState(
    initialDetailed.customerMetrics.repeatCustomerPct != null
      ? String(initialDetailed.customerMetrics.repeatCustomerPct)
      : ""
  );

  // Submission & View state
  const [viewMode, setViewMode] = useState<"form" | "completed">(
    hasSavedActiveWorkspace ? "completed" : "form"
  );
  const [savedWorkspace, setSavedWorkspace] = useState<WorkspaceDTO | null>(
    hasSavedActiveWorkspace ? initialWs : null
  );
  const [latestJob, setLatestJob] = useState<IngestionJobDTO | null>(
    initialState.latestJob
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const lastSyncedTsRef = useRef<number>(
    initialWs?.updatedAt && Number.isFinite(Date.parse(initialWs.updatedAt))
      ? Date.parse(initialWs.updatedAt)
      : 0
  );
  const viewModeRef = useRef<"form" | "completed">(viewMode);
  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  const hydrateFormFieldsFromWorkspace = useCallback((ws: WorkspaceDTO) => {
    const hasCustomTeam = Boolean(
      ws.teamSize && !PRESET_TEAM_SIZE_IDS.has(ws.teamSize)
    );
    const det = normalizeDetailedProfile(ws.detailedProfile);

    setWorkspaceId(ws.id);
    setBusinessName(ws.businessName !== "Untitled Business" ? ws.businessName : "");
    setIndustry(ws.industry);
    setBusinessModel(ws.businessModel);
    setCurrency(ws.currency);
    setReportingCadence(ws.reportingCadence);
    setTeamSize(hasCustomTeam ? "2-10" : (ws.teamSize ?? "2-10"));
    setIsCustomTeamSize(hasCustomTeam);
    setCustomTeamSize(hasCustomTeam && ws.teamSize ? ws.teamSize : "");
    setMonthlyRevenueRaw(ws.monthlyRevenue != null ? String(ws.monthlyRevenue) : "");
    setMonthlyExpensesRaw(ws.monthlyExpenses != null ? String(ws.monthlyExpenses) : "");
    setTargetMarginRaw(ws.targetMarginPct != null ? String(ws.targetMarginPct) : "");
    setPrimaryGoal(ws.primaryGoal ?? "");
    setBusinessStory(ws.businessStory ?? "");
    setKeyChallenges(ws.keyChallenges ?? "");
    setCashOnHandRaw(det.cashOnHand != null ? String(det.cashOnHand) : "");
    setMonthlyRevenueTargetRaw(
      det.monthlyRevenueTarget != null ? String(det.monthlyRevenueTarget) : ""
    );
    setTopProductName(det.topProductName ?? "");
    setTopProductRevenueRaw(
      det.topProductRevenue != null ? String(det.topProductRevenue) : ""
    );
    setCogsRaw(det.costBreakdown.cogs != null ? String(det.costBreakdown.cogs) : "");
    setPayrollRaw(
      det.costBreakdown.payroll != null ? String(det.costBreakdown.payroll) : ""
    );
    setMarketingRaw(
      det.costBreakdown.marketing != null ? String(det.costBreakdown.marketing) : ""
    );
    setOperationsRaw(
      det.costBreakdown.operations != null ? String(det.costBreakdown.operations) : ""
    );
    setPeriodRows(
      det.recentPeriods.length > 0
        ? det.recentPeriods.map((p) => ({
            periodLabel: p.periodLabel,
            revenue: p.revenue != null ? String(p.revenue) : "",
            expenses: p.expenses != null ? String(p.expenses) : "",
          }))
        : [
            { periodLabel: "Month 1", revenue: "", expenses: "" },
            { periodLabel: "Month 2", revenue: "", expenses: "" },
            { periodLabel: "Month 3", revenue: "", expenses: "" },
          ]
    );
    setChannelRows(
      det.salesChannels.length > 0
        ? det.salesChannels.map((c) => ({
            name: c.name,
            monthlyRevenue: String(c.monthlyRevenue),
          }))
        : [
            { name: "", monthlyRevenue: "" },
            { name: "", monthlyRevenue: "" },
            { name: "", monthlyRevenue: "" },
          ]
    );
    setActiveCustomersRaw(
      det.customerMetrics.activeCustomers != null
        ? String(det.customerMetrics.activeCustomers)
        : ""
    );
    setNewCustomersRaw(
      det.customerMetrics.newCustomersMonthly != null
        ? String(det.customerMetrics.newCustomersMonthly)
        : ""
    );
    setMonthlyOrdersRaw(
      det.customerMetrics.monthlyOrders != null
        ? String(det.customerMetrics.monthlyOrders)
        : ""
    );
    setAvgOrderValueRaw(
      det.customerMetrics.avgOrderValue != null
        ? String(det.customerMetrics.avgOrderValue)
        : ""
    );
    setRepeatCustomerPctRaw(
      det.customerMetrics.repeatCustomerPct != null
        ? String(det.customerMetrics.repeatCustomerPct)
        : ""
    );
  }, []);

  // Resync from server on BFCache / cross-tab updates ONLY when not actively editing form inputs
  const resyncOnboardingFromServer = useCallback(async () => {
    if (viewModeRef.current === "form") return;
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
      if (fresh.profile) setProfile(fresh.profile);
      if (Array.isArray(fresh.dataSources)) {
        setDocuments(fresh.dataSources);
        if (fresh.dataSources.length > 0) setShowExtraUploadInGuided(true);
      }
      if (fresh.latestJob !== undefined) {
        setLatestJob(fresh.latestJob);
      }
      if (fresh.workspace) {
        if (fresh.workspace.status === "active") {
          setSavedWorkspace(fresh.workspace);
        }
        hydrateFormFieldsFromWorkspace(fresh.workspace);
      }
      lastSyncedTsRef.current = Date.now();
    } catch {
      // Ignore transient network errors
    }
  }, [hydrateFormFieldsFromWorkspace]);

  useEffect(() => {
    if (
      viewModeRef.current === "completed" &&
      readLastWorkspaceMutationTs() > lastSyncedTsRef.current
    ) {
      void resyncOnboardingFromServer();
    }
    return subscribeWorkspaceMutations(
      () => lastSyncedTsRef.current,
      () => {
        void resyncOnboardingFromServer();
      }
    );
  }, [resyncOnboardingFromServer]);

  // ── Derived Numeric Values (100% Real User Input — Zero Fabricated Data) ──
  const parsedRevenue = parseNumberInput(monthlyRevenueRaw);
  const parsedExpenses = parseNumberInput(monthlyExpensesRaw);
  const parsedTargetMargin = parseNumberInput(targetMarginRaw);
  const parsedCashOnHand = parseNumberInput(cashOnHandRaw);
  const parsedRevTarget = parseNumberInput(monthlyRevenueTargetRaw);
  const parsedCogs = parseNumberInput(cogsRaw);
  const parsedPayroll = parseNumberInput(payrollRaw);
  const parsedMarketing = parseNumberInput(marketingRaw);
  const parsedOperations = parseNumberInput(operationsRaw);
  const parsedNewCustomers = parseNumberInput(newCustomersRaw);
  const parsedActiveCustomers = parseNumberInput(activeCustomersRaw);
  const parsedMonthlyOrders = parseNumberInput(monthlyOrdersRaw);
  const parsedRepeatPct = parseNumberInput(repeatCustomerPctRaw);

  const itemizedCostSum =
    (parsedCogs ?? 0) +
    (parsedPayroll ?? 0) +
    (parsedMarketing ?? 0) +
    (parsedOperations ?? 0);
  const itemizedCostCount = [
    parsedCogs,
    parsedPayroll,
    parsedMarketing,
    parsedOperations,
  ].filter((v) => v !== null && v > 0).length;
  const hasAnyItemizedCost =
    parsedCogs !== null ||
    parsedPayroll !== null ||
    parsedMarketing !== null ||
    parsedOperations !== null;

  const filledPeriods = periodRows.filter((row) => {
    const pRev = parseNumberInput(row.revenue);
    const pExp = parseNumberInput(row.expenses);
    return Boolean(row.periodLabel.trim() && (pRev !== null || pExp !== null));
  });

  const filledChannels = channelRows.filter((row) => {
    const v = parseNumberInput(row.monthlyRevenue);
    return Boolean(row.name.trim() && v !== null && v > 0);
  });

  const liveChannelSum = channelRows.reduce((sum, row) => {
    const v = parseNumberInput(row.monthlyRevenue);
    return sum + (row.name.trim() && v !== null && v > 0 ? v : 0);
  }, 0);

  const customerMetricCount = [
    parsedActiveCustomers,
    parsedNewCustomers,
    parsedMonthlyOrders,
    parseNumberInput(avgOrderValueRaw),
    parsedRepeatPct,
  ].filter((v) => v !== null).length;

  const liveCac =
    parsedMarketing !== null &&
    parsedMarketing > 0 &&
    parsedNewCustomers !== null &&
    parsedNewCustomers > 0
      ? Math.round(parsedMarketing / parsedNewCustomers)
      : null;

  const liveRevPerCustomer =
    parsedRevenue !== null &&
    parsedRevenue > 0 &&
    parsedActiveCustomers !== null &&
    parsedActiveCustomers > 0
      ? Math.round(parsedRevenue / parsedActiveCustomers)
      : null;

  const liveOrdersPerCustomer =
    parsedMonthlyOrders !== null &&
    parsedMonthlyOrders > 0 &&
    parsedActiveCustomers !== null &&
    parsedActiveCustomers > 0
      ? Math.round((parsedMonthlyOrders / parsedActiveCustomers) * 10) / 10
      : null;

  const liveAov =
    parseNumberInput(avgOrderValueRaw) ??
    (parsedRevenue !== null &&
    parsedRevenue > 0 &&
    parsedMonthlyOrders !== null &&
    parsedMonthlyOrders > 0
      ? Math.round(parsedRevenue / parsedMonthlyOrders)
      : null);

  const liveProfit =
    parsedRevenue !== null && parsedExpenses !== null
      ? parsedRevenue - parsedExpenses
      : null;
  const liveMarginPct =
    parsedRevenue !== null && parsedRevenue > 0 && liveProfit !== null
      ? Math.round((liveProfit / parsedRevenue) * 1000) / 10
      : null;
  const liveReserveMonths =
    parsedCashOnHand !== null && parsedExpenses !== null && parsedExpenses > 0
      ? Math.round((parsedCashOnHand / parsedExpenses) * 10) / 10
      : null;
  const liveTargetAttainmentPct =
    parsedRevenue !== null &&
    parsedRevTarget !== null &&
    parsedRevTarget > 0
      ? Math.round((parsedRevenue / parsedRevTarget) * 1000) / 10
      : null;

  const currencySymbol = getCurrencySymbol(currency);
  const selectedIndustryMeta = getIndustryOption(industry);

  // Per-chapter status signals for the Guided Studio Navigator
  const chapterMeta = useMemo(() => {
    const errorKeys = Object.keys(fieldErrors);
    const hasErrorIn = (chapter: GuidedChapterId) =>
      errorKeys.some((k) => resolveChapterForErrorKey(k) === chapter);

    const identityDone = businessName.trim().length >= 2;
    const financialsDone =
      parsedRevenue !== null ||
      parsedExpenses !== null ||
      parsedCashOnHand !== null ||
      parsedRevTarget !== null;
    const costsTrendDone = itemizedCostCount > 0 || filledPeriods.length > 0;
    const channelsCustomersDone =
      filledChannels.length > 0 ||
      Boolean(topProductName.trim()) ||
      customerMetricCount > 0;
    const storyDone = Boolean(
      primaryGoal.trim() || businessStory.trim() || keyChallenges.trim()
    );

    return {
      identity: {
        done: identityDone,
        hasError: hasErrorIn("identity"),
        statusText: identityDone
          ? `${selectedIndustryMeta.shortLabel} · ${currency}`
          : "Required",
      },
      financials: {
        done: financialsDone,
        hasError: hasErrorIn("financials"),
        statusText:
          parsedRevenue !== null
            ? formatMoneyCompact(parsedRevenue, currency)
            : financialsDone
              ? "Started"
              : "Recommended",
      },
      costs_trend: {
        done: costsTrendDone,
        hasError: hasErrorIn("costs_trend"),
        statusText: costsTrendDone
          ? [
              itemizedCostCount > 0 ? `${itemizedCostCount} costs` : null,
              filledPeriods.length > 0 ? `${filledPeriods.length} periods` : null,
            ]
              .filter(Boolean)
              .join(" · ")
          : "Optional",
      },
      channels_customers: {
        done: channelsCustomersDone,
        hasError: hasErrorIn("channels_customers"),
        statusText: channelsCustomersDone
          ? [
              filledChannels.length > 0 ? `${filledChannels.length} ch` : null,
              customerMetricCount > 0 ? `${customerMetricCount} metrics` : null,
            ]
              .filter(Boolean)
              .join(" · ") || "Product set"
          : "Optional",
      },
      story: {
        done: storyDone,
        hasError: hasErrorIn("story"),
        statusText: storyDone
          ? primaryGoal.trim()
            ? "Goal set"
            : "Added"
          : "Optional",
      },
    };
  }, [
    fieldErrors,
    businessName,
    selectedIndustryMeta.shortLabel,
    currency,
    parsedRevenue,
    parsedExpenses,
    parsedCashOnHand,
    parsedRevTarget,
    itemizedCostCount,
    filledPeriods.length,
    filledChannels.length,
    topProductName,
    customerMetricCount,
    primaryGoal,
    businessStory,
    keyChallenges,
  ]);

  const completedChaptersCount = Object.values(chapterMeta).filter(
    (c) => c.done
  ).length;
  const activeChapterIdx = GUIDED_CHAPTERS.findIndex(
    (c) => c.id === activeChapter
  );
  const prevChapter =
    activeChapterIdx > 0 ? GUIDED_CHAPTERS[activeChapterIdx - 1] : null;
  const nextChapter =
    activeChapterIdx < GUIDED_CHAPTERS.length - 1
      ? GUIDED_CHAPTERS[activeChapterIdx + 1]
      : null;

  const hasGuidedSignal = Boolean(
    businessStory.trim() ||
      keyChallenges.trim() ||
      primaryGoal.trim() ||
      parsedRevenue !== null ||
      parsedExpenses !== null ||
      parsedTargetMargin !== null ||
      hasAnyItemizedCost ||
      liveChannelSum > 0 ||
      parsedCashOnHand !== null ||
      parsedRevTarget !== null ||
      Boolean(topProductName.trim()) ||
      parseNumberInput(topProductRevenueRaw) !== null ||
      customerMetricCount > 0 ||
      filledPeriods.length > 0 ||
      documents.length > 0 ||
      hasSavedActiveWorkspace
  );
  const isReadyToSave =
    businessName.trim().length >= 2 &&
    (selectedTab === "document" ? documents.length > 0 : hasGuidedSignal);

  const detailedPreviewSummary: WorkspacePreviewDetailedSummary = useMemo(
    () => ({
      itemizedCostCount,
      periodCount: filledPeriods.length,
      channelCount: filledChannels.length,
      customerMetricCount,
      cashOnHand: parsedCashOnHand,
      monthlyRevenueTarget: parsedRevTarget,
    }),
    [
      itemizedCostCount,
      filledPeriods.length,
      filledChannels.length,
      customerMetricCount,
      parsedCashOnHand,
      parsedRevTarget,
    ]
  );

  const jumpToChapter = (chapterId: GuidedChapterId) => {
    setActiveChapter(chapterId);
    if (formAnchorRef.current) {
      const top =
        formAnchorRef.current.getBoundingClientRect().top + window.scrollY - 88;
      if (window.scrollY > top) {
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    }
  };

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleDocumentUploaded = (
    doc: DataSourceDTO,
    resolvedWorkspaceId: string,
    syncState?: DocumentMutationSyncState
  ) => {
    setWorkspaceId(resolvedWorkspaceId);
    if (Array.isArray(syncState?.dataSources)) {
      setDocuments(syncState.dataSources);
    } else {
      setDocuments((prev) => [doc, ...prev.filter((item) => item.id !== doc.id)]);
    }
    if (syncState?.workspace && hasSavedActiveWorkspace) {
      setSavedWorkspace(syncState.workspace);
    }
    if (syncState?.latestJob !== undefined) {
      setLatestJob(syncState.latestJob);
    }
    clearFieldError("documents");
    lastSyncedTsRef.current = notifyWorkspaceMutated();
    if (viewMode === "completed") {
      router.refresh();
    }
  };

  const handleDocumentRemoved = (
    docId: string,
    syncState?: DocumentMutationSyncState
  ) => {
    if (Array.isArray(syncState?.dataSources)) {
      setDocuments(syncState.dataSources);
    } else {
      setDocuments((prev) => prev.filter((item) => item.id !== docId));
    }
    if (syncState?.workspace !== undefined) {
      setSavedWorkspace((prev) =>
        prev ? syncState.workspace ?? { ...prev, aiAnalysis: null } : prev
      );
    } else {
      setSavedWorkspace((prev) => (prev ? { ...prev, aiAnalysis: null } : prev));
    }
    setLatestJob(syncState?.latestJob ?? null);
    lastSyncedTsRef.current = notifyWorkspaceMutated();
    if (viewMode === "completed") {
      router.refresh();
    }
  };

  const routeToFirstError = (errors: Record<string, string>) => {
    const firstKey = Object.keys(errors)[0];
    if (!firstKey) return;
    if (selectedTab === "guided" && guidedLayoutMode === "chapters") {
      setActiveChapter(resolveChapterForErrorKey(firstKey));
    }
    if (formAnchorRef.current) {
      const top =
        formAnchorRef.current.getBoundingClientRect().top + window.scrollY - 92;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);

    const hasNarrativeInput = hasAnyGuidedWorkspaceInput({
      monthlyRevenue: parsedRevenue,
      monthlyExpenses: parsedExpenses,
      targetMarginPct: parsedTargetMargin,
      primaryGoal: primaryGoal.trim() || null,
      businessStory: businessStory.trim() || null,
      keyChallenges: keyChallenges.trim() || null,
      detailedProfile: normalizeDetailedProfile({
        cashOnHand: cashOnHandRaw,
        monthlyRevenueTarget: monthlyRevenueTargetRaw,
        topProductName,
        topProductRevenue: topProductRevenueRaw,
        costBreakdown: {
          cogs: cogsRaw,
          payroll: payrollRaw,
          marketing: marketingRaw,
          operations: operationsRaw,
        },
        recentPeriods: periodRows,
        salesChannels: channelRows,
        customerMetrics: {
          activeCustomers: activeCustomersRaw,
          newCustomersMonthly: newCustomersRaw,
          monthlyOrders: monthlyOrdersRaw,
          avgOrderValue: avgOrderValueRaw,
          repeatCustomerPct: repeatCustomerPctRaw,
        },
      }),
    });
    const computedMode: OnboardingMode =
      documents.length > 0 && hasNarrativeInput ? "hybrid" : selectedTab;

    const resolvedTeamSize: string | null = isCustomTeamSize
      ? customTeamSize.trim() || null
      : teamSize;

    const payload = {
      draftWorkspaceId: workspaceId,
      onboardingMode: computedMode,
      businessName,
      industry,
      businessModel,
      currency,
      reportingCadence,
      teamSize: resolvedTeamSize,
      monthlyRevenue: monthlyRevenueRaw,
      monthlyExpenses: monthlyExpensesRaw,
      targetMarginPct: targetMarginRaw,
      primaryGoal,
      businessStory,
      keyChallenges,
      detailedProfile: {
        cashOnHand: cashOnHandRaw,
        monthlyRevenueTarget: monthlyRevenueTargetRaw,
        topProductName,
        topProductRevenue: topProductRevenueRaw,
        costBreakdown: {
          cogs: cogsRaw,
          payroll: payrollRaw,
          marketing: marketingRaw,
          operations: operationsRaw,
        },
        recentPeriods: periodRows,
        salesChannels: channelRows,
        customerMetrics: {
          activeCustomers: activeCustomersRaw,
          newCustomersMonthly: newCustomersRaw,
          monthlyOrders: monthlyOrdersRaw,
          avgOrderValue: avgOrderValueRaw,
          repeatCustomerPct: repeatCustomerPctRaw,
        },
      },
    };

    const clientCheck = validateOnboardingPayload(payload, {
      hasUploadedDocuments: documents.length > 0,
      isExistingWorkspace: hasSavedActiveWorkspace || Boolean(workspaceId),
    });

    if (!clientCheck.ok) {
      setFieldErrors(clientCheck.fieldErrors);
      setSubmitError(clientCheck.message);
      routeToFirstError(clientCheck.fieldErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await response.json().catch(() => null)) as {
        profile?: UserProfileDTO;
        workspace?: WorkspaceDTO;
        dataSources?: DataSourceDTO[];
        latestJob?: IngestionJobDTO | null;
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!response.ok || !result?.workspace) {
        if (result?.fieldErrors) {
          setFieldErrors(result.fieldErrors);
          routeToFirstError(result.fieldErrors);
        }
        setSubmitError(
          result?.error || "We could not save your workspace. Please try again."
        );
        return;
      }

      if (result.profile) setProfile(result.profile);
      setWorkspaceId(result.workspace.id);
      setSavedWorkspace(result.workspace);
      hydrateFormFieldsFromWorkspace(result.workspace);
      if (result.latestJob !== undefined) {
        setLatestJob(result.latestJob);
      }
      if (Array.isArray(result.dataSources)) {
        setDocuments(result.dataSources);
      }
      lastSyncedTsRef.current = notifyWorkspaceMutated();
      setViewMode("completed");
      router.refresh();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError(
        "Network error while saving your workspace. Check your connection and retry."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStep = viewMode === "completed" ? 3 : businessName.trim() ? 2 : 1;

  // Visibility helper for guided sections
  const shouldShowChapter = (chapterId: GuidedChapterId): boolean => {
    if (selectedTab === "document") {
      if (chapterId === "identity") return true;
      return showExtraStoryInDocument;
    }
    if (guidedLayoutMode === "all") return true;
    return activeChapter === chapterId;
  };

  // Cost pillars definition for Chapter 3 (clean, zero cramped captions or bubble noise)
  const costPillars = [
    {
      id: "cost-cogs",
      key: "detailedProfile.costBreakdown.cogs",
      label: "COGS & raw materials",
      placeholder: "48000000",
      value: cogsRaw,
      parsed: parsedCogs,
      set: setCogsRaw,
      swatch: "#134E4A",
    },
    {
      id: "cost-payroll",
      key: "detailedProfile.costBreakdown.payroll",
      label: "Team payroll & salaries",
      placeholder: "32000000",
      value: payrollRaw,
      parsed: parsedPayroll,
      set: setPayrollRaw,
      swatch: "#2A7B74",
    },
    {
      id: "cost-marketing",
      key: "detailedProfile.costBreakdown.marketing",
      label: "Marketing & ad spend",
      placeholder: "16000000",
      value: marketingRaw,
      parsed: parsedMarketing,
      set: setMarketingRaw,
      swatch: "#D97706",
    },
    {
      id: "cost-operations",
      key: "detailedProfile.costBreakdown.operations",
      label: "Rent, utilities & operations",
      placeholder: "16000000",
      value: operationsRaw,
      parsed: parsedOperations,
      set: setOperationsRaw,
      swatch: "#8E877B",
    },
  ];

  // Reusable Chapter Navigation Footer (in Step-by-step guided mode)
  const renderChapterFooter = () => {
    if (selectedTab !== "guided" || guidedLayoutMode !== "chapters") {
      return null;
    }

    return (
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#141D1A]/10 pt-5">
        {prevChapter ? (
          <button
            type="button"
            onClick={() => jumpToChapter(prevChapter.id)}
            className="onb-btn-ghost inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#141D1A]/16 bg-[#F7F5F0]/85 px-4.5 text-[14.5px] font-semibold text-[#141D1A] hover:bg-white hover:text-[#134E4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back: {prevChapter.shortTitle}</span>
          </button>
        ) : (
          <span className="text-[14px] font-medium text-[#141D1A]/65">
            Step 1 of {GUIDED_CHAPTERS.length}
          </span>
        )}

        {nextChapter ? (
          <button
            type="button"
            onClick={() => jumpToChapter(nextChapter.id)}
            className="onb-btn-primary inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#134E4A] px-5 text-[14.5px] font-semibold text-white hover:bg-[#0F3F3C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2"
          >
            <span>Next: {nextChapter.shortTitle}</span>
            <ArrowRight
              className="onb-btn-arrow h-4 w-4"
              aria-hidden="true"
            />
          </button>
        ) : (
          <span className="text-[14px] font-semibold text-[#134E4A]">
            Step {GUIDED_CHAPTERS.length} of {GUIDED_CHAPTERS.length} — ready to
            save below
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="onb-canvas min-h-dvh text-[#141D1A] pb-[max(3rem,env(safe-area-inset-bottom))]">
      <style>{ONBOARDING_STUDIO_CSS}</style>
      <OnboardingTopBar profile={profile} />

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-9 lg:px-8">
        {/* Progress Stepper */}
        <nav aria-label="Onboarding progress" className="mb-7 sm:mb-9">
          <ol className="grid grid-cols-3 gap-2.5 sm:inline-flex sm:items-center sm:gap-3.5">
            {[
              { step: 1, label: "Input method" },
              { step: 2, label: "Business details" },
              { step: 3, label: "Workspace ready" },
            ].map((item, idx) => {
              const isDone = activeStep > item.step;
              const isCurrent = activeStep === item.step;

              return (
                <li
                  key={item.step}
                  className="flex items-center gap-2 sm:gap-3.5"
                >
                  <div
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-[13.5px] font-semibold transition-colors sm:w-auto sm:rounded-2xl sm:px-4 sm:py-2 sm:text-[14px]",
                      isCurrent
                        ? "border-[#134E4A]/35 bg-white text-[#134E4A] shadow-xs"
                        : isDone
                          ? "border-[#134E4A]/22 bg-[#E6F0EE] text-[#134E4A]"
                          : "border-[#141D1A]/10 bg-white/65 text-[#141D1A]/60"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold transition-colors",
                        isDone
                          ? "bg-[#134E4A] text-white"
                          : isCurrent
                            ? "bg-[#134E4A] text-white shadow-[0_0_0_3px_rgba(19,78,74,0.14)]"
                            : "bg-[#141D1A]/10 text-[#141D1A]/65"
                      )}
                    >
                      {isDone ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        item.step
                      )}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>
                  {idx < 2 && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "hidden h-[2px] w-7 rounded-full transition-colors sm:block",
                        isDone ? "bg-[#134E4A]/55" : "bg-[#141D1A]/14"
                      )}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        {/* ═══════════════════ COMPLETED STATE ═══════════════════ */}
        {viewMode === "completed" && savedWorkspace ? (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_TASTE }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            <div className="space-y-6 lg:col-span-7 xl:col-span-8">
              <div
                onPointerMove={handleSpotlightMove}
                className="onb-panel rounded-3xl p-6 sm:p-8"
              >
                <p className="inline-flex items-center gap-2 text-[14px] font-bold text-[#134E4A]">
                  <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
                  Workspace saved · Ready for AI Dashboard
                </p>

                <h1 className="mt-3 text-[28px] font-extrabold leading-tight tracking-[-0.025em] text-[#141D1A] sm:text-[36px]">
                  {savedWorkspace.businessName} is configured
                </h1>
                <p className="mt-2.5 max-w-2xl text-[15.5px] leading-relaxed text-[#141D1A]/75">
                  Your account profile, business baseline, and KPI workspace are
                  saved privately in Neon Postgres. Open your dashboard anytime
                  or update your details below.
                </p>

                {/* Structured Summary Grid */}
                <dl className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div className="onb-stat-card rounded-2xl border border-[#141D1A]/10 bg-[#F7F5F0]/80 p-4.5">
                    <dt className="text-[13.5px] font-semibold text-[#141D1A]/65">
                      Industry &amp; Model
                    </dt>
                    <dd className="mt-1.5 text-[15.5px] font-bold text-[#141D1A]">
                      {getIndustryOption(savedWorkspace.industry).label} ·{" "}
                      {savedWorkspace.businessModel.toUpperCase()}
                    </dd>
                  </div>
                  <div className="onb-stat-card rounded-2xl border border-[#141D1A]/10 bg-[#F7F5F0]/80 p-4.5">
                    <dt className="text-[13.5px] font-semibold text-[#141D1A]/65">
                      Reporting Setup
                    </dt>
                    <dd className="mt-1.5 text-[15.5px] font-bold capitalize text-[#141D1A]">
                      {savedWorkspace.reportingCadence} ·{" "}
                      {savedWorkspace.currency}
                      {savedWorkspace.teamSize
                        ? ` · ${formatTeamSizeDisplay(savedWorkspace.teamSize)}`
                        : ""}
                    </dd>
                  </div>
                  {savedWorkspace.monthlyRevenue !== null && (
                    <div className="onb-stat-card rounded-2xl border border-[#141D1A]/10 bg-[#F7F5F0]/80 p-4.5">
                      <dt className="text-[13.5px] font-semibold text-[#141D1A]/65">
                        Monthly Revenue Baseline
                      </dt>
                      <dd className="onb-num mt-1.5 text-[18px] font-extrabold text-[#141D1A]">
                        {formatMoneyCompact(
                          savedWorkspace.monthlyRevenue,
                          savedWorkspace.currency
                        )}
                      </dd>
                    </div>
                  )}
                  {savedWorkspace.primaryGoal && (
                    <div className="onb-stat-card rounded-2xl border border-[#141D1A]/10 bg-[#F7F5F0]/80 p-4.5">
                      <dt className="text-[13.5px] font-semibold text-[#141D1A]/65">
                        Primary Goal
                      </dt>
                      <dd className="mt-1.5 text-[15.5px] font-bold text-[#141D1A]">
                        {savedWorkspace.primaryGoal}
                      </dd>
                    </div>
                  )}
                  {savedWorkspace.detailedProfile?.cashOnHand != null && (
                    <div className="onb-stat-card rounded-2xl border border-[#141D1A]/10 bg-[#F7F5F0]/80 p-4.5">
                      <dt className="text-[13.5px] font-semibold text-[#141D1A]/65">
                        Cash &amp; Bank Balance
                      </dt>
                      <dd className="onb-num mt-1.5 text-[18px] font-extrabold text-[#141D1A]">
                        {formatMoneyCompact(
                          savedWorkspace.detailedProfile.cashOnHand,
                          savedWorkspace.currency
                        )}
                      </dd>
                    </div>
                  )}
                  {(savedWorkspace.detailedProfile?.salesChannels.length ||
                    savedWorkspace.detailedProfile?.recentPeriods.length ||
                    savedWorkspace.detailedProfile?.customerMetrics
                      .activeCustomers != null) && (
                    <div className="onb-stat-card rounded-2xl border border-[#141D1A]/10 bg-[#F7F5F0]/80 p-4.5">
                      <dt className="text-[13.5px] font-semibold text-[#141D1A]/65">
                        Structured Data Synced
                      </dt>
                      <dd className="mt-1.5 text-[14.5px] font-bold text-[#134E4A]">
                        {[
                          savedWorkspace.detailedProfile?.salesChannels.length
                            ? `${savedWorkspace.detailedProfile.salesChannels.length} channels`
                            : null,
                          savedWorkspace.detailedProfile?.recentPeriods.length
                            ? `${savedWorkspace.detailedProfile.recentPeriods.length} periods`
                            : null,
                          savedWorkspace.detailedProfile?.customerMetrics
                            .activeCustomers != null
                            ? `${savedWorkspace.detailedProfile.customerMetrics.activeCustomers} active customers`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </dd>
                    </div>
                  )}
                </dl>

                {savedWorkspace.businessStory && (
                  <div className="onb-stat-card mt-4 rounded-2xl border border-[#141D1A]/10 bg-[#F7F5F0]/60 p-4.5">
                    <p className="text-[13.5px] font-semibold text-[#141D1A]/65">
                      Business context provided
                    </p>
                    <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-[#141D1A]/85">
                      {savedWorkspace.businessStory}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Link
                    href="/dashboard"
                    className="onb-btn-primary inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#134E4A] px-5.5 text-[15px] font-semibold text-white shadow-xs hover:bg-[#0F3F3C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2"
                  >
                    <LayoutDashboard className="h-4.5 w-4.5" aria-hidden="true" />
                    Open AI Dashboard
                    <ArrowRight
                      className="onb-btn-arrow h-4.5 w-4.5"
                      aria-hidden="true"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTab("guided");
                      setViewMode("form");
                    }}
                    className="onb-btn-ghost inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-[#141D1A]/16 bg-white px-5 text-[15px] font-semibold text-[#141D1A] hover:text-[#134E4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2"
                  >
                    <PencilLine className="h-4.5 w-4.5" aria-hidden="true" />
                    Edit workspace details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTab("document");
                      setViewMode("form");
                    }}
                    className="onb-btn-ghost inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-[#141D1A]/16 bg-white px-5 text-[15px] font-semibold text-[#141D1A] hover:text-[#134E4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2"
                  >
                    <FileUp className="h-4.5 w-4.5" aria-hidden="true" />
                    Upload another document
                  </button>
                </div>
              </div>

              {/* Live AI Reading Progress & Extracted Understanding Preview */}
              <AiAnalysisPreview
                key={`${savedWorkspace.id}:${latestJob?.id ?? "none"}`}
                workspaceId={savedWorkspace.id}
                initialJob={latestJob}
                initialAnalysis={savedWorkspace.aiAnalysis ?? null}
                onAnalysisSynced={(updatedWs, updatedDocs) => {
                  if (updatedWs) setSavedWorkspace(updatedWs);
                  setDocuments(updatedDocs);
                  lastSyncedTsRef.current = notifyWorkspaceMutated();
                  router.refresh();
                }}
              />
            </div>

            <div className="lg:col-span-5 xl:col-span-4">
              <WorkspacePreviewCard
                profile={profile}
                businessName={savedWorkspace.businessName}
                industry={savedWorkspace.industry}
                businessModel={savedWorkspace.businessModel}
                currency={savedWorkspace.currency}
                reportingCadence={savedWorkspace.reportingCadence}
                monthlyRevenue={savedWorkspace.monthlyRevenue}
                monthlyExpenses={savedWorkspace.monthlyExpenses}
                targetMarginPct={savedWorkspace.targetMarginPct}
                primaryGoal={savedWorkspace.primaryGoal ?? ""}
                documents={documents}
                customKpis={savedWorkspace.kpiDictionary}
                aiAnalysis={
                  latestJob?.resultPayload ?? savedWorkspace.aiAnalysis ?? null
                }
                detailedSummary={detailedPreviewSummary}
                isCompleted
              />
            </div>
          </motion.section>
        ) : (
          /* ═══════════════════ ONBOARDING FORM STATE ═══════════════════ */
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_TASTE }}
          >
            {/* Clean Editorial Page Heading (Zero Clutter Bubbles) */}
            <header className="mb-7 sm:mb-9">
              <h1 className="text-[30px] font-extrabold leading-[1.12] tracking-[-0.028em] text-[#141D1A] sm:text-[40px]">
                Set up your business workspace
              </h1>
              <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-[#141D1A]/75 sm:text-[17px]">
                Upload a financial report or walk through our guided form below.
                Fill only what you know right now—every number updates your live
                dashboard immediately.
              </p>
            </header>

            {/* Mobile Collapsible Live Blueprint Toggle (< lg) */}
            <div className="mb-6 lg:hidden">
              <button
                type="button"
                aria-expanded={showMobilePreview}
                onClick={() => setShowMobilePreview((prev) => !prev)}
                className="onb-btn-ghost flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-[#141D1A]/15 bg-[#111815] px-4.5 py-3.5 text-left text-white shadow-sm"
              >
                <div className="min-w-0">
                  <p className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#F59E0B]">
                    Live Workspace Preview
                  </p>
                  <p className="mt-0.5 truncate text-[15px] font-bold">
                    {businessName.trim() || "Your Business"} ·{" "}
                    {selectedIndustryMeta.shortLabel}
                    {parsedRevenue !== null
                      ? ` · ${formatMoneyCompact(parsedRevenue, currency)}`
                      : ""}
                    {documents.length > 0 ? ` · ${documents.length} file` : ""}
                  </p>
                </div>
                {showMobilePreview ? (
                  <ChevronUp
                    className="h-5 w-5 shrink-0 text-white/80"
                    aria-hidden="true"
                  />
                ) : (
                  <ChevronDown
                    className="h-5 w-5 shrink-0 text-white/80"
                    aria-hidden="true"
                  />
                )}
              </button>

              {showMobilePreview && (
                <div className="mt-3">
                  <WorkspacePreviewCard
                    profile={profile}
                    businessName={businessName}
                    industry={industry}
                    businessModel={businessModel}
                    currency={currency}
                    reportingCadence={reportingCadence}
                    monthlyRevenue={parsedRevenue}
                    monthlyExpenses={parsedExpenses}
                    targetMarginPct={parsedTargetMargin}
                    primaryGoal={primaryGoal}
                    documents={documents}
                    aiAnalysis={
                      latestJob?.resultPayload ??
                      savedWorkspace?.aiAnalysis ??
                      null
                    }
                    detailedSummary={detailedPreviewSummary}
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Left Column: Mode Switcher + Clean Interactive Studio Form */}
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-6 lg:col-span-7 xl:col-span-8"
              >
                {/* ── STEP 1: CHOOSE INPUT METHOD ── */}
                <section aria-labelledby="onboarding-method-heading">
                  <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
                    <h2
                      id="onboarding-method-heading"
                      className="text-[16px] font-bold tracking-tight text-[#141D1A] sm:text-[17px]"
                    >
                      1. Choose how to bring your business data
                    </h2>
                    <span className="text-[13.5px] font-medium text-[#141D1A]/62">
                      You can combine both
                    </span>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label="Onboarding input method"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                  >
                    {/* Mode A: Upload PDF / Spreadsheet */}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selectedTab === "document"}
                      data-active={selectedTab === "document"}
                      onPointerMove={handleSpotlightMove}
                      onClick={() => {
                        setSelectedTab("document");
                        clearFieldError("businessStory");
                      }}
                      className={cn(
                        "onb-mode-card group flex min-h-[138px] flex-col justify-between rounded-2xl border p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]",
                        selectedTab === "document"
                          ? "border-[#134E4A] bg-white"
                          : "border-[#141D1A]/12 bg-white/90"
                      )}
                    >
                      <div className="flex w-full items-start justify-between gap-3">
                        <div
                          className={cn(
                            "onb-icon-box flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                            selectedTab === "document"
                              ? "bg-[#134E4A] text-white"
                              : "bg-[#EFECE6] text-[#141D1A]"
                          )}
                        >
                          <FileUp className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span
                          className={cn(
                            "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                            selectedTab === "document"
                              ? "border-[#134E4A] bg-[#134E4A] text-white"
                              : "border-[#141D1A]/25 bg-white"
                          )}
                        >
                          {selectedTab === "document" && (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </div>
                      <div className="mt-4">
                        <p className="text-[16.5px] font-bold text-[#141D1A]">
                          Upload PDF or spreadsheet
                        </p>
                        <p className="mt-1.5 text-[14px] leading-relaxed text-[#141D1A]/70">
                          Attach P&amp;L statements, POS exports, CSV, or Excel
                          reports.
                        </p>
                      </div>
                    </button>

                    {/* Mode B: Guided Business Studio */}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selectedTab === "guided"}
                      data-active={selectedTab === "guided"}
                      onPointerMove={handleSpotlightMove}
                      onClick={() => {
                        setSelectedTab("guided");
                        clearFieldError("documents");
                      }}
                      className={cn(
                        "onb-mode-card group flex min-h-[138px] flex-col justify-between rounded-2xl border p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]",
                        selectedTab === "guided"
                          ? "border-[#134E4A] bg-white"
                          : "border-[#141D1A]/12 bg-white/90"
                      )}
                    >
                      <div className="flex w-full items-start justify-between gap-3">
                        <div
                          className={cn(
                            "onb-icon-box flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                            selectedTab === "guided"
                              ? "bg-[#134E4A] text-white"
                              : "bg-[#EFECE6] text-[#141D1A]"
                          )}
                        >
                          <PencilLine className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span
                          className={cn(
                            "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                            selectedTab === "guided"
                              ? "border-[#134E4A] bg-[#134E4A] text-white"
                              : "border-[#141D1A]/25 bg-white"
                          )}
                        >
                          {selectedTab === "guided" && (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </div>
                      <div className="mt-4">
                        <p className="text-[16.5px] font-bold text-[#141D1A]">
                          Fill &amp; describe your business
                        </p>
                        <p className="mt-1.5 text-[14px] leading-relaxed text-[#141D1A]/70">
                          Enter your industry, monthly figures, and goals in 5
                          clear steps.
                        </p>
                      </div>
                    </button>
                  </div>
                </section>

                {/* ── DOCUMENT MODE: UPLOAD CARD FIRST ── */}
                {selectedTab === "document" && (
                  <section
                    aria-labelledby="upload-card-heading"
                    onPointerMove={handleSpotlightMove}
                    className="onb-panel rounded-2xl p-5 sm:p-7"
                  >
                    <div className="mb-5">
                      <h2
                        id="upload-card-heading"
                        className="text-[19px] font-bold tracking-tight text-[#141D1A] sm:text-[21px]"
                      >
                        Business documents
                      </h2>
                      <p className="mt-1 text-[14.5px] leading-relaxed text-[#141D1A]/72">
                        Upload your latest financial or operational file so
                        Jovix can extract your baseline KPIs.
                      </p>
                    </div>

                    <DocumentUploadPanel
                      workspaceId={workspaceId}
                      documents={documents}
                      onUploaded={handleDocumentUploaded}
                      onRemoved={handleDocumentRemoved}
                      errorMessage={fieldErrors.documents}
                    />
                  </section>
                )}

                {/* ── GUIDED STUDIO COMMAND BAR (Chapter Navigator + Progress + View Toggle) ── */}
                <div ref={formAnchorRef} className="scroll-mt-24">
                  {selectedTab === "guided" && (
                    <section
                      aria-label="Guided business form sections"
                      onPointerMove={handleSpotlightMove}
                      className="onb-panel rounded-2xl p-5 sm:p-6"
                    >
                      {/* Top Header: Plain Progress Readout + View Toggle */}
                      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <h2 className="text-[16.5px] font-bold text-[#141D1A]">
                            Guided business setup
                          </h2>
                          <p className="mt-0.5 text-[14px] font-medium text-[#141D1A]/68">
                            {completedChaptersCount} of {GUIDED_CHAPTERS.length}{" "}
                            sections filled · Only Business Name is required
                          </p>
                        </div>

                        {/* Step-by-step vs All Sections Toggle */}
                        <div
                          role="group"
                          aria-label="Form display layout"
                          className="inline-flex shrink-0 items-center rounded-xl border border-[#141D1A]/14 bg-[#F7F5F0] p-1"
                        >
                          {(
                            [
                              {
                                id: "chapters",
                                label: "Step-by-step",
                                Icon: Layers,
                              },
                              {
                                id: "all",
                                label: "All sections",
                                Icon: LayoutList,
                              },
                            ] as const
                          ).map((mode) => {
                            const isSelected = guidedLayoutMode === mode.id;
                            const ModeIcon = mode.Icon;
                            return (
                              <button
                                key={mode.id}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => setGuidedLayoutMode(mode.id)}
                                className={cn(
                                  "relative inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 text-[13.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]",
                                  isSelected
                                    ? "text-white"
                                    : "text-[#141D1A]/75 hover:text-[#141D1A]"
                                )}
                              >
                                {isSelected && (
                                  <motion.span
                                    layoutId="onb-layout-pill"
                                    transition={{
                                      type: "spring",
                                      stiffness: 420,
                                      damping: 34,
                                    }}
                                    className="absolute inset-0 rounded-lg bg-[#134E4A] shadow-2xs"
                                  />
                                )}
                                <ModeIcon
                                  className="relative z-10 h-4 w-4"
                                  aria-hidden="true"
                                />
                                <span className="relative z-10">
                                  {mode.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Clean Live Profile Progress Bar */}
                      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EFECE6]">
                        <motion.div
                          initial={false}
                          animate={{
                            width: `${Math.max(
                              12,
                              Math.round(
                                (completedChaptersCount /
                                  GUIDED_CHAPTERS.length) *
                                  100
                              )
                            )}%`,
                          }}
                          transition={{ duration: 0.45, ease: EASE_TASTE }}
                          className="h-full rounded-full bg-gradient-to-r from-[#134E4A] via-[#1D6F69] to-[#D97706]"
                        />
                      </div>

                      {/* 5 Clean Interactive Chapter Cards */}
                      <div
                        role="tablist"
                        aria-label="Business setup sections"
                        className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5"
                      >
                        {GUIDED_CHAPTERS.map((ch) => {
                          const meta = chapterMeta[ch.id];
                          const isCurrent =
                            guidedLayoutMode === "chapters" &&
                            activeChapter === ch.id;
                          const ChIcon = ch.Icon;

                          return (
                            <button
                              key={ch.id}
                              type="button"
                              role="tab"
                              aria-selected={isCurrent}
                              onPointerMove={handleSpotlightMove}
                              onClick={() => {
                                if (guidedLayoutMode === "all") {
                                  setGuidedLayoutMode("chapters");
                                }
                                setActiveChapter(ch.id);
                              }}
                              className={cn(
                                "onb-chapter-btn group flex min-h-[78px] flex-col justify-between rounded-xl border p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]",
                                isCurrent
                                  ? "border-[#134E4A] bg-[#134E4A] text-white shadow-sm"
                                  : meta.hasError
                                    ? "border-[#C2410C]/55 bg-[#C2410C]/[0.05] text-[#141D1A]"
                                    : meta.done
                                      ? "border-[#134E4A]/28 bg-[#E6F0EE]/60 text-[#141D1A]"
                                      : "border-[#141D1A]/12 bg-[#F7F5F0]/85 text-[#141D1A]"
                              )}
                            >
                              <div className="flex w-full items-center justify-between gap-1.5">
                                <span
                                  className={cn(
                                    "onb-icon-box flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold",
                                    isCurrent
                                      ? "bg-white/18 text-white"
                                      : meta.hasError
                                        ? "bg-[#C2410C] text-white"
                                        : meta.done
                                          ? "bg-[#134E4A] text-white"
                                          : "bg-white text-[#141D1A]/80 shadow-2xs"
                                  )}
                                >
                                  {meta.hasError ? (
                                    <AlertCircle
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                  ) : meta.done ? (
                                    <Check
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <ChIcon
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                  )}
                                </span>
                                <span
                                  className={cn(
                                    "onb-num text-[12px] font-bold",
                                    isCurrent
                                      ? "text-white/80"
                                      : "text-[#141D1A]/45"
                                  )}
                                >
                                  0{ch.stepNum}
                                </span>
                              </div>
                              <div className="mt-2.5 min-w-0">
                                <p className="truncate text-[13.5px] font-bold leading-snug">
                                  {ch.shortTitle}
                                </p>
                                <p
                                  className={cn(
                                    "mt-0.5 truncate text-[12px] font-semibold",
                                    isCurrent
                                      ? "text-[#A7F3D0]"
                                      : meta.hasError
                                        ? "text-[#C2410C]"
                                        : meta.done
                                          ? "text-[#134E4A]"
                                          : "text-[#141D1A]/58"
                                  )}
                                >
                                  {meta.hasError
                                    ? "Check field"
                                    : meta.statusText}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  )}
                </div>

                {/* ── FORM MODULES CONTAINER (Animated Transition in Step-by-step Mode) ── */}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={
                      selectedTab === "guided" &&
                      guidedLayoutMode === "chapters"
                        ? `chapter-${activeChapter}`
                        : `mode-${selectedTab}-${guidedLayoutMode}`
                    }
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: EASE_TASTE }}
                    className="space-y-6"
                  >
                    {/* ═══ CHAPTER 1: BUSINESS IDENTITY & SETUP ═══ */}
                    {shouldShowChapter("identity") && (
                      <section
                        aria-labelledby="business-identity-heading"
                        onPointerMove={handleSpotlightMove}
                        className="onb-panel rounded-2xl p-5 sm:p-7"
                      >
                        <div className="mb-6 flex items-start gap-3.5">
                          <div className="onb-icon-box flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6F0EE] text-[#134E4A]">
                            <Building2
                              className="h-5.5 w-5.5"
                              aria-hidden="true"
                            />
                          </div>
                          <div>
                            <h2
                              id="business-identity-heading"
                              className="text-[20px] font-bold tracking-tight text-[#141D1A] sm:text-[22px]"
                            >
                              Business profile &amp; setup
                            </h2>
                            <p className="mt-1 text-[14.5px] leading-relaxed text-[#141D1A]/72">
                              Tell us your workspace name, industry, and
                              operating setup.
                            </p>
                          </div>
                        </div>

                        <div className="space-y-7">
                          {/* Business Name */}
                          <div className="onb-field-group">
                            <label
                              htmlFor="business-name"
                              className="onb-label block text-[15px] font-bold text-[#141D1A]"
                            >
                              Business name{" "}
                              <span className="text-[#C2410C]">*</span>
                            </label>
                            <div
                              data-invalid={Boolean(fieldErrors.businessName)}
                              data-filled={businessName.trim().length >= 2}
                              className="onb-field-box mt-2 flex items-center"
                            >
                              <input
                                id="business-name"
                                name="businessName"
                                type="text"
                                required
                                maxLength={120}
                                value={businessName}
                                onChange={(e) => {
                                  setBusinessName(e.target.value);
                                  clearFieldError("businessName");
                                }}
                                placeholder="e.g. Kopi Senja Roastery or Northstar Logistics"
                                aria-invalid={Boolean(fieldErrors.businessName)}
                                aria-describedby={
                                  fieldErrors.businessName
                                    ? "business-name-error"
                                    : undefined
                                }
                                className="h-[52px] w-full bg-transparent px-4 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/42 focus:outline-none"
                              />
                            </div>
                            {fieldErrors.businessName && (
                              <p
                                id="business-name-error"
                                role="alert"
                                className="mt-2 text-[13.5px] font-semibold text-[#C2410C]"
                              >
                                {fieldErrors.businessName}
                              </p>
                            )}
                          </div>

                          {/* Industry Visual Icon Cards */}
                          <div>
                            <span className="block text-[15px] font-bold text-[#141D1A]">
                              Industry{" "}
                              <span className="text-[#C2410C]">*</span>
                            </span>
                            <div
                              role="radiogroup"
                              aria-label="Business industry"
                              className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4"
                            >
                              {INDUSTRY_OPTIONS.map((opt) => {
                                const isSelected = industry === opt.id;
                                const IndIcon = INDUSTRY_ICONS[opt.id];
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={isSelected}
                                    data-selected={isSelected}
                                    onPointerMove={handleSpotlightMove}
                                    onClick={() => {
                                      setIndustry(opt.id);
                                      clearFieldError("industry");
                                    }}
                                    className={cn(
                                      "onb-tile group flex min-h-[86px] flex-col justify-between rounded-xl border p-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]",
                                      isSelected
                                        ? "border-[#134E4A] text-white"
                                        : "border-[#141D1A]/13 bg-[#F7F5F0]/80 text-[#141D1A] hover:bg-white"
                                    )}
                                  >
                                    <div className="flex w-full items-center justify-between gap-2">
                                      <span
                                        className={cn(
                                          "onb-icon-box flex h-8 w-8 items-center justify-center rounded-lg",
                                          isSelected
                                            ? "bg-white/18 text-white"
                                            : "bg-white text-[#134E4A] shadow-2xs"
                                        )}
                                      >
                                        <IndIcon
                                          className="h-4.5 w-4.5"
                                          aria-hidden="true"
                                        />
                                      </span>
                                      {isSelected && (
                                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#134E4A]">
                                          <Check
                                            className="h-3 w-3 stroke-[3]"
                                            aria-hidden="true"
                                          />
                                        </span>
                                      )}
                                    </div>
                                    <span className="mt-2.5 block text-[14.5px] font-bold leading-snug">
                                      {opt.shortLabel}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            <p className="mt-3 text-[14px] leading-relaxed text-[#141D1A]/75">
                              <strong className="font-semibold text-[#141D1A]">
                                {selectedIndustryMeta.label}:
                              </strong>{" "}
                              {selectedIndustryMeta.hint}
                            </p>
                            {fieldErrors.industry && (
                              <p
                                role="alert"
                                className="mt-2 text-[13.5px] font-semibold text-[#C2410C]"
                              >
                                {fieldErrors.industry}
                              </p>
                            )}
                          </div>

                          {/* Business Model Visual Selector Pills */}
                          <div>
                            <span className="block text-[15px] font-bold text-[#141D1A]">
                              Business model
                            </span>
                            <div
                              role="radiogroup"
                              aria-label="Business model"
                              className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3"
                            >
                              {BUSINESS_MODEL_OPTIONS.map((opt) => {
                                const isSelected = businessModel === opt.id;
                                const meta = BUSINESS_MODEL_META[opt.id];
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={isSelected}
                                    data-selected={isSelected}
                                    onClick={() => setBusinessModel(opt.id)}
                                    className={cn(
                                      "onb-chip flex min-h-[64px] flex-col justify-center rounded-xl border px-4 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]",
                                      isSelected
                                        ? "border-[#134E4A] text-white"
                                        : "border-[#141D1A]/13 bg-[#F7F5F0]/80 text-[#141D1A] hover:bg-white"
                                    )}
                                  >
                                    <span className="text-[14.5px] font-bold leading-tight">
                                      {meta.short}
                                    </span>
                                    <span
                                      className={cn(
                                        "mt-0.5 text-[12.5px] font-medium",
                                        isSelected
                                          ? "text-white/85"
                                          : "text-[#141D1A]/65"
                                      )}
                                    >
                                      {meta.caption}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Primary Currency Visual Pills */}
                          <div>
                            <span className="block text-[15px] font-bold text-[#141D1A]">
                              Primary currency
                            </span>
                            <div
                              role="radiogroup"
                              aria-label="Primary currency"
                              className="mt-2.5 grid grid-cols-3 gap-2.5 sm:grid-cols-5"
                            >
                              {CURRENCY_OPTIONS.map((opt) => {
                                const isSelected = currency === opt.code;
                                return (
                                  <button
                                    key={opt.code}
                                    type="button"
                                    role="radio"
                                    aria-checked={isSelected}
                                    data-selected={isSelected}
                                    onClick={() => setCurrency(opt.code)}
                                    className={cn(
                                      "onb-chip flex min-h-[50px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-[14.5px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]",
                                      isSelected
                                        ? "border-[#134E4A] text-white"
                                        : "border-[#141D1A]/13 bg-[#F7F5F0]/80 text-[#141D1A] hover:bg-white"
                                    )}
                                  >
                                    <span
                                      className={cn(
                                        "text-[14px] font-extrabold",
                                        isSelected
                                          ? "text-[#A7F3D0]"
                                          : "text-[#134E4A]"
                                      )}
                                    >
                                      {opt.symbol}
                                    </span>
                                    <span>{opt.code}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Data Update Cadence */}
                          <div>
                            <span className="block text-[15px] font-bold text-[#141D1A]">
                              Data update cadence
                            </span>
                            <div
                              role="radiogroup"
                              aria-label="Data update cadence"
                              className="mt-2.5 grid grid-cols-3 gap-2.5"
                            >
                              {REPORTING_CADENCE_OPTIONS.map((opt) => {
                                const isSelected = reportingCadence === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={isSelected}
                                    data-selected={isSelected}
                                    onClick={() => setReportingCadence(opt.id)}
                                    className={cn(
                                      "onb-chip min-h-[48px] rounded-xl border px-4 text-[14.5px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]",
                                      isSelected
                                        ? "border-[#134E4A] text-white"
                                        : "border-[#141D1A]/13 bg-[#F7F5F0]/80 text-[#141D1A] hover:bg-white"
                                    )}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Team Size with Custom Option */}
                          <div>
                            <span className="block text-[15px] font-bold text-[#141D1A]">
                              Team size
                            </span>
                            <div
                              role="radiogroup"
                              aria-label="Team size"
                              className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3"
                            >
                              {TEAM_SIZE_OPTIONS.map((opt) => {
                                const isSelected =
                                  !isCustomTeamSize && teamSize === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={isSelected}
                                    data-selected={isSelected}
                                    onClick={() => {
                                      setIsCustomTeamSize(false);
                                      setTeamSize(opt.id);
                                    }}
                                    className={cn(
                                      "onb-chip min-h-[48px] rounded-xl border px-4 text-[14.5px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]",
                                      isSelected
                                        ? "border-[#134E4A] text-white"
                                        : "border-[#141D1A]/13 bg-[#F7F5F0]/80 text-[#141D1A] hover:bg-white"
                                    )}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}

                              {/* Custom Team Size Toggle Button */}
                              <button
                                type="button"
                                role="radio"
                                aria-checked={isCustomTeamSize}
                                data-selected={isCustomTeamSize}
                                onClick={() => setIsCustomTeamSize(true)}
                                className={cn(
                                  "onb-chip inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-4 text-[14.5px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]",
                                  isCustomTeamSize
                                    ? "border-[#134E4A] text-white"
                                    : "border-[#141D1A]/13 bg-[#F7F5F0]/80 text-[#141D1A] hover:bg-white"
                                )}
                              >
                                <PencilLine
                                  className="h-4 w-4 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>Custom</span>
                              </button>
                            </div>

                            {/* Smooth Animated Custom Team Size Input */}
                            <AnimatePresence initial={false}>
                              {isCustomTeamSize && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{
                                    duration: 0.24,
                                    ease: EASE_TASTE,
                                  }}
                                  className="overflow-hidden"
                                >
                                  <div className="onb-field-group pt-3.5">
                                    <label
                                      htmlFor="custom-team-size"
                                      className="onb-label block text-[14px] font-bold text-[#141D1A]"
                                    >
                                      Enter your team size
                                    </label>
                                    <div
                                      data-filled={
                                        customTeamSize.trim().length > 0
                                      }
                                      className="onb-field-box mt-2 flex items-center"
                                    >
                                      <input
                                        id="custom-team-size"
                                        type="text"
                                        maxLength={40}
                                        value={customTeamSize}
                                        onChange={(e) =>
                                          setCustomTeamSize(e.target.value)
                                        }
                                        placeholder="e.g. 14 people, 35 staff, or 3 outlets"
                                        className="h-[50px] w-full bg-transparent px-4 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/42 focus:outline-none"
                                      />
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>

                        {renderChapterFooter()}
                      </section>
                    )}

                    {/* ═══ CHAPTER 2: MONTHLY FINANCIAL SNAPSHOT ═══ */}
                    {shouldShowChapter("financials") && (
                      <section
                        aria-labelledby="financial-baseline-heading"
                        onPointerMove={handleSpotlightMove}
                        className="onb-panel rounded-2xl p-5 sm:p-7"
                      >
                        <div className="mb-6 flex items-start gap-3.5">
                          <div className="onb-icon-box flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
                            <TrendingUp
                              className="h-5.5 w-5.5"
                              aria-hidden="true"
                            />
                          </div>
                          <div>
                            <h2
                              id="financial-baseline-heading"
                              className="text-[20px] font-bold tracking-tight text-[#141D1A] sm:text-[22px]"
                            >
                              Monthly financial snapshot
                            </h2>
                            <p className="mt-1 text-[14.5px] leading-relaxed text-[#141D1A]/72">
                              Approximate monthly figures are completely fine—you
                              can update or upload reports anytime.
                            </p>
                          </div>
                        </div>

                        {/* Core P&L Trio */}
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                          {/* Monthly Revenue */}
                          <div className="onb-field-group">
                            <label
                              htmlFor="monthly-revenue"
                              className="onb-label block text-[15px] font-bold text-[#141D1A]"
                            >
                              Monthly revenue
                            </label>
                            <div
                              data-invalid={Boolean(fieldErrors.monthlyRevenue)}
                              data-filled={parsedRevenue !== null}
                              className="onb-field-box mt-2 flex items-center"
                            >
                              <span
                                aria-hidden="true"
                                className="onb-unit-tag ml-2.5 flex h-8 min-w-[38px] shrink-0 items-center justify-center rounded-lg bg-[#F7F5F0] px-2 text-[13.5px] font-bold text-[#141D1A]/72 transition-colors"
                              >
                                {currencySymbol}
                              </span>
                              <input
                                id="monthly-revenue"
                                type="text"
                                inputMode="decimal"
                                value={monthlyRevenueRaw}
                                onChange={(e) => {
                                  setMonthlyRevenueRaw(e.target.value);
                                  clearFieldError("monthlyRevenue");
                                  clearFieldError("businessStory");
                                }}
                                placeholder="150000000"
                                aria-invalid={Boolean(
                                  fieldErrors.monthlyRevenue
                                )}
                                className="onb-num h-[52px] w-full bg-transparent px-3 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/38 focus:outline-none"
                              />
                            </div>
                            {fieldErrors.monthlyRevenue && (
                              <p
                                role="alert"
                                className="mt-1.5 text-[13.5px] font-semibold text-[#C2410C]"
                              >
                                {fieldErrors.monthlyRevenue}
                              </p>
                            )}
                          </div>

                          {/* Monthly Expenses */}
                          <div className="onb-field-group">
                            <label
                              htmlFor="monthly-expenses"
                              className="onb-label block text-[15px] font-bold text-[#141D1A]"
                            >
                              Monthly expenses
                            </label>
                            <div
                              data-invalid={Boolean(
                                fieldErrors.monthlyExpenses
                              )}
                              data-filled={parsedExpenses !== null}
                              className="onb-field-box mt-2 flex items-center"
                            >
                              <span
                                aria-hidden="true"
                                className="onb-unit-tag ml-2.5 flex h-8 min-w-[38px] shrink-0 items-center justify-center rounded-lg bg-[#F7F5F0] px-2 text-[13.5px] font-bold text-[#141D1A]/72 transition-colors"
                              >
                                {currencySymbol}
                              </span>
                              <input
                                id="monthly-expenses"
                                type="text"
                                inputMode="decimal"
                                value={monthlyExpensesRaw}
                                onChange={(e) => {
                                  setMonthlyExpensesRaw(e.target.value);
                                  clearFieldError("monthlyExpenses");
                                }}
                                placeholder="112000000"
                                aria-invalid={Boolean(
                                  fieldErrors.monthlyExpenses
                                )}
                                className="onb-num h-[52px] w-full bg-transparent px-3 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/38 focus:outline-none"
                              />
                            </div>
                            {fieldErrors.monthlyExpenses && (
                              <p
                                role="alert"
                                className="mt-1.5 text-[13.5px] font-semibold text-[#C2410C]"
                              >
                                {fieldErrors.monthlyExpenses}
                              </p>
                            )}
                          </div>

                          {/* Target Net Margin % */}
                          <div className="onb-field-group">
                            <label
                              htmlFor="target-margin"
                              className="onb-label block text-[15px] font-bold text-[#141D1A]"
                            >
                              Target net margin
                            </label>
                            <div
                              data-invalid={Boolean(
                                fieldErrors.targetMarginPct
                              )}
                              data-filled={parsedTargetMargin !== null}
                              className="onb-field-box mt-2 flex items-center"
                            >
                              <input
                                id="target-margin"
                                type="text"
                                inputMode="decimal"
                                value={targetMarginRaw}
                                onChange={(e) => {
                                  setTargetMarginRaw(e.target.value);
                                  clearFieldError("targetMarginPct");
                                }}
                                placeholder="25"
                                aria-invalid={Boolean(
                                  fieldErrors.targetMarginPct
                                )}
                                className="onb-num h-[52px] w-full bg-transparent pl-4 pr-2 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/38 focus:outline-none"
                              />
                              <span
                                aria-hidden="true"
                                className="onb-unit-tag mr-2.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F7F5F0] text-[14px] font-bold text-[#141D1A]/72 transition-colors"
                              >
                                %
                              </span>
                            </div>
                            <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                              {MARGIN_PRESETS.map((preset) => {
                                const isPicked =
                                  targetMarginRaw.trim() === preset;
                                return (
                                  <button
                                    key={preset}
                                    type="button"
                                    data-selected={isPicked}
                                    onClick={() => {
                                      setTargetMarginRaw(preset);
                                      clearFieldError("targetMarginPct");
                                    }}
                                    className={cn(
                                      "onb-chip onb-num min-h-[34px] rounded-lg border text-[13px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]",
                                      isPicked
                                        ? "border-[#134E4A] text-white"
                                        : "border-[#141D1A]/13 bg-[#F7F5F0] text-[#141D1A]/78 hover:bg-white"
                                    )}
                                  >
                                    {preset}%
                                  </button>
                                );
                              })}
                            </div>
                            {fieldErrors.targetMarginPct && (
                              <p
                                role="alert"
                                className="mt-1.5 text-[13.5px] font-semibold text-[#C2410C]"
                              >
                                {fieldErrors.targetMarginPct}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Cash & Monthly Revenue Target Row */}
                        <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#141D1A]/10 pt-6 sm:grid-cols-2">
                          <div className="onb-field-group">
                            <label
                              htmlFor="cash-on-hand"
                              className="onb-label block text-[15px] font-bold text-[#141D1A]"
                            >
                              Current cash &amp; bank balance
                            </label>
                            <div
                              data-invalid={Boolean(
                                fieldErrors["detailedProfile.cashOnHand"]
                              )}
                              data-filled={parsedCashOnHand !== null}
                              className="onb-field-box mt-2 flex items-center"
                            >
                              <span
                                aria-hidden="true"
                                className="onb-unit-tag ml-2.5 flex h-8 min-w-[38px] shrink-0 items-center justify-center rounded-lg bg-[#F7F5F0] px-2 text-[13.5px] font-bold text-[#141D1A]/72 transition-colors"
                              >
                                {currencySymbol}
                              </span>
                              <input
                                id="cash-on-hand"
                                type="text"
                                inputMode="decimal"
                                value={cashOnHandRaw}
                                onChange={(e) => {
                                  setCashOnHandRaw(e.target.value);
                                  clearFieldError("detailedProfile.cashOnHand");
                                }}
                                placeholder="450000000"
                                aria-invalid={Boolean(
                                  fieldErrors["detailedProfile.cashOnHand"]
                                )}
                                className="onb-num h-[52px] w-full bg-transparent px-3 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/38 focus:outline-none"
                              />
                            </div>
                            {fieldErrors["detailedProfile.cashOnHand"] && (
                              <p
                                role="alert"
                                className="mt-1.5 text-[13.5px] font-semibold text-[#C2410C]"
                              >
                                {fieldErrors["detailedProfile.cashOnHand"]}
                              </p>
                            )}
                          </div>

                          <div className="onb-field-group">
                            <label
                              htmlFor="monthly-rev-target"
                              className="onb-label block text-[15px] font-bold text-[#141D1A]"
                            >
                              Monthly revenue target
                            </label>
                            <div
                              data-invalid={Boolean(
                                fieldErrors[
                                  "detailedProfile.monthlyRevenueTarget"
                                ]
                              )}
                              data-filled={parsedRevTarget !== null}
                              className="onb-field-box mt-2 flex items-center"
                            >
                              <span
                                aria-hidden="true"
                                className="onb-unit-tag ml-2.5 flex h-8 min-w-[38px] shrink-0 items-center justify-center rounded-lg bg-[#F7F5F0] px-2 text-[13.5px] font-bold text-[#141D1A]/72 transition-colors"
                              >
                                {currencySymbol}
                              </span>
                              <input
                                id="monthly-rev-target"
                                type="text"
                                inputMode="decimal"
                                value={monthlyRevenueTargetRaw}
                                onChange={(e) => {
                                  setMonthlyRevenueTargetRaw(e.target.value);
                                  clearFieldError(
                                    "detailedProfile.monthlyRevenueTarget"
                                  );
                                }}
                                placeholder="200000000"
                                aria-invalid={Boolean(
                                  fieldErrors[
                                    "detailedProfile.monthlyRevenueTarget"
                                  ]
                                )}
                                className="onb-num h-[52px] w-full bg-transparent px-3 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/38 focus:outline-none"
                              />
                            </div>
                            {fieldErrors[
                              "detailedProfile.monthlyRevenueTarget"
                            ] && (
                              <p
                                role="alert"
                                className="mt-1.5 text-[13.5px] font-semibold text-[#C2410C]"
                              >
                                {
                                  fieldErrors[
                                    "detailedProfile.monthlyRevenueTarget"
                                  ]
                                }
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Clean Architectural Live Summary Strip (Zero Floating Pills) */}
                        {(liveProfit !== null ||
                          liveReserveMonths !== null ||
                          liveTargetAttainmentPct !== null) && (
                          <div className="onb-telemetry mt-6 rounded-2xl border border-[#134E4A]/22 bg-[#F2F7F5] p-4.5">
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                              {liveProfit !== null && (
                                <div>
                                  <span className="block text-[12.5px] font-semibold text-[#141D1A]/65">
                                    Est. Monthly Profit
                                  </span>
                                  <strong
                                    className={cn(
                                      "onb-num mt-0.5 block text-[18px] font-extrabold",
                                      liveProfit < 0
                                        ? "text-[#C2410C]"
                                        : "text-[#134E4A]"
                                    )}
                                  >
                                    {formatMoneyCompact(liveProfit, currency)}
                                  </strong>
                                </div>
                              )}
                              {liveMarginPct !== null && (
                                <div>
                                  <span className="block text-[12.5px] font-semibold text-[#141D1A]/65">
                                    Net Margin
                                  </span>
                                  <strong
                                    className={cn(
                                      "onb-num mt-0.5 block text-[18px] font-extrabold",
                                      liveMarginPct < 0
                                        ? "text-[#C2410C]"
                                        : "text-[#134E4A]"
                                    )}
                                  >
                                    {liveMarginPct}%
                                  </strong>
                                </div>
                              )}
                              {liveReserveMonths !== null && (
                                <div>
                                  <span className="block text-[12.5px] font-semibold text-[#141D1A]/65">
                                    Cash Runway
                                  </span>
                                  <strong className="onb-num mt-0.5 block text-[18px] font-extrabold text-[#134E4A]">
                                    {liveReserveMonths} months
                                  </strong>
                                </div>
                              )}
                              {liveTargetAttainmentPct !== null && (
                                <div>
                                  <span className="block text-[12.5px] font-semibold text-[#141D1A]/65">
                                    Target Progress
                                  </span>
                                  <strong className="onb-num mt-0.5 block text-[18px] font-extrabold text-[#B45309]">
                                    {liveTargetAttainmentPct}%
                                  </strong>
                                </div>
                              )}
                            </div>

                            {liveTargetAttainmentPct !== null && (
                              <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-white">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-[#134E4A] to-[#D97706] transition-all duration-300"
                                  style={{
                                    width: `${Math.min(100, Math.max(4, liveTargetAttainmentPct))}%`,
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        )}

                        {renderChapterFooter()}
                      </section>
                    )}

                    {/* ═══ CHAPTER 3: COST BREAKDOWN & PERIOD HISTORY ═══ */}
                    {shouldShowChapter("costs_trend") && (
                      <div className="space-y-6">
                        {/* Operating Cost Breakdown (Clean, Zero Bubble Clutter) */}
                        <section
                          aria-labelledby="cost-breakdown-heading"
                          onPointerMove={handleSpotlightMove}
                          className="onb-panel rounded-2xl p-5 sm:p-7"
                        >
                          <div className="mb-6 flex items-start gap-3.5">
                            <div className="onb-icon-box flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6F0EE] text-[#134E4A]">
                              <BarChart3
                                className="h-5.5 w-5.5"
                                aria-hidden="true"
                              />
                            </div>
                            <div>
                              <h2
                                id="cost-breakdown-heading"
                                className="text-[20px] font-bold tracking-tight text-[#141D1A] sm:text-[22px]"
                              >
                                Monthly operating cost breakdown
                              </h2>
                              <p className="mt-1 text-[14.5px] leading-relaxed text-[#141D1A]/72">
                                Break down your monthly spending across four
                                main cost pillars.
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            {costPillars.map((item) => (
                              <div key={item.id} className="onb-field-group">
                                <label
                                  htmlFor={item.id}
                                  className="onb-label inline-flex items-center gap-2 text-[15px] font-bold text-[#141D1A]"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                                    style={{ backgroundColor: item.swatch }}
                                  />
                                  {item.label}
                                </label>
                                <div
                                  data-invalid={Boolean(fieldErrors[item.key])}
                                  data-filled={item.parsed !== null}
                                  className="onb-field-box mt-2 flex items-center"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="onb-unit-tag ml-2.5 flex h-8 min-w-[38px] shrink-0 items-center justify-center rounded-lg bg-[#F7F5F0] px-2 text-[13.5px] font-bold text-[#141D1A]/72 transition-colors"
                                  >
                                    {currencySymbol}
                                  </span>
                                  <input
                                    id={item.id}
                                    type="text"
                                    inputMode="decimal"
                                    value={item.value}
                                    onChange={(e) => {
                                      item.set(e.target.value);
                                      clearFieldError(item.key);
                                    }}
                                    placeholder={item.placeholder}
                                    aria-invalid={Boolean(
                                      fieldErrors[item.key]
                                    )}
                                    className="onb-num h-[52px] w-full bg-transparent px-3 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/38 focus:outline-none"
                                  />
                                </div>
                                {fieldErrors[item.key] && (
                                  <p
                                    role="alert"
                                    className="mt-1.5 text-[13.5px] font-semibold text-[#C2410C]"
                                  >
                                    {fieldErrors[item.key]}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>

                          {/* Interactive Cost Composition Bar + 1-Click Sync */}
                          {hasAnyItemizedCost && itemizedCostSum > 0 && (
                            <div className="onb-telemetry mt-6 rounded-2xl border border-[#134E4A]/20 bg-[#F7F5F0]/90 p-4">
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <span className="text-[14.5px] font-semibold text-[#141D1A]">
                                  Total itemized costs:{" "}
                                  <strong className="onb-num text-[16px] font-extrabold text-[#134E4A]">
                                    {formatMoneyCompact(
                                      itemizedCostSum,
                                      currency
                                    )}
                                  </strong>
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setMonthlyExpensesRaw(
                                      String(Math.round(itemizedCostSum))
                                    )
                                  }
                                  className="onb-chip min-h-[38px] rounded-xl border border-[#134E4A]/30 bg-white px-3.5 text-[13.5px] font-bold text-[#134E4A] hover:bg-[#134E4A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]"
                                >
                                  Sync to Monthly Expenses
                                </button>
                              </div>
                              <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-white">
                                {costPillars.map((p) => {
                                  if (!p.parsed || p.parsed <= 0) return null;
                                  const w =
                                    (p.parsed / itemizedCostSum) * 100;
                                  return (
                                    <span
                                      key={p.id}
                                      title={`${p.label}: ${Math.round(w)}%`}
                                      style={{
                                        width: `${w}%`,
                                        backgroundColor: p.swatch,
                                      }}
                                      className="h-full transition-all duration-300"
                                    />
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </section>

                        {/* 2–6 Month Historical Trend */}
                        <section
                          aria-labelledby="period-trend-heading"
                          onPointerMove={handleSpotlightMove}
                          className="onb-panel rounded-2xl p-5 sm:p-7"
                        >
                          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-start gap-3.5">
                              <div className="onb-icon-box flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
                                <LineChart
                                  className="h-5.5 w-5.5"
                                  aria-hidden="true"
                                />
                              </div>
                              <div>
                                <h2
                                  id="period-trend-heading"
                                  className="text-[20px] font-bold tracking-tight text-[#141D1A] sm:text-[22px]"
                                >
                                  Recent period history
                                </h2>
                                <p className="mt-1 text-[14.5px] leading-relaxed text-[#141D1A]/72">
                                  Add 2–6 past periods (e.g. Oct, Nov, Dec) to
                                  plot your real revenue trend.
                                </p>
                              </div>
                            </div>
                            {periodRows.length < 6 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPeriodRows((prev) => [
                                    ...prev,
                                    {
                                      periodLabel: `Month ${prev.length + 1}`,
                                      revenue: "",
                                      expenses: "",
                                    },
                                  ])
                                }
                                className="onb-btn-ghost inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#141D1A]/16 bg-[#F7F5F0] px-3.5 text-[13.5px] font-bold text-[#141D1A] hover:bg-white hover:text-[#134E4A]"
                              >
                                <Plus
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                                Add period
                              </button>
                            )}
                          </div>

                          <div className="space-y-3.5">
                            <AnimatePresence initial={false}>
                              {periodRows.map((row, idx) => {
                                const pRev = parseNumberInput(row.revenue);
                                const pExp = parseNumberInput(row.expenses);
                                const pProfit =
                                  pRev !== null && pExp !== null
                                    ? pRev - pExp
                                    : null;
                                const isFilled =
                                  pRev !== null || pExp !== null;
                                return (
                                  <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{
                                      duration: 0.22,
                                      ease: EASE_TASTE,
                                    }}
                                    data-filled={isFilled}
                                    className="onb-row-card grid grid-cols-1 gap-3 rounded-xl p-4 pl-5 sm:grid-cols-[132px_1fr_1fr_auto] sm:items-end"
                                  >
                                    <div>
                                      <label
                                        htmlFor={`period-label-${idx}`}
                                        className="block text-[13.5px] font-bold text-[#141D1A]/80"
                                      >
                                        Period
                                      </label>
                                      <input
                                        id={`period-label-${idx}`}
                                        type="text"
                                        maxLength={32}
                                        value={row.periodLabel}
                                        onChange={(e) => {
                                          const nextVal = e.target.value;
                                          setPeriodRows((prev) =>
                                            prev.map((item, i) =>
                                              i === idx
                                                ? {
                                                    ...item,
                                                    periodLabel: nextVal,
                                                  }
                                                : item
                                            )
                                          );
                                          clearFieldError(
                                            `detailedProfile.recentPeriods.${idx}.periodLabel`
                                          );
                                        }}
                                        placeholder={`Oct ${idx + 1}`}
                                        className="mt-1.5 flex h-11 w-full rounded-xl border border-[#141D1A]/16 bg-white px-3 text-[15px] font-semibold text-[#141D1A] transition-colors focus-visible:border-[#134E4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]/18"
                                      />
                                    </div>

                                    <div>
                                      <label
                                        htmlFor={`period-rev-${idx}`}
                                        className="block text-[13.5px] font-bold text-[#141D1A]/80"
                                      >
                                        Revenue ({currencySymbol})
                                      </label>
                                      <input
                                        id={`period-rev-${idx}`}
                                        type="text"
                                        inputMode="decimal"
                                        value={row.revenue}
                                        onChange={(e) => {
                                          const nextVal = e.target.value;
                                          setPeriodRows((prev) =>
                                            prev.map((item, i) =>
                                              i === idx
                                                ? { ...item, revenue: nextVal }
                                                : item
                                            )
                                          );
                                          clearFieldError(
                                            `detailedProfile.recentPeriods.${idx}.revenue`
                                          );
                                        }}
                                        placeholder="135000000"
                                        className="onb-num mt-1.5 flex h-11 w-full rounded-xl border border-[#141D1A]/16 bg-white px-3 text-[15.5px] font-semibold text-[#141D1A] transition-colors focus-visible:border-[#134E4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]/18"
                                      />
                                    </div>

                                    <div>
                                      <label
                                        htmlFor={`period-exp-${idx}`}
                                        className="block text-[13.5px] font-bold text-[#141D1A]/80"
                                      >
                                        Expenses ({currencySymbol})
                                      </label>
                                      <input
                                        id={`period-exp-${idx}`}
                                        type="text"
                                        inputMode="decimal"
                                        value={row.expenses}
                                        onChange={(e) => {
                                          const nextVal = e.target.value;
                                          setPeriodRows((prev) =>
                                            prev.map((item, i) =>
                                              i === idx
                                                ? { ...item, expenses: nextVal }
                                                : item
                                            )
                                          );
                                          clearFieldError(
                                            `detailedProfile.recentPeriods.${idx}.expenses`
                                          );
                                        }}
                                        placeholder="102000000"
                                        className="onb-num mt-1.5 flex h-11 w-full rounded-xl border border-[#141D1A]/16 bg-white px-3 text-[15.5px] font-semibold text-[#141D1A] transition-colors focus-visible:border-[#134E4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]/18"
                                      />
                                    </div>

                                    <div className="flex items-center justify-between gap-2.5 sm:justify-end">
                                      {pProfit !== null && (
                                        <span
                                          className={cn(
                                            "onb-num text-[14px] font-bold",
                                            pProfit < 0
                                              ? "text-[#C2410C]"
                                              : "text-[#134E4A]"
                                          )}
                                        >
                                          Net:{" "}
                                          {formatMoneyCompact(
                                            pProfit,
                                            currency
                                          )}
                                        </span>
                                      )}
                                      {periodRows.length > 2 && (
                                        <button
                                          type="button"
                                          aria-label={`Remove period row ${idx + 1}`}
                                          onClick={() =>
                                            setPeriodRows((prev) =>
                                              prev.filter((_, i) => i !== idx)
                                            )
                                          }
                                          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[#141D1A]/50 transition-colors hover:bg-[#C2410C]/10 hover:text-[#C2410C]"
                                        >
                                          <Trash2
                                            className="h-4.5 w-4.5"
                                            aria-hidden="true"
                                          />
                                        </button>
                                      )}
                                    </div>
                                  </motion.div>
                                );
                              })}
                            </AnimatePresence>
                          </div>

                          {renderChapterFooter()}
                        </section>
                      </div>
                    )}

                    {/* ═══ CHAPTER 4: SALES CHANNELS & CUSTOMER ECONOMICS ═══ */}
                    {shouldShowChapter("channels_customers") && (
                      <div className="space-y-6">
                        {/* Revenue Channels & Top Product */}
                        <section
                          aria-labelledby="sales-channels-heading"
                          onPointerMove={handleSpotlightMove}
                          className="onb-panel rounded-2xl p-5 sm:p-7"
                        >
                          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-start gap-3.5">
                              <div className="onb-icon-box flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6F0EE] text-[#134E4A]">
                                <GitBranch
                                  className="h-5.5 w-5.5"
                                  aria-hidden="true"
                                />
                              </div>
                              <div>
                                <h2
                                  id="sales-channels-heading"
                                  className="text-[20px] font-bold tracking-tight text-[#141D1A] sm:text-[22px]"
                                >
                                  Sales channels &amp; flagship product
                                </h2>
                                <p className="mt-1 text-[14.5px] leading-relaxed text-[#141D1A]/72">
                                  List where your monthly revenue comes from and
                                  your best-selling offer.
                                </p>
                              </div>
                            </div>
                            {channelRows.length < 6 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setChannelRows((prev) => [
                                    ...prev,
                                    { name: "", monthlyRevenue: "" },
                                  ])
                                }
                                className="onb-btn-ghost inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#141D1A]/16 bg-[#F7F5F0] px-3.5 text-[13.5px] font-bold text-[#141D1A] hover:bg-white hover:text-[#134E4A]"
                              >
                                <Plus
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                                Add channel
                              </button>
                            )}
                          </div>

                          <div className="space-y-3.5">
                            <AnimatePresence initial={false}>
                              {channelRows.map((ch, idx) => {
                                const placeholders = [
                                  "Dine-In / Direct Store",
                                  "Delivery / Marketplace (Shopee, GoFood)",
                                  "B2B / Wholesale / Retainer",
                                  "Website / Social Commerce",
                                ];
                                const chRev = parseNumberInput(
                                  ch.monthlyRevenue
                                );
                                const chSharePct =
                                  ch.name.trim() &&
                                  chRev !== null &&
                                  chRev > 0 &&
                                  liveChannelSum > 0
                                    ? Math.round(
                                        (chRev / liveChannelSum) * 100
                                      )
                                    : null;
                                const isFilled = Boolean(
                                  ch.name.trim() && chRev !== null && chRev > 0
                                );

                                return (
                                  <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{
                                      duration: 0.22,
                                      ease: EASE_TASTE,
                                    }}
                                    data-filled={isFilled}
                                    className="onb-row-card rounded-xl p-4 pl-5"
                                  >
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                                      <div>
                                        <label
                                          htmlFor={`channel-name-${idx}`}
                                          className="block text-[13.5px] font-bold text-[#141D1A]/80"
                                        >
                                          Channel {idx + 1} name
                                        </label>
                                        <input
                                          id={`channel-name-${idx}`}
                                          type="text"
                                          maxLength={60}
                                          value={ch.name}
                                          onChange={(e) => {
                                            const nextVal = e.target.value;
                                            setChannelRows((prev) =>
                                              prev.map((item, i) =>
                                                i === idx
                                                  ? { ...item, name: nextVal }
                                                  : item
                                              )
                                            );
                                            clearFieldError(
                                              `detailedProfile.salesChannels.${idx}.name`
                                            );
                                          }}
                                          placeholder={
                                            placeholders[
                                              idx % placeholders.length
                                            ]
                                          }
                                          className="mt-1.5 flex h-11 w-full rounded-xl border border-[#141D1A]/16 bg-white px-3.5 text-[15px] font-semibold text-[#141D1A] transition-colors focus-visible:border-[#134E4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]/18"
                                        />
                                        {fieldErrors[
                                          `detailedProfile.salesChannels.${idx}.name`
                                        ] && (
                                          <p
                                            role="alert"
                                            className="mt-1.5 text-[13px] font-semibold text-[#C2410C]"
                                          >
                                            {
                                              fieldErrors[
                                                `detailedProfile.salesChannels.${idx}.name`
                                              ]
                                            }
                                          </p>
                                        )}
                                      </div>

                                      <div>
                                        <label
                                          htmlFor={`channel-rev-${idx}`}
                                          className="block text-[13.5px] font-bold text-[#141D1A]/80"
                                        >
                                          Monthly sales ({currencySymbol})
                                        </label>
                                        <input
                                          id={`channel-rev-${idx}`}
                                          type="text"
                                          inputMode="decimal"
                                          value={ch.monthlyRevenue}
                                          onChange={(e) => {
                                            const nextVal = e.target.value;
                                            setChannelRows((prev) =>
                                              prev.map((item, i) =>
                                                i === idx
                                                  ? {
                                                      ...item,
                                                      monthlyRevenue: nextVal,
                                                    }
                                                  : item
                                              )
                                            );
                                            clearFieldError(
                                              `detailedProfile.salesChannels.${idx}.monthlyRevenue`
                                            );
                                          }}
                                          placeholder="65000000"
                                          className="onb-num mt-1.5 flex h-11 w-full rounded-xl border border-[#141D1A]/16 bg-white px-3.5 text-[15.5px] font-semibold text-[#141D1A] transition-colors focus-visible:border-[#134E4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]/18"
                                        />
                                      </div>

                                      {channelRows.length > 2 && (
                                        <button
                                          type="button"
                                          aria-label={`Remove sales channel ${idx + 1}`}
                                          onClick={() =>
                                            setChannelRows((prev) =>
                                              prev.filter((_, i) => i !== idx)
                                            )
                                          }
                                          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[#141D1A]/50 transition-colors hover:bg-[#C2410C]/10 hover:text-[#C2410C]"
                                        >
                                          <Trash2
                                            className="h-4.5 w-4.5"
                                            aria-hidden="true"
                                          />
                                        </button>
                                      )}
                                    </div>

                                    {chSharePct !== null && (
                                      <div className="mt-3 flex items-center gap-3">
                                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#141D1A]/8">
                                          <div
                                            className="h-full rounded-full bg-gradient-to-r from-[#134E4A] to-[#D97706] transition-all duration-300"
                                            style={{ width: `${chSharePct}%` }}
                                          />
                                        </div>
                                        <span className="onb-num text-[13px] font-bold text-[#134E4A]">
                                          {chSharePct}% share
                                        </span>
                                      </div>
                                    )}
                                  </motion.div>
                                );
                              })}
                            </AnimatePresence>
                          </div>

                          {liveChannelSum > 0 && (
                            <p className="mt-4 text-[14.5px] font-semibold text-[#134E4A]">
                              Combined channel revenue:{" "}
                              <strong className="onb-num font-extrabold">
                                {formatMoneyCompact(liveChannelSum, currency)}
                              </strong>
                            </p>
                          )}

                          {/* Top Product / Best-Seller Offer */}
                          <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#141D1A]/10 pt-6 sm:grid-cols-2">
                            <div className="onb-field-group">
                              <label
                                htmlFor="top-product-name"
                                className="onb-label block text-[15px] font-bold text-[#141D1A]"
                              >
                                Top product or flagship service
                              </label>
                              <div
                                data-filled={topProductName.trim().length > 0}
                                className="onb-field-box mt-2 flex items-center"
                              >
                                <input
                                  id="top-product-name"
                                  type="text"
                                  maxLength={100}
                                  value={topProductName}
                                  onChange={(e) =>
                                    setTopProductName(e.target.value)
                                  }
                                  placeholder="e.g. Signature Iced Latte or Pro Plan"
                                  className="h-[52px] w-full bg-transparent px-4 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/40 focus:outline-none"
                                />
                              </div>
                            </div>

                            <div className="onb-field-group">
                              <label
                                htmlFor="top-product-rev"
                                className="onb-label block text-[15px] font-bold text-[#141D1A]"
                              >
                                Top product monthly sales
                              </label>
                              <div
                                data-filled={
                                  parseNumberInput(topProductRevenueRaw) !==
                                  null
                                }
                                className="onb-field-box mt-2 flex items-center"
                              >
                                <span
                                  aria-hidden="true"
                                  className="onb-unit-tag ml-2.5 flex h-8 min-w-[38px] shrink-0 items-center justify-center rounded-lg bg-[#F7F5F0] px-2 text-[13.5px] font-bold text-[#141D1A]/72 transition-colors"
                                >
                                  {currencySymbol}
                                </span>
                                <input
                                  id="top-product-rev"
                                  type="text"
                                  inputMode="decimal"
                                  value={topProductRevenueRaw}
                                  onChange={(e) => {
                                    setTopProductRevenueRaw(e.target.value);
                                    clearFieldError(
                                      "detailedProfile.topProductRevenue"
                                    );
                                  }}
                                  placeholder="42000000"
                                  className="onb-num h-[52px] w-full bg-transparent px-3 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/38 focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        </section>

                        {/* Customer, Order & Unit Economics Section */}
                        <section
                          aria-labelledby="customer-metrics-heading"
                          onPointerMove={handleSpotlightMove}
                          className="onb-panel rounded-2xl p-5 sm:p-7"
                        >
                          <div className="mb-6 flex items-start gap-3.5">
                            <div className="onb-icon-box flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
                              <Users
                                className="h-5.5 w-5.5"
                                aria-hidden="true"
                              />
                            </div>
                            <div>
                              <h2
                                id="customer-metrics-heading"
                                className="text-[20px] font-bold tracking-tight text-[#141D1A] sm:text-[22px]"
                              >
                                Customers, orders &amp; retention
                              </h2>
                              <p className="mt-1 text-[14.5px] leading-relaxed text-[#141D1A]/72">
                                Helps calculate average order value, revenue per
                                customer, and customer acquisition cost.
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            <div className="onb-field-group">
                              <label
                                htmlFor="active-customers"
                                className="onb-label block text-[15px] font-bold text-[#141D1A]"
                              >
                                Active customers / month
                              </label>
                              <div
                                data-filled={parsedActiveCustomers !== null}
                                className="onb-field-box mt-2 flex items-center"
                              >
                                <input
                                  id="active-customers"
                                  type="text"
                                  inputMode="numeric"
                                  value={activeCustomersRaw}
                                  onChange={(e) => {
                                    setActiveCustomersRaw(e.target.value);
                                    clearFieldError(
                                      "detailedProfile.customerMetrics.activeCustomers"
                                    );
                                  }}
                                  placeholder="1250"
                                  className="onb-num h-[52px] w-full bg-transparent px-4 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/38 focus:outline-none"
                                />
                              </div>
                            </div>

                            <div className="onb-field-group">
                              <label
                                htmlFor="new-customers"
                                className="onb-label block text-[15px] font-bold text-[#141D1A]"
                              >
                                New customers / month
                              </label>
                              <div
                                data-filled={parsedNewCustomers !== null}
                                className="onb-field-box mt-2 flex items-center"
                              >
                                <input
                                  id="new-customers"
                                  type="text"
                                  inputMode="numeric"
                                  value={newCustomersRaw}
                                  onChange={(e) => {
                                    setNewCustomersRaw(e.target.value);
                                    clearFieldError(
                                      "detailedProfile.customerMetrics.newCustomersMonthly"
                                    );
                                  }}
                                  placeholder="320"
                                  className="onb-num h-[52px] w-full bg-transparent px-4 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/38 focus:outline-none"
                                />
                              </div>
                            </div>

                            <div className="onb-field-group">
                              <label
                                htmlFor="monthly-orders"
                                className="onb-label block text-[15px] font-bold text-[#141D1A]"
                              >
                                Orders / transactions / mo
                              </label>
                              <div
                                data-filled={parsedMonthlyOrders !== null}
                                className="onb-field-box mt-2 flex items-center"
                              >
                                <input
                                  id="monthly-orders"
                                  type="text"
                                  inputMode="numeric"
                                  value={monthlyOrdersRaw}
                                  onChange={(e) => {
                                    setMonthlyOrdersRaw(e.target.value);
                                    clearFieldError(
                                      "detailedProfile.customerMetrics.monthlyOrders"
                                    );
                                  }}
                                  placeholder="2400"
                                  className="onb-num h-[52px] w-full bg-transparent px-4 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/38 focus:outline-none"
                                />
                              </div>
                            </div>

                            <div className="onb-field-group">
                              <label
                                htmlFor="avg-order-value"
                                className="onb-label block text-[15px] font-bold text-[#141D1A]"
                              >
                                Average order value
                              </label>
                              <div
                                data-filled={
                                  parseNumberInput(avgOrderValueRaw) !== null
                                }
                                className="onb-field-box mt-2 flex items-center"
                              >
                                <span
                                  aria-hidden="true"
                                  className="onb-unit-tag ml-2.5 flex h-8 min-w-[38px] shrink-0 items-center justify-center rounded-lg bg-[#F7F5F0] px-2 text-[13.5px] font-bold text-[#141D1A]/72 transition-colors"
                                >
                                  {currencySymbol}
                                </span>
                                <input
                                  id="avg-order-value"
                                  type="text"
                                  inputMode="decimal"
                                  value={avgOrderValueRaw}
                                  onChange={(e) => {
                                    setAvgOrderValueRaw(e.target.value);
                                    clearFieldError(
                                      "detailedProfile.customerMetrics.avgOrderValue"
                                    );
                                  }}
                                  placeholder="62500"
                                  className="onb-num h-[52px] w-full bg-transparent px-3 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/38 focus:outline-none"
                                />
                              </div>
                            </div>

                            <div className="onb-field-group">
                              <label
                                htmlFor="repeat-customer-pct"
                                className="onb-label block text-[15px] font-bold text-[#141D1A]"
                              >
                                Repeat customer rate
                              </label>
                              <div
                                data-filled={parsedRepeatPct !== null}
                                className="onb-field-box mt-2 flex items-center"
                              >
                                <input
                                  id="repeat-customer-pct"
                                  type="text"
                                  inputMode="decimal"
                                  value={repeatCustomerPctRaw}
                                  onChange={(e) => {
                                    setRepeatCustomerPctRaw(e.target.value);
                                    clearFieldError(
                                      "detailedProfile.customerMetrics.repeatCustomerPct"
                                    );
                                  }}
                                  placeholder="42"
                                  className="onb-num h-[52px] w-full bg-transparent pl-4 pr-2 text-[16px] font-semibold text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/38 focus:outline-none"
                                />
                                <span
                                  aria-hidden="true"
                                  className="onb-unit-tag mr-2.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F7F5F0] text-[14px] font-bold text-[#141D1A]/72 transition-colors"
                                >
                                  %
                                </span>
                              </div>
                            </div>
                          </div>

                          {(liveAov !== null ||
                            liveRevPerCustomer !== null ||
                            liveOrdersPerCustomer !== null ||
                            liveCac !== null) && (
                            <div className="onb-telemetry mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-[#134E4A]/20 bg-[#F2F7F5] p-4.5 sm:grid-cols-4">
                              {liveAov !== null && (
                                <div>
                                  <span className="block text-[12.5px] font-semibold text-[#141D1A]/65">
                                    Avg. Order Value
                                  </span>
                                  <strong className="onb-num mt-0.5 block text-[17px] font-extrabold text-[#134E4A]">
                                    {formatMoneyCompact(liveAov, currency)}
                                  </strong>
                                </div>
                              )}
                              {liveRevPerCustomer !== null && (
                                <div>
                                  <span className="block text-[12.5px] font-semibold text-[#141D1A]/65">
                                    Rev / Customer
                                  </span>
                                  <strong className="onb-num mt-0.5 block text-[17px] font-extrabold text-[#134E4A]">
                                    {formatMoneyCompact(
                                      liveRevPerCustomer,
                                      currency
                                    )}
                                  </strong>
                                </div>
                              )}
                              {liveOrdersPerCustomer !== null && (
                                <div>
                                  <span className="block text-[12.5px] font-semibold text-[#141D1A]/65">
                                    Orders / Customer
                                  </span>
                                  <strong className="onb-num mt-0.5 block text-[17px] font-extrabold text-[#141D1A]">
                                    {liveOrdersPerCustomer}x
                                  </strong>
                                </div>
                              )}
                              {liveCac !== null && (
                                <div>
                                  <span className="block text-[12.5px] font-semibold text-[#141D1A]/65">
                                    Est. CAC
                                  </span>
                                  <strong className="onb-num mt-0.5 block text-[17px] font-extrabold text-[#B45309]">
                                    {formatMoneyCompact(liveCac, currency)}
                                  </strong>
                                </div>
                              )}
                            </div>
                          )}

                          {renderChapterFooter()}
                        </section>
                      </div>
                    )}

                    {/* ═══ CHAPTER 5: GOALS, STORY & SUPPORTING FILES ═══ */}
                    {shouldShowChapter("story") && (
                      <div className="space-y-6">
                        <section
                          aria-labelledby="business-story-heading"
                          onPointerMove={handleSpotlightMove}
                          className="onb-panel rounded-2xl p-5 sm:p-7"
                        >
                          <div className="mb-6 flex items-start gap-3.5">
                            <div className="onb-icon-box flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6F0EE] text-[#134E4A]">
                              <Target
                                className="h-5.5 w-5.5"
                                aria-hidden="true"
                              />
                            </div>
                            <div>
                              <h2
                                id="business-story-heading"
                                className="text-[20px] font-bold tracking-tight text-[#141D1A] sm:text-[22px]"
                              >
                                Tell Jovix about your business
                              </h2>
                              <p className="mt-1 text-[14.5px] leading-relaxed text-[#141D1A]/72">
                                Share your 90-day focus and operational context
                                so recommendations fit your exact business.
                              </p>
                            </div>
                          </div>

                          <div className="space-y-6">
                            {/* Primary Goal + Quick Pick Chips */}
                            <div className="onb-field-group">
                              <label
                                htmlFor="primary-goal"
                                className="onb-label block text-[15px] font-bold text-[#141D1A]"
                              >
                                Primary goal for the next 90 days
                              </label>
                              <div className="mt-3 flex flex-wrap gap-2">
                                {GOAL_SUGGESTIONS.map((suggestion) => {
                                  const isPicked =
                                    primaryGoal.trim().toLowerCase() ===
                                    suggestion.toLowerCase();
                                  return (
                                    <button
                                      key={suggestion}
                                      type="button"
                                      data-selected={isPicked}
                                      onClick={() => {
                                        setPrimaryGoal(suggestion);
                                        clearFieldError("businessStory");
                                      }}
                                      className={cn(
                                        "onb-chip inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-[14px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]",
                                        isPicked
                                          ? "border-[#134E4A] text-white"
                                          : "border-[#141D1A]/13 bg-[#F7F5F0] text-[#141D1A]/85 hover:bg-white"
                                      )}
                                    >
                                      {isPicked && (
                                        <Check
                                          className="h-4 w-4 shrink-0"
                                          aria-hidden="true"
                                        />
                                      )}
                                      {suggestion}
                                    </button>
                                  );
                                })}
                              </div>
                              <div
                                data-filled={primaryGoal.trim().length > 0}
                                className="onb-field-box mt-3 flex items-center"
                              >
                                <input
                                  id="primary-goal"
                                  type="text"
                                  maxLength={240}
                                  value={primaryGoal}
                                  onChange={(e) => {
                                    setPrimaryGoal(e.target.value);
                                    clearFieldError("businessStory");
                                  }}
                                  placeholder="Or write your own target, e.g. Reach 28% net margin before Q3"
                                  className="h-[52px] w-full bg-transparent px-4 text-[16px] font-medium text-[#141D1A] placeholder:font-normal placeholder:text-[#141D1A]/40 focus:outline-none"
                                />
                              </div>
                            </div>

                            {/* Business Story & Operations */}
                            <div className="onb-field-group">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <label
                                  htmlFor="business-story"
                                  className="onb-label block text-[15px] font-bold text-[#141D1A]"
                                >
                                  Business overview &amp; revenue streams
                                </label>
                                <span className="onb-num text-[13px] font-medium text-[#141D1A]/52">
                                  {businessStory.length}/4000
                                </span>
                              </div>
                              <div
                                data-invalid={Boolean(
                                  fieldErrors.businessStory
                                )}
                                data-filled={businessStory.trim().length > 0}
                                className="onb-field-box mt-2"
                              >
                                <textarea
                                  id="business-story"
                                  rows={4}
                                  maxLength={4000}
                                  value={businessStory}
                                  onChange={(e) => {
                                    setBusinessStory(e.target.value);
                                    clearFieldError("businessStory");
                                  }}
                                  placeholder="Example: We run 3 coffee outlets in Jakarta plus GrabFood/GoFood delivery. 65% of sales come from beverages and 35% from pastries. Peak days are Friday–Sunday."
                                  aria-invalid={Boolean(
                                    fieldErrors.businessStory
                                  )}
                                  aria-describedby={
                                    fieldErrors.businessStory
                                      ? "business-story-error"
                                      : undefined
                                  }
                                  className="w-full resize-y bg-transparent p-4 text-[15.5px] leading-relaxed text-[#141D1A] placeholder:text-[#141D1A]/40 focus:outline-none"
                                />
                              </div>
                              {fieldErrors.businessStory && (
                                <p
                                  id="business-story-error"
                                  role="alert"
                                  className="mt-2 text-[13.5px] font-semibold text-[#C2410C]"
                                >
                                  {fieldErrors.businessStory}
                                </p>
                              )}
                            </div>

                            {/* Current Challenges / Decisions Needed */}
                            <div className="onb-field-group">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <label
                                  htmlFor="key-challenges"
                                  className="onb-label block text-[15px] font-bold text-[#141D1A]"
                                >
                                  Key challenges or decisions you want help with{" "}
                                  <span className="font-normal text-[#141D1A]/58">
                                    (optional)
                                  </span>
                                </label>
                                <span className="onb-num text-[13px] font-medium text-[#141D1A]/52">
                                  {keyChallenges.length}/1500
                                </span>
                              </div>
                              <div
                                data-filled={keyChallenges.trim().length > 0}
                                className="onb-field-box mt-2"
                              >
                                <textarea
                                  id="key-challenges"
                                  rows={3}
                                  maxLength={1500}
                                  value={keyChallenges}
                                  onChange={(e) =>
                                    setKeyChallenges(e.target.value)
                                  }
                                  placeholder="Example: Ad spend grew 30% last month while net profit stayed flat. Need help deciding which channel or SKU to cut."
                                  className="w-full resize-y bg-transparent p-4 text-[15.5px] leading-relaxed text-[#141D1A] placeholder:text-[#141D1A]/40 focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>

                          {renderChapterFooter()}
                        </section>

                        {/* Optional Supporting Document Upload inside Guided Mode */}
                        {selectedTab === "guided" && (
                          <div
                            onPointerMove={handleSpotlightMove}
                            className="onb-panel rounded-2xl p-5 sm:p-6"
                          >
                            <button
                              type="button"
                              aria-expanded={showExtraUploadInGuided}
                              onClick={() =>
                                setShowExtraUploadInGuided((prev) => !prev)
                              }
                              className="flex min-h-[48px] w-full items-center justify-between gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]"
                            >
                              <div className="flex items-center gap-3.5">
                                <span className="onb-icon-box flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFECE6] text-[#141D1A]">
                                  <FileUp
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                  />
                                </span>
                                <div>
                                  <p className="text-[16px] font-bold text-[#141D1A]">
                                    Have a PDF or Excel file too?{" "}
                                    <span className="font-normal text-[#141D1A]/58">
                                      (optional)
                                    </span>
                                  </p>
                                  <p className="mt-0.5 text-[14px] text-[#141D1A]/68">
                                    Attach supporting reports now for richer KPI
                                    extraction.
                                  </p>
                                </div>
                              </div>
                              {showExtraUploadInGuided ? (
                                <ChevronUp
                                  className="h-5 w-5 shrink-0 text-[#141D1A]/65"
                                  aria-hidden="true"
                                />
                              ) : (
                                <ChevronDown
                                  className="h-5 w-5 shrink-0 text-[#141D1A]/65"
                                  aria-hidden="true"
                                />
                              )}
                            </button>

                            {showExtraUploadInGuided && (
                              <div className="mt-5 border-t border-[#141D1A]/10 pt-5">
                                <DocumentUploadPanel
                                  workspaceId={workspaceId}
                                  documents={documents}
                                  onUploaded={handleDocumentUploaded}
                                  onRemoved={handleDocumentRemoved}
                                  compact
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Optional Cross-Mode Toggle in Document Mode */}
                {selectedTab === "document" && (
                  <div
                    onPointerMove={handleSpotlightMove}
                    className="onb-panel rounded-2xl p-5"
                  >
                    <button
                      type="button"
                      aria-expanded={showExtraStoryInDocument}
                      onClick={() =>
                        setShowExtraStoryInDocument((prev) => !prev)
                      }
                      className="flex min-h-[46px] w-full items-center justify-between gap-3 text-left text-[15px] font-bold text-[#141D1A]"
                    >
                      <span>
                        {showExtraStoryInDocument
                          ? "Hide optional business story & financial baseline"
                          : "Add optional business story or financial metrics"}
                      </span>
                      {showExtraStoryInDocument ? (
                        <ChevronUp
                          className="h-5 w-5 shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronDown
                          className="h-5 w-5 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </div>
                )}

                {/* Form-level Error Banner */}
                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-2xl border border-[#C2410C]/35 bg-[#C2410C]/[0.07] px-4.5 py-4 text-[14.5px] font-semibold text-[#9A3412]"
                  >
                    <AlertCircle
                      className="mt-0.5 h-5 w-5 shrink-0"
                      aria-hidden="true"
                    />
                    <p>{submitError}</p>
                  </div>
                )}

                {/* Primary Save & Generate Action Bar (Zero Clutter Bubbles) */}
                <div
                  onPointerMove={handleSpotlightMove}
                  className="onb-panel flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
                >
                  <div className="min-w-0">
                    <p className="text-[15.5px] font-bold text-[#141D1A]">
                      {isReadyToSave
                        ? "Ready to build your workspace"
                        : "Add your business name & at least one detail"}
                    </p>
                    <p className="mt-0.5 text-[14px] leading-relaxed text-[#141D1A]/68">
                      Saved privately in Neon Postgres. You can edit anytime.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="onb-btn-primary inline-flex min-h-[52px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#134E4A] px-6 text-[15.5px] font-semibold text-white shadow-sm hover:bg-[#0F3F3C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 sm:w-auto"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          className="h-4.5 w-4.5 animate-spin"
                          aria-hidden="true"
                        />
                        Saving workspace...
                      </>
                    ) : (
                      <>
                        Save business profile
                        <ArrowRight
                          className="onb-btn-arrow h-4.5 w-4.5"
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Right Column: Sticky Live Dashboard Blueprint Preview (Desktop) */}
              <div className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block xl:col-span-4">
                <WorkspacePreviewCard
                  profile={profile}
                  businessName={businessName}
                  industry={industry}
                  businessModel={businessModel}
                  currency={currency}
                  reportingCadence={reportingCadence}
                  monthlyRevenue={parsedRevenue}
                  monthlyExpenses={parsedExpenses}
                  targetMarginPct={parsedTargetMargin}
                  primaryGoal={primaryGoal}
                  documents={documents}
                  aiAnalysis={
                    latestJob?.resultPayload ??
                    savedWorkspace?.aiAnalysis ??
                    null
                  }
                  detailedSummary={detailedPreviewSummary}
                />
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
