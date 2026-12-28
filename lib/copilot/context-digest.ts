import crypto from "crypto";
import {
  CANONICAL_METRIC_META,
  formatMetricValueCompact,
} from "@/lib/dashboard/accounting-engine";
import {
  formatMoneyShort,
  formatPercent,
  type DerivedDashboardData,
} from "@/lib/dashboard/derive-dashboard";
import type {
  EnrichedAiAnalysisDTO,
  IngestionJobDTO,
} from "@/lib/onboarding/ai-types";
import type { DataSourceDTO, WorkspaceDTO } from "@/lib/onboarding/schema";
import { forecastBusinessTrendTS } from "./deterministic-tools";
import type {
  CopilotAnalysisSyncPayload,
  CopilotBusinessFingerprintPayload,
  CopilotDashboardSyncSummaryDTO,
  CopilotUserOverridePayload,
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
  dashboardSync: CopilotDashboardSyncSummaryDTO;
}

function resolveAnalysisSyncStatus(
  latestJob: IngestionJobDTO | null | undefined,
  enriched: EnrichedAiAnalysisDTO | null,
  documentCount: number
): CopilotAnalysisSyncPayload["status"] {
  if (
    latestJob &&
    (latestJob.status === "queued" ||
      latestJob.status === "reading" ||
      latestJob.status === "extracting")
  ) {
    return "processing";
  }
  if (latestJob?.status === "failed" && !enriched) {
    return "failed";
  }
  if (enriched || latestJob?.status === "ready_preview") {
    return "synced";
  }
  return documentCount > 0 ? "processing" : "manual_only";
}

function buildUserOverridesPayload(
  derived: DerivedDashboardData
): CopilotUserOverridePayload[] {
  const overrides = derived.detailedProfile.metricOverrides;
  if (!overrides) return [];

  const rows: CopilotUserOverridePayload[] = [];
  const formatVal = (key: string, val: number): string => {
    const meta = CANONICAL_METRIC_META[key as keyof typeof CANONICAL_METRIC_META];
    return formatMetricValueCompact(
      val,
      meta?.unit ?? "number",
      derived.currency
    );
  };
  const labelFor = (key: string, fallback?: string): string => {
    const meta = CANONICAL_METRIC_META[key as keyof typeof CANONICAL_METRIC_META];
    return (meta?.label ?? fallback ?? key).slice(0, 140);
  };

  for (const [key, entry] of Object.entries(overrides.manualValues ?? {})) {
    if (!Number.isFinite(entry.value)) continue;
    rows.push({
      key: key.slice(0, 80),
      label: labelFor(key),
      override_type: "manual_input",
      value: roundSafe(entry.value) ?? entry.value,
      display_value: formatVal(key, entry.value).slice(0, 80),
      period_label: clampText(entry.periodLabel, 64),
      note: clampText(entry.note, 200),
      updated_at: clampText(entry.updatedAt, 64),
    });
  }

  for (const [key, entry] of Object.entries(overrides.mappedUnmappedItems ?? {})) {
    if (!Number.isFinite(entry.value)) continue;
    rows.push({
      key: key.slice(0, 80),
      label: labelFor(key, entry.originalLabel),
      override_type: "user_mapped_item",
      value: roundSafe(entry.value) ?? entry.value,
      display_value: formatVal(key, entry.value).slice(0, 80),
      period_label: clampText(entry.periodColumn, 64),
      note: clampText(
        `Mapped from '${entry.originalLabel}' (${entry.sourceReference})`,
        200
      ),
      updated_at: clampText(entry.updatedAt, 64),
    });
  }

  for (const [key, entry] of Object.entries(overrides.resolvedConflicts ?? {})) {
    if (!Number.isFinite(entry.value)) continue;
    rows.push({
      key: key.slice(0, 80),
      label: labelFor(key),
      override_type: "resolved_conflict",
      value: roundSafe(entry.value) ?? entry.value,
      display_value: formatVal(key, entry.value).slice(0, 80),
      period_label: clampText(entry.periodColumn, 64),
      note: clampText(`Resolved via ${entry.sourceReference}`, 200),
      updated_at: clampText(entry.updatedAt, 64),
    });
  }

  return rows.slice(0, 16);
}

/**
 * Compiles a complete, real-time, deterministic Context Digest mirroring
 * 100% of the user's live Dashboard state (KPI tiles, manual overrides,
 * active uploaded documents, document summaries, financial breakdowns,
 * conflicts, warnings, and AI job sync state).
 */
export function buildCopilotContextDigest(params: {
  derived: DerivedDashboardData;
  workspace: WorkspaceDTO;
  dataSources: DataSourceDTO[];
  latestJob?: IngestionJobDTO | null;
  enrichedAnalysis?: EnrichedAiAnalysisDTO | null;
}): BuiltCopilotContext {
  const { derived, workspace, dataSources, latestJob } = params;
  const enriched =
    params.enrichedAnalysis ?? latestJob?.resultPayload ?? workspace.aiAnalysis ?? null;

  const totalExpenseBreakdown = derived.expenseBreakdown.reduce(
    (acc, item) => acc + (Number.isFinite(item.amount) ? item.amount : 0),
    0
  );

  // Strictly match document summaries against currently active uploaded files
  // so deleted documents can NEVER leak ghost figures into Copilot answers.
  const activeFileNamesLower = new Set(
    dataSources
      .map((d) => (d.fileName ?? "").trim().toLowerCase())
      .filter(Boolean)
  );
  const activeDocumentSummaries =
    activeFileNamesLower.size === 0
      ? []
      : (enriched?.analysis.documentSummaries ?? [])
          .filter((doc) => {
            const lower = doc.fileName.trim().toLowerCase();
            if (activeFileNamesLower.has(lower)) return true;
            for (const activeName of activeFileNamesLower) {
              if (activeName.includes(lower) || lower.includes(activeName)) {
                return true;
              }
            }
            return false;
          })
          .slice(0, 5)
          .map((doc) => ({
            file_name: doc.fileName.slice(0, 120),
            detected_period: clampText(doc.detectedPeriod, 64),
            summary: doc.summary.trim().slice(0, 260),
            key_highlights: doc.keyHighlights
              .map((h) => h.trim().slice(0, 140))
              .filter(Boolean)
              .slice(0, 4),
          }));

  const userOverrides = buildUserOverridesPayload(derived);
  const analysisSyncStatus = resolveAnalysisSyncStatus(
    latestJob,
    enriched,
    dataSources.length
  );
  const analysisSync: CopilotAnalysisSyncPayload = {
    status: analysisSyncStatus,
    job_status: latestJob?.status ?? null,
    job_progress_pct:
      typeof latestJob?.progressPct === "number" ? latestJob.progressPct : null,
    job_status_message: clampText(latestJob?.statusMessage, 180),
    last_analyzed_at: clampText(latestJob?.completedAt, 64),
    document_count: dataSources.length,
    override_count: userOverrides.length,
    completeness_pct: derived.completeness.coveragePct,
  };

  const allocationTotal = derived.allocationTotal;
  const docDiag =
    dataSources.length > 0 && derived.documentDiagnostics
      ? {
          classification: clampText(derived.documentDiagnostics.documentType, 48),
          detected_period: clampText(derived.documentDiagnostics.detectedPeriod, 64),
          currency: clampText(derived.documentDiagnostics.currency, 16),
          is_multi_period: Boolean(derived.documentDiagnostics.hasComparisonPeriod),
          page_count:
            typeof derived.documentDiagnostics.totalPages === "number" &&
            derived.documentDiagnostics.totalPages > 0
              ? derived.documentDiagnostics.totalPages
              : null,
        }
      : null;

  const digest: CopilotWorkspaceDigestPayload = {
    workspace_id: workspace.id,
    dashboard_updated_at: clampText(workspace.updatedAt, 64),
    analysis_sync: analysisSync,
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
    health_summary: clampText(derived.healthSummary, 260),
    readiness_score: derived.readinessScore,
    business_fingerprint: buildBusinessFingerprint(derived, workspace),
    business_summary: clampText(enriched?.analysis.businessSummary, 420),

    monthly_revenue: roundSafe(derived.monthlyRevenue),
    monthly_expenses: roundSafe(derived.monthlyExpenses),
    monthly_profit: roundSafe(derived.monthlyProfit),
    net_margin_pct: roundSafe(derived.netMarginPct),
    expense_ratio_pct: roundSafe(derived.expenseRatioPct),
    target_margin_pct: roundSafe(derived.targetMarginPct),
    profit_gap_to_target: roundSafe(derived.profitGapToTarget),
    revenue_source_label: clampText(derived.revenueSourceLabel, 120),
    expenses_source_label: clampText(derived.expensesSourceLabel, 120),

    cash_on_hand: roundSafe(derived.cashAndTarget.cashOnHand),
    cash_reserve_months: roundSafe(derived.cashAndTarget.cashReserveMonths),
    runway_months: roundSafe(derived.cashAndTarget.runwayMonths),
    is_deficit_burn: derived.cashAndTarget.isDeficitBurn,
    monthly_revenue_target: roundSafe(derived.cashAndTarget.monthlyRevenueTarget),
    revenue_target_pct: roundSafe(derived.cashAndTarget.revenueTargetPct),
    revenue_gap_to_target: roundSafe(derived.cashAndTarget.revenueGapToTarget),
    top_product_name: clampText(derived.cashAndTarget.topProductName, 140),
    top_product_revenue: roundSafe(derived.cashAndTarget.topProductRevenue),
    top_product_share_pct: roundSafe(derived.cashAndTarget.topProductSharePct),

    active_customers: roundSafe(derived.customerEconomics.activeCustomers),
    new_customers_monthly: roundSafe(derived.customerEconomics.newCustomersMonthly),
    monthly_orders: roundSafe(derived.customerEconomics.monthlyOrders),
    repeat_customer_pct: roundSafe(derived.customerEconomics.repeatCustomerPct),
    avg_order_value: roundSafe(derived.customerEconomics.avgOrderValue),
    revenue_per_customer: roundSafe(derived.customerEconomics.revenuePerCustomer),
    orders_per_customer: roundSafe(derived.customerEconomics.ordersPerCustomer),
    estimated_cac: roundSafe(derived.customerEconomics.estimatedCac),

    primary_goal: clampText(derived.primaryGoal, 300),
    business_story: clampText(derived.businessStory, 1500),
    key_challenges: clampText(derived.keyChallenges, 800),

    document_names: dataSources
      .map((d) => clampText(d.fileName, 120))
      .filter((name): name is string => Boolean(name))
      .slice(0, 15),

    active_documents: dataSources.slice(0, 15).map((d) => ({
      file_name: (d.fileName || "Document").slice(0, 120),
      source_type: d.sourceType,
      period_label: clampText(d.periodLabel, 64),
      status: (d.status || "uploaded").slice(0, 32),
      uploaded_at: String(d.createdAt).slice(0, 64),
    })),

    document_diagnostics: docDiag,
    document_summaries: activeDocumentSummaries,

    dashboard_kpi_tiles: derived.adaptiveKpiTiles.slice(0, 6).map((tile) => ({
      key: tile.key.slice(0, 80),
      label: tile.label.slice(0, 140),
      display_value: tile.displayValue.slice(0, 80),
      unit: tile.unit,
      source_type: tile.sourceType,
      source_reference: tile.sourceReference.slice(0, 200),
      period_label: clampText(tile.periodColumn ?? tile.periodLabel, 64),
      subline: clampText(tile.sublineText, 160),
      needs_review: Boolean(tile.needsReview),
    })),

    user_overrides: userOverrides,

    metric_conflicts: derived.metricConflicts.slice(0, 6).map((c) => ({
      metric_key: c.metricKey.slice(0, 80),
      metric_label: c.metricLabel.slice(0, 140),
      period_label: clampText(c.periodLabel, 64),
      candidates: c.candidates.slice(0, 4).map((cand) => ({
        value: roundSafe(cand.value) ?? cand.value,
        source_reference: cand.sourceReference.slice(0, 160),
        period_column: clampText(cand.periodColumn, 64),
      })),
    })),

    allocation_title: clampText(derived.allocationTitle, 100),
    allocation_segments: derived.allocationSegments.slice(0, 6).map((seg) => ({
      label: seg.label.slice(0, 100),
      value: roundSafe(seg.value) ?? 0,
      share_pct:
        allocationTotal > 0
          ? roundSafe((seg.value / allocationTotal) * 100)
          : null,
      detail: seg.detail.slice(0, 160),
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

  // Hash canonical live dashboard state (ignoring volatile progress % ticks)
  const hashablePayload = {
    ...digest,
    analysis_sync: {
      ...analysisSync,
      job_progress_pct: null,
      job_status_message: null,
    },
  };
  const contextVersionHash = crypto
    .createHash("sha256")
    .update(JSON.stringify(hashablePayload))
    .digest("hex");

  const dashboardSync: CopilotDashboardSyncSummaryDTO = {
    workspaceId: workspace.id,
    businessName: derived.businessName,
    contextVersionHash,
    dashboardUpdatedAt: workspace.updatedAt,
    analysisStatus: analysisSyncStatus,
    jobStatus: latestJob?.status ?? null,
    lastAnalyzedAt: latestJob?.completedAt ?? null,
    documentCount: dataSources.length,
    overrideCount: userOverrides.length,
    completenessPct: derived.completeness.coveragePct,
  };

  return { digest, contextVersionHash, dashboardSync };
}

/**
 * Generates an authoritative live Dashboard Sync notice whenever the user updates
 * their dashboard (KPI overrides, onboarding edits, document upload/deletion, or
 * completed AI re-analysis) so Copilot supersedes any older numbers from earlier turns.
 */
export function buildContextDeltaMessage(
  derived: DerivedDashboardData,
  digest?: CopilotWorkspaceDigestPayload
): string {
  const lines: string[] = [
    `Dashboard bisnis "${derived.businessName}" (${derived.industryLabel}, ${derived.currency}) baru saja diperbarui.`,
  ];

  const metrics: string[] = [];
  if (derived.monthlyRevenue !== null) {
    metrics.push(`Omzet: ${formatMoneyShort(derived.monthlyRevenue, derived.currency)}`);
  }
  if (derived.monthlyExpenses !== null) {
    metrics.push(`Pengeluaran: ${formatMoneyShort(derived.monthlyExpenses, derived.currency)}`);
  }
  if (derived.monthlyProfit !== null) {
    metrics.push(`Laba bersih: ${formatMoneyShort(derived.monthlyProfit, derived.currency)}`);
  }
  if (derived.netMarginPct !== null) {
    metrics.push(`Net margin: ${formatPercent(derived.netMarginPct)}`);
  }
  if (derived.targetMarginPct !== null) {
    metrics.push(`Target margin: ${formatPercent(derived.targetMarginPct)}`);
  }
  if (derived.cashAndTarget.cashOnHand !== null) {
    metrics.push(
      `Kas tersedia: ${formatMoneyShort(derived.cashAndTarget.cashOnHand, derived.currency)}`
    );
  }
  if (derived.cashAndTarget.runwayMonths !== null) {
    metrics.push(`Runway: ${derived.cashAndTarget.runwayMonths.toFixed(1)} bln`);
  }
  if (metrics.length > 0) {
    lines.push(`KPI Utama Terbaru: ${metrics.join(" | ")}.`);
  }

  const overrides = digest?.user_overrides ?? [];
  if (overrides.length > 0) {
    const overrideText = overrides
      .slice(0, 5)
      .map((o) => `${o.label}=${o.display_value} (${o.override_type})`)
      .join(", ");
    lines.push(`Edit/Override Manual User Aktif: ${overrideText}.`);
  }

  const tiles = digest?.dashboard_kpi_tiles ?? [];
  if (tiles.length > 0) {
    const tileText = tiles
      .slice(0, 4)
      .map((t) => `${t.label}: ${t.display_value}`)
      .join(" | ");
    lines.push(`Kartu KPI Dashboard Saat Ini: ${tileText}.`);
  }

  const activeDocs = digest?.document_names ?? [];
  lines.push(
    `Dokumen aktif (${derived.documentCount}): ${
      activeDocs.length > 0 ? activeDocs.slice(0, 5).join(", ") : "belum ada dokumen"
    }; periode historis: ${derived.periodSeries.length}; konflik: ${derived.metricConflicts.length}; peringatan: ${derived.verificationWarnings.length}.`
  );

  if (digest?.analysis_sync?.status === "processing") {
    lines.push(
      `Status sinkronisasi AI dokumen: sedang memproses (${digest.analysis_sync.job_status ?? "running"}).`
    );
  }

  lines.push(
    "WAJIB gunakan 100% angka terbaru di atas dan di <WORKSPACE_CONTEXT_DIGEST> sebagai satu-satunya sumber kebenaran; abaikan angka lama pada riwayat percakapan sebelumnya jika berbeda."
  );

  return lines.join("\n").slice(0, 2200);
}
