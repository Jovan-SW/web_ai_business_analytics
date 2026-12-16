import {
  getCurrencySymbol,
  getIndustryOption,
  type CurrencyCode,
  type DataSourceDTO,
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

  // Grounded visual datasets (zero synthetic curves or estimated splits)
  periodSeries: FinancialPeriodPointDTO[];
  financialBars: FinancialBarItem[];
  extractedCurrencyBars: FinancialBarItem[];
  expenseBreakdown: ExpenseBreakdownItemDTO[];
  allocationTitle: string;
  allocationTotal: number;
  allocationSegments: AllocationSegment[];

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
  const extractedMetrics = enriched?.analysis.extractedMetrics ?? [];
  const periodSeries = enriched?.analysis.periodSeries ?? [];
  const expenseBreakdown = enriched?.analysis.expenseBreakdown ?? [];
  const baseline = enriched?.computedBaseline ?? null;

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
    expensesSourceLabel = "Sum of extracted expense items";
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

  // 2. Transparent Health & Readiness Score (derived strictly from actual completeness & real margin)
  let fallbackReadiness = 25;
  if (workspace.businessName && workspace.businessName !== "Untitled Business") fallbackReadiness += 15;
  if (hasRealRevenue) fallbackReadiness += 20;
  if (hasRealExpenses) fallbackReadiness += 15;
  if (workspace.primaryGoal || workspace.businessStory) fallbackReadiness += 10;
  if (dataSources.length > 0) fallbackReadiness += 15;

  const readinessScore =
    enriched?.analysis.readinessScore ?? Math.min(100, fallbackReadiness);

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

  // 3. Real Core Financial Bars (strictly user's actual numbers — zero invented months)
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
    periodSeries,
    financialBars,
    extractedCurrencyBars,
    expenseBreakdown,
    allocationTitle,
    allocationTotal,
    allocationSegments,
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
