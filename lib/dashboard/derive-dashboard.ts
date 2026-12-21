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
  EnrichedAiAnalysisDTO,
  ExpenseBreakdownItemDTO,
  ExtractedMetricDTO,
  FinancialPeriodPointDTO,
  IngestionJobDTO,
} from "@/lib/onboarding/ai-types";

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

  // 100% grounded financial figures (strictly user input or AI-extracted — null when not provided)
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

function findMetricMatch(
  metrics: ExtractedMetricDTO[],
  patterns: RegExp[]
): ExtractedMetricDTO | null {
  for (const rx of patterns) {
    const match = metrics.find(
      (m) =>
        m.value !== null &&
        Number.isFinite(m.value) &&
        (rx.test(m.key.toLowerCase()) || rx.test(m.label.toLowerCase()))
    );
    if (match) return match;
  }
  return null;
}

export function deriveDashboardData(params: {
  profile: UserProfileDTO;
  workspace: WorkspaceDTO;
  dataSources: DataSourceDTO[];
  latestJob: IngestionJobDTO | null;
}): DerivedDashboardData {
  const { profile, workspace, dataSources, latestJob } = params;
  const enriched: EnrichedAiAnalysisDTO | null =
    latestJob?.resultPayload ?? workspace.aiAnalysis ?? null;

  const industryMeta = getIndustryOption(workspace.industry);
  const detailedProfile = normalizeDetailedProfile(workspace.detailedProfile);
  const extractedMetrics = enriched?.analysis.extractedMetrics ?? [];
  const aiPeriodSeries = enriched?.analysis.periodSeries ?? [];
  const aiExpenseBreakdown = enriched?.analysis.expenseBreakdown ?? [];
  const baseline = enriched?.computedBaseline ?? null;

  // Build onboarding itemized expense list strictly from what the user actually typed
  const onboardingExpenseItems: ExpenseBreakdownItemDTO[] = [
    {
      category: "COGS & Materials",
      amount: detailedProfile.costBreakdown.cogs ?? 0,
      sourceReference: "Onboarding cost breakdown",
    },
    {
      category: "Team & Payroll",
      amount: detailedProfile.costBreakdown.payroll ?? 0,
      sourceReference: "Onboarding cost breakdown",
    },
    {
      category: "Marketing & Ads",
      amount: detailedProfile.costBreakdown.marketing ?? 0,
      sourceReference: "Onboarding cost breakdown",
    },
    {
      category: "Operations & Rent",
      amount: detailedProfile.costBreakdown.operations ?? 0,
      sourceReference: "Onboarding cost breakdown",
    },
  ].filter((item) => item.amount > 0);

  // Prefer AI-extracted document breakdown when present, otherwise exact user onboarding cost breakdown
  const expenseBreakdown: ExpenseBreakdownItemDTO[] =
    aiExpenseBreakdown.length > 0 ? aiExpenseBreakdown : onboardingExpenseItems;

  // Build real multi-period series (prefer uploaded multi-period statements, else exact user onboarding 3-month history)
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

  const periodSeries: FinancialPeriodPointDTO[] =
    aiPeriodSeries.length >= 2
      ? aiPeriodSeries
      : onboardingPeriodSeries.length >= 2
        ? onboardingPeriodSeries
        : aiPeriodSeries.length > 0
          ? aiPeriodSeries
          : onboardingPeriodSeries;

  const periodSeriesSource: "documents" | "onboarding" | "none" =
    aiPeriodSeries.length >= 2
      ? "documents"
      : onboardingPeriodSeries.length >= 2
        ? "onboarding"
        : aiPeriodSeries.length > 0
          ? "documents"
          : onboardingPeriodSeries.length > 0
            ? "onboarding"
            : "none";

  // 1. Resolve exact financial figures strictly from onboarding inputs or AI-extracted docs
  const extractedRevMatch = findMetricMatch(extractedMetrics, [
    /total_?gross_?revenue|gross_?revenue|total_?revenue|monthly_?revenue|net_?sales|gmv|mrr|revenue|omzet|pendapatan/,
  ]);
  const extractedExpMatch = findMetricMatch(extractedMetrics, [
    /total_?operating_?expenses|total_?expenses|monthly_?expenses|operating_?expenses|opex|total_?cost|beban|pengeluaran/,
  ]);
  const extractedProfitMatch = findMetricMatch(extractedMetrics, [
    /net_?operating_?profit|net_?profit|operating_?profit|monthly_?profit|laba_?bersih|profit/,
  ]);

  const channelRevenueSum = detailedProfile.salesChannels.reduce(
    (sum, c) => sum + c.monthlyRevenue,
    0
  );

  let monthlyRevenue: number | null = null;
  let revenueSourceLabel = "Not provided yet";
  if (workspace.monthlyRevenue !== null && workspace.monthlyRevenue > 0) {
    monthlyRevenue = workspace.monthlyRevenue;
    revenueSourceLabel = "Onboarding baseline";
  } else if (baseline?.monthlyRevenue !== null && baseline?.monthlyRevenue !== undefined && baseline.monthlyRevenue > 0) {
    monthlyRevenue = baseline.monthlyRevenue;
    revenueSourceLabel = "Computed from workspace";
  } else if (extractedRevMatch?.value !== null && extractedRevMatch?.value !== undefined && extractedRevMatch.value > 0) {
    monthlyRevenue = extractedRevMatch.value;
    revenueSourceLabel = extractedRevMatch.sourceReference;
  } else if (channelRevenueSum > 0) {
    monthlyRevenue = Math.round(channelRevenueSum);
    revenueSourceLabel = "Sum of onboarding channels";
  }

  let monthlyExpenses: number | null = null;
  let expensesSourceLabel = "Not provided yet";
  if (workspace.monthlyExpenses !== null && workspace.monthlyExpenses >= 0) {
    monthlyExpenses = workspace.monthlyExpenses;
    expensesSourceLabel = "Onboarding baseline";
  } else if (baseline?.monthlyExpenses !== null && baseline?.monthlyExpenses !== undefined && baseline.monthlyExpenses >= 0) {
    monthlyExpenses = baseline.monthlyExpenses;
    expensesSourceLabel = "Computed from workspace";
  } else if (extractedExpMatch?.value !== null && extractedExpMatch?.value !== undefined && extractedExpMatch.value >= 0) {
    monthlyExpenses = extractedExpMatch.value;
    expensesSourceLabel = extractedExpMatch.sourceReference;
  } else if (expenseBreakdown.length > 0) {
    monthlyExpenses = Math.round(
      expenseBreakdown.reduce((sum, item) => sum + item.amount, 0)
    );
    expensesSourceLabel =
      aiExpenseBreakdown.length > 0
        ? "Sum of extracted expense items"
        : "Sum of onboarding cost breakdown";
  }

  const hasRealRevenue = monthlyRevenue !== null && monthlyRevenue > 0;
  const hasRealExpenses = monthlyExpenses !== null && monthlyExpenses >= 0;

  let monthlyProfit: number | null = null;
  if (hasRealRevenue && hasRealExpenses && monthlyRevenue !== null && monthlyExpenses !== null) {
    monthlyProfit = Math.round(monthlyRevenue - monthlyExpenses);
  } else if (
    extractedProfitMatch?.value !== null &&
    extractedProfitMatch?.value !== undefined
  ) {
    monthlyProfit = Math.round(extractedProfitMatch.value);
  }

  const hasRealFinancials = hasRealRevenue || hasRealExpenses || monthlyProfit !== null;

  const netMarginPct =
    hasRealRevenue && monthlyRevenue !== null && monthlyProfit !== null
      ? Math.round((monthlyProfit / monthlyRevenue) * 1000) / 10
      : null;

  const expenseRatioPct =
    hasRealRevenue && monthlyRevenue !== null && monthlyExpenses !== null
      ? Math.round((monthlyExpenses / monthlyRevenue) * 1000) / 10
      : null;

  const targetMarginPct =
    workspace.targetMarginPct !== null && workspace.targetMarginPct !== undefined
      ? workspace.targetMarginPct
      : null;

  const targetProfit =
    hasRealRevenue && monthlyRevenue !== null && targetMarginPct !== null
      ? Math.round((monthlyRevenue * targetMarginPct) / 100)
      : null;

  const marginGapPct =
    netMarginPct !== null && targetMarginPct !== null
      ? Math.round((netMarginPct - targetMarginPct) * 10) / 10
      : null;

  const profitGapToTarget =
    monthlyProfit !== null && targetProfit !== null
      ? monthlyProfit - targetProfit
      : null;

  // 2. Transparent Health & Readiness Score (derived strictly from actual completed inputs & real margin)
  const cm = detailedProfile.customerMetrics;
  const hasCustomerInputs = Boolean(
    cm.activeCustomers !== null ||
      cm.newCustomersMonthly !== null ||
      cm.monthlyOrders !== null ||
      cm.avgOrderValue !== null ||
      cm.repeatCustomerPct !== null
  );
  const hasCashOrTargetInputs = Boolean(
    detailedProfile.cashOnHand !== null ||
      detailedProfile.monthlyRevenueTarget !== null ||
      detailedProfile.topProductName
  );

  // 8 deterministic completion checkpoints (each maps 1-to-1 to the AI Readiness Equaliser bars)
  const readinessCheckpoints: boolean[] = [
    Boolean(workspace.businessName && workspace.businessName !== "Untitled Business"),
    hasRealRevenue,
    hasRealExpenses,
    expenseBreakdown.length > 0,
    periodSeries.length >= 2,
    detailedProfile.salesChannels.length > 0,
    hasCustomerInputs,
    hasCashOrTargetInputs || dataSources.length > 0 || Boolean(workspace.primaryGoal),
  ];
  const completedCheckpointCount = readinessCheckpoints.filter(Boolean).length;
  const computedReadiness = Math.round((completedCheckpointCount / readinessCheckpoints.length) * 100);

  const readinessScore =
    enriched?.analysis.readinessScore !== undefined
      ? Math.max(enriched.analysis.readinessScore, computedReadiness)
      : computedReadiness;

  const benchmarkTarget = targetMarginPct ?? 20;
  const marginRatioScore =
    netMarginPct !== null
      ? Math.max(
          10,
          Math.min(100, Math.round((Math.max(0, netMarginPct) / Math.max(1, benchmarkTarget)) * 90))
        )
      : readinessScore;

  const healthScore =
    netMarginPct !== null
      ? Math.round(marginRatioScore * 0.55 + readinessScore * 0.45)
      : readinessScore;

  let healthHeadline = "Workspace ready for financial data";
  if (netMarginPct !== null) {
    if (targetMarginPct !== null && netMarginPct >= targetMarginPct) {
      healthHeadline = "Net margin meets your target";
    } else if (targetMarginPct !== null && netMarginPct >= targetMarginPct * 0.7) {
      healthHeadline = "Positive margin, approaching target";
    } else if (netMarginPct > 0) {
      healthHeadline =
        targetMarginPct !== null
          ? "Profitable, margin below target"
          : "Operating profitably this period";
    } else {
      healthHeadline = "Operating expenses exceed revenue";
    }
  } else if (hasRealRevenue) {
    healthHeadline = "Revenue recorded, expenses needed for margin";
  } else if (dataSources.length > 0) {
    healthHeadline = "Documents attached, ready for AI extraction";
  }

  const healthSummary =
    enriched?.analysis.businessSummary ||
    workspace.businessStory ||
    `Configured for ${workspace.businessName} (${industryMeta.shortLabel}). Add your revenue and expenses or upload a financial report so Jovix can compute margin and cost diagnostics.`;

  // 3a. Distinct Operating Cost Pillars for Boxy Bar Chart (strictly real itemized costs + profit)
  const costPillarBars: FinancialBarItem[] = expenseBreakdown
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
        hasRealRevenue && monthlyRevenue !== null
          ? Math.round((item.amount / monthlyRevenue) * 1000) / 10
          : null,
      tone: idx === 0 ? "primary" : "warn",
      detail: item.sourceReference,
    }));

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

  // 3b. Real Core Financial Bars (strictly user's actual numbers — zero invented months)
  const financialBars: FinancialBarItem[] = [];
  if (hasRealRevenue && monthlyRevenue !== null) {
    financialBars.push({
      id: "revenue",
      label: "Revenue",
      shortLabel: "Revenue",
      value: monthlyRevenue,
      shareOfRevenuePct: 100,
      tone: "primary",
      detail: revenueSourceLabel,
    });
  }
  if (hasRealExpenses && monthlyExpenses !== null) {
    financialBars.push({
      id: "expenses",
      label: "Expenses",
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
          : "Extracted profit",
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

  // Real currency figures extracted by AI from uploaded files (for deep financial inspection)
  const extractedCurrencyBars: FinancialBarItem[] = extractedMetrics
    .filter(
      (m): m is ExtractedMetricDTO & { value: number } =>
        m.unit === "currency" && m.value !== null && Number.isFinite(m.value) && m.value > 0
    )
    .slice(0, 8)
    .map((m, idx) => ({
      id: `${m.key}-${idx}`,
      label: m.label,
      shortLabel: m.label.length > 12 ? `${m.label.slice(0, 11)}…` : m.label,
      value: m.value,
      shareOfRevenuePct:
        hasRealRevenue && monthlyRevenue !== null
          ? Math.round((m.value / monthlyRevenue) * 1000) / 10
          : null,
      tone: idx === 0 ? "primary" : idx % 2 === 1 ? "warn" : "up",
      detail: m.sourceReference,
    }));

  // 4. Real Allocation Donut (ZERO fake 42% estimated splits!)
  let allocationTitle = "Revenue split";
  let allocationSegments: AllocationSegment[] = [];

  if (expenseBreakdown.length > 0) {
    allocationTitle = "Cost & profit breakdown";
    const sortedCosts = [...expenseBreakdown].sort((a, b) => b.amount - a.amount);
    const topCosts = sortedCosts.slice(0, 3);
    const otherSum = sortedCosts
      .slice(3)
      .reduce((sum, item) => sum + item.amount, 0);

    allocationSegments = topCosts.map((c) => ({
      label: c.category,
      value: Math.round(c.amount),
      detail: c.sourceReference,
    }));
    if (otherSum > 0) {
      allocationSegments.push({
        label: "Other expenses",
        value: Math.round(otherSum),
        detail: `${sortedCosts.length - 3} additional categories`,
      });
    }
    if (monthlyProfit !== null && monthlyProfit > 0) {
      allocationSegments.push({
        label: "Net profit",
        value: monthlyProfit,
        detail:
          netMarginPct !== null
            ? `${netMarginPct.toFixed(1)}% net margin`
            : "Retained operating profit",
      });
    }
  } else if (
    hasRealRevenue &&
    hasRealExpenses &&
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
            netMarginPct !== null
              ? `${netMarginPct.toFixed(1)}% net margin`
              : "Revenue minus expenses",
        },
      ].filter((s) => s.value > 0);
    } else {
      allocationTitle = "Expense coverage";
      allocationSegments = [
        {
          label: "Revenue covered",
          value: monthlyRevenue,
          detail: revenueSourceLabel,
        },
        {
          label: "Operating deficit",
          value: Math.abs(monthlyProfit),
          detail: "Expenses above monthly revenue",
        },
      ].filter((s) => s.value > 0);
    }
  } else if (extractedCurrencyBars.length >= 2) {
    allocationTitle = "Extracted currency items";
    allocationSegments = extractedCurrencyBars.slice(0, 4).map((b) => ({
      label: b.label,
      value: b.value,
      detail: b.detail,
    }));
  }

  const allocationTotal = allocationSegments.reduce((sum, s) => sum + s.value, 0);

  // 4b. Real Sales Channel Streams for Neural Impulse Beam Hub (100% user onboarding channels)
  const salesChannelTotal = detailedProfile.salesChannels.reduce(
    (sum, c) => sum + c.monthlyRevenue,
    0
  );
  const channelDenominator =
    salesChannelTotal > 0 ? salesChannelTotal : monthlyRevenue ?? 0;

  const salesChannelStreams: SalesChannelStream[] = detailedProfile.salesChannels.map(
    (ch, idx) => ({
      id: `channel-${idx}-${ch.name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
      name: ch.name,
      value: Math.round(ch.monthlyRevenue),
      sharePct:
        channelDenominator > 0
          ? Math.round((ch.monthlyRevenue / channelDenominator) * 1000) / 10
          : 0,
      source: "Onboarding sales channel",
    })
  );

  // 4c. Real Cash Position, Operating Reserve / Runway & Revenue Target Tracker
  const cashOnHand = detailedProfile.cashOnHand;
  const isDeficitBurn = monthlyProfit !== null && monthlyProfit < 0;
  const cashReserveMonths =
    cashOnHand !== null && monthlyExpenses !== null && monthlyExpenses > 0
      ? Math.round((cashOnHand / monthlyExpenses) * 10) / 10
      : null;
  const runwayMonths =
    cashOnHand !== null && isDeficitBurn && monthlyProfit !== null
      ? Math.round((cashOnHand / Math.abs(monthlyProfit)) * 10) / 10
      : cashReserveMonths;

  const monthlyRevenueTarget = detailedProfile.monthlyRevenueTarget;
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
    hasRealRevenue &&
    monthlyRevenue !== null &&
    topProductRevenue !== null &&
    topProductRevenue > 0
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

  // 4d. Real Customer & Unit Economics (strictly deterministic math from user's own numbers)
  let resolvedAov: number | null = cm.avgOrderValue;
  let aovSource: string | null =
    cm.avgOrderValue !== null ? "Onboarding input" : null;
  if (
    resolvedAov === null &&
    hasRealRevenue &&
    monthlyRevenue !== null &&
    cm.monthlyOrders !== null &&
    cm.monthlyOrders > 0
  ) {
    resolvedAov = Math.round(monthlyRevenue / cm.monthlyOrders);
    aovSource = "Computed (Revenue ÷ Orders)";
  }

  const revenuePerCustomer =
    hasRealRevenue &&
    monthlyRevenue !== null &&
    cm.activeCustomers !== null &&
    cm.activeCustomers > 0
      ? Math.round(monthlyRevenue / cm.activeCustomers)
      : null;

  const ordersPerCustomer =
    cm.monthlyOrders !== null &&
    cm.activeCustomers !== null &&
    cm.activeCustomers > 0
      ? Math.round((cm.monthlyOrders / cm.activeCustomers) * 10) / 10
      : null;

  const marketingSpend = detailedProfile.costBreakdown.marketing;
  const estimatedCac =
    marketingSpend !== null &&
    marketingSpend > 0 &&
    cm.newCustomersMonthly !== null &&
    cm.newCustomersMonthly > 0
      ? Math.round(marketingSpend / cm.newCustomersMonthly)
      : null;

  const customerEconomics: CustomerUnitEconomics = {
    activeCustomers: cm.activeCustomers,
    newCustomersMonthly: cm.newCustomersMonthly,
    monthlyOrders: cm.monthlyOrders,
    repeatCustomerPct: cm.repeatCustomerPct,
    avgOrderValue: resolvedAov,
    aovSource,
    revenuePerCustomer,
    ordersPerCustomer,
    estimatedCac,
    hasAnyData: Boolean(
      cm.activeCustomers !== null ||
        cm.newCustomersMonthly !== null ||
        cm.monthlyOrders !== null ||
        resolvedAov !== null ||
        cm.repeatCustomerPct !== null ||
        estimatedCac !== null
    ),
  };

  // 5. Merge AI-refined KPIs or industry starter KPIs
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
    currency: workspace.currency,
    currencySymbol: getCurrencySymbol(workspace.currency),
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
