from __future__ import annotations

from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field


class CopilotMetricSnapshot(BaseModel):
    key: str = Field(..., min_length=1, max_length=80)
    label: str = Field(..., min_length=1, max_length=140)
    value: float | None = None
    display_value: str = Field(..., min_length=1, max_length=80)
    unit: str = Field(default="number", max_length=24)
    source_type: str = Field(default="verified_document", max_length=40)
    source_reference: str = Field(default="", max_length=200)
    period_label: str | None = Field(default=None, max_length=64)
    page_number: int | None = None


class CopilotExpenseItem(BaseModel):
    category: str = Field(..., min_length=1, max_length=100)
    amount: float
    share_pct: float | None = None


class CopilotPeriodPoint(BaseModel):
    label: str = Field(..., min_length=1, max_length=64)
    revenue: float | None = None
    expenses: float | None = None
    profit: float | None = None


class CopilotSalesChannel(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    value: float
    share_pct: float | None = None


class CopilotLockedMetric(BaseModel):
    key: str = Field(..., min_length=1, max_length=80)
    label: str = Field(..., min_length=1, max_length=140)
    reason: str = Field(default="", max_length=240)


class CopilotWarningItem(BaseModel):
    code: str = Field(default="", max_length=80)
    severity: str = Field(default="warning", max_length=24)
    title: str = Field(..., min_length=1, max_length=160)
    detail: str = Field(default="", max_length=320)


class CopilotBusinessFingerprint(BaseModel):
    industry_lens: str = Field(default="", max_length=400)
    stage_signal: str = Field(default="baseline_building", max_length=80)
    dominant_cost_driver: str | None = Field(default=None, max_length=160)
    dominant_channel: str | None = Field(default=None, max_length=140)


class CopilotDocumentSummary(BaseModel):
    file_name: str = Field(..., min_length=1, max_length=140)
    detected_period: str | None = Field(default=None, max_length=80)
    summary: str = Field(default="", max_length=320)
    key_highlights: list[str] = Field(default_factory=list, max_length=6)


class CopilotUnmappedHighlight(BaseModel):
    label: str = Field(..., min_length=1, max_length=140)
    display_value: str = Field(..., min_length=1, max_length=80)
    source_reference: str = Field(default="", max_length=140)


class CopilotKpiItem(BaseModel):
    key: str = Field(..., min_length=1, max_length=80)
    label: str = Field(..., min_length=1, max_length=120)
    unit: str = Field(default="number", max_length=24)


class CopilotScenarioCard(BaseModel):
    name: str
    horizon_label: str
    projected_revenue: float | None = None
    projected_expenses: float | None = None
    projected_profit: float | None = None
    projected_margin_pct: float | None = None
    assumption: str


class CopilotPrecomputedForecast(BaseModel):
    basis: str = Field(default="single_period_baseline", max_length=80)
    trend_direction: str = Field(default="stabil", max_length=32)
    historical_revenue_growth_pct_per_period: float | None = None
    scenarios: list[CopilotScenarioCard] = Field(default_factory=list, max_length=4)


class CopilotAnalysisSync(BaseModel):
    status: Literal["synced", "processing", "failed", "manual_only"] = "synced"
    job_status: str | None = Field(default=None, max_length=32)
    job_progress_pct: int | None = None
    job_status_message: str | None = Field(default=None, max_length=200)
    last_analyzed_at: str | None = Field(default=None, max_length=64)
    document_count: int = 0
    override_count: int = 0
    completeness_pct: int | None = None


class CopilotActiveDocument(BaseModel):
    file_name: str = Field(..., min_length=1, max_length=140)
    source_type: str = Field(default="pdf", max_length=24)
    period_label: str | None = Field(default=None, max_length=64)
    status: str = Field(default="uploaded", max_length=32)
    uploaded_at: str = Field(default="", max_length=64)


class CopilotDocumentDiagnostics(BaseModel):
    classification: str | None = Field(default=None, max_length=48)
    detected_period: str | None = Field(default=None, max_length=64)
    currency: str | None = Field(default=None, max_length=16)
    is_multi_period: bool = False
    page_count: int | None = None


class CopilotDashboardKpiTile(BaseModel):
    key: str = Field(..., min_length=1, max_length=80)
    label: str = Field(..., min_length=1, max_length=140)
    display_value: str = Field(..., min_length=1, max_length=80)
    unit: str = Field(default="number", max_length=24)
    source_type: str = Field(default="verified_document", max_length=40)
    source_reference: str = Field(default="", max_length=200)
    period_label: str | None = Field(default=None, max_length=64)
    subline: str | None = Field(default=None, max_length=160)
    needs_review: bool = False


class CopilotUserOverride(BaseModel):
    key: str = Field(..., min_length=1, max_length=80)
    label: str = Field(..., min_length=1, max_length=140)
    override_type: Literal["manual_input", "user_mapped_item", "resolved_conflict"] = "manual_input"
    value: float
    display_value: str = Field(..., min_length=1, max_length=80)
    period_label: str | None = Field(default=None, max_length=64)
    note: str | None = Field(default=None, max_length=200)
    updated_at: str | None = Field(default=None, max_length=64)


class CopilotMetricConflictCandidate(BaseModel):
    value: float
    source_reference: str = Field(default="", max_length=160)
    period_column: str | None = Field(default=None, max_length=64)


class CopilotMetricConflict(BaseModel):
    metric_key: str = Field(..., min_length=1, max_length=80)
    metric_label: str = Field(..., min_length=1, max_length=140)
    period_label: str | None = Field(default=None, max_length=64)
    candidates: list[CopilotMetricConflictCandidate] = Field(default_factory=list, max_length=4)


class CopilotAllocationSegment(BaseModel):
    label: str = Field(..., min_length=1, max_length=100)
    value: float
    share_pct: float | None = None
    detail: str = Field(default="", max_length=160)


class CopilotWorkspaceDigest(BaseModel):
    workspace_id: UUID
    dashboard_updated_at: str | None = Field(default=None, max_length=64)
    analysis_sync: CopilotAnalysisSync | None = None
    business_name: str = Field(..., min_length=1, max_length=160)
    industry: str = Field(default="other", max_length=64)
    industry_label: str = Field(default="Business", max_length=120)
    detected_business_type: str | None = Field(default=None, max_length=120)
    business_model: str = Field(default="b2c", max_length=40)
    currency: str = Field(default="IDR", max_length=10)
    currency_symbol: str = Field(default="Rp", max_length=10)
    reporting_cadence: str = Field(default="monthly", max_length=32)
    team_size: str | None = Field(default=None, max_length=40)
    display_mode: str = Field(default="full_dashboard", max_length=32)
    health_score: int | None = None
    health_headline: str | None = Field(default=None, max_length=180)
    health_summary: str | None = Field(default=None, max_length=280)
    readiness_score: int | None = None
    business_fingerprint: CopilotBusinessFingerprint | None = None
    business_summary: str | None = Field(default=None, max_length=500)

    monthly_revenue: float | None = None
    monthly_expenses: float | None = None
    monthly_profit: float | None = None
    net_margin_pct: float | None = None
    expense_ratio_pct: float | None = None
    target_margin_pct: float | None = None
    profit_gap_to_target: float | None = None
    revenue_source_label: str | None = Field(default=None, max_length=120)
    expenses_source_label: str | None = Field(default=None, max_length=120)

    cash_on_hand: float | None = None
    cash_reserve_months: float | None = None
    runway_months: float | None = None
    is_deficit_burn: bool | None = None
    monthly_revenue_target: float | None = None
    revenue_target_pct: float | None = None
    revenue_gap_to_target: float | None = None
    top_product_name: str | None = Field(default=None, max_length=140)
    top_product_revenue: float | None = None
    top_product_share_pct: float | None = None

    active_customers: float | None = None
    new_customers_monthly: float | None = None
    monthly_orders: float | None = None
    repeat_customer_pct: float | None = None
    avg_order_value: float | None = None
    revenue_per_customer: float | None = None
    orders_per_customer: float | None = None
    estimated_cac: float | None = None

    primary_goal: str | None = Field(default=None, max_length=300)
    business_story: str | None = Field(default=None, max_length=1500)
    key_challenges: str | None = Field(default=None, max_length=800)

    document_names: list[str] = Field(default_factory=list, max_length=15)
    active_documents: list[CopilotActiveDocument] = Field(default_factory=list, max_length=15)
    document_diagnostics: CopilotDocumentDiagnostics | None = None
    document_summaries: list[CopilotDocumentSummary] = Field(default_factory=list, max_length=8)
    dashboard_kpi_tiles: list[CopilotDashboardKpiTile] = Field(default_factory=list, max_length=8)
    user_overrides: list[CopilotUserOverride] = Field(default_factory=list, max_length=16)
    metric_conflicts: list[CopilotMetricConflict] = Field(default_factory=list, max_length=8)
    allocation_title: str | None = Field(default=None, max_length=100)
    allocation_segments: list[CopilotAllocationSegment] = Field(default_factory=list, max_length=8)
    unmapped_highlights: list[CopilotUnmappedHighlight] = Field(default_factory=list, max_length=10)
    kpi_dictionary: list[CopilotKpiItem] = Field(default_factory=list, max_length=12)
    precomputed_forecast_3m: CopilotPrecomputedForecast | None = None
    verified_metrics: list[CopilotMetricSnapshot] = Field(default_factory=list, max_length=24)
    period_series: list[CopilotPeriodPoint] = Field(default_factory=list, max_length=18)
    expense_breakdown: list[CopilotExpenseItem] = Field(default_factory=list, max_length=12)
    sales_channels: list[CopilotSalesChannel] = Field(default_factory=list, max_length=10)
    locked_metrics: list[CopilotLockedMetric] = Field(default_factory=list, max_length=10)
    warnings: list[CopilotWarningItem] = Field(default_factory=list, max_length=10)
    initial_insights: list[str] = Field(default_factory=list, max_length=8)
    missing_data_questions: list[str] = Field(default_factory=list, max_length=8)


class CopilotFallbackMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=6000)


class CopilotChatRequest(BaseModel):
    user_id: UUID
    workspace_id: UUID
    session_id: UUID
    message: str = Field(..., min_length=1, max_length=4000)
    input_mode: Literal["text", "voice"] = "text"
    previous_interaction_id: str | None = Field(default=None, max_length=256)
    context_delta: str | None = Field(default=None, max_length=2400)
    workspace_digest: CopilotWorkspaceDigest
    fallback_history: list[CopilotFallbackMessage] = Field(default_factory=list, max_length=12)


class CopilotTokenUsage(BaseModel):
    input_tokens: int | None = None
    output_tokens: int | None = None
    total_tokens: int | None = None
    cached_tokens: int | None = None
