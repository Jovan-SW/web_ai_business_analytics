export type IngestionJobStatus =
  | "queued"
  | "reading"
  | "extracting"
  | "ready_preview"
  | "failed";

export type MetricUnitDTO = "currency" | "percent" | "number" | "ratio" | "text";

export type MetricSourceType =
  | "manual_input"
  | "user_mapped_item"
  | "verified_document"
  | "deterministic_derived";

export type DashboardDisplayMode =
  | "invalid_document"
  | "document_summary"
  | "full_dashboard";

export type DocumentClassificationType =
  | "income_statement"
  | "balance_sheet"
  | "cash_flow"
  | "financial_report"
  | "sales_report"
  | "pos_summary"
  | "kpi_report"
  | "invoice_or_receipt"
  | "business_plan"
  | "non_financial"
  | "unreadable";

export interface ExtractedMetricDTO {
  key: string;
  label: string;
  value: number | null;
  displayValue: string;
  unit: MetricUnitDTO;
  period: string | null;
  sourceReference: string;
  confidence: "high" | "medium" | "low";
  sourceType?: MetricSourceType | null;
  evidenceQuote?: string | null;
  pageNumber?: number | null;
  periodColumn?: string | null;
  rawValue?: string | null;
  formula?: string | null;
}

export interface VerifiedMetricDTO {
  key: string;
  label: string;
  value: number;
  rawValue: string | null;
  displayValue: string;
  unit: MetricUnitDTO;
  sourceType: MetricSourceType;
  sourceReference: string;
  evidenceQuote: string | null;
  pageNumber: number | null;
  periodLabel: string | null;
  periodColumn: string | null;
  confidence: "high" | "medium" | "low";
  formula: string | null;
  needsReview: boolean;
}

export interface UnmappedItemDTO {
  id: string;
  originalLabel: string;
  value: number;
  rawValue: string;
  displayValue: string;
  unit: MetricUnitDTO;
  evidenceQuote: string;
  pageNumber: number | null;
  periodColumn: string | null;
  sourceReference: string;
  suggestedMetricKey: string | null;
  confidence: "high" | "medium" | "low";
}

export interface RequiredInputSpecDTO {
  key: string;
  label: string;
  unit: MetricUnitDTO;
  hint: string;
}

export interface LockedMetricDTO {
  key: string;
  label: string;
  unit: MetricUnitDTO;
  description: string;
  missingReason: string;
  requiredInputs: RequiredInputSpecDTO[];
  suggestedUnmappedIds: string[];
}

export interface VerificationWarningDTO {
  code: string;
  severity: "info" | "warning" | "error";
  title: string;
  message: string;
  affectedMetricKeys: string[];
  needsReview: boolean;
}

export interface MetricConflictCandidateDTO {
  value: number;
  rawValue: string | null;
  displayValue: string;
  sourceType: MetricSourceType;
  sourceReference: string;
  evidenceQuote: string | null;
  pageNumber: number | null;
  periodColumn: string | null;
}

export interface MetricConflictDTO {
  metricKey: string;
  metricLabel: string;
  periodLabel: string | null;
  candidates: MetricConflictCandidateDTO[];
}

export interface DocumentDiagnosticsDTO {
  documentType: DocumentClassificationType;
  isValidBusinessDocument: boolean;
  invalidReason: string | null;
  detectedLanguage: string;
  detectedPeriod: string | null;
  selectedPeriodColumn: string | null;
  periodGranularity: string;
  hasComparisonPeriod: boolean;
  comparisonPeriodLabel: string | null;
  currency: string;
  decimalSeparator: string;
  thousandsSeparator: string;
  scaleFactor: number;
  scaleEvidence: string | null;
  availableSections: string[];
  missingSections: string[];
  completenessWarnings: string[];
  pagesAnalyzed: number[];
  totalPages: number;
  retryPerformed: boolean;
  retryRecoveredKeys: string[];
  rejectedUnverifiedCount: number;
}

export interface CompletenessSummaryDTO {
  verifiedCoreCount: number;
  totalCoreCount: number;
  coveragePct: number;
  needsReview: boolean;
}

export interface SalesChannelItemDTO {
  channelName: string;
  revenue: number;
  sourceReference: string;
  evidenceQuote?: string | null;
  pageNumber?: number | null;
}

export interface RecommendedKpiDTO {
  key: string;
  label: string;
  unit: "currency" | "percent" | "number" | "ratio";
  description: string;
}

export interface DocumentReadSummaryDTO {
  fileName: string;
  sourceType: "pdf" | "csv" | "xlsx";
  detectedPeriod: string | null;
  summary: string;
  keyHighlights: string[];
}

export interface FinancialPeriodPointDTO {
  periodLabel: string;
  revenue: number | null;
  expenses: number | null;
  profit: number | null;
  sourceReference: string;
}

export interface ExpenseBreakdownItemDTO {
  category: string;
  amount: number;
  sourceReference: string;
}

export interface AiBusinessAnalysisDTO {
  businessSummary: string;
  detectedBusinessType: string;
  extractedMetrics: ExtractedMetricDTO[];
  recommendedKpis: RecommendedKpiDTO[];
  documentSummaries: DocumentReadSummaryDTO[];
  periodSeries: FinancialPeriodPointDTO[];
  expenseBreakdown: ExpenseBreakdownItemDTO[];
  salesChannels?: SalesChannelItemDTO[];
  initialInsights: string[];
  missingDataQuestions: string[];
  readinessScore: number;
}

export interface ComputedBaselineDTO {
  currency: string;
  monthlyRevenue: number | null;
  monthlyExpenses: number | null;
  estimatedMonthlyProfit: number | null;
  estimatedNetMarginPct: number | null;
  targetMarginPct: number | null;
  marginGapPct: number | null;
  documentsParsedCount: number;
  documentsMultimodalCount: number;
}

export interface EnrichedAiAnalysisDTO {
  analysis: AiBusinessAnalysisDTO;
  computedBaseline: ComputedBaselineDTO;
  modelUsed: string;
  parsingNotes: string[];
  documentDiagnostics?: DocumentDiagnosticsDTO | null;
  verifiedMetrics?: VerifiedMetricDTO[];
  unmappedItems?: UnmappedItemDTO[];
  lockedMetrics?: LockedMetricDTO[];
  verificationWarnings?: VerificationWarningDTO[];
  metricConflicts?: MetricConflictDTO[];
  displayMode?: DashboardDisplayMode;
  completeness?: CompletenessSummaryDTO | null;
}

export interface ManualMetricOverrideDTO {
  value: number;
  periodLabel: string | null;
  updatedAt: string;
  note?: string | null;
}

export interface UserMappedMetricDTO {
  unmappedId: string;
  originalLabel: string;
  value: number;
  rawValue: string;
  sourceReference: string;
  evidenceQuote: string | null;
  pageNumber: number | null;
  periodColumn: string | null;
  updatedAt: string;
}

export interface ResolvedConflictOverrideDTO {
  value: number;
  sourceReference: string;
  evidenceQuote: string | null;
  pageNumber: number | null;
  periodColumn: string | null;
  updatedAt: string;
}

export interface WorkspaceMetricOverrides {
  manualValues: Record<string, ManualMetricOverrideDTO>;
  mappedUnmappedItems: Record<string, UserMappedMetricDTO>;
  resolvedConflicts: Record<string, ResolvedConflictOverrideDTO>;
}

export interface IngestionJobDTO {
  id: string;
  workspaceId: string;
  triggerType: "onboarding" | "reanalyze" | "update";
  status: IngestionJobStatus;
  progressPct: number;
  statusMessage: string;
  modelUsed: string | null;
  resultPayload: EnrichedAiAnalysisDTO | null;
  errorCode: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export function isActiveJobStatus(status: IngestionJobStatus | null | undefined): boolean {
  return status === "queued" || status === "reading" || status === "extracting";
}
