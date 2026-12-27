import crypto from "crypto";
import {
  formatMoneyShort,
  formatPercent,
  type DerivedDashboardData,
} from "@/lib/dashboard/derive-dashboard";
import type { EnrichedAiAnalysisDTO } from "@/lib/onboarding/ai-types";
import type { DataSourceDTO, WorkspaceDTO } from "@/lib/onboarding/schema";
import { forecastBusinessTrendTS } from "./deterministic-tools";
import type {
  CopilotBusinessFingerprintPayload,
  CopilotWorkspaceDigestPayload,
} from "./types";

const INDUSTRY_STRATEGIC_LENS: Record<string, string> = {
  fnb: "Fokus F&B/Cafe: food cost (COGS %), menu engineering margin tinggi, average ticket size, efisiensi komisi delivery (GoFood/GrabFood/ShopeeFood), waste bahan baku, dan repeat visit pelanggan.",
  retail:
    "Fokus Retail/Toko Fisik: gross margin per kategori SKU, perputaran stok (inventory turnover), rasio biaya sewa & staf toko (OpEx), deadstock, dan basket size.",
  ecommerce:
    "Fokus E-Commerce/Brand Online: GMV, blended ROAS, contribution margin setelah COGS + biaya admin marketplace + iklan, repeat order rate, dan strategi bundling.",
  saas: "Fokus SaaS/Software: MRR/ARR, net revenue retention, monthly churn, CAC vs LTV, burn multiple, efisiensi cloud/engineering, dan cash runway.",
  services:
    "Fokus Jasa/Agency: delivery margin setelah biaya tim/kontraktor, utilisasi tim, rasio retainer vs proyek sekali jalan, dan kecepatan penagihan piutang (DSO).",
  manufacturing:
    "Fokus Manufaktur/Produksi: unit COGS bahan baku & tenaga kerja pabrik, efisiensi batch/yield, kapasitas produksi, ketepatan pengiriman, dan perputaran modal kerja.",
  healthcare:
    "Fokus Klinik/Healthcare: revenue per visit, tingkat kunjungan ulang pasien, biaya bahan medis habis pakai, rasio bagi hasil tenaga medis, dan okupansi jadwal.",
  other:
    "Fokus Bisnis Umum: struktur unit economics, pendorong omzet utama, pengendalian pos biaya terbesar, proteksi margin bersih, dan stabilitas arus kas.",
};

function clampText(value: string | null | undefined, maxLen: number): string | null {
  if (!value) return null;
  const cleaned = value.trim().replace(/\s+/g, " ");
  if (!cleaned) return null;
  return cleaned.slice(0, maxLen);
}

function roundSafe(val: number | null | undefined): number | null {
  if (val === null || val === undefined || !Number.isFinite(val)) return null;
  return Math.round(val * 100) / 100;
}

function buildBusinessFingerprint(
  derived: DerivedDashboardData,
  workspace: WorkspaceDTO
): CopilotBusinessFingerprintPayload {
  const industryLens =
    INDUSTRY_STRATEGIC_LENS[workspace.industry] ?? INDUSTRY_STRATEGIC_LENS.other;

  let stageSignal = "baseline_building";
  if (derived.monthlyProfit !== null && derived.monthlyProfit < 0) {
    stageSignal = "loss_making_needs_cash_protection";
  } else if (
    derived.netMarginPct !== null &&
    derived.targetMarginPct !== null &&
    derived.netMarginPct < derived.targetMarginPct - 0.5
  ) {
    stageSignal = "profitable_below_margin_target";
  } else if (derived.monthlyProfit !== null && derived.monthlyProfit > 0) {
    stageSignal = "profitable_ready_to_scale";
  }

  const totalExp = derived.expenseBreakdown.reduce(
    (sum, item) => sum + (Number.isFinite(item.amount) ? item.amount : 0),
    0
  );
  let dominantCostDriver: string | null = null;
  if (derived.expenseBreakdown.length > 0) {
    const top = [...derived.expenseBreakdown].sort((a, b) => b.amount - a.amount)[0];
    const share = totalExp > 0 ? ` (${((top.amount / totalExp) * 100).toFixed(0)}%)` : "";
    dominantCostDriver = `${top.category}: ${formatMoneyShort(top.amount, derived.currency)}${share}`;
  }

  let dominantChannel: string | null = null;
  if (derived.salesChannelStreams.length > 0) {
    const topCh = [...derived.salesChannelStreams].sort((a, b) => b.value - a.value)[0];
    dominantChannel = `${topCh.name} (${topCh.sharePct.toFixed(0)}%)`;
  }

  return {
    industry_lens: industryLens,
    stage_signal: stageSignal,
    dominant_cost_driver: dominantCostDriver,
    dominant_channel: dominantChannel,
  };
}

export interface BuiltCopilotContext {
  digest: CopilotWorkspaceDigestPayload;
  contextVersionHash: string;
}

/**
 * Compiles a compact, deterministic, deeply business-specific Context Digest
 * from a user's RLS-loaded Workspace, Data Sources, AI Document Summaries,
 * and DerivedDashboardData. Pre-computes the deterministic 3-month forecast in <1ms.
 */
export function buildCopilotContextDigest(params: {
  derived: DerivedDashboardData;
  workspace: WorkspaceDTO;
  dataSources: DataSourceDTO[];
  enrichedAnalysis?: EnrichedAiAnalysisDTO | null;
}): BuiltCopilotContext {
  const { derived, workspace, dataSources } = params;
  const enriched = params.enrichedAnalysis ?? workspace.aiAnalysis ?? null;

  const totalExpenseBreakdown = derived.expenseBreakdown.reduce(
    (acc, item) => acc + (Number.isFinite(item.amount) ? item.amount : 0),
    0
  );

  const digest: CopilotWorkspaceDigestPayload = {
    workspace_id: workspace.id,
    business_name: derived.businessName.slice(0, 160),
    industry: workspace.industry,
    industry_label: derived.industryLabel.slice(0, 120),
    detected_business_type: clampText(derived.detectedBusinessType, 120),
    business_model: derived.businessModel,
    currency: derived.currency,
    currency_symbol: derived.currencySymbol,
    reporting_cadence: derived.reportingCadence,
    team_size: clampText(derived.teamSize, 40),
    display_mode: derived.displayMode,
    health_score: derived.healthScore,
    health_headline: clampText(derived.healthHeadline, 180),
    business_fingerprint: buildBusinessFingerprint(derived, workspace),
    business_summary: clampText(enriched?.analysis.businessSummary, 420),

    monthly_revenue: roundSafe(derived.monthlyRevenue),
    monthly_expenses: roundSafe(derived.monthlyExpenses),
    monthly_profit: roundSafe(derived.monthlyProfit),
    net_margin_pct: roundSafe(derived.netMarginPct),
    expense_ratio_pct: roundSafe(derived.expenseRatioPct),
    target_margin_pct: roundSafe(derived.targetMarginPct),
    profit_gap_to_target: roundSafe(derived.profitGapToTarget),

    cash_on_hand: roundSafe(derived.cashAndTarget.cashOnHand),
    runway_months: roundSafe(derived.cashAndTarget.runwayMonths),
    monthly_revenue_target: roundSafe(derived.cashAndTarget.monthlyRevenueTarget),
    top_product_name: clampText(derived.cashAndTarget.topProductName, 140),
    top_product_revenue: roundSafe(derived.cashAndTarget.topProductRevenue),

    active_customers: roundSafe(derived.customerEconomics.activeCustomers),
    new_customers_monthly: roundSafe(derived.customerEconomics.newCustomersMonthly),
    monthly_orders: roundSafe(derived.customerEconomics.monthlyOrders),
    repeat_customer_pct: roundSafe(derived.customerEconomics.repeatCustomerPct),
    avg_order_value: roundSafe(derived.customerEconomics.avgOrderValue),
    estimated_cac: roundSafe(derived.customerEconomics.estimatedCac),

    primary_goal: clampText(derived.primaryGoal, 300),
    business_story: clampText(derived.businessStory, 1500),
    key_challenges: clampText(derived.keyChallenges, 800),

    document_names: dataSources
      .map((d) => clampText(d.fileName, 120))
      .filter((name): name is string => Boolean(name))
      .slice(0, 15),

    document_summaries: (enriched?.analysis.documentSummaries ?? [])
      .slice(0, 5)
      .map((doc) => ({
        file_name: doc.fileName.slice(0, 120),
        detected_period: clampText(doc.detectedPeriod, 64),
        summary: doc.summary.trim().slice(0, 260),
        key_highlights: doc.keyHighlights
          .map((h) => h.trim().slice(0, 140))
          .filter(Boolean)
          .slice(0, 4),
      })),

    unmapped_highlights: derived.unmappedItems.slice(0, 8).map((u) => ({
      label: u.originalLabel.slice(0, 120),
      display_value: u.displayValue.slice(0, 64),
      source_reference: (u.sourceReference ?? "").slice(0, 120),
    })),

    kpi_dictionary: derived.kpiDictionary.slice(0, 8).map((k) => ({
      key: k.key.slice(0, 64),
      label: k.label.slice(0, 100),
      unit: k.unit,
    })),

    verified_metrics: derived.verifiedMetrics.slice(0, 20).map((m) => ({
      key: m.key.slice(0, 80),
      label: m.label.slice(0, 140),
      value: roundSafe(m.value),
      display_value: String(m.value ?? "").slice(0, 80),
      unit: m.unit,
      source_type: m.sourceType,
      source_reference: (m.sourceReference ?? "").slice(0, 200),
      period_label: clampText(m.periodColumn ?? m.periodLabel, 64),
      page_number: typeof m.pageNumber === "number" ? m.pageNumber : null,
    })),

    period_series: derived.periodSeries.slice(-12).map((p) => ({
      label: p.periodLabel.slice(0, 64),
      revenue: roundSafe(p.revenue),
      expenses: roundSafe(p.expenses),
      profit: roundSafe(p.profit),
    })),

    expense_breakdown: derived.expenseBreakdown.slice(0, 10).map((e) => ({
      category: e.category.slice(0, 100),
      amount: roundSafe(e.amount) ?? 0,
      share_pct:
        totalExpenseBreakdown > 0
          ? roundSafe((e.amount / totalExpenseBreakdown) * 100)
          : null,
    })),

    sales_channels: derived.salesChannelStreams.slice(0, 8).map((c) => ({
      name: c.name.slice(0, 100),
      value: roundSafe(c.value) ?? 0,
      share_pct: roundSafe(c.sharePct),
    })),

    locked_metrics: derived.lockedMetrics.slice(0, 8).map((l) => ({
      key: l.key.slice(0, 80),
      label: l.label.slice(0, 140),
      reason: (l.missingReason || l.description || "").slice(0, 240),
    })),

    warnings: derived.verificationWarnings.slice(0, 8).map((w) => ({
      code: (w.code || "").slice(0, 80),
      severity: w.severity || "warning",
      title: w.title.slice(0, 160),
      detail: (w.message || "").slice(0, 320),
    })),

    initial_insights: derived.initialInsights
      .map((s) => s.trim().slice(0, 240))
      .filter(Boolean)
      .slice(0, 6),

    missing_data_questions: derived.missingDataQuestions
      .map((s) => s.trim().slice(0, 220))
      .filter(Boolean)
      .slice(0, 6),
  };

  // Pre-compute deterministic 3-month projection in <1ms so standard forecast
  // questions answer in 1 fast LLM hop instead of 2 round-trips
  const forecast3m = forecastBusinessTrendTS(digest, 3);
  if (forecast3m.status === "ok" && forecast3m.scenarios.length > 0) {
    digest.precomputed_forecast_3m = {
      basis: forecast3m.basis ?? "single_period_baseline",
      trend_direction: forecast3m.trend_direction ?? "stabil",
      historical_revenue_growth_pct_per_period:
        forecast3m.historical_revenue_growth_pct_per_period ?? null,
      scenarios: forecast3m.scenarios,
    };
  }

  const contextVersionHash = crypto
    .createHash("sha256")
    .update(JSON.stringify(digest))
    .digest("hex");

  return { digest, contextVersionHash };
}

/**
 * Generates a concise Context Delta summary when the user updates workspace KPIs
 * or uploads new documents mid-session while preserving the Interaction Chain.
 */
export function buildContextDeltaMessage(derived: DerivedDashboardData): string {
  const parts: string[] = [
    `Data workspace "${derived.businessName}" baru saja diperbarui.`,
  ];

  if (derived.monthlyRevenue !== null) {
    parts.push(
      `Omzet terbaru: ${formatMoneyShort(derived.monthlyRevenue, derived.currency)}.`
    );
  }
  if (derived.monthlyExpenses !== null) {
    parts.push(
      `Pengeluaran terbaru: ${formatMoneyShort(derived.monthlyExpenses, derived.currency)}.`
    );
  }
  if (derived.netMarginPct !== null) {
    parts.push(`Net margin terbaru: ${formatPercent(derived.netMarginPct)}.`);
  }
  parts.push(
    `Total dokumen aktif: ${derived.documentCount}, periode historis: ${derived.periodSeries.length}, peringatan aktif: ${derived.verificationWarnings.length}.`
  );
  parts.push(
    "Gunakan angka terbaru ini untuk menjawab pertanyaan berikut."
  );

  return parts.join(" ");
}
