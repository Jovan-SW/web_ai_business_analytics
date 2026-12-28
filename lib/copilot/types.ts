export type ChatInputMode = "text" | "voice";

export type CopilotMascotPose =
  | "idle"
  | "hello"
  | "listening"
  | "thinking"
  | "happy"
  | "caution";

export type StarterPromptIconKey =
  | "profit"
  | "forecast"
  | "margin"
  | "risk"
  | "target"
  | "product"
  | "unlock";

export interface StarterPromptDTO {
  id: string;
  label: string;
  prompt: string;
  iconKey: StarterPromptIconKey;
}

export interface ChatScenarioCardDTO {
  name: string;
  horizon_label: string;
  projected_revenue: number | null;
  projected_expenses: number | null;
  projected_profit: number | null;
  projected_margin_pct: number | null;
  assumption: string;
}

export interface ChatTokenUsageDTO {
  input_tokens: number | null;
  output_tokens: number | null;
  total_tokens: number | null;
  cached_tokens: number | null;
}

export interface ChatStructuredBlocksDTO {
  followUps?: string[];
  scenarios?: ChatScenarioCardDTO[];
  toolsUsed?: string[];
  contextUpdated?: boolean;
  recoveredChain?: boolean;
}

export interface ChatMessageDTO {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  inputMode: ChatInputMode;
  content: string;
  structuredBlocks: ChatStructuredBlocksDTO;
  modelUsed: string | null;
  createdAt: string;
}

export interface ChatSessionSummaryDTO {
  id: string;
  workspaceId: string;
  title: string;
  pinned: boolean;
  modelUsed: string | null;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
  lastPreview?: string | null;
}

export interface CopilotBusinessFingerprintPayload {
  industry_lens: string;
  stage_signal: string;
  dominant_cost_driver: string | null;
  dominant_channel: string | null;
}

export interface CopilotDocumentSummaryPayload {
  file_name: string;
  detected_period: string | null;
  summary: string;
  key_highlights: string[];
}

export interface CopilotUnmappedHighlightPayload {
  label: string;
  display_value: string;
  source_reference: string;
}

export interface CopilotPrecomputedForecastPayload {
  basis: string;
  trend_direction: string;
  historical_revenue_growth_pct_per_period: number | null;
  scenarios: ChatScenarioCardDTO[];
}

export interface CopilotAnalysisSyncPayload {
  status: "synced" | "processing" | "failed" | "manual_only";
  job_status: string | null;
  job_progress_pct: number | null;
  job_status_message: string | null;
  last_analyzed_at: string | null;
  document_count: number;
  override_count: number;
  completeness_pct: number | null;
}

export interface CopilotActiveDocumentPayload {
  file_name: string;
  source_type: string;
  period_label: string | null;
  status: string;
  uploaded_at: string;
}

export interface CopilotDocumentDiagnosticsPayload {
  classification: string | null;
  detected_period: string | null;
  currency: string | null;
  is_multi_period: boolean;
  page_count: number | null;
}

export interface CopilotDashboardKpiTilePayload {
  key: string;
  label: string;
  display_value: string;
  unit: string;
  source_type: string;
  source_reference: string;
  period_label: string | null;
  subline: string | null;
  needs_review: boolean;
}

export interface CopilotUserOverridePayload {
  key: string;
  label: string;
  override_type: "manual_input" | "user_mapped_item" | "resolved_conflict";
  value: number;
  display_value: string;
  period_label: string | null;
  note: string | null;
  updated_at: string | null;
}

export interface CopilotMetricConflictPayload {
  metric_key: string;
  metric_label: string;
  period_label: string | null;
  candidates: Array<{
    value: number;
    source_reference: string;
    period_column: string | null;
  }>;
}

export interface CopilotAllocationSegmentPayload {
  label: string;
  value: number;
  share_pct: number | null;
  detail: string;
}

export interface CopilotDashboardSyncSummaryDTO {
  workspaceId: string;
  businessName: string;
  contextVersionHash: string;
  dashboardUpdatedAt: string;
  analysisStatus: "synced" | "processing" | "failed" | "manual_only";
  jobStatus: string | null;
  lastAnalyzedAt: string | null;
  documentCount: number;
  overrideCount: number;
  completenessPct: number | null;
}

export interface CopilotWorkspaceDigestPayload {
  workspace_id: string;
  dashboard_updated_at?: string | null;
  analysis_sync?: CopilotAnalysisSyncPayload | null;
  business_name: string;
  industry: string;
  industry_label: string;
  detected_business_type: string | null;
  business_model: string;
  currency: string;
  currency_symbol: string;
  reporting_cadence: string;
  team_size: string | null;
  display_mode: string;
  health_score: number | null;
  health_headline: string | null;
  health_summary?: string | null;
  readiness_score?: number | null;
  business_fingerprint?: CopilotBusinessFingerprintPayload | null;
  business_summary?: string | null;

  monthly_revenue: number | null;
  monthly_expenses: number | null;
  monthly_profit: number | null;
  net_margin_pct: number | null;
  expense_ratio_pct: number | null;
  target_margin_pct: number | null;
  profit_gap_to_target: number | null;
  revenue_source_label?: string | null;
  expenses_source_label?: string | null;

  cash_on_hand: number | null;
  cash_reserve_months?: number | null;
  runway_months: number | null;
  is_deficit_burn?: boolean | null;
  monthly_revenue_target: number | null;
  revenue_target_pct?: number | null;
  revenue_gap_to_target?: number | null;
  top_product_name: string | null;
  top_product_revenue: number | null;
  top_product_share_pct?: number | null;

  active_customers: number | null;
  new_customers_monthly?: number | null;
  monthly_orders?: number | null;
  repeat_customer_pct: number | null;
  avg_order_value: number | null;
  revenue_per_customer?: number | null;
  orders_per_customer?: number | null;
  estimated_cac: number | null;

  primary_goal: string | null;
  business_story: string | null;
  key_challenges: string | null;

  document_names: string[];
  active_documents?: CopilotActiveDocumentPayload[];
  document_diagnostics?: CopilotDocumentDiagnosticsPayload | null;
  document_summaries?: CopilotDocumentSummaryPayload[];
  dashboard_kpi_tiles?: CopilotDashboardKpiTilePayload[];
  user_overrides?: CopilotUserOverridePayload[];
  metric_conflicts?: CopilotMetricConflictPayload[];
  allocation_title?: string | null;
  allocation_segments?: CopilotAllocationSegmentPayload[];
  unmapped_highlights?: CopilotUnmappedHighlightPayload[];
  kpi_dictionary?: Array<{ key: string; label: string; unit: string }>;
  precomputed_forecast_3m?: CopilotPrecomputedForecastPayload | null;
  verified_metrics: Array<{
    key: string;
    label: string;
    value: number | null;
    display_value: string;
    unit: string;
    source_type: string;
    source_reference: string;
    period_label: string | null;
    page_number: number | null;
  }>;
  period_series: Array<{
    label: string;
    revenue: number | null;
    expenses: number | null;
    profit: number | null;
  }>;
  expense_breakdown: Array<{
    category: string;
    amount: number;
    share_pct: number | null;
  }>;
  sales_channels: Array<{
    name: string;
    value: number;
    share_pct: number | null;
  }>;
  locked_metrics: Array<{
    key: string;
    label: string;
    reason: string;
  }>;
  warnings: Array<{
    code: string;
    severity: string;
    title: string;
    detail: string;
  }>;
  initial_insights: string[];
  missing_data_questions: string[];
}
