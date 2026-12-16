export type IngestionJobStatus =
  | "queued"
  | "reading"
  | "extracting"
  | "ready_preview"
  | "failed";

export interface ExtractedMetricDTO {
  key: string;
  label: string;
  value: number | null;
  displayValue: string;
  unit: "currency" | "percent" | "number" | "ratio" | "text";
  period: string | null;
  sourceReference: string;
  confidence: "high" | "medium" | "low";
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
