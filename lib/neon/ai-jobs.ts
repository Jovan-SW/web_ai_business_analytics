import crypto from "crypto";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {
  isValidUuid,
  runAsUser,
  type AuthenticatedSessionUser,
} from "./rls";
import { isObjectStorageConfigured, s3 } from "./storage";
import { invalidateWorkspaceChatChains } from "./chat-store";
import {
  getSanitizedInternalApiSecret,
  resolveAiEngineConfig,
} from "./ai-engine-config";
import type {
  AiBusinessAnalysisDTO,
  CompletenessSummaryDTO,
  ComputedBaselineDTO,
  DashboardDisplayMode,
  DocumentClassificationType,
  DocumentDiagnosticsDTO,
  DocumentReadSummaryDTO,
  EnrichedAiAnalysisDTO,
  ExpenseBreakdownItemDTO,
  ExtractedMetricDTO,
  FinancialPeriodPointDTO,
  IngestionJobDTO,
  IngestionJobStatus,
  LockedMetricDTO,
  MetricConflictCandidateDTO,
  MetricConflictDTO,
  MetricSourceType,
  MetricUnitDTO,
  RecommendedKpiDTO,
  RequiredInputSpecDTO,
  SalesChannelItemDTO,
  UnmappedItemDTO,
  VerificationWarningDTO,
  VerifiedMetricDTO,
} from "@/lib/onboarding/ai-types";
import {
  hasAnyGuidedWorkspaceInput,
  hasDetailedProfileData,
  normalizeDetailedProfile,
  type DetailedOnboardingProfile,
  type StarterKpi,
} from "@/lib/onboarding/schema";

const ASSETS_BUCKET = "assets";
const PRESIGNED_URL_TTL_SECONDS = 300; // 5 minutes short-lived URL
const ACTIVE_JOB_COOLDOWN_MS = 90_000; // Prevent double-submit quota burn
const FASTAPI_DISPATCH_TIMEOUT_MS = 18_000;
const FASTAPI_DISPATCH_RETRY_DELAY_MS = 2_500;
const FASTAPI_DISPATCH_MAX_ATTEMPTS = 2;
const MAX_INGEST_JOBS_PER_MINUTE = 6;

export class AiRateLimitError extends Error {
  public readonly retryAfterSeconds: number;

  constructor(retryAfterSeconds = 30) {
    super("Too many AI analysis requests in a short window. Please wait a moment.");
    this.name = "AiRateLimitError";
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class AiEmptyContextError extends Error {
  constructor() {
    super("Add business details or upload a document before running AI analysis.");
    this.name = "AiEmptyContextError";
  }
}

interface RawIngestionJobRow {
  id: string;
  workspace_id: string;
  trigger_type: string;
  status: string;
  progress_pct: number;
  status_message: string;
  model_used: string | null;
  input_snapshot?: unknown;
  result_payload: unknown;
  error_code: string | null;
  error_message: string | null;
  created_at: string | Date;
  updated_at: string | Date;
  completed_at: string | Date | null;
}

interface RawWorkspaceForAiRow {
  id: string;
  business_name: string;
  industry: string;
  business_model: string;
  currency: string;
  reporting_cadence: string;
  team_size: string | null;
  monthly_revenue: string | number | null;
  monthly_expenses: string | number | null;
  target_margin_pct: string | number | null;
  primary_goal: string | null;
  business_story: string | null;
  key_challenges: string | null;
  kpi_dictionary: StarterKpi[] | string | null;
}

interface RawDocForAiRow {
  id: string;
  source_type: "pdf" | "csv" | "xlsx";
  file_name: string | null;
  mime_type: string | null;
  storage_key: string | null;
  period_label: string | null;
}

const VALID_JOB_STATUSES = new Set<string>([
  "queued",
  "reading",
  "extracting",
  "ready_preview",
  "failed",
]);

const VALID_KPI_UNITS = new Set<string>(["currency", "percent", "number", "ratio"]);
const VALID_METRIC_UNITS = new Set<string>([
  "currency",
  "percent",
  "number",
  "ratio",
  "text",
]);
const VALID_CONFIDENCE = new Set<string>(["high", "medium", "low"]);
const VALID_DOC_TYPES = new Set<string>(["pdf", "csv", "xlsx"]);
const VALID_SOURCE_TYPES = new Set<string>([
  "manual_input",
  "user_mapped_item",
  "verified_document",
  "deterministic_derived",
]);
const VALID_DISPLAY_MODES = new Set<string>([
  "invalid_document",
  "document_summary",
  "full_dashboard",
]);
const VALID_CLASSIFICATIONS = new Set<string>([
  "income_statement",
  "balance_sheet",
  "cash_flow",
  "financial_report",
  "sales_report",
  "pos_summary",
  "kpi_report",
  "invoice_or_receipt",
  "business_plan",
  "non_financial",
  "unreadable",
]);
const VALID_SEVERITIES = new Set<string>(["info", "warning", "error"]);

function getInternalApiSecret(): string {
  return getSanitizedInternalApiSecret();
}

export function verifyInternalCallbackSecret(providedHeader: string | null): boolean {
  const expected = getInternalApiSecret();
  if (!expected || expected.length < 16) {
    return false;
  }
  const provided = (providedHeader || "").trim();
  if (!provided) {
    return false;
  }
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

function parseJsonField(raw: unknown): Record<string, unknown> | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object"
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }
  return typeof raw === "object" ? (raw as Record<string, unknown>) : null;
}

function toFiniteNumber(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === "") return null;
  const n = typeof raw === "number" ? raw : Number(raw);
  return Number.isFinite(n) ? n : null;
}

function clampString(raw: unknown, maxLen: number, fallback = ""): string {
  if (typeof raw !== "string") return fallback;
  return raw.trim().slice(0, maxLen);
}

/**
 * Normalizes and allowlists the FastAPI snake_case (or camelCase) AI payload
 * into a strict, XSS-safe camelCase `EnrichedAiAnalysisDTO`.
 */
export function normalizeEnrichedAnalysis(raw: unknown): EnrichedAiAnalysisDTO | null {
  const obj = parseJsonField(raw);
  if (!obj) return null;

  const rawAnalysis = parseJsonField(obj.analysis);
  const rawBaseline = parseJsonField(obj.computed_baseline ?? obj.computedBaseline);
  if (!rawAnalysis) return null;

  const rawMetrics = Array.isArray(rawAnalysis.extracted_metrics ?? rawAnalysis.extractedMetrics)
    ? ((rawAnalysis.extracted_metrics ?? rawAnalysis.extractedMetrics) as unknown[])
    : [];

  const extractedMetrics: ExtractedMetricDTO[] = rawMetrics
    .slice(0, 32)
    .map((item): ExtractedMetricDTO | null => {
      const m = parseJsonField(item);
      if (!m) return null;
      const label = clampString(m.label, 120);
      const displayValue = clampString(m.display_value ?? m.displayValue, 80);
      if (!label || !displayValue) return null;

      const unitRaw = clampString(m.unit, 20, "number");
      const confRaw = clampString(m.confidence, 20, "medium");
      const sourceTypeRaw = clampString(m.source_type ?? m.sourceType, 32);
      const pageNum = toFiniteNumber(m.page_number ?? m.pageNumber);

      return {
        key: clampString(m.key, 64, label.toLowerCase().replace(/[^a-z0-9]+/g, "_")),
        label,
        value: toFiniteNumber(m.value),
        displayValue,
        unit: (VALID_METRIC_UNITS.has(unitRaw)
          ? unitRaw
          : "number") as ExtractedMetricDTO["unit"],
        period: clampString(m.period, 48) || null,
        sourceReference: clampString(
          m.source_reference ?? m.sourceReference,
          160,
          "Business workspace"
        ),
        confidence: (VALID_CONFIDENCE.has(confRaw)
          ? confRaw
          : "medium") as ExtractedMetricDTO["confidence"],
        sourceType: VALID_SOURCE_TYPES.has(sourceTypeRaw)
          ? (sourceTypeRaw as MetricSourceType)
          : null,
        evidenceQuote: clampString(m.evidence_quote ?? m.evidenceQuote, 280) || null,
        pageNumber: pageNum !== null && pageNum >= 1 ? Math.round(pageNum) : null,
        periodColumn: clampString(m.period_column ?? m.periodColumn, 64) || null,
        rawValue: clampString(m.raw_value ?? m.rawValue, 64) || null,
        formula: clampString(m.formula, 120) || null,
      };
    })
    .filter((item): item is ExtractedMetricDTO => item !== null);

  const rawKpis = Array.isArray(rawAnalysis.recommended_kpis ?? rawAnalysis.recommendedKpis)
    ? ((rawAnalysis.recommended_kpis ?? rawAnalysis.recommendedKpis) as unknown[])
    : [];

  const recommendedKpis: RecommendedKpiDTO[] = rawKpis
    .slice(0, 8)
    .map((item): RecommendedKpiDTO | null => {
      const k = parseJsonField(item);
      if (!k) return null;
      const label = clampString(k.label, 100);
      const key = clampString(k.key, 64);
      if (!label || !key) return null;
      const unitRaw = clampString(k.unit, 20, "number");
      return {
        key,
        label,
        unit: (VALID_KPI_UNITS.has(unitRaw)
          ? unitRaw
          : "number") as RecommendedKpiDTO["unit"],
        description: clampString(k.description, 240),
      };
    })
    .filter((item): item is RecommendedKpiDTO => item !== null);

  const rawDocSummaries = Array.isArray(
    rawAnalysis.document_summaries ?? rawAnalysis.documentSummaries
  )
    ? ((rawAnalysis.document_summaries ?? rawAnalysis.documentSummaries) as unknown[])
    : [];

  const documentSummaries: DocumentReadSummaryDTO[] = rawDocSummaries
    .slice(0, 10)
    .map((item): DocumentReadSummaryDTO | null => {
      const d = parseJsonField(item);
      if (!d) return null;
      const fileName = clampString(d.file_name ?? d.fileName, 160);
      const summary = clampString(d.summary, 400);
      if (!fileName || !summary) return null;
      const typeRaw = clampString(d.source_type ?? d.sourceType, 16, "pdf");
      const highlightsRaw = Array.isArray(d.key_highlights ?? d.keyHighlights)
        ? ((d.key_highlights ?? d.keyHighlights) as unknown[])
        : [];
      return {
        fileName,
        sourceType: (VALID_DOC_TYPES.has(typeRaw)
          ? typeRaw
          : "pdf") as DocumentReadSummaryDTO["sourceType"],
        detectedPeriod: clampString(d.detected_period ?? d.detectedPeriod, 48) || null,
        summary,
        keyHighlights: highlightsRaw
          .slice(0, 5)
          .map((h) => clampString(h, 180))
          .filter(Boolean),
      };
    })
    .filter((item): item is DocumentReadSummaryDTO => item !== null);

  const rawPeriodSeries = Array.isArray(
    rawAnalysis.period_series ?? rawAnalysis.periodSeries
  )
    ? ((rawAnalysis.period_series ?? rawAnalysis.periodSeries) as unknown[])
    : [];

  const periodSeries: FinancialPeriodPointDTO[] = rawPeriodSeries
    .slice(0, 24)
    .map((item): FinancialPeriodPointDTO | null => {
      const p = parseJsonField(item);
      if (!p) return null;
      const periodLabel = clampString(p.period_label ?? p.periodLabel, 48);
      if (!periodLabel) return null;
      const revenue = toFiniteNumber(p.revenue);
      const expenses = toFiniteNumber(p.expenses);
      const rawProfit = toFiniteNumber(p.profit);
      const profit =
        rawProfit !== null
          ? rawProfit
          : revenue !== null && expenses !== null
            ? Math.round(revenue - expenses)
            : null;
      if (revenue === null && expenses === null && profit === null) {
        return null;
      }
      return {
        periodLabel,
        revenue,
        expenses,
        profit,
        sourceReference: clampString(
          p.source_reference ?? p.sourceReference,
          160,
          "Uploaded report"
        ),
      };
    })
    .filter((item): item is FinancialPeriodPointDTO => item !== null);

  const rawExpenseBreakdown = Array.isArray(
    rawAnalysis.expense_breakdown ?? rawAnalysis.expenseBreakdown
  )
    ? ((rawAnalysis.expense_breakdown ?? rawAnalysis.expenseBreakdown) as unknown[])
    : [];

  const expenseBreakdown: ExpenseBreakdownItemDTO[] = rawExpenseBreakdown
    .slice(0, 12)
    .map((item): ExpenseBreakdownItemDTO | null => {
      const e = parseJsonField(item);
      if (!e) return null;
      const category = clampString(e.category, 80);
      const amount = toFiniteNumber(e.amount);
      if (!category || amount === null || amount < 0) return null;
      return {
        category,
        amount,
        sourceReference: clampString(
          e.source_reference ?? e.sourceReference,
          160,
          "Uploaded report"
        ),
      };
    })
    .filter((item): item is ExpenseBreakdownItemDTO => item !== null);

  const rawSalesChannels = Array.isArray(
    rawAnalysis.sales_channels ?? rawAnalysis.salesChannels
  )
    ? ((rawAnalysis.sales_channels ?? rawAnalysis.salesChannels) as unknown[])
    : [];

  const salesChannels: SalesChannelItemDTO[] = rawSalesChannels
    .slice(0, 10)
    .map((item): SalesChannelItemDTO | null => {
      const c = parseJsonField(item);
      if (!c) return null;
      const channelName = clampString(c.channel_name ?? c.channelName, 80);
      const revenue = toFiniteNumber(c.revenue);
      if (!channelName || revenue === null || revenue < 0) return null;
      const pageNum = toFiniteNumber(c.page_number ?? c.pageNumber);
      return {
        channelName,
        revenue,
        sourceReference: clampString(
          c.source_reference ?? c.sourceReference,
          160,
          "Uploaded report"
        ),
        evidenceQuote: clampString(c.evidence_quote ?? c.evidenceQuote, 240) || null,
        pageNumber: pageNum !== null && pageNum >= 1 ? Math.round(pageNum) : null,
      };
    })
    .filter((item): item is SalesChannelItemDTO => item !== null);

  const rawInsights = Array.isArray(rawAnalysis.initial_insights ?? rawAnalysis.initialInsights)
    ? ((rawAnalysis.initial_insights ?? rawAnalysis.initialInsights) as unknown[])
    : [];
  const rawQuestions = Array.isArray(
    rawAnalysis.missing_data_questions ?? rawAnalysis.missingDataQuestions
  )
    ? ((rawAnalysis.missing_data_questions ?? rawAnalysis.missingDataQuestions) as unknown[])
    : [];

  const scoreRaw = toFiniteNumber(rawAnalysis.readiness_score ?? rawAnalysis.readinessScore);
  const readinessScore =
    scoreRaw !== null ? Math.max(0, Math.min(100, Math.round(scoreRaw))) : 50;

  const analysis: AiBusinessAnalysisDTO = {
    businessSummary: clampString(
      rawAnalysis.business_summary ?? rawAnalysis.businessSummary,
      800
    ),
    detectedBusinessType: clampString(
      rawAnalysis.detected_business_type ?? rawAnalysis.detectedBusinessType,
      120,
      "General Business"
    ),
    extractedMetrics,
    recommendedKpis,
    documentSummaries,
    periodSeries,
    expenseBreakdown,
    salesChannels,
    initialInsights: rawInsights
      .slice(0, 5)
      .map((s) => clampString(s, 260))
      .filter(Boolean),
    missingDataQuestions: rawQuestions
      .slice(0, 4)
      .map((s) => clampString(s, 220))
      .filter(Boolean),
    readinessScore,
  };

  if (!analysis.businessSummary) return null;

  const computedBaseline: ComputedBaselineDTO = {
    currency: clampString(rawBaseline?.currency, 10, "IDR"),
    monthlyRevenue: toFiniteNumber(
      rawBaseline?.monthly_revenue ?? rawBaseline?.monthlyRevenue
    ),
    monthlyExpenses: toFiniteNumber(
      rawBaseline?.monthly_expenses ?? rawBaseline?.monthlyExpenses
    ),
    estimatedMonthlyProfit: toFiniteNumber(
      rawBaseline?.estimated_monthly_profit ?? rawBaseline?.estimatedMonthlyProfit
    ),
    estimatedNetMarginPct: toFiniteNumber(
      rawBaseline?.estimated_net_margin_pct ?? rawBaseline?.estimatedNetMarginPct
    ),
    targetMarginPct: toFiniteNumber(
      rawBaseline?.target_margin_pct ?? rawBaseline?.targetMarginPct
    ),
    marginGapPct: toFiniteNumber(
      rawBaseline?.margin_gap_pct ?? rawBaseline?.marginGapPct
    ),
    documentsParsedCount:
      toFiniteNumber(
        rawBaseline?.documents_parsed_count ?? rawBaseline?.documentsParsedCount
      ) ?? 0,
    documentsMultimodalCount:
      toFiniteNumber(
        rawBaseline?.documents_multimodal_count ?? rawBaseline?.documentsMultimodalCount
      ) ?? 0,
  };

  const parsingNotesRaw = Array.isArray(obj.parsing_notes ?? obj.parsingNotes)
    ? ((obj.parsing_notes ?? obj.parsingNotes) as unknown[])
    : [];

  // Normalize Layer B deterministic diagnostics, verified metrics, unmapped items, locked metrics, warnings & conflicts
  const rawDiag = parseJsonField(obj.document_diagnostics ?? obj.documentDiagnostics);
  let documentDiagnostics: DocumentDiagnosticsDTO | null = null;
  if (rawDiag) {
    const dtRaw = clampString(rawDiag.document_type ?? rawDiag.documentType, 32, "financial_report");
    const scaleRaw = toFiniteNumber(rawDiag.scale_factor ?? rawDiag.scaleFactor) ?? 1;
    const validScale = [1, 1000, 1000000, 1000000000].includes(scaleRaw) ? scaleRaw : 1;
    const pagesAnalyzedRaw = Array.isArray(rawDiag.pages_analyzed ?? rawDiag.pagesAnalyzed)
      ? ((rawDiag.pages_analyzed ?? rawDiag.pagesAnalyzed) as unknown[])
      : [];
    const retryKeysRaw = Array.isArray(rawDiag.retry_recovered_keys ?? rawDiag.retryRecoveredKeys)
      ? ((rawDiag.retry_recovered_keys ?? rawDiag.retryRecoveredKeys) as unknown[])
      : [];
    const toStrList = (rawArr: unknown, cap: number, maxLen: number): string[] =>
      Array.isArray(rawArr)
        ? rawArr
            .slice(0, cap)
            .map((v) => clampString(v, maxLen))
            .filter(Boolean)
        : [];

    documentDiagnostics = {
      documentType: (VALID_CLASSIFICATIONS.has(dtRaw)
        ? dtRaw
        : "financial_report") as DocumentClassificationType,
      isValidBusinessDocument: Boolean(
        rawDiag.is_valid_business_document ?? rawDiag.isValidBusinessDocument ?? true
      ),
      invalidReason: clampString(rawDiag.invalid_reason ?? rawDiag.invalidReason, 320) || null,
      detectedLanguage: clampString(rawDiag.detected_language ?? rawDiag.detectedLanguage, 24, "en"),
      detectedPeriod: clampString(rawDiag.detected_period ?? rawDiag.detectedPeriod, 64) || null,
      selectedPeriodColumn:
        clampString(rawDiag.selected_period_column ?? rawDiag.selectedPeriodColumn, 64) || null,
      periodGranularity: clampString(
        rawDiag.period_granularity ?? rawDiag.periodGranularity,
        24,
        "unknown"
      ),
      hasComparisonPeriod: Boolean(
        rawDiag.has_comparison_period ?? rawDiag.hasComparisonPeriod ?? false
      ),
      comparisonPeriodLabel:
        clampString(rawDiag.comparison_period_label ?? rawDiag.comparisonPeriodLabel, 64) || null,
      currency: clampString(rawDiag.currency, 10, computedBaseline.currency || "IDR"),
      decimalSeparator: clampString(
        rawDiag.decimal_separator ?? rawDiag.decimalSeparator,
        16,
        "unknown"
      ),
      thousandsSeparator: clampString(
        rawDiag.thousands_separator ?? rawDiag.thousandsSeparator,
        16,
        "unknown"
      ),
      scaleFactor: validScale,
      scaleEvidence: clampString(rawDiag.scale_evidence ?? rawDiag.scaleEvidence, 200) || null,
      availableSections: toStrList(rawDiag.available_sections ?? rawDiag.availableSections, 12, 80),
      missingSections: toStrList(rawDiag.missing_sections ?? rawDiag.missingSections, 12, 80),
      completenessWarnings: toStrList(
        rawDiag.completeness_warnings ?? rawDiag.completenessWarnings,
        8,
        240
      ),
      pagesAnalyzed: pagesAnalyzedRaw
        .map((p) => toFiniteNumber(p))
        .filter((p): p is number => p !== null && p >= 1)
        .map((p) => Math.round(p))
        .slice(0, 25),
      totalPages: Math.max(0, Math.round(toFiniteNumber(rawDiag.total_pages ?? rawDiag.totalPages) ?? 0)),
      retryPerformed: Boolean(rawDiag.retry_performed ?? rawDiag.retryPerformed ?? false),
      retryRecoveredKeys: toStrList(retryKeysRaw, 16, 64),
      rejectedUnverifiedCount: Math.max(
        0,
        Math.round(
          toFiniteNumber(rawDiag.rejected_unverified_count ?? rawDiag.rejectedUnverifiedCount) ?? 0
        )
      ),
    };
  }

  const rawVerified = Array.isArray(obj.verified_metrics ?? obj.verifiedMetrics)
    ? ((obj.verified_metrics ?? obj.verifiedMetrics) as unknown[])
    : [];
  const verifiedMetrics: VerifiedMetricDTO[] = rawVerified
    .slice(0, 40)
    .map((item): VerifiedMetricDTO | null => {
      const m = parseJsonField(item);
      if (!m) return null;
      const key = clampString(m.key, 64);
      const label = clampString(m.label, 120);
      const value = toFiniteNumber(m.value);
      const displayValue = clampString(m.display_value ?? m.displayValue, 80);
      if (!key || !label || value === null || !displayValue) return null;
      const unitRaw = clampString(m.unit, 20, "number");
      const srcRaw = clampString(m.source_type ?? m.sourceType, 32, "verified_document");
      const confRaw = clampString(m.confidence, 20, "high");
      const pageNum = toFiniteNumber(m.page_number ?? m.pageNumber);
      return {
        key,
        label,
        value,
        rawValue: clampString(m.raw_value ?? m.rawValue, 64) || null,
        displayValue,
        unit: (VALID_METRIC_UNITS.has(unitRaw) ? unitRaw : "number") as MetricUnitDTO,
        sourceType: (VALID_SOURCE_TYPES.has(srcRaw)
          ? srcRaw
          : "verified_document") as MetricSourceType,
        sourceReference: clampString(
          m.source_reference ?? m.sourceReference,
          160,
          "Uploaded document"
        ),
        evidenceQuote: clampString(m.evidence_quote ?? m.evidenceQuote, 280) || null,
        pageNumber: pageNum !== null && pageNum >= 1 ? Math.round(pageNum) : null,
        periodLabel: clampString(m.period_label ?? m.periodLabel, 64) || null,
        periodColumn: clampString(m.period_column ?? m.periodColumn, 64) || null,
        confidence: (VALID_CONFIDENCE.has(confRaw)
          ? confRaw
          : "high") as VerifiedMetricDTO["confidence"],
        formula: clampString(m.formula, 120) || null,
        needsReview: Boolean(m.needs_review ?? m.needsReview ?? false),
      };
    })
    .filter((item): item is VerifiedMetricDTO => item !== null);

  const rawUnmapped = Array.isArray(obj.unmapped_items ?? obj.unmappedItems)
    ? ((obj.unmapped_items ?? obj.unmappedItems) as unknown[])
    : [];
  const unmappedItems: UnmappedItemDTO[] = rawUnmapped
    .slice(0, 20)
    .map((item): UnmappedItemDTO | null => {
      const u = parseJsonField(item);
      if (!u) return null;
      const id = clampString(u.id, 64);
      const originalLabel = clampString(u.original_label ?? u.originalLabel, 120);
      const value = toFiniteNumber(u.value);
      const rawValue = clampString(u.raw_value ?? u.rawValue, 64);
      const displayValue = clampString(u.display_value ?? u.displayValue, 80);
      const evidenceQuote = clampString(u.evidence_quote ?? u.evidenceQuote, 280);
      if (!id || !originalLabel || value === null || !displayValue || !evidenceQuote) return null;
      const unitRaw = clampString(u.unit, 20, "currency");
      const confRaw = clampString(u.confidence, 20, "medium");
      const pageNum = toFiniteNumber(u.page_number ?? u.pageNumber);
      return {
        id,
        originalLabel,
        value,
        rawValue: rawValue || String(value),
        displayValue,
        unit: (VALID_METRIC_UNITS.has(unitRaw) ? unitRaw : "currency") as MetricUnitDTO,
        evidenceQuote,
        pageNumber: pageNum !== null && pageNum >= 1 ? Math.round(pageNum) : null,
        periodColumn: clampString(u.period_column ?? u.periodColumn, 64) || null,
        sourceReference: clampString(
          u.source_reference ?? u.sourceReference,
          160,
          "Uploaded document"
        ),
        suggestedMetricKey:
          clampString(u.suggested_metric_key ?? u.suggestedMetricKey, 64) || null,
        confidence: (VALID_CONFIDENCE.has(confRaw)
          ? confRaw
          : "medium") as UnmappedItemDTO["confidence"],
      };
    })
    .filter((item): item is UnmappedItemDTO => item !== null);

  const rawLocked = Array.isArray(obj.locked_metrics ?? obj.lockedMetrics)
    ? ((obj.locked_metrics ?? obj.lockedMetrics) as unknown[])
    : [];
  const lockedMetrics: LockedMetricDTO[] = rawLocked
    .slice(0, 16)
    .map((item): LockedMetricDTO | null => {
      const lm = parseJsonField(item);
      if (!lm) return null;
      const key = clampString(lm.key, 64);
      const label = clampString(lm.label, 120);
      const missingReason = clampString(lm.missing_reason ?? lm.missingReason, 240);
      if (!key || !label || !missingReason) return null;
      const unitRaw = clampString(lm.unit, 20, "currency");
      const reqRaw = Array.isArray(lm.required_inputs ?? lm.requiredInputs)
        ? ((lm.required_inputs ?? lm.requiredInputs) as unknown[])
        : [];
      const requiredInputs: RequiredInputSpecDTO[] = reqRaw
        .slice(0, 4)
        .map((r): RequiredInputSpecDTO | null => {
          const ro = parseJsonField(r);
          if (!ro) return null;
          const rk = clampString(ro.key, 64);
          const rl = clampString(ro.label, 120);
          if (!rk || !rl) return null;
          const ru = clampString(ro.unit, 20, "currency");
          return {
            key: rk,
            label: rl,
            unit: (VALID_METRIC_UNITS.has(ru) ? ru : "currency") as MetricUnitDTO,
            hint: clampString(ro.hint, 180),
          };
        })
        .filter((r): r is RequiredInputSpecDTO => r !== null);
      const sugRaw = Array.isArray(lm.suggested_unmapped_ids ?? lm.suggestedUnmappedIds)
        ? ((lm.suggested_unmapped_ids ?? lm.suggestedUnmappedIds) as unknown[])
        : [];
      return {
        key,
        label,
        unit: (VALID_METRIC_UNITS.has(unitRaw) ? unitRaw : "currency") as MetricUnitDTO,
        description: clampString(lm.description, 220),
        missingReason,
        requiredInputs,
        suggestedUnmappedIds: sugRaw
          .slice(0, 5)
          .map((s) => clampString(s, 64))
          .filter(Boolean),
      };
    })
    .filter((item): item is LockedMetricDTO => item !== null);

  const rawWarnings = Array.isArray(obj.verification_warnings ?? obj.verificationWarnings)
    ? ((obj.verification_warnings ?? obj.verificationWarnings) as unknown[])
    : [];
  const verificationWarnings: VerificationWarningDTO[] = rawWarnings
    .slice(0, 12)
    .map((item): VerificationWarningDTO | null => {
      const w = parseJsonField(item);
      if (!w) return null;
      const code = clampString(w.code, 64);
      const title = clampString(w.title, 140);
      const message = clampString(w.message, 320);
      if (!code || !title || !message) return null;
      const sevRaw = clampString(w.severity, 16, "warning");
      const affRaw = Array.isArray(w.affected_metric_keys ?? w.affectedMetricKeys)
        ? ((w.affected_metric_keys ?? w.affectedMetricKeys) as unknown[])
        : [];
      return {
        code,
        severity: (VALID_SEVERITIES.has(sevRaw) ? sevRaw : "warning") as VerificationWarningDTO["severity"],
        title,
        message,
        affectedMetricKeys: affRaw
          .slice(0, 12)
          .map((k) => clampString(k, 64))
          .filter(Boolean),
        needsReview: Boolean(w.needs_review ?? w.needsReview ?? true),
      };
    })
    .filter((item): item is VerificationWarningDTO => item !== null);

  const rawConflicts = Array.isArray(obj.metric_conflicts ?? obj.metricConflicts)
    ? ((obj.metric_conflicts ?? obj.metricConflicts) as unknown[])
    : [];
  const metricConflicts: MetricConflictDTO[] = rawConflicts
    .slice(0, 12)
    .map((item): MetricConflictDTO | null => {
      const c = parseJsonField(item);
      if (!c) return null;
      const metricKey = clampString(c.metric_key ?? c.metricKey, 64);
      const metricLabel = clampString(c.metric_label ?? c.metricLabel, 120);
      if (!metricKey || !metricLabel) return null;
      const candsRaw = Array.isArray(c.candidates) ? (c.candidates as unknown[]) : [];
      const candidates: MetricConflictCandidateDTO[] = candsRaw
        .slice(0, 6)
        .map((cand): MetricConflictCandidateDTO | null => {
          const co = parseJsonField(cand);
          if (!co) return null;
          const val = toFiniteNumber(co.value);
          const displayVal = clampString(co.display_value ?? co.displayValue, 80);
          if (val === null || !displayVal) return null;
          const srcRaw = clampString(co.source_type ?? co.sourceType, 32, "verified_document");
          const pageNum = toFiniteNumber(co.page_number ?? co.pageNumber);
          return {
            value: val,
            rawValue: clampString(co.raw_value ?? co.rawValue, 64) || null,
            displayValue: displayVal,
            sourceType: (VALID_SOURCE_TYPES.has(srcRaw)
              ? srcRaw
              : "verified_document") as MetricSourceType,
            sourceReference: clampString(
              co.source_reference ?? co.sourceReference,
              160,
              "Uploaded document"
            ),
            evidenceQuote: clampString(co.evidence_quote ?? co.evidenceQuote, 280) || null,
            pageNumber: pageNum !== null && pageNum >= 1 ? Math.round(pageNum) : null,
            periodColumn: clampString(co.period_column ?? co.periodColumn, 64) || null,
          };
        })
        .filter((cand): cand is MetricConflictCandidateDTO => cand !== null);
      if (candidates.length < 2) return null;
      return {
        metricKey,
        metricLabel,
        periodLabel: clampString(c.period_label ?? c.periodLabel, 64) || null,
        candidates,
      };
    })
    .filter((item): item is MetricConflictDTO => item !== null);

  const dmRaw = clampString(obj.display_mode ?? obj.displayMode, 32);
  const displayMode: DashboardDisplayMode | undefined = VALID_DISPLAY_MODES.has(dmRaw)
    ? (dmRaw as DashboardDisplayMode)
    : undefined;

  const rawComp = parseJsonField(obj.completeness);
  const completeness: CompletenessSummaryDTO | null = rawComp
    ? {
        verifiedCoreCount: Math.max(
          0,
          Math.round(toFiniteNumber(rawComp.verified_core_count ?? rawComp.verifiedCoreCount) ?? 0)
        ),
        totalCoreCount: Math.max(
          1,
          Math.round(toFiniteNumber(rawComp.total_core_count ?? rawComp.totalCoreCount) ?? 10)
        ),
        coveragePct: Math.max(
          0,
          Math.min(100, Math.round(toFiniteNumber(rawComp.coverage_pct ?? rawComp.coveragePct) ?? 0))
        ),
        needsReview: Boolean(rawComp.needs_review ?? rawComp.needsReview ?? false),
      }
    : null;

  return {
    analysis,
    computedBaseline,
    modelUsed: clampString(obj.model_used ?? obj.modelUsed, 80, "gemini"),
    parsingNotes: parsingNotesRaw
      .slice(0, 10)
      .map((n) => clampString(n, 200))
      .filter(Boolean),
    documentDiagnostics,
    verifiedMetrics,
    unmappedItems,
    lockedMetrics,
    verificationWarnings,
    metricConflicts,
    displayMode,
    completeness,
  };
}

function toIngestionJobDTO(row: RawIngestionJobRow): IngestionJobDTO {
  const statusVal = VALID_JOB_STATUSES.has(row.status)
    ? (row.status as IngestionJobStatus)
    : "failed";
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    triggerType: (row.trigger_type === "reanalyze" || row.trigger_type === "update"
      ? row.trigger_type
      : "onboarding") as IngestionJobDTO["triggerType"],
    status: statusVal,
    progressPct: Math.max(0, Math.min(100, Number(row.progress_pct) || 0)),
    statusMessage: row.status_message || "",
    modelUsed: row.model_used,
    resultPayload: normalizeEnrichedAnalysis(row.result_payload),
    errorCode: row.error_code,
    errorMessage: row.error_message,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    updatedAt:
      row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
    completedAt:
      row.completed_at instanceof Date
        ? row.completed_at.toISOString()
        : row.completed_at
          ? String(row.completed_at)
          : null,
  };
}

export async function getLatestIngestionJob(
  userId: string,
  workspaceId: string
): Promise<IngestionJobDTO | null> {
  if (!isValidUuid(userId) || !isValidUuid(workspaceId)) {
    return null;
  }

  const [rows] = await runAsUser(userId, (txn) => [
    txn`
      SELECT
        j.id,
        j.workspace_id,
        j.trigger_type,
        j.status,
        j.progress_pct,
        j.status_message,
        j.model_used,
        j.result_payload,
        j.error_code,
        j.error_message,
        j.created_at,
        j.updated_at,
        j.completed_at
      FROM public.workspaces w
      JOIN public.ingestion_jobs j
        ON j.id = w.latest_ingestion_job_id
       AND j.workspace_id = w.id
      WHERE w.id = ${workspaceId}::uuid
      LIMIT 1
    `,
  ]);

  const row = rows?.[0] as unknown as RawIngestionJobRow | undefined;
  return row ? toIngestionJobDTO(row) : null;
}

export async function markJobFailed(
  userId: string,
  jobId: string,
  errorCode: string,
  errorMessage: string
): Promise<IngestionJobDTO | null> {
  const [rows] = await runAsUser(userId, (txn) => [
    txn`
      UPDATE public.ingestion_jobs
      SET
        status = 'failed',
        progress_pct = 100,
        status_message = ${errorMessage.slice(0, 200)},
        error_code = ${errorCode.slice(0, 64)},
        error_message = ${errorMessage.slice(0, 320)},
        completed_at = NOW(),
        updated_at = NOW()
      WHERE id = ${jobId}::uuid
        AND status NOT IN ('ready_preview', 'failed')
      RETURNING
        id,
        workspace_id,
        trigger_type,
        status,
        progress_pct,
        status_message,
        model_used,
        result_payload,
        error_code,
        error_message,
        created_at,
        updated_at,
        completed_at
    `,
  ]);

  const row = rows?.[0] as unknown as RawIngestionJobRow | undefined;
  return row ? toIngestionJobDTO(row) : null;
}

function formatDetailedProfileForAi(
  profile: DetailedOnboardingProfile,
  currency: string
): string {
  if (!hasDetailedProfileData(profile)) return "";
  const lines: string[] = [];

  if (profile.cashOnHand !== null) {
    lines.push(`Cash on hand: ${currency} ${profile.cashOnHand}`);
  }
  if (profile.monthlyRevenueTarget !== null) {
    lines.push(`Monthly revenue target: ${currency} ${profile.monthlyRevenueTarget}`);
  }
  if (profile.topProductName) {
    lines.push(
      `Top product/offer: ${profile.topProductName}${
        profile.topProductRevenue !== null
          ? ` (${currency} ${profile.topProductRevenue}/mo)`
          : ""
      }`
    );
  }
  const costEntries = [
    ["COGS", profile.costBreakdown.cogs],
    ["Payroll", profile.costBreakdown.payroll],
    ["Marketing", profile.costBreakdown.marketing],
    ["Operations", profile.costBreakdown.operations],
  ].filter(([, val]) => val !== null);
  if (costEntries.length > 0) {
    lines.push(
      `Cost breakdown: ${costEntries.map(([k, v]) => `${k}=${currency} ${v}`).join(", ")}`
    );
  }
  if (profile.salesChannels.length > 0) {
    lines.push(
      `Sales channels: ${profile.salesChannels
        .map((c) => `${c.name}=${currency} ${c.monthlyRevenue}`)
        .join(", ")}`
    );
  }
  if (profile.recentPeriods.length > 0) {
    lines.push(
      `Recent periods: ${profile.recentPeriods
        .map(
          (p) =>
            `${p.periodLabel} (rev=${p.revenue ?? "n/a"}, exp=${p.expenses ?? "n/a"})`
        )
        .join("; ")}`
    );
  }
  const cm = profile.customerMetrics;
  const custParts = [
    cm.activeCustomers !== null ? `active=${cm.activeCustomers}` : null,
    cm.newCustomersMonthly !== null ? `new/mo=${cm.newCustomersMonthly}` : null,
    cm.monthlyOrders !== null ? `orders/mo=${cm.monthlyOrders}` : null,
    cm.avgOrderValue !== null ? `AOV=${currency} ${cm.avgOrderValue}` : null,
    cm.repeatCustomerPct !== null ? `repeat=${cm.repeatCustomerPct}%` : null,
  ].filter(Boolean);
  if (custParts.length > 0) {
    lines.push(`Customer & order metrics: ${custParts.join(", ")}`);
  }

  return lines.length > 0 ? `\n\n[Structured Onboarding Inputs]\n${lines.join("\n")}` : "";
}

export interface PreparedAiAnalysisJob {
  job: IngestionJobDTO | null;
  dispatch: (() => Promise<IngestionJobDTO>) | null;
}

/**
 * Atomically records a queued `ingestion_jobs` entry under RLS and returns a deferred
 * `dispatch` closure so API routes can respond immediately while `after()` sends the
 * job to Python FastAPI (`POST /internal/v1/ingest`) without blocking user saves.
 */
export async function prepareWorkspaceAiAnalysis(
  user: AuthenticatedSessionUser,
  workspaceId: string,
  triggerType: "onboarding" | "reanalyze" | "update" = "onboarding"
): Promise<PreparedAiAnalysisJob> {
  if (!isValidUuid(workspaceId)) {
    throw new Error("Invalid workspace ID");
  }

  // 1. Load workspace, uploaded documents, guided detailed profile, active in-flight jobs, and 60s rate count under RLS
  const [wsRows, docRows, activeJobRows, guidedRows, recentCountRows] = await runAsUser(
    user.id,
    (txn) => [
      txn`
        SELECT
          id,
          business_name,
          industry,
          business_model,
          currency,
          reporting_cadence,
          team_size,
          monthly_revenue,
          monthly_expenses,
          target_margin_pct,
          primary_goal,
          business_story,
          key_challenges,
          kpi_dictionary
        FROM public.workspaces
        WHERE id = ${workspaceId}::uuid
        LIMIT 1
      `,
      txn`
        SELECT
          id,
          source_type,
          file_name,
          mime_type,
          storage_key,
          period_label
        FROM public.data_sources
        WHERE workspace_id = ${workspaceId}::uuid
          AND source_type IN ('pdf', 'csv', 'xlsx')
        ORDER BY created_at DESC
        LIMIT 10
      `,
      txn`
        SELECT
          j.id,
          j.workspace_id,
          j.trigger_type,
          j.status,
          j.progress_pct,
          j.status_message,
          j.model_used,
          j.input_snapshot,
          j.result_payload,
          j.error_code,
          j.error_message,
          j.created_at,
          j.updated_at,
          j.completed_at
        FROM public.ingestion_jobs j
        WHERE j.workspace_id = ${workspaceId}::uuid
          AND j.status IN ('queued', 'reading', 'extracting')
          AND j.created_at > NOW() - INTERVAL '10 minutes'
        ORDER BY j.created_at DESC
        LIMIT 1
      `,
      txn`
        SELECT extracted_summary
        FROM public.data_sources
        WHERE workspace_id = ${workspaceId}::uuid
          AND source_type = 'guided_form'
        ORDER BY updated_at DESC
        LIMIT 1
      `,
      txn`
        SELECT count(*)::int AS recent_count
        FROM public.ingestion_jobs
        WHERE user_id = ${user.id}::uuid
          AND created_at > NOW() - INTERVAL '60 seconds'
      `,
    ]
  );

  const workspace = wsRows?.[0] as unknown as RawWorkspaceForAiRow | undefined;
  if (!workspace) {
    throw new Error("Workspace not found");
  }

  const guidedSummaryRow = guidedRows?.[0] as
    | { extracted_summary?: unknown }
    | undefined;
  const detailedProfile = normalizeDetailedProfile(
    parseJsonField(guidedSummaryRow?.extracted_summary)
  );
  const docs = (docRows as unknown as RawDocForAiRow[]) ?? [];

  const hasAnalyzableContext =
    docs.length > 0 ||
    hasAnyGuidedWorkspaceInput({
      monthlyRevenue: toFiniteNumber(workspace.monthly_revenue),
      monthlyExpenses: toFiniteNumber(workspace.monthly_expenses),
      targetMarginPct: toFiniteNumber(workspace.target_margin_pct),
      primaryGoal: workspace.primary_goal,
      businessStory: workspace.business_story,
      keyChallenges: workspace.key_challenges,
      detailedProfile,
    });

  // Never call Gemini when the workspace has neither uploaded documents nor guided business inputs
  if (!hasAnalyzableContext) {
    return { job: null, dispatch: null };
  }

  const detailedAiContext = formatDetailedProfileForAi(
    detailedProfile,
    workspace.currency
  );

  const inputFingerprint = crypto
    .createHash("sha256")
    .update(
      JSON.stringify({
        businessName: workspace.business_name,
        industry: workspace.industry,
        businessModel: workspace.business_model,
        currency: workspace.currency,
        reportingCadence: workspace.reporting_cadence,
        teamSize: workspace.team_size,
        monthlyRevenue: workspace.monthly_revenue,
        monthlyExpenses: workspace.monthly_expenses,
        targetMarginPct: workspace.target_margin_pct,
        primaryGoal: workspace.primary_goal,
        businessStory: workspace.business_story,
        keyChallenges: workspace.key_challenges,
        detailedProfile,
        docIds: docs.map((d) => d.id).sort(),
      })
    )
    .digest("hex")
    .slice(0, 24);

  const inputSnapshot = JSON.stringify({
    fingerprint: inputFingerprint,
    businessName: workspace.business_name,
    industry: workspace.industry,
    documentCount: docs.length,
    documentNames: docs.map((d) => d.file_name).filter(Boolean),
  });

  // Deduplicate rapid double-clicks when an active in-flight job exists on this workspace (< 90s)
  const existingActive = activeJobRows?.[0] as unknown as RawIngestionJobRow | undefined;
  if (existingActive) {
    const existingSnap = parseJsonField(existingActive.input_snapshot);
    const sameInputs = existingSnap?.fingerprint === inputFingerprint;
    const createdAtMs = new Date(existingActive.created_at).getTime();
    if (
      (sameInputs || triggerType === "reanalyze") &&
      Number.isFinite(createdAtMs) &&
      Date.now() - createdAtMs < ACTIVE_JOB_COOLDOWN_MS
    ) {
      return { job: toIngestionJobDTO(existingActive), dispatch: null };
    }
  }

  const recentJobCount = Number(
    (recentCountRows?.[0] as { recent_count?: number } | undefined)?.recent_count ?? 0
  );
  if (recentJobCount >= MAX_INGEST_JOBS_PER_MINUTE) {
    throw new AiRateLimitError(30);
  }

  // 2. Create queued job + point workspace.latest_ingestion_job_id atomically in ONE RLS transaction
  const newJobId = crypto.randomUUID();
  const [insertedRows] = await runAsUser(user.id, (txn) => [
    txn`
      INSERT INTO public.ingestion_jobs (
        id,
        workspace_id,
        user_id,
        trigger_type,
        status,
        progress_pct,
        status_message,
        input_snapshot,
        started_at
      )
      VALUES (
        ${newJobId}::uuid,
        ${workspace.id}::uuid,
        ${user.id}::uuid,
        ${triggerType},
        'queued',
        10,
        'Queued for Python AI engine...',
        ${inputSnapshot}::jsonb,
        NOW()
      )
      RETURNING
        id,
        workspace_id,
        trigger_type,
        status,
        progress_pct,
        status_message,
        model_used,
        result_payload,
        error_code,
        error_message,
        created_at,
        updated_at,
        completed_at
    `,
    txn`
      UPDATE public.workspaces
      SET latest_ingestion_job_id = ${newJobId}::uuid, updated_at = NOW()
      WHERE id = ${workspace.id}::uuid
    `,
  ]);

  const createdRow = insertedRows?.[0] as unknown as RawIngestionJobRow | undefined;
  if (!createdRow) {
    throw new Error("Failed to create ingestion job");
  }

  const job = toIngestionJobDTO(createdRow);

  const dispatch = async (): Promise<IngestionJobDTO> => {
    // 3. Verify internal bridge secret is configured
    const internalSecret = getInternalApiSecret();
    if (!internalSecret || internalSecret.length < 16) {
      const failed = await markJobFailed(
        user.id,
        job.id,
        "BRIDGE_NOT_CONFIGURED",
        "INTERNAL_API_SECRET is not configured. Add it to .env and restart both servers."
      );
      return failed ?? job;
    }

    // 4. Generate short-lived presigned GET URLs for private S3 objects owned by this user
    const presignedDocuments: Array<{
      id: string;
      source_type: "pdf" | "csv" | "xlsx";
      file_name: string;
      mime_type: string | null;
      period_label: string | null;
      presigned_url: string;
    }> = [];

    if (docs.length > 0 && isObjectStorageConfigured()) {
      const expectedPrefix = `users/${user.id}/`;
      for (const doc of docs) {
        if (!doc.storage_key || !doc.storage_key.startsWith(expectedPrefix)) {
          continue;
        }
        try {
          const presignedUrl = await getSignedUrl(
            s3,
            new GetObjectCommand({
              Bucket: ASSETS_BUCKET,
              Key: doc.storage_key,
            }),
            { expiresIn: PRESIGNED_URL_TTL_SECONDS }
          );
          presignedDocuments.push({
            id: doc.id,
            source_type: doc.source_type,
            file_name: doc.file_name || "document",
            mime_type: doc.mime_type,
            period_label: doc.period_label,
            presigned_url: presignedUrl,
          });
        } catch (err) {
          console.error("[ai-jobs] failed signing document URL", err);
        }
      }
    }

    // 5. Parse starter KPIs safely
    let existingKpis: StarterKpi[] = [];
    if (Array.isArray(workspace.kpi_dictionary)) {
      existingKpis = workspace.kpi_dictionary;
    } else if (typeof workspace.kpi_dictionary === "string") {
      try {
        const parsed = JSON.parse(workspace.kpi_dictionary);
        if (Array.isArray(parsed)) existingKpis = parsed as StarterKpi[];
      } catch {
        existingKpis = [];
      }
    }

    // 6. Dispatch async job to Python FastAPI (`POST /internal/v1/ingest`)
    const aiPayload = {
      job_id: job.id,
      user_id: user.id,
      workspace_id: workspace.id,
      trigger_type: triggerType,
      workspace: {
        business_name: workspace.business_name,
        industry: workspace.industry,
        business_model: workspace.business_model,
        currency: workspace.currency,
        reporting_cadence: workspace.reporting_cadence,
        team_size: workspace.team_size,
        monthly_revenue: toFiniteNumber(workspace.monthly_revenue),
        monthly_expenses: toFiniteNumber(workspace.monthly_expenses),
        target_margin_pct: toFiniteNumber(workspace.target_margin_pct),
        primary_goal: workspace.primary_goal,
        business_story:
          `${workspace.business_story ?? ""}${detailedAiContext}`.trim().slice(0, 4000) ||
          null,
        key_challenges: workspace.key_challenges,
        existing_kpis: existingKpis.slice(0, 12),
      },
      documents: presignedDocuments,
    };

    const engineConfig = resolveAiEngineConfig();
    if (!engineConfig.ok) {
      console.error("[ai-jobs] invalid AI_ENGINE_URL configuration", {
        code: engineConfig.code,
      });
      const failed = await markJobFailed(
        user.id,
        job.id,
        engineConfig.code,
        engineConfig.userMessage
      );
      return failed ?? job;
    }

    const engineIngestUrl = `${engineConfig.baseUrl}/internal/v1/ingest`;
    let lastHttpStatus: number | null = null;
    let lastNetworkError: unknown = null;

    for (let attempt = 1; attempt <= FASTAPI_DISPATCH_MAX_ATTEMPTS; attempt += 1) {
      try {
        const response = await fetch(engineIngestUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Internal-Secret": internalSecret,
          },
          body: JSON.stringify(aiPayload),
          signal: AbortSignal.timeout(FASTAPI_DISPATCH_TIMEOUT_MS),
        });

        if (response.ok) {
          return job;
        }

        lastHttpStatus = response.status;
        const isTransientWakeup =
          response.status === 502 ||
          response.status === 503 ||
          response.status === 504;

        if (isTransientWakeup && attempt < FASTAPI_DISPATCH_MAX_ATTEMPTS) {
          await new Promise((resolve) =>
            setTimeout(resolve, FASTAPI_DISPATCH_RETRY_DELAY_MS)
          );
          continue;
        }

        const httpErrorMessage =
          response.status === 401
            ? "AI engine authentication mismatch (INTERNAL_API_SECRET). Ensure Vercel and Railway share the exact same secret."
            : response.status === 503
              ? "AI engine is missing GEMINI_API_KEY or waking up. Check Railway service variables and retry."
              : isTransientWakeup
                ? "The AI engine is waking up or temporarily busy. Please click Retry AI Analysis in a moment."
                : "The AI engine rejected or could not queue this job. Please retry.";

        const failed = await markJobFailed(
          user.id,
          job.id,
          `AI_ENGINE_HTTP_${response.status}`,
          httpErrorMessage
        );
        return failed ?? job;
      } catch (err) {
        lastNetworkError = err;
        if (attempt < FASTAPI_DISPATCH_MAX_ATTEMPTS) {
          await new Promise((resolve) =>
            setTimeout(resolve, FASTAPI_DISPATCH_RETRY_DELAY_MS)
          );
          continue;
        }
      }
    }

    const causeObj =
      lastNetworkError instanceof Error
        ? ((lastNetworkError as { cause?: { code?: string } }).cause ?? null)
        : null;
    const causeCode = causeObj?.code ?? "";
    const errName =
      lastNetworkError instanceof Error ? lastNetworkError.name : "unknown";

    let networkErrorCode = "AI_ENGINE_UNREACHABLE";
    let networkErrorMessage =
      "The AI analysis engine is waking up or temporarily unreachable. Please click Retry AI Analysis in a moment.";

    if (causeCode === "ENOTFOUND" || causeCode === "EAI_AGAIN") {
      networkErrorCode = "AI_ENGINE_DNS_ERROR";
      networkErrorMessage =
        "Cannot resolve AI Engine hostname. Verify AI_ENGINE_URL in Vercel matches your active Railway domain.";
    } else if (errName === "TimeoutError" || errName === "AbortError") {
      networkErrorCode = "AI_ENGINE_DISPATCH_TIMEOUT";
      networkErrorMessage =
        "AI engine took too long to wake up. Wait a few seconds and click Retry AI Analysis.";
    }

    console.error("[ai-jobs] failed reaching FastAPI AI engine", {
      host: engineConfig.host,
      lastHttpStatus,
      errName,
      causeCode,
    });
    const failed = await markJobFailed(
      user.id,
      job.id,
      networkErrorCode,
      networkErrorMessage
    );
    return failed ?? job;
  };

  return { job, dispatch };
}

/**
 * Creates an RLS-protected `ingestion_jobs` record and dispatches it immediately
 * to Python FastAPI (`POST /internal/v1/ingest`) with short-lived presigned URLs.
 */
export async function startWorkspaceAiAnalysis(
  user: AuthenticatedSessionUser,
  workspaceId: string,
  triggerType: "onboarding" | "reanalyze" | "update" = "onboarding"
): Promise<IngestionJobDTO> {
  const prepared = await prepareWorkspaceAiAnalysis(user, workspaceId, triggerType);
  if (!prepared.job) {
    throw new AiEmptyContextError();
  }
  if (!prepared.dispatch) {
    return prepared.job;
  }
  return prepared.dispatch();
}

export interface InternalCallbackInput {
  jobId: string;
  userId: string;
  workspaceId: string;
  status: "reading" | "extracting" | "ready_preview" | "failed";
  progressPct: number;
  statusMessage: string;
  modelUsed: string | null;
  resultPayload: EnrichedAiAnalysisDTO | null;
  errorCode: string | null;
  errorMessage: string | null;
}

export function validateInternalCallbackBody(raw: unknown): InternalCallbackInput | null {
  const obj = parseJsonField(raw);
  if (!obj) return null;

  const jobId = clampString(obj.job_id ?? obj.jobId, 64);
  const userId = clampString(obj.user_id ?? obj.userId, 64);
  const workspaceId = clampString(obj.workspace_id ?? obj.workspaceId, 64);
  const statusRaw = clampString(obj.status, 32);

  if (!isValidUuid(jobId) || !isValidUuid(userId) || !isValidUuid(workspaceId)) {
    return null;
  }

  if (
    statusRaw !== "reading" &&
    statusRaw !== "extracting" &&
    statusRaw !== "ready_preview" &&
    statusRaw !== "failed"
  ) {
    return null;
  }

  const pctNum = toFiniteNumber(obj.progress_pct ?? obj.progressPct) ?? 0;
  const progressPct = Math.max(0, Math.min(100, Math.round(pctNum)));
  const statusMessage = clampString(
    obj.status_message ?? obj.statusMessage,
    240,
    "Processing business data..."
  );

  const normalizedResult =
    statusRaw === "ready_preview"
      ? normalizeEnrichedAnalysis(obj.result_payload ?? obj.resultPayload)
      : null;

  if (statusRaw === "ready_preview" && !normalizedResult) {
    return null;
  }

  return {
    jobId,
    userId,
    workspaceId,
    status: statusRaw,
    progressPct,
    statusMessage,
    modelUsed: clampString(obj.model_used ?? obj.modelUsed, 80) || null,
    resultPayload: normalizedResult,
    errorCode: clampString(obj.error_code ?? obj.errorCode, 64) || null,
    errorMessage: clampString(obj.error_message ?? obj.errorMessage, 320) || null,
  };
}

/**
 * Applies a verified internal FastAPI callback strictly within the owning user's RLS context.
 * Idempotent: ignores updates for jobs that already reached a terminal state.
 */
export async function applyAiCallbackUpdate(
  input: InternalCallbackInput
): Promise<{ found: boolean; updated: boolean }> {
  const [existingRows] = await runAsUser(input.userId, (txn) => [
    txn`
      SELECT id, status
      FROM public.ingestion_jobs
      WHERE id = ${input.jobId}::uuid
        AND workspace_id = ${input.workspaceId}::uuid
      LIMIT 1
    `,
  ]);

  const existing = existingRows?.[0] as { id?: string; status?: string } | undefined;
  if (!existing?.id) {
    return { found: false, updated: false };
  }

  // Never overwrite a completed or failed job with late/stale progress updates
  if (existing.status === "ready_preview" || existing.status === "failed") {
    return { found: true, updated: false };
  }

  if (input.status === "ready_preview" && input.resultPayload) {
    const serializedResult = JSON.stringify(input.resultPayload);
    const refinedKpis = input.resultPayload.analysis.recommendedKpis;
    const shouldUpdateKpis = refinedKpis.length >= 3;
    const serializedKpis = JSON.stringify(refinedKpis);

    await runAsUser(input.userId, (txn) => [
      txn`
        UPDATE public.ingestion_jobs
        SET
          status = 'ready_preview',
          progress_pct = 100,
          status_message = ${input.statusMessage},
          model_used = ${input.modelUsed || input.resultPayload?.modelUsed || null},
          result_payload = ${serializedResult}::jsonb,
          error_code = NULL,
          error_message = NULL,
          completed_at = NOW(),
          updated_at = NOW()
        WHERE id = ${input.jobId}::uuid
          AND workspace_id = ${input.workspaceId}::uuid
          AND status NOT IN ('ready_preview', 'failed')
      `,
      shouldUpdateKpis
        ? txn`
            UPDATE public.workspaces
            SET
              ai_analysis = ${serializedResult}::jsonb,
              kpi_dictionary = ${serializedKpis}::jsonb,
              updated_at = NOW()
            WHERE id = ${input.workspaceId}::uuid
              AND latest_ingestion_job_id = ${input.jobId}::uuid
          `
        : txn`
            UPDATE public.workspaces
            SET
              ai_analysis = ${serializedResult}::jsonb,
              updated_at = NOW()
            WHERE id = ${input.workspaceId}::uuid
              AND latest_ingestion_job_id = ${input.jobId}::uuid
          `,
      txn`
        UPDATE public.data_sources
        SET
          status = 'ready_preview',
          updated_at = NOW()
        WHERE workspace_id = ${input.workspaceId}::uuid
          AND status = 'uploaded'
      `,
    ]);

    await invalidateWorkspaceChatChains(input.userId, input.workspaceId);

    return { found: true, updated: true };
  }

  if (input.status === "failed") {
    await runAsUser(input.userId, (txn) => [
      txn`
        UPDATE public.ingestion_jobs
        SET
          status = 'failed',
          progress_pct = 100,
          status_message = ${input.statusMessage},
          error_code = ${input.errorCode || "AI_PROCESSING_ERROR"},
          error_message = ${input.errorMessage || "AI reading failed. Please retry."},
          completed_at = NOW(),
          updated_at = NOW()
        WHERE id = ${input.jobId}::uuid
          AND workspace_id = ${input.workspaceId}::uuid
          AND status NOT IN ('ready_preview', 'failed')
      `,
    ]);

    return { found: true, updated: true };
  }

  // Intermediate progress update ('reading' | 'extracting')
  await runAsUser(input.userId, (txn) => [
    txn`
      UPDATE public.ingestion_jobs
      SET
        status = ${input.status},
        progress_pct = GREATEST(progress_pct, ${input.progressPct}),
        status_message = ${input.statusMessage},
        updated_at = NOW()
      WHERE id = ${input.jobId}::uuid
        AND workspace_id = ${input.workspaceId}::uuid
        AND status NOT IN ('ready_preview', 'failed')
    `,
  ]);

  return { found: true, updated: true };
}
