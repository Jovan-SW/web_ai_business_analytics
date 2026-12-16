from __future__ import annotations

from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field


class StarterKpiInput(BaseModel):
    key: str = Field(..., min_length=1, max_length=64)
    label: str = Field(..., min_length=1, max_length=120)
    unit: Literal["currency", "percent", "number", "ratio"] = "number"
    description: str = Field(default="", max_length=300)


class DocumentInput(BaseModel):
    id: UUID
    source_type: Literal["pdf", "csv", "xlsx"]
    file_name: str = Field(..., min_length=1, max_length=160)
    mime_type: str | None = Field(default=None, max_length=120)
    period_label: str | None = Field(default=None, max_length=64)
    presigned_url: str = Field(..., min_length=12, max_length=4096)


class WorkspaceContextInput(BaseModel):
    business_name: str = Field(..., min_length=1, max_length=120)
    industry: str = Field(..., min_length=1, max_length=64)
    business_model: str = Field(default="b2c", max_length=32)
    currency: str = Field(default="IDR", max_length=10)
    reporting_cadence: str = Field(default="monthly", max_length=32)
    team_size: str | None = Field(default=None, max_length=32)
    monthly_revenue: float | None = Field(default=None, ge=0)
    monthly_expenses: float | None = Field(default=None, ge=0)
    target_margin_pct: float | None = Field(default=None, ge=0, le=100)
    primary_goal: str | None = Field(default=None, max_length=240)
    business_story: str | None = Field(default=None, max_length=4000)
    key_challenges: str | None = Field(default=None, max_length=1500)
    existing_kpis: list[StarterKpiInput] = Field(default_factory=list, max_length=20)


class IngestRequest(BaseModel):
    job_id: UUID
    user_id: UUID
    workspace_id: UUID
    trigger_type: Literal["onboarding", "reanalyze", "update"] = "onboarding"
    workspace: WorkspaceContextInput
    documents: list[DocumentInput] = Field(default_factory=list, max_length=10)


class IngestAcceptedResponse(BaseModel):
    job_id: UUID
    status: Literal["accepted"] = "accepted"
    message: str = "Ingestion job queued for AI reading"


# --- Structured Output returned by Gemini (1-shot Pydantic schema) ---

class ExtractedMetric(BaseModel):
    key: str = Field(..., description="Snake_case canonical KPI key, e.g. monthly_revenue, food_cost_pct")
    label: str = Field(..., description="Human readable metric name")
    value: float | None = Field(default=None, description="Numeric value if explicitly present or reliably derived")
    display_value: str = Field(..., description="Formatted human-readable value with unit/currency")
    unit: Literal["currency", "percent", "number", "ratio", "text"] = "number"
    period: str | None = Field(default=None, description="Period label if known, e.g. Dec 2026 or Monthly")
    source_reference: str = Field(..., description="Exact document filename & page/sheet, or 'Guided business profile'")
    confidence: Literal["high", "medium", "low"] = "medium"


class RecommendedKpi(BaseModel):
    key: str = Field(..., description="Snake_case KPI identifier")
    label: str = Field(..., description="Clear metric title")
    unit: Literal["currency", "percent", "number", "ratio"] = "number"
    description: str = Field(..., description="Why this KPI matters specifically for this business")


class DocumentReadSummary(BaseModel):
    file_name: str
    source_type: Literal["pdf", "csv", "xlsx"]
    detected_period: str | None = None
    summary: str = Field(..., description="Concise 1-2 sentence summary of what was read in this document")
    key_highlights: list[str] = Field(default_factory=list, max_length=5)


class FinancialPeriodPoint(BaseModel):
    period_label: str = Field(..., max_length=48, description="Exact period label from document, e.g. 'Jan 2026', 'Week 1', 'Q4'")
    revenue: float | None = Field(default=None, description="Exact revenue figure for this period if stated")
    expenses: float | None = Field(default=None, description="Exact total expenses figure for this period if stated")
    profit: float | None = Field(default=None, description="Exact profit figure for this period if stated or computed from revenue - expenses")
    source_reference: str = Field(..., max_length=160, description="Exact filename & page/sheet citation")


class ExpenseBreakdownItem(BaseModel):
    category: str = Field(..., max_length=80, description="Exact expense category name from document or narrative, e.g. 'Raw Materials', 'Payroll', 'Rent'")
    amount: float = Field(..., ge=0, description="Exact numeric expense amount in workspace currency")
    source_reference: str = Field(..., max_length=160, description="Exact filename & page/sheet or 'Guided business profile'")


class AiBusinessAnalysis(BaseModel):
    business_summary: str = Field(
        ...,
        description="Plain, executive 2-3 sentence understanding of what this business does, its revenue drivers, and current health.",
    )
    detected_business_type: str = Field(
        ...,
        description="Specific refined business category inferred from both documents and narrative.",
    )
    extracted_metrics: list[ExtractedMetric] = Field(
        default_factory=list,
        description="Up to 10 concrete metrics read from the user's documents or narrative with source citations.",
    )
    recommended_kpis: list[RecommendedKpi] = Field(
        default_factory=list,
        description="4 to 6 tailored KPIs for the business's Metric Dictionary (Kamus KPI).",
    )
    document_summaries: list[DocumentReadSummary] = Field(
        default_factory=list,
        description="Summary of each uploaded document that was read.",
    )
    period_series: list[FinancialPeriodPoint] = Field(
        default_factory=list,
        description="Chronological financial periods ONLY if explicitly present in uploaded documents or narrative. Return empty list [] if only a single baseline or no multi-period table exists. NEVER invent periods.",
    )
    expense_breakdown: list[ExpenseBreakdownItem] = Field(
        default_factory=list,
        description="Actual itemized expense categories ONLY if explicitly stated in documents or narrative. Return empty list [] if no cost breakdown was given. NEVER estimate or invent splits.",
    )
    initial_insights: list[str] = Field(
        default_factory=list,
        description="3 to 4 sharp, grounded business observations or risks spotted from the provided inputs.",
    )
    missing_data_questions: list[str] = Field(
        default_factory=list,
        description="Up to 3 concise follow-up questions about missing numbers that would make the future dashboard stronger.",
    )
    readiness_score: int = Field(
        ...,
        ge=0,
        le=100,
        description="0-100 score representing how complete the data is to build an accurate interactive dashboard.",
    )


class ComputedBaseline(BaseModel):
    currency: str
    monthly_revenue: float | None = None
    monthly_expenses: float | None = None
    estimated_monthly_profit: float | None = None
    estimated_net_margin_pct: float | None = None
    target_margin_pct: float | None = None
    margin_gap_pct: float | None = None
    documents_parsed_count: int = 0
    documents_multimodal_count: int = 0


class EnrichedAnalysisPayload(BaseModel):
    analysis: AiBusinessAnalysis
    computed_baseline: ComputedBaseline
    model_used: str
    parsing_notes: list[str] = Field(default_factory=list)


class CallbackPayload(BaseModel):
    job_id: UUID
    user_id: UUID
    workspace_id: UUID
    status: Literal["reading", "extracting", "ready_preview", "failed"]
    progress_pct: int = Field(..., ge=0, le=100)
    status_message: str = Field(..., min_length=1, max_length=240)
    model_used: str | None = Field(default=None, max_length=80)
    result_payload: EnrichedAnalysisPayload | None = None
    error_code: str | None = Field(default=None, max_length=64)
    error_message: str | None = Field(default=None, max_length=320)
