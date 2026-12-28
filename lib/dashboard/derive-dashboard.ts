import {
  getCurrencySymbol,
  getIndustryOption,
  normalizeDetailedProfile,
  type CurrencyCode,
  type DataSourceDTO,
  type DetailedOnboardingProfile,
  type StarterKpi,
  type UserProfileDTO,
  type WorkspaceDTO,
} from "@/lib/onboarding/schema";
import type {
  CompletenessSummaryDTO,
  DashboardDisplayMode,
  DocumentDiagnosticsDTO,
  EnrichedAiAnalysisDTO,
  ExpenseBreakdownItemDTO,
  ExtractedMetricDTO,
  FinancialPeriodPointDTO,
  IngestionJobDTO,
  LockedMetricDTO,
  MetricConflictDTO,
  MetricSourceType,
  MetricUnitDTO,
  ResolvedConflictOverrideDTO,
  UnmappedItemDTO,
  UserMappedMetricDTO,
  VerificationWarningDTO,
  VerifiedMetricDTO,
} from "@/lib/onboarding/ai-types";
import {
  CANONICAL_METRIC_META,
  createEmptyMetricOverrides,
  formatMetricValueCompact,
  normalizeCanonicalKey,
  reconcileMetricsWithOverrides,
  validateCanonicalMetricValue,
} from "./accounting-engine";

export interface FinancialBarItem {
  id: string;
  label: string;
  shortLabel: string;
  value: number;
  shareOfRevenuePct: number | null;
  tone: "primary" | "warn" | "up" | "down" | "target";
  detail: string;
}

export interface AllocationSegment {
  label: string;
  value: number;
  detail: string;
}

export interface SalesChannelStream {
  id: string;
  name: string;
  value: number;
  sharePct: number;
  source: string;
}

export interface CashAndTargetSummary {
  cashOnHand: number | null;
  cashReserveMonths: number | null;
  runwayMonths: number | null;
  isDeficitBurn: boolean;
  monthlyRevenueTarget: number | null;
  revenueTargetPct: number | null;
  revenueGapToTarget: number | null;
  topProductName: string | null;
  topProductRevenue: number | null;
  topProductSharePct: number | null;
  hasAnyData: boolean;
}

export interface CustomerUnitEconomics {
  activeCustomers: number | null;
  newCustomersMonthly: number | null;
  monthlyOrders: number | null;
  repeatCustomerPct: number | null;
  avgOrderValue: number | null;
  aovSource: string | null;
  revenuePerCustomer: number | null;
  ordersPerCustomer: number | null;
  estimatedCac: number | null;
  hasAnyData: boolean;
}

export interface AdaptiveKpiTileItem {
  id: string;
  key: string;
  label: string;
  tip: string;
  tone: "hero" | "mint" | "sand" | "amber";
  value: number;
  displayValue: string;
  unit: MetricUnitDTO;
  sourceType: MetricSourceType;
  sourceReference: string;
  evidenceQuote: string | null;
  pageNumber: number | null;
  periodLabel: string | null;
  periodColumn: string | null;
  rawValue: string | null;
  formula: string | null;
  needsReview: boolean;
  isUnmappedSubstitution: boolean;
  unmappedItemId?: string;
  deltaValue?: number | null;
  deltaSuffix?: string;
  sublineText: string;
  moreLabel: string;
  targetView: "financials" | "insights" | "sources";
  canClearOverride: boolean;
}

export interface DerivedDashboardData {
  businessName: string;
  ownerName: string;
  ownerInitials: string;
  industryLabel: string;
  detectedBusinessType: string;
  currency: CurrencyCode;
  currencySymbol: string;
  reportingCadence: string;
  businessModel: string;
  teamSize: string | null;

  // 100% grounded financial figures (strictly user input, mapped, verified doc, or deterministic derived)
  monthlyRevenue: number | null;
  monthlyExpenses: number | null;
  monthlyProfit: number | null;
  netMarginPct: number | null;
  expenseRatioPct: number | null;
  targetMarginPct: number | null;
  targetProfit: number | null;
  marginGapPct: number | null;
  profitGapToTarget: number | null;
  hasRealRevenue: boolean;
  hasRealExpenses: boolean;
  hasRealFinancials: boolean;
  revenueSourceLabel: string;
  expensesSourceLabel: string;

  // Scores & narrative
  healthScore: number;
  healthHeadline: string;
  healthSummary: string;
  readinessScore: number;
  readinessCheckpoints: boolean[];

  // Adaptive PDF-to-KPI Architecture fields
  displayMode: DashboardDisplayMode;
  documentDiagnostics: DocumentDiagnosticsDTO | null;
  completeness: CompletenessSummaryDTO;
  verifiedMetrics: VerifiedMetricDTO[];
  metricsByKey: Record<string, VerifiedMetricDTO>;
  unmappedItems: UnmappedItemDTO[];
  lockedMetrics: LockedMetricDTO[];
  verificationWarnings: VerificationWarningDTO[];
  metricConflicts: MetricConflictDTO[];
  adaptiveKpiTiles: AdaptiveKpiTileItem[];
  overrideKeys: string[];

  // Grounded DISTINCT visual datasets (zero synthetic curves or estimated splits)
  detailedProfile: DetailedOnboardingProfile;
  periodSeries: FinancialPeriodPointDTO[];
  periodSeriesSource: "documents" | "onboarding" | "none";
  costPillarBars: FinancialBarItem[];
  financialBars: FinancialBarItem[];
  extractedCurrencyBars: FinancialBarItem[];
  expenseBreakdown: ExpenseBreakdownItemDTO[];
  allocationTitle: string;
  allocationTotal: number;
  allocationSegments: AllocationSegment[];
  salesChannelStreams: SalesChannelStream[];
  salesChannelTotal: number;
  cashAndTarget: CashAndTargetSummary;
  customerEconomics: CustomerUnitEconomics;

  // Structured AI & onboarding context
  extractedMetrics: ExtractedMetricDTO[];
  kpiDictionary: StarterKpi[];
  initialInsights: string[];
  missingDataQuestions: string[];
  documentCount: number;
  primaryGoal: string | null;
  businessStory: string | null;
  keyChallenges: string | null;
}

export function formatIntDeterministic(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  const absStr = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}${absStr}`;
}

export function formatMoneyShort(value: number, currency: CurrencyCode): string {
  const sym = getCurrencySymbol(currency);
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const spacer = currency === "IDR" || currency === "MYR" ? " " : "";

  if (abs === 0) {
    return `${sym}${spacer}0`;
  }
  if (abs >= 1_000_000_000) {
    return `${sign}${sym}${spacer}${(abs / 1_000_000_000).toFixed(2).replace(/\.00$/, "")}B`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${sym}${spacer}${(abs / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${sym}${spacer}${(abs / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return `${sign}${sym}${spacer}${formatIntDeterministic(abs)}`;
}

export function formatMoneyFull(value: number, currency: CurrencyCode): string {
  const sym = getCurrencySymbol(currency);
  const sign = value < 0 ? "-" : "";
  const spacer = currency === "IDR" || currency === "MYR" ? " " : "";
  return `${sign}${sym}${spacer}${formatIntDeterministic(Math.abs(value))}`;
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function getInitials(name: string): string {
  const cleaned = name.replace(/&/g, "").trim();
  if (!cleaned) return "JV";
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

const HAS_DOC_CITATION_MARKER_RE = /\.(?:pdf|csv|xlsx|xls)\b|\(\s*page\s+\d+/i;

function normalizeCitationFileToken(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\.(?:pdf|csv|xlsx|xls)\b/gi, " ")
    .replace(/[\s_.\-]+/g, " ")
    .trim();
}

export function isGuidedProfileCitation(sourceRef: string | null | undefined): boolean {
  const lower = (sourceRef ?? "").trim().toLowerCase();
  if (!lower) return true;
  if (HAS_DOC_CITATION_MARKER_RE.test(lower)) return false;
  return (
    lower.startsWith("onboarding") ||
    lower.startsWith("sum of onboarding") ||
    lower === "guided business profile" ||
    lower === "business workspace" ||
    lower === "business narrative" ||
    lower === "manual input" ||
    lower.startsWith("manual ") ||
    lower.startsWith("computed")
  );
}

export function isCitationBackedByActiveDocument(
  sourceRef: string | null | undefined,
  activeFileNamesLower: readonly string[]
): boolean {
  if (activeFileNamesLower.length === 0) return false;
  if (isGuidedProfileCitation(sourceRef)) return false;
  const lower = (sourceRef ?? "").trim().toLowerCase();
  if (!lower) return false;
  if (lower === "uploaded report" || lower === "uploaded document") {
    return true;
  }

  const normalizedRef = normalizeCitationFileToken(lower);
  for (const rawFileName of activeFileNamesLower) {
    const fileLower = rawFileName.trim().toLowerCase();
    if (!fileLower) continue;
    if (lower.includes(fileLower) || fileLower.includes(lower)) {
      return true;
    }
    const normalizedFileStem = normalizeCitationFileToken(fileLower);
    if (
      normalizedFileStem.length >= 3 &&
      (normalizedRef.includes(normalizedFileStem) ||
        normalizedFileStem.includes(normalizedRef))
    ) {
      return true;
    }
  }
  return false;
}

const CSV_FORMULA_TRIGGER_RE = /^[=+\-@\t\r]/;

export function sanitizeCsvCell(cell: string | number | null | undefined): string {
  if (cell === null || cell === undefined) return "";
  if (typeof cell === "number") {
    return Number.isFinite(cell) ? String(cell) : "";
  }
  let str = String(cell);
  if (CSV_FORMULA_TRIGGER_RE.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function serializeCsvRowsSafe(
  rows: ReadonlyArray<ReadonlyArray<string | number | null | undefined>>
): string {
  return rows
    .map((row) => row.map((cell) => sanitizeCsvCell(cell)).join(","))
    .join("\n");
}

export function resolveAuthoritativeUnmappedMapping(params: {
  metricKey: string;
  unmappedId: string;
  enriched: Pick<EnrichedAiAnalysisDTO, "unmappedItems"> | null | undefined;
  activeFileNamesLower: readonly string[];
}):
  | { ok: true; mapping: Omit<UserMappedMetricDTO, "updatedAt"> }
  | { ok: false; error: string } {
  const key = normalizeCanonicalKey(params.metricKey);
  const meta = CANONICAL_METRIC_META[key];
  if (!meta || meta.isDerivedOnly) {
    return { ok: false, error: "Select a valid target metric for mapping." };
  }

  const candidates = params.enriched?.unmappedItems ?? [];
  const item = candidates.find(
    (u) =>
      u.id === params.unmappedId &&
      (isGuidedProfileCitation(u.sourceReference) ||
        isCitationBackedByActiveDocument(u.sourceReference, params.activeFileNamesLower))
  );
  if (!item) {
    return {
      ok: false,
      error: "Unmapped document item was not found in your active analysis.",
    };
  }

  const canonicalValue = meta.isExpenseMagnitude ? Math.abs(item.value) : item.value;
  const validationError = validateCanonicalMetricValue(key, canonicalValue);
  if (validationError) {
    return { ok: false, error: validationError };
  }

  return {
    ok: true,
    mapping: {
      unmappedId: item.id,
      originalLabel: item.originalLabel,
      value: canonicalValue,
      rawValue: item.rawValue || String(canonicalValue),
      sourceReference: item.sourceReference,
      evidenceQuote: item.evidenceQuote ?? null,
      pageNumber: item.pageNumber ?? null,
      periodColumn: item.periodColumn ?? null,
    },
  };
}

export function resolveAuthoritativeConflictResolution(params: {
  metricKey: string;
  candidateValue: number;
  candidateSourceReference: string | null;
  enriched: Pick<EnrichedAiAnalysisDTO, "metricConflicts"> | null | undefined;
  activeFileNamesLower: readonly string[];
}):
  | { ok: true; resolution: Omit<ResolvedConflictOverrideDTO, "updatedAt"> }
  | { ok: false; error: string } {
  const key = normalizeCanonicalKey(params.metricKey);
  const meta = CANONICAL_METRIC_META[key];
  if (!meta || meta.isDerivedOnly) {
    return { ok: false, error: "Invalid metricKey for conflict resolution." };
  }

  const conflicts = params.enriched?.metricConflicts ?? [];
  const matchingConflicts = conflicts.filter(
    (c) => normalizeCanonicalKey(c.metricKey) === key
  );
  const activeCandidates = matchingConflicts.flatMap((c) =>
    c.candidates.filter(
      (cand) =>
        isGuidedProfileCitation(cand.sourceReference) ||
        isCitationBackedByActiveDocument(
          cand.sourceReference,
          params.activeFileNamesLower
        )
    )
  );

  const refLower = (params.candidateSourceReference ?? "").trim().toLowerCase();
  const valueMatches = activeCandidates.filter(
    (cand) =>
      Math.abs(cand.value - params.candidateValue) <=
      Math.max(0.01, Math.abs(cand.value) * 1e-6)
  );
  const matched =
    (refLower
      ? valueMatches.find(
          (cand) => cand.sourceReference.trim().toLowerCase() === refLower
        )
      : undefined) ?? valueMatches[0];

  if (!matched) {
    return {
      ok: false,
      error: "Selected conflict candidate was not found in your active analysis.",
    };
  }

  const canonicalValue = meta.isExpenseMagnitude
    ? Math.abs(matched.value)
    : matched.value;
  const validationError = validateCanonicalMetricValue(key, canonicalValue);
  if (validationError) {
    return { ok: false, error: validationError };
  }

  return {
    ok: true,
    resolution: {
      value: canonicalValue,
      sourceReference: matched.sourceReference,
      evidenceQuote: matched.evidenceQuote ?? null,
      pageNumber: matched.pageNumber ?? null,
      periodColumn: matched.periodColumn ?? null,
    },
  };
}

const VALID_CURRENCIES_SET = new Set<CurrencyCode>(["IDR", "USD", "SGD", "MYR", "EUR"]);

export function deriveDashboardData(params: {
  profile: UserProfileDTO;
  workspace: WorkspaceDTO;
  dataSources: DataSourceDTO[];
  latestJob: IngestionJobDTO | null;
}): DerivedDashboardData {
  const { profile, workspace, dataSources, latestJob } = params;
  const enriched: EnrichedAiAnalysisDTO | null =
    latestJob?.resultPayload ?? workspace.aiAnalysis ?? null;

  const activeFileNamesLower = dataSources
    .map((d) => (d.fileName ?? "").trim().toLowerCase())
    .filter(Boolean);

  const industryMeta = getIndustryOption(workspace.industry);
  const detailedProfile = normalizeDetailedProfile(workspace.detailedProfile);
  const cm = detailedProfile.customerMetrics;
  const overrides = detailedProfile.metricOverrides ?? createEmptyMetricOverrides();

  const overrideKeys = Array.from(
    new Set([
      ...Object.keys(overrides.manualValues ?? {}),
      ...Object.keys(overrides.mappedUnmappedItems ?? {}),
      ...Object.keys(overrides.resolvedConflicts ?? {}),
    ])
  );

  // Resolve display currency (use document currency when user uploaded a foreign-currency doc and entered no manual baseline)
  const docCurrencyRaw = enriched?.documentDiagnostics?.currency?.toUpperCase() ?? "";
  const effectiveCurrency: CurrencyCode =
    workspace.monthlyRevenue === null &&
    workspace.monthlyExpenses === null &&
    VALID_CURRENCIES_SET.has(docCurrencyRaw as CurrencyCode)
      ? (docCurrencyRaw as CurrencyCode)
      : workspace.currency;

  const aiPeriodSeries = (enriched?.analysis.periodSeries ?? []).filter((p) =>
    isCitationBackedByActiveDocument(p.sourceReference, activeFileNamesLower)
  );
  const aiExpenseBreakdown = (enriched?.analysis.expenseBreakdown ?? []).filter((e) =>
    isCitationBackedByActiveDocument(e.sourceReference, activeFileNamesLower)
  );
  const aiSalesChannels = (enriched?.analysis.salesChannels ?? []).filter((c) =>
    isCitationBackedByActiveDocument(c.sourceReference, activeFileNamesLower)
  );

  // Build onboarding itemized expense list strictly from what the user actually typed (preserving explicit 0 only when entered)
  const onboardingExpenseItems: ExpenseBreakdownItemDTO[] = [
    {
      category: "COGS & Materials",
      amount: detailedProfile.costBreakdown.cogs,
      sourceReference: "Onboarding cost breakdown",
    },
    {
      category: "Team & Payroll",
      amount: detailedProfile.costBreakdown.payroll,
      sourceReference: "Onboarding cost breakdown",
    },
    {
      category: "Marketing & Ads",
      amount: detailedProfile.costBreakdown.marketing,
      sourceReference: "Onboarding cost breakdown",
    },
    {
      category: "Operations & Rent",
      amount: detailedProfile.costBreakdown.operations,
      sourceReference: "Onboarding cost breakdown",
    },
  ]
    .filter((item): item is { category: string; amount: number; sourceReference: string } => item.amount !== null && item.amount >= 0);

  const expenseBreakdown: ExpenseBreakdownItemDTO[] =
    onboardingExpenseItems.length > 0 ? onboardingExpenseItems : aiExpenseBreakdown;

  // Build real multi-period series (user's explicit setup periods take priority over AI extractions)
  const onboardingPeriodSeries: FinancialPeriodPointDTO[] =
    detailedProfile.recentPeriods.map((p) => ({
      periodLabel: p.periodLabel,
      revenue: p.revenue,
      expenses: p.expenses,
      profit:
        p.revenue !== null && p.expenses !== null
          ? Math.round(p.revenue - p.expenses)
          : null,
      sourceReference: "Onboarding history",
    }));

  const useOnboardingPeriods =
    onboardingPeriodSeries.length >= 2 ||
    (onboardingPeriodSeries.length > 0 && aiPeriodSeries.length < 2);

  const periodSeries: FinancialPeriodPointDTO[] = useOnboardingPeriods
    ? onboardingPeriodSeries
    : aiPeriodSeries;

  const periodSeriesSource: "documents" | "onboarding" | "none" =
    periodSeries.length === 0
      ? "none"
      : useOnboardingPeriods
        ? "onboarding"
        : "documents";

  // 1. Collect verified document metrics (preferring Layer B `verifiedMetrics`, with backward-compatible fallback to `extractedMetrics`)
  const rawDocVerified: VerifiedMetricDTO[] =
    enriched?.verifiedMetrics && enriched.verifiedMetrics.length > 0
      ? enriched.verifiedMetrics.filter(
          (m) =>
            (m.sourceType === "deterministic_derived" && activeFileNamesLower.length > 0) ||
            isGuidedProfileCitation(m.sourceReference) ||
            isCitationBackedByActiveDocument(m.sourceReference, activeFileNamesLower)
        )
      : (enriched?.analysis.extractedMetrics ?? [])
          .filter(
            (m): m is ExtractedMetricDTO & { value: number } =>
              m.value !== null &&
              Number.isFinite(m.value) &&
              (isGuidedProfileCitation(m.sourceReference) ||
                isCitationBackedByActiveDocument(m.sourceReference, activeFileNamesLower))
          )
          .map((m) => ({
            key: normalizeCanonicalKey(m.key),
            label: m.label,
            value: m.value,
            rawValue: m.rawValue ?? null,
            displayValue: m.displayValue,
            unit: m.unit,
            sourceType: m.sourceType ?? (isGuidedProfileCitation(m.sourceReference) ? "manual_input" : "verified_document"),
            sourceReference: m.sourceReference,
            evidenceQuote: m.evidenceQuote ?? null,
            pageNumber: m.pageNumber ?? null,
            periodLabel: m.period,
            periodColumn: m.periodColumn ?? null,
            confidence: m.confidence,
            formula: m.formula ?? null,
            needsReview: false,
          }));

  const activeUnmappedItems: UnmappedItemDTO[] = (enriched?.unmappedItems ?? []).filter((u) =>
    isCitationBackedByActiveDocument(u.sourceReference, activeFileNamesLower)
  );

  // 2. Collect manual onboarding baseline inputs (strictly !== null so explicit 0 is preserved!)
  const manualBaseline: Partial<Record<string, { value: number; sourceReference: string }>> = {};

  const channelRevenueSum = detailedProfile.salesChannels.reduce(
    (sum, c) => sum + c.monthlyRevenue,
    0
  );
  const latestOnboardingRevPeriod = [...onboardingPeriodSeries]
    .reverse()
    .find((p) => p.revenue !== null);
  const latestOnboardingExpPeriod = [...onboardingPeriodSeries]
    .reverse()
    .find((p) => p.expenses !== null);

  if (workspace.monthlyRevenue !== null) {
    manualBaseline.revenue = {
      value: workspace.monthlyRevenue,
      sourceReference: "Onboarding baseline",
    };
  } else if (channelRevenueSum > 0) {
    manualBaseline.revenue = {
      value: Math.round(channelRevenueSum),
      sourceReference: "Sum of onboarding channels",
    };
  } else if (latestOnboardingRevPeriod?.revenue !== null && latestOnboardingRevPeriod?.revenue !== undefined) {
    manualBaseline.revenue = {
      value: Math.round(latestOnboardingRevPeriod.revenue),
      sourceReference: `Onboarding period (${latestOnboardingRevPeriod.periodLabel})`,
    };
  }

  if (workspace.monthlyExpenses !== null) {
    manualBaseline.total_expenses = {
      value: workspace.monthlyExpenses,
      sourceReference: "Onboarding baseline",
    };
  } else if (onboardingExpenseItems.length > 0) {
    manualBaseline.total_expenses = {
      value: Math.round(onboardingExpenseItems.reduce((s, i) => s + i.amount, 0)),
      sourceReference: "Sum of onboarding cost breakdown",
    };
  } else if (latestOnboardingExpPeriod?.expenses !== null && latestOnboardingExpPeriod?.expenses !== undefined) {
    manualBaseline.total_expenses = {
      value: Math.round(latestOnboardingExpPeriod.expenses),
      sourceReference: `Onboarding period (${latestOnboardingExpPeriod.periodLabel})`,
    };
  }

  if (detailedProfile.costBreakdown.cogs !== null) {
    manualBaseline.cogs = { value: detailedProfile.costBreakdown.cogs, sourceReference: "Onboarding cost breakdown" };
  }
  if (detailedProfile.costBreakdown.payroll !== null) {
    manualBaseline.payroll_expense = { value: detailedProfile.costBreakdown.payroll, sourceReference: "Onboarding cost breakdown" };
  }
  if (detailedProfile.costBreakdown.marketing !== null) {
    manualBaseline.marketing_expense = { value: detailedProfile.costBreakdown.marketing, sourceReference: "Onboarding cost breakdown" };
  }
  if (detailedProfile.cashOnHand !== null) {
    manualBaseline.cash_on_hand = { value: detailedProfile.cashOnHand, sourceReference: "Onboarding cash balance" };
  }
  if (detailedProfile.monthlyRevenueTarget !== null) {
    manualBaseline.revenue_target = { value: detailedProfile.monthlyRevenueTarget, sourceReference: "Onboarding target" };
  }
  if (cm.activeCustomers !== null) {
    manualBaseline.active_customers = { value: cm.activeCustomers, sourceReference: "Onboarding customer metrics" };
  }
  if (cm.newCustomersMonthly !== null) {
    manualBaseline.new_customers = { value: cm.newCustomersMonthly, sourceReference: "Onboarding customer metrics" };
  }
  if (cm.monthlyOrders !== null) {
    manualBaseline.orders_count = { value: cm.monthlyOrders, sourceReference: "Onboarding customer metrics" };
  }
  if (cm.avgOrderValue !== null) {
    manualBaseline.avg_order_value = { value: cm.avgOrderValue, sourceReference: "Onboarding customer metrics" };
  }
  if (cm.repeatCustomerPct !== null) {
    manualBaseline.repeat_customer_pct = { value: cm.repeatCustomerPct, sourceReference: "Onboarding customer metrics" };
  }

  const activeConflicts: MetricConflictDTO[] = (enriched?.metricConflicts ?? [])
    .map((c) => ({
      ...c,
      candidates: c.candidates.filter(
        (cand) =>
          isGuidedProfileCitation(cand.sourceReference) ||
          isCitationBackedByActiveDocument(cand.sourceReference, activeFileNamesLower)
      ),
    }))
    .filter((c) => c.candidates.length >= 2);

  // 3. Reconcile ALL sources strictly in priority order:
  //    manual_input > user_mapped_item > verified_document > deterministic_derived
  const reconciled = reconcileMetricsWithOverrides({
    currency: effectiveCurrency,
    detectedPeriod: enriched?.documentDiagnostics?.detectedPeriod ?? null,
    diagnostics: enriched?.documentDiagnostics ?? null,
    documentVerifiedMetrics: rawDocVerified,
    unmappedItems: activeUnmappedItems,
    backendWarnings: enriched?.verificationWarnings ?? [],
    backendConflicts: activeConflicts,
    backendLockedMetrics: enriched?.lockedMetrics ?? [],
    expenseBreakdown,
    manualBaseline,
    overrides,
    hasUploadedDocuments: dataSources.length > 0,
  });

  const m = reconciled.metricsByKey;

  const monthlyRevenue = m.revenue !== undefined ? m.revenue.value : null;
  const monthlyExpenses = m.total_expenses !== undefined ? m.total_expenses.value : null;
  const monthlyProfit = m.net_profit !== undefined ? m.net_profit.value : null;
  const revenueSourceLabel = m.revenue?.sourceReference ?? "Not provided yet";
  const expensesSourceLabel = m.total_expenses?.sourceReference ?? "Not provided yet";

  // Explicit 0 is VALID! Separate existence (`!== null`) from positive denominator guard (`> 0`)
  const hasRealRevenue = monthlyRevenue !== null;
  const hasPositiveRevenue = monthlyRevenue !== null && monthlyRevenue > 0;
  const hasRealExpenses = monthlyExpenses !== null;
  const hasRealFinancials =
    monthlyRevenue !== null ||
    monthlyExpenses !== null ||
    monthlyProfit !== null ||
    m.gross_profit !== undefined ||
    m.operating_profit !== undefined;

  const netMarginPct = m.net_margin_pct !== undefined ? m.net_margin_pct.value : null;
  const expenseRatioPct = m.expense_ratio_pct !== undefined ? m.expense_ratio_pct.value : null;

  const targetMarginPct =
    workspace.targetMarginPct !== null && workspace.targetMarginPct !== undefined
      ? workspace.targetMarginPct
      : null;

  const targetProfit =
    hasPositiveRevenue && monthlyRevenue !== null && targetMarginPct !== null
      ? Math.round((monthlyRevenue * targetMarginPct) / 100)
      : null;

  const marginGapPct =
    netMarginPct !== null && targetMarginPct !== null
      ? Math.round((netMarginPct - targetMarginPct) * 10) / 10
      : null;

  const profitGapToTarget =
    monthlyProfit !== null && targetProfit !== null ? monthlyProfit - targetProfit : null;

  // 4. Unified ExtractedMetrics list (drives Financials ledger & CSV export with full provenance)
  const extractedMetrics: ExtractedMetricDTO[] = reconciled.orderedMetrics.map((rec) => ({
    key: rec.key,
    label: rec.label,
    value: rec.value,
    displayValue: rec.displayValue,
    unit: rec.unit,
    period: rec.periodLabel ?? rec.periodColumn,
    sourceReference: rec.sourceReference,
    confidence: rec.confidence,
    sourceType: rec.sourceType,
    evidenceQuote: rec.evidenceQuote,
    pageNumber: rec.pageNumber,
    periodColumn: rec.periodColumn,
    rawValue: rec.rawValue,
    formula: rec.formula,
  }));

  // 5. Build Adaptive Top KPI Tiles (ZERO empty/dash tiles! Smart substitution with verified/unmapped metrics)
  const tileTones: readonly ("hero" | "mint" | "sand" | "amber")[] = [
    "hero",
    "mint",
    "sand",
    "amber",
  ];
  const adaptiveKpiTiles: AdaptiveKpiTileItem[] = [];
  const usedTileKeys = new Set<string>();

  const tilePriorityOrder = [
    "revenue",
    "net_profit",
    "net_margin_pct",
    "gross_margin_pct",
    "gross_profit",
    "operating_profit",
    "operating_margin_pct",
    "total_expenses",
    "cogs",
    "cogs_ratio_pct",
    "ebitda",
    "ebitda_margin_pct",
    "revenue_growth_pct",
    "cash_on_hand",
    "cash_reserve_months",
    "operating_cash_flow",
    "current_ratio",
    "debt_to_equity",
    "total_assets",
    "total_equity",
    "avg_order_value",
    "orders_count",
    "active_customers",
    "roas",
  ];

  for (const key of tilePriorityOrder) {
    if (adaptiveKpiTiles.length >= 4) break;
    const rec = m[key];
    if (!rec) continue;
    usedTileKeys.add(key);

    let deltaValue: number | null = null;
    let deltaSuffix = "%";
    let sublineText = rec.sourceReference;

    if (key === "revenue" && m.revenue_growth_pct !== undefined) {
      deltaValue = m.revenue_growth_pct.value;
      deltaSuffix = "% vs prior";
      sublineText = rec.periodColumn ? `Col: ${rec.periodColumn}` : rec.sourceReference;
    } else if (key === "net_profit" && netMarginPct !== null) {
      deltaValue = netMarginPct;
      deltaSuffix = "% margin";
      sublineText = rec.sourceReference;
    } else if (key === "net_margin_pct" && marginGapPct !== null && targetMarginPct !== null) {
      deltaValue = marginGapPct;
      deltaSuffix = " pt";
      sublineText = `vs ${targetMarginPct}% target`;
    } else if (key === "gross_profit" && m.gross_margin_pct !== undefined) {
      deltaValue = m.gross_margin_pct.value;
      deltaSuffix = "% gross";
    } else if (key === "operating_profit" && m.operating_margin_pct !== undefined) {
      deltaValue = m.operating_margin_pct.value;
      deltaSuffix = "% op. margin";
    } else if (rec.formula) {
      sublineText = rec.formula;
    }

    adaptiveKpiTiles.push({
      id: `tile-${rec.key}`,
      key: rec.key,
      label: rec.label,
      tip: rec.formula ? `${rec.label} = ${rec.formula}` : rec.sourceReference,
      tone: tileTones[adaptiveKpiTiles.length % tileTones.length],
      value: rec.value,
      displayValue: rec.displayValue,
      unit: rec.unit,
      sourceType: rec.sourceType,
      sourceReference: rec.sourceReference,
      evidenceQuote: rec.evidenceQuote,
      pageNumber: rec.pageNumber,
      periodLabel: rec.periodLabel,
      periodColumn: rec.periodColumn,
      rawValue: rec.rawValue,
      formula: rec.formula,
      needsReview: rec.needsReview,
      isUnmappedSubstitution: false,
      deltaValue,
      deltaSuffix,
      sublineText,
      moreLabel: rec.evidenceQuote ? "Inspect source quote" : "Open financial ledger",
      targetView: "financials",
      canClearOverride: overrideKeys.includes(rec.key),
    });
  }

  // Smart substitution: fill remaining top slots (up to 4) with verified unmapped items from the document
  if (adaptiveKpiTiles.length < 4 && reconciled.remainingUnmapped.length > 0) {
    for (const item of reconciled.remainingUnmapped) {
      if (adaptiveKpiTiles.length >= 4) break;
      adaptiveKpiTiles.push({
        id: `tile-unm-${item.id}`,
        key: item.id,
        label: item.originalLabel,
        tip: `Verified line item extracted from ${item.sourceReference}`,
        tone: tileTones[adaptiveKpiTiles.length % tileTones.length],
        value: item.value,
        displayValue: formatMetricValueCompact(item.value, item.unit, effectiveCurrency),
        unit: item.unit,
        sourceType: "verified_document",
        sourceReference: item.sourceReference,
        evidenceQuote: item.evidenceQuote,
        pageNumber: item.pageNumber,
        periodLabel: enriched?.documentDiagnostics?.detectedPeriod ?? null,
        periodColumn: item.periodColumn,
        rawValue: item.rawValue,
        formula: null,
        needsReview: false,
        isUnmappedSubstitution: true,
        unmappedItemId: item.id,
        sublineText: item.periodColumn
          ? `Doc item · ${item.periodColumn}`
          : "Verified document item",
        moreLabel: "Inspect evidence quote",
        targetView: "financials",
        canClearOverride: false,
      });
    }
  }

  // 6. Health & Readiness Scores (strictly derived from real verified coverage & margin)
  const cashOnHand = m.cash_on_hand !== undefined ? m.cash_on_hand.value : detailedProfile.cashOnHand;
  const monthlyRevenueTarget =
    m.revenue_target !== undefined ? m.revenue_target.value : detailedProfile.monthlyRevenueTarget;

  const activeCustomers =
    m.active_customers !== undefined ? m.active_customers.value : cm.activeCustomers;
  const newCustomersMonthly =
    m.new_customers !== undefined ? m.new_customers.value : cm.newCustomersMonthly;
  const monthlyOrders =
    m.orders_count !== undefined ? m.orders_count.value : cm.monthlyOrders;
  const repeatCustomerPct =
    m.repeat_customer_pct !== undefined ? m.repeat_customer_pct.value : cm.repeatCustomerPct;

  const hasCustomerInputs = Boolean(
    activeCustomers !== null ||
      newCustomersMonthly !== null ||
      monthlyOrders !== null ||
      m.avg_order_value !== undefined ||
      repeatCustomerPct !== null
  );
  const hasCashOrTargetInputs = Boolean(
    cashOnHand !== null || monthlyRevenueTarget !== null || detailedProfile.topProductName
  );

  const readinessCheckpoints: boolean[] = [
    Boolean(workspace.businessName && workspace.businessName !== "Untitled Business"),
    hasRealRevenue,
    hasRealExpenses,
    expenseBreakdown.length > 0 || m.cogs !== undefined,
    periodSeries.length >= 2 || Boolean(enriched?.documentDiagnostics?.hasComparisonPeriod),
    detailedProfile.salesChannels.length > 0 || aiSalesChannels.length > 0,
    hasCustomerInputs,
    hasCashOrTargetInputs || dataSources.length > 0 || Boolean(workspace.primaryGoal),
  ];
  const completedCheckpointCount = readinessCheckpoints.filter(Boolean).length;
  const computedReadiness = Math.round(
    (completedCheckpointCount / readinessCheckpoints.length) * 100
  );

  const readinessScore =
    reconciled.displayMode === "invalid_document"
      ? 0
      : Math.max(reconciled.completeness.coveragePct, computedReadiness);

  const benchmarkTarget = targetMarginPct ?? 20;
  const marginRatioScore =
    netMarginPct !== null
      ? Math.max(
          10,
          Math.min(100, Math.round((Math.max(0, netMarginPct) / Math.max(1, benchmarkTarget)) * 90))
        )
      : readinessScore;

  const healthScore =
    reconciled.displayMode === "invalid_document"
      ? 0
      : netMarginPct !== null
        ? Math.round(marginRatioScore * 0.55 + readinessScore * 0.45)
        : readinessScore;

  let healthHeadline = "Verified metrics ready for analysis";
  if (reconciled.displayMode === "invalid_document") {
    healthHeadline = "Uploaded document lacks financial data";
  } else if (netMarginPct !== null) {
    if (targetMarginPct !== null && netMarginPct >= targetMarginPct) {
      healthHeadline = "Net margin meets your target";
    } else if (targetMarginPct !== null && netMarginPct >= targetMarginPct * 0.7) {
      healthHeadline = "Positive margin, approaching target";
    } else if (netMarginPct > 0) {
      healthHeadline =
        targetMarginPct !== null
          ? "Profitable, margin below target"
          : "Operating profitably this period";
    } else if (netMarginPct === 0) {
      healthHeadline = "Break-even operating result";
    } else {
      healthHeadline = "Operating expenses exceed revenue";
    }
  } else if (m.gross_margin_pct !== undefined) {
    healthHeadline = `Gross margin verified at ${m.gross_margin_pct.value.toFixed(1)}%`;
  } else if (hasRealRevenue) {
    healthHeadline = "Revenue verified — add costs to unlock profit";
  } else if (reconciled.orderedMetrics.length > 0) {
    healthHeadline = `${reconciled.orderedMetrics.length} verified document metric(s) active`;
  }

  const healthSummary =
    enriched?.analysis.businessSummary ||
    workspace.businessStory ||
    `Configured for ${workspace.businessName} (${industryMeta.shortLabel}).`;

  // 7. Distinct Operating Cost Pillars & Core Financial Bars (preserving explicit 0!)
  const costPillarBars: FinancialBarItem[] = expenseBreakdown
    .filter((item) => item.amount >= 0)
    .slice(0, 6)
    .map((item, idx) => ({
      id: `cost-${idx}-${item.category.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
      label: item.category,
      shortLabel:
        item.category.length > 10
          ? item.category.split(/\s+/)[0].slice(0, 10)
          : item.category,
      value: Math.round(item.amount),
      shareOfRevenuePct:
        hasPositiveRevenue && monthlyRevenue !== null
          ? Math.round((item.amount / monthlyRevenue) * 1000) / 10
          : null,
      tone: idx === 0 ? "primary" : "warn",
      detail: item.sourceReference,
    }));

  if (costPillarBars.length === 0 && (m.cogs !== undefined || m.operating_expenses !== undefined)) {
    if (m.cogs !== undefined) {
      costPillarBars.push({
        id: "cost-cogs",
        label: "COGS",
        shortLabel: "COGS",
        value: Math.round(m.cogs.value),
        shareOfRevenuePct: m.cogs_ratio_pct?.value ?? null,
        tone: "primary",
        detail: m.cogs.sourceReference,
      });
    }
    if (m.operating_expenses !== undefined) {
      costPillarBars.push({
        id: "cost-opex",
        label: "Operating Expenses",
        shortLabel: "OpEx",
        value: Math.round(m.operating_expenses.value),
        shareOfRevenuePct:
          hasPositiveRevenue && monthlyRevenue !== null
            ? Math.round((m.operating_expenses.value / monthlyRevenue) * 1000) / 10
            : null,
        tone: "warn",
        detail: m.operating_expenses.sourceReference,
      });
    }
  }

  if (costPillarBars.length > 0 && monthlyProfit !== null) {
    costPillarBars.push({
      id: "cost-net-profit",
      label: monthlyProfit >= 0 ? "Net Profit" : "Net Deficit",
      shortLabel: monthlyProfit >= 0 ? "Profit" : "Deficit",
      value: monthlyProfit,
      shareOfRevenuePct: netMarginPct,
      tone: monthlyProfit >= 0 ? "up" : "down",
      detail:
        netMarginPct !== null
          ? `${netMarginPct.toFixed(1)}% net margin`
          : "Revenue minus expenses",
    });
  }

  const financialBars: FinancialBarItem[] = [];
  if (monthlyRevenue !== null) {
    financialBars.push({
      id: "revenue",
      label: "Revenue",
      shortLabel: "Revenue",
      value: monthlyRevenue,
      shareOfRevenuePct: hasPositiveRevenue ? 100 : null,
      tone: "primary",
      detail: revenueSourceLabel,
    });
  }
  if (m.gross_profit !== undefined && monthlyRevenue !== null) {
    financialBars.push({
      id: "gross_profit",
      label: "Gross Profit",
      shortLabel: "Gross",
      value: m.gross_profit.value,
      shareOfRevenuePct: m.gross_margin_pct?.value ?? null,
      tone: "up",
      detail: m.gross_profit.sourceReference,
    });
  }
  if (monthlyExpenses !== null) {
    financialBars.push({
      id: "expenses",
      label: "Total Expenses",
      shortLabel: "Expenses",
      value: monthlyExpenses,
      shareOfRevenuePct: expenseRatioPct,
      tone: "warn",
      detail: expensesSourceLabel,
    });
  }
  if (monthlyProfit !== null) {
    financialBars.push({
      id: "profit",
      label: monthlyProfit >= 0 ? "Net Profit" : "Net Deficit",
      shortLabel: monthlyProfit >= 0 ? "Profit" : "Deficit",
      value: monthlyProfit,
      shareOfRevenuePct: netMarginPct,
      tone: monthlyProfit >= 0 ? "up" : "down",
      detail:
        netMarginPct !== null
          ? `${netMarginPct.toFixed(1)}% of revenue`
          : m.net_profit?.sourceReference ?? "Computed profit",
    });
  }
  if (targetProfit !== null && targetMarginPct !== null) {
    financialBars.push({
      id: "target",
      label: `Target Profit (${targetMarginPct}%)`,
      shortLabel: "Target",
      value: targetProfit,
      shareOfRevenuePct: targetMarginPct,
      tone: "target",
      detail: `Goal at ${targetMarginPct}% net margin`,
    });
  }

  const extractedCurrencyBars: FinancialBarItem[] = [
    ...reconciled.orderedMetrics
      .filter((rec) => rec.unit === "currency" && rec.value !== 0)
      .map((rec, idx) => ({
        id: `${rec.key}-${idx}`,
        label: rec.label,
        shortLabel: rec.label.length > 12 ? `${rec.label.slice(0, 11)}…` : rec.label,
        value: rec.value,
        shareOfRevenuePct:
          hasPositiveRevenue && monthlyRevenue !== null
            ? Math.round((rec.value / monthlyRevenue) * 1000) / 10
            : null,
        tone: (idx === 0 ? "primary" : idx % 2 === 1 ? "warn" : "up") as FinancialBarItem["tone"],
        detail: rec.sourceReference,
      })),
    ...reconciled.remainingUnmapped
      .filter((u) => u.unit === "currency" && u.value !== 0)
      .map((u, idx) => ({
        id: `unm-${u.id}-${idx}`,
        label: u.originalLabel,
        shortLabel: u.originalLabel.length > 12 ? `${u.originalLabel.slice(0, 11)}…` : u.originalLabel,
        value: u.value,
        shareOfRevenuePct:
          hasPositiveRevenue && monthlyRevenue !== null
            ? Math.round((u.value / monthlyRevenue) * 1000) / 10
            : null,
        tone: "warn" as const,
        detail: u.sourceReference,
      })),
  ].slice(0, 8);

  // 8. Real Allocation Donut
  let allocationTitle = "Revenue split";
  let allocationSegments: AllocationSegment[] = [];

  if (expenseBreakdown.filter((e) => e.amount > 0).length > 0) {
    allocationTitle = "Cost & profit breakdown";
    const sortedCosts = [...expenseBreakdown]
      .filter((e) => e.amount > 0)
      .sort((a, b) => b.amount - a.amount);
    const itemizedSum = sortedCosts.reduce((sum, item) => sum + item.amount, 0);
    const unallocatedExpenses =
      monthlyExpenses !== null && monthlyExpenses > itemizedSum
        ? Math.round(monthlyExpenses - itemizedSum)
        : 0;
    const topCosts = sortedCosts.slice(0, 3);
    const otherSum =
      sortedCosts.slice(3).reduce((sum, item) => sum + item.amount, 0) + unallocatedExpenses;

    allocationSegments = topCosts.map((c) => ({
      label: c.category,
      value: Math.round(c.amount),
      detail: c.sourceReference,
    }));
    if (otherSum > 0) {
      allocationSegments.push({
        label: "Other expenses",
        value: Math.round(otherSum),
        detail:
          unallocatedExpenses > 0
            ? "Remaining operating expenses"
            : `${sortedCosts.length - 3} additional categories`,
      });
    }
    if (monthlyProfit !== null && monthlyProfit > 0) {
      allocationSegments.push({
        label: "Net profit",
        value: monthlyProfit,
        detail:
          netMarginPct !== null ? `${netMarginPct.toFixed(1)}% net margin` : "Retained profit",
      });
    }
  } else if (m.cogs !== undefined && m.operating_expenses !== undefined && m.cogs.value + m.operating_expenses.value > 0) {
    allocationTitle = "P&L cost structure";
    if (m.cogs.value > 0) {
      allocationSegments.push({ label: "COGS", value: Math.round(m.cogs.value), detail: m.cogs.sourceReference });
    }
    if (m.operating_expenses.value > 0) {
      allocationSegments.push({
        label: "Operating expenses",
        value: Math.round(m.operating_expenses.value),
        detail: m.operating_expenses.sourceReference,
      });
    }
    if (monthlyProfit !== null && monthlyProfit > 0) {
      allocationSegments.push({
        label: "Net profit",
        value: Math.round(monthlyProfit),
        detail: netMarginPct !== null ? `${netMarginPct.toFixed(1)}% net margin` : "Net profit",
      });
    }
  } else if (
    hasPositiveRevenue &&
    monthlyRevenue !== null &&
    monthlyExpenses !== null &&
    monthlyProfit !== null
  ) {
    if (monthlyProfit >= 0) {
      allocationTitle = "Revenue split";
      allocationSegments = [
        {
          label: "Total expenses",
          value: monthlyExpenses,
          detail:
            expenseRatioPct !== null
              ? `${expenseRatioPct.toFixed(1)}% of revenue`
              : expensesSourceLabel,
        },
        {
          label: "Net profit",
          value: monthlyProfit,
          detail:
            netMarginPct !== null ? `${netMarginPct.toFixed(1)}% net margin` : "Revenue minus expenses",
        },
      ].filter((s) => s.value > 0);
    } else {
      allocationTitle = "Expense coverage";
      allocationSegments = [
        { label: "Revenue covered", value: monthlyRevenue, detail: revenueSourceLabel },
        { label: "Operating deficit", value: Math.abs(monthlyProfit), detail: "Expenses above revenue" },
      ].filter((s) => s.value > 0);
    }
  } else if (m.total_liabilities !== undefined && m.total_equity !== undefined && (m.total_liabilities.value > 0 || m.total_equity.value > 0)) {
    allocationTitle = "Capital structure";
    if (m.total_liabilities.value > 0) {
      allocationSegments.push({
        label: "Total Liabilities",
        value: Math.round(m.total_liabilities.value),
        detail: m.total_liabilities.sourceReference,
      });
    }
    if (m.total_equity.value > 0) {
      allocationSegments.push({
        label: "Total Equity",
        value: Math.round(m.total_equity.value),
        detail: m.total_equity.sourceReference,
      });
    }
  } else if (extractedCurrencyBars.filter((b) => b.value > 0).length >= 2) {
    allocationTitle = "Verified currency items";
    allocationSegments = extractedCurrencyBars
      .filter((b) => b.value > 0)
      .slice(0, 4)
      .map((b) => ({
        label: b.label,
        value: b.value,
        detail: b.detail,
      }));
  }

  const allocationTotal = allocationSegments.reduce((sum, s) => sum + s.value, 0);

  // 9. Sales Channel Streams (onboarding channels OR verified document channels)
  const rawChannelSource =
    detailedProfile.salesChannels.length > 0
      ? detailedProfile.salesChannels.map((c) => ({
          name: c.name,
          value: c.monthlyRevenue,
          source: "Onboarding sales channel",
        }))
      : aiSalesChannels.map((c) => ({
          name: c.channelName,
          value: c.revenue,
          source: c.sourceReference,
        }));

  const salesChannelTotal = rawChannelSource.reduce((sum, c) => sum + c.value, 0);
  const channelDenominator = salesChannelTotal > 0 ? salesChannelTotal : monthlyRevenue ?? 0;

  const salesChannelStreams: SalesChannelStream[] = rawChannelSource.map((ch, idx) => ({
    id: `channel-${idx}-${ch.name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
    name: ch.name,
    value: Math.round(ch.value),
    sharePct:
      channelDenominator > 0
        ? Math.round((ch.value / channelDenominator) * 1000) / 10
        : 0,
    source: ch.source,
  }));

  // 10. Cash Reserve & Revenue Target (unified from onboarding + verified document metrics)
  const isDeficitBurn = monthlyProfit !== null && monthlyProfit < 0;
  const cashReserveMonths =
    m.cash_reserve_months !== undefined
      ? Math.round(m.cash_reserve_months.value * 10) / 10
      : cashOnHand !== null && monthlyExpenses !== null && monthlyExpenses > 0
        ? Math.round((cashOnHand / monthlyExpenses) * 10) / 10
        : null;
  const runwayMonths =
    cashOnHand !== null && isDeficitBurn && monthlyProfit !== null
      ? Math.round((cashOnHand / Math.abs(monthlyProfit)) * 10) / 10
      : cashReserveMonths;

  const revenueTargetPct =
    hasRealRevenue &&
    monthlyRevenue !== null &&
    monthlyRevenueTarget !== null &&
    monthlyRevenueTarget > 0
      ? Math.round((monthlyRevenue / monthlyRevenueTarget) * 1000) / 10
      : null;
  const revenueGapToTarget =
    hasRealRevenue && monthlyRevenue !== null && monthlyRevenueTarget !== null
      ? Math.round(monthlyRevenue - monthlyRevenueTarget)
      : null;

  const topProductName = detailedProfile.topProductName;
  const topProductRevenue = detailedProfile.topProductRevenue;
  const topProductSharePct =
    hasPositiveRevenue &&
    monthlyRevenue !== null &&
    topProductRevenue !== null &&
    topProductRevenue >= 0
      ? Math.round((topProductRevenue / monthlyRevenue) * 1000) / 10
      : null;

  const cashAndTarget: CashAndTargetSummary = {
    cashOnHand,
    cashReserveMonths,
    runwayMonths,
    isDeficitBurn,
    monthlyRevenueTarget,
    revenueTargetPct,
    revenueGapToTarget,
    topProductName,
    topProductRevenue,
    topProductSharePct,
    hasAnyData: Boolean(
      cashOnHand !== null ||
        monthlyRevenueTarget !== null ||
        topProductName ||
        topProductRevenue !== null
    ),
  };

  // 11. Customer & Unit Economics (unified from onboarding + verified document metrics)
  const resolvedAov = m.avg_order_value !== undefined ? m.avg_order_value.value : cm.avgOrderValue;
  const aovSource = m.avg_order_value?.sourceReference ?? (cm.avgOrderValue !== null ? "Onboarding input" : null);
  const revenuePerCustomer =
    m.revenue_per_customer !== undefined ? m.revenue_per_customer.value : null;
  const ordersPerCustomer =
    monthlyOrders !== null && activeCustomers !== null && activeCustomers > 0
      ? Math.round((monthlyOrders / activeCustomers) * 10) / 10
      : null;
  const estimatedCac = m.cac !== undefined ? m.cac.value : null;

  const customerEconomics: CustomerUnitEconomics = {
    activeCustomers,
    newCustomersMonthly,
    monthlyOrders,
    repeatCustomerPct,
    avgOrderValue: resolvedAov,
    aovSource,
    revenuePerCustomer,
    ordersPerCustomer,
    estimatedCac,
    hasAnyData: Boolean(
      activeCustomers !== null ||
        newCustomersMonthly !== null ||
        monthlyOrders !== null ||
        resolvedAov !== null ||
        repeatCustomerPct !== null ||
        estimatedCac !== null
    ),
  };

  // 12. KPI Dictionary
  const kpiDictionary: StarterKpi[] =
    enriched?.analysis.recommendedKpis && enriched.analysis.recommendedKpis.length > 0
      ? enriched.analysis.recommendedKpis
      : workspace.kpiDictionary.length > 0
        ? workspace.kpiDictionary
        : [...industryMeta.starterKpis];

  const ownerName = profile.fullName || profile.email.split("@")[0] || "Owner";

  return {
    businessName: workspace.businessName,
    ownerName,
    ownerInitials: getInitials(ownerName),
    industryLabel: industryMeta.label,
    detectedBusinessType: enriched?.analysis.detectedBusinessType || industryMeta.shortLabel,
    currency: effectiveCurrency,
    currencySymbol: getCurrencySymbol(effectiveCurrency),
    reportingCadence: workspace.reportingCadence,
    businessModel: workspace.businessModel,
    teamSize: workspace.teamSize,
    monthlyRevenue,
    monthlyExpenses,
    monthlyProfit,
    netMarginPct,
    expenseRatioPct,
    targetMarginPct,
    targetProfit,
    marginGapPct,
    profitGapToTarget,
    hasRealRevenue,
    hasRealExpenses,
    hasRealFinancials,
    revenueSourceLabel,
    expensesSourceLabel,
    healthScore,
    healthHeadline,
    healthSummary,
    readinessScore,
    readinessCheckpoints,
    displayMode: reconciled.displayMode,
    documentDiagnostics: enriched?.documentDiagnostics ?? null,
    completeness: reconciled.completeness,
    verifiedMetrics: reconciled.orderedMetrics,
    metricsByKey: reconciled.metricsByKey,
    unmappedItems: reconciled.remainingUnmapped,
    lockedMetrics: reconciled.lockedMetrics,
    verificationWarnings: reconciled.warnings,
    metricConflicts: reconciled.unresolvedConflicts,
    adaptiveKpiTiles,
    overrideKeys,
    detailedProfile,
    periodSeries,
    periodSeriesSource,
    costPillarBars,
    financialBars,
    extractedCurrencyBars,
    expenseBreakdown,
    allocationTitle,
    allocationTotal,
    allocationSegments,
    salesChannelStreams,
    salesChannelTotal,
    cashAndTarget,
    customerEconomics,
    extractedMetrics,
    kpiDictionary,
    initialInsights: enriched?.analysis.initialInsights ?? [],
    missingDataQuestions: enriched?.analysis.missingDataQuestions ?? [],
    documentCount: dataSources.length,
    primaryGoal: workspace.primaryGoal,
    businessStory: workspace.businessStory,
    keyChallenges: workspace.keyChallenges,
  };
}
