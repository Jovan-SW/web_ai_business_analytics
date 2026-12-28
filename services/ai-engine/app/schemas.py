from __future__ import annotations

from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, Field, field_validator

from .kpi_registry import DocumentType, MetricUnit

_VALID_DOC_TYPES = frozenset(
    {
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
    }
)
_VALID_GRANULARITIES = frozenset(
    {"daily", "weekly", "monthly", "quarterly", "annual", "ytd", "unknown"}
)
_VALID_UNITS = frozenset({"currency", "percent", "number", "ratio", "text"})
_VALID_KPI_UNITS = frozenset({"currency", "percent", "number", "ratio"})
_VALID_CONFIDENCES = frozenset({"high", "medium", "low"})
_VALID_SOURCE_TYPES = frozenset({"pdf", "csv", "xlsx"})
_VALID_DEC_SEPS = frozenset({".", ",", "unknown"})
_VALID_THOU_SEPS = frozenset({",", ".", " ", "none", "unknown"})
_VALID_SCALES = (1, 1_000, 1_000_000, 1_000_000_000)


def _normalize_page_number(v: Any) -> int | None:
    if v is None or isinstance(v, bool) or v == "":
        return None
    try:
        n = int(float(str(v).strip()))
        return n if n >= 1 else None
    except (ValueError, TypeError):
        return None


def _normalize_scale_factor(v: Any) -> int:
    if v is None or isinstance(v, bool):
        return 1
    try:
        n = int(float(str(v).replace(",", "").replace("_", "").strip()))
    except (ValueError, TypeError):
        return 1
    return n if n in _VALID_SCALES else 1


def _normalize_enum(v: Any, valid: frozenset[str], default: str) -> str:
    if not isinstance(v, str):
        return default
    cleaned = v.strip().lower().replace("-", "_").replace(" ", "_")
    return cleaned if cleaned in valid else default


def _clamp_str(v: Any, max_len: int, default: str = "") -> str:
    if v is None:
        return default
    return str(v).strip()[:max_len]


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


# =============================================================================
# LAYER A: Strict Extraction-Only Structured Output from Gemini (ZERO AI MATH)
# Note: All Gemini response_schema models strictly avoid non-string enums
# (google-genai types.Schema requires string-only enums) and defensively
# normalize noisy LLM fields instead of crashing the whole job.
# =============================================================================

class RawExtractedMetric(BaseModel):
    key: str = Field(..., description="Canonical snake_case key from the metric registry")
    label: str = Field(..., description="Human-readable label as understood from the document")
    raw_value: str | None = Field(
        default=None,
        description="EXACT verbatim numeric string as written in the document (e.g. '1,250,000', '(45.200)', '0'). Null if absent. NEVER calculate or estimate.",
    )
    unit: MetricUnit = "currency"
    evidence_quote: str | None = Field(
        default=None,
        description="Verbatim line/row quote from the document containing the row label and raw_value. Required whenever raw_value is non-null.",
    )
    page_number: int | None = Field(
        default=None,
        description="Original 1-indexed page number where the evidence_quote appears (required for PDFs, null if not applicable).",
    )
    period_column: str | None = Field(
        default=None,
        description="Exact column header of the selected period (e.g. 'FY 2025', 'Dec 2025', 'Q4 2025').",
    )
    source_file_name: str | None = Field(
        default=None,
        description="Exact uploaded file name where this fact was read (or 'Business narrative' ONLY when zero documents were uploaded).",
    )
    confidence: Literal["high", "medium", "low"] = "medium"
    missing_reason: str | None = Field(
        default=None,
        description="Honest reason when raw_value is null (e.g. 'Document only contains Balance Sheet, no Income Statement').",
    )

    @field_validator("unit", mode="before")
    @classmethod
    def _v_unit(cls, v: Any) -> str:
        return _normalize_enum(v, _VALID_UNITS, "currency")

    @field_validator("confidence", mode="before")
    @classmethod
    def _v_conf(cls, v: Any) -> str:
        return _normalize_enum(v, _VALID_CONFIDENCES, "medium")

    @field_validator("page_number", mode="before")
    @classmethod
    def _v_page(cls, v: Any) -> int | None:
        return _normalize_page_number(v)

    @field_validator("raw_value", mode="before")
    @classmethod
    def _v_raw_val(cls, v: Any) -> str | None:
        if v is None:
            return None
        s = str(v).strip()
        return s[:64] if s else None


class RawUnmappedItem(BaseModel):
    original_label: str = Field(..., description="Exact row label in the document")
    raw_value: str = Field(..., description="Verbatim numeric string as printed in the document")
    unit: MetricUnit = "currency"
    evidence_quote: str = Field(default="", description="Verbatim row quote containing label and raw_value")
    page_number: int | None = Field(default=None)
    period_column: str | None = Field(default=None)
    source_file_name: str | None = Field(default=None)
    suggested_metric_key: str | None = Field(
        default=None,
        description="Optional canonical key suggestion if this row could plausibly map to a standard KPI.",
    )
    confidence: Literal["high", "medium", "low"] = "medium"

    @field_validator("unit", mode="before")
    @classmethod
    def _v_unit(cls, v: Any) -> str:
        return _normalize_enum(v, _VALID_UNITS, "currency")

    @field_validator("confidence", mode="before")
    @classmethod
    def _v_conf(cls, v: Any) -> str:
        return _normalize_enum(v, _VALID_CONFIDENCES, "medium")

    @field_validator("page_number", mode="before")
    @classmethod
    def _v_page(cls, v: Any) -> int | None:
        return _normalize_page_number(v)

    @field_validator("raw_value", mode="before")
    @classmethod
    def _v_raw_val(cls, v: Any) -> str:
        return _clamp_str(v, 64, "")


class RawPeriodRow(BaseModel):
    period_label: str = Field(
        ...,
        description="Period header or label exactly as printed in the document (e.g. 'Jan 2025', 'Q4 2025', 'FY 2024').",
    )
    raw_revenue: str | None = Field(
        default=None,
        description="EXACT verbatim revenue string for this period, or null if absent.",
    )
    raw_expenses: str | None = Field(
        default=None,
        description="EXACT verbatim total/operating expense string for this period, or null if absent.",
    )
    raw_profit: str | None = Field(
        default=None,
        description="EXACT verbatim profit/loss string for this period, or null if absent.",
    )
    evidence_quote: str | None = Field(
        default=None,
        description="MANDATORY verbatim document quote containing the period_label and EVERY non-null numeric string (raw_revenue, raw_expenses, raw_profit) populated on this row.",
    )
    page_number: int | None = Field(
        default=None,
        description="Original 1-indexed PDF page number where this period row appears (required for PDFs, null otherwise).",
    )
    source_file_name: str | None = Field(
        default=None,
        description="Exact uploaded file name where this period row was read.",
    )

    @field_validator("period_label", mode="before")
    @classmethod
    def _v_period(cls, v: Any) -> str:
        return _clamp_str(v, 48, "Period")

    @field_validator("page_number", mode="before")
    @classmethod
    def _v_page(cls, v: Any) -> int | None:
        return _normalize_page_number(v)


class RawExpenseItem(BaseModel):
    category: str = Field(..., description="Exact expense category label from the document")
    raw_amount: str = Field(..., description="EXACT verbatim expense numeric string as printed")
    evidence_quote: str | None = Field(
        default=None,
        description="MANDATORY verbatim row quote from the document containing both category and raw_amount.",
    )
    page_number: int | None = Field(
        default=None,
        description="Original 1-indexed PDF page number where this expense row appears (required for PDFs).",
    )
    period_column: str | None = Field(default=None)
    source_file_name: str | None = Field(default=None)

    @field_validator("category", mode="before")
    @classmethod
    def _v_cat(cls, v: Any) -> str:
        return _clamp_str(v, 80, "Expense")

    @field_validator("raw_amount", mode="before")
    @classmethod
    def _v_amt(cls, v: Any) -> str:
        return _clamp_str(v, 64, "")

    @field_validator("page_number", mode="before")
    @classmethod
    def _v_page(cls, v: Any) -> int | None:
        return _normalize_page_number(v)


class RawChannelItem(BaseModel):
    channel_name: str = Field(..., description="Exact sales channel or segment label from the document")
    raw_revenue: str = Field(..., description="EXACT verbatim channel revenue numeric string as printed")
    evidence_quote: str | None = Field(
        default=None,
        description="MANDATORY verbatim row quote from the document containing both channel_name and raw_revenue.",
    )
    page_number: int | None = Field(
        default=None,
        description="Original 1-indexed PDF page number where this channel row appears (required for PDFs).",
    )
    period_column: str | None = Field(default=None)
    source_file_name: str | None = Field(default=None)

    @field_validator("channel_name", mode="before")
    @classmethod
    def _v_chan(cls, v: Any) -> str:
        return _clamp_str(v, 80, "Channel")

    @field_validator("raw_revenue", mode="before")
    @classmethod
    def _v_rev(cls, v: Any) -> str:
        return _clamp_str(v, 64, "")

    @field_validator("page_number", mode="before")
    @classmethod
    def _v_page(cls, v: Any) -> int | None:
        return _normalize_page_number(v)


class DocumentReadSummary(BaseModel):
    file_name: str
    source_type: Literal["pdf", "csv", "xlsx"] = "pdf"
    detected_period: str | None = None
    summary: str = Field(..., description="Concise 1-2 sentence factual summary of what this document contains")
    key_highlights: list[str] = Field(default_factory=list)

    @field_validator("source_type", mode="before")
    @classmethod
    def _v_src(cls, v: Any) -> str:
        return _normalize_enum(v, _VALID_SOURCE_TYPES, "pdf")

    @field_validator("key_highlights", mode="before")
    @classmethod
    def _v_hl(cls, v: Any) -> list[str]:
        if not isinstance(v, list):
            return []
        return [_clamp_str(item, 220) for item in v if _clamp_str(item, 220)][:5]


class RawDocumentExtraction(BaseModel):
    document_type: DocumentType = Field(
        default="financial_report",
        description="Primary classification of the uploaded document(s).",
    )
    is_valid_business_document: bool = Field(
        default=True,
        description="False if the uploaded document is non-financial, unrelated, or contains no verifiable business/financial data.",
    )
    invalid_reason: str | None = Field(
        default=None,
        description="Clear diagnostic explanation if is_valid_business_document is False.",
    )
    detected_language: str = Field(
        default="en",
        description="Primary language code detected in the document (e.g. 'id', 'en', 'bilingual').",
    )
    detected_business_type: str = Field(
        default="General Business",
        description="Specific refined business category observed in the inputs.",
    )
    detected_period: str | None = Field(
        default=None,
        description="Primary reporting period detected (e.g. 'FY 2025', 'Q4 2025', 'Dec 2025').",
    )
    selected_period_column: str | None = Field(
        default=None,
        description="Exact column heading selected as the most recent complete period.",
    )
    period_granularity: Literal[
        "daily", "weekly", "monthly", "quarterly", "annual", "ytd", "unknown"
    ] = "unknown"
    has_comparison_period: bool = False
    comparison_period_label: str | None = None
    currency: str | None = Field(
        default=None,
        description="ISO currency code stated in document (e.g. 'IDR', 'USD', 'SGD', 'MYR', 'EUR').",
    )
    decimal_separator: Literal[".", ",", "unknown"] = "unknown"
    thousands_separator: Literal[",", ".", " ", "none", "unknown"] = "unknown"
    scale_factor: int = Field(
        default=1,
        description="Numeric scale multiplier for monetary figures: must be one of 1, 1000, 1000000, or 1000000000. Use 1 for full units.",
    )
    scale_evidence: str | None = Field(
        default=None,
        description="Exact text quote stating the unit scale (e.g. '(In millions of Rupiah)', 'Dalam ribuan rupiah', '($ in thousands)'). Null if full units.",
    )
    available_sections: list[str] = Field(
        default_factory=list,
        description="Financial/business sections found in the document (e.g. 'Income Statement', 'Balance Sheet', 'Cash Flow', 'Sales Summary').",
    )
    missing_sections: list[str] = Field(
        default_factory=list,
        description="Important sections not present in the document (e.g. 'Cash Flow Statement', 'Expense Breakdown', 'Customer Metrics').",
    )
    completeness_warnings: list[str] = Field(
        default_factory=list,
        description="Structural warnings such as truncated tables, missing footnotes, blurred figures, or single-period snapshot.",
    )
    metrics: list[RawExtractedMetric] = Field(
        default_factory=list,
        description="Extracted raw facts matching the canonical registry. Never calculate derived ratios.",
    )
    comparison_metrics: list[RawExtractedMetric] = Field(
        default_factory=list,
        description="Optional raw facts from the prior/comparison period column (revenue, net_profit, etc.) with verbatim evidence.",
    )
    unmapped_items: list[RawUnmappedItem] = Field(
        default_factory=list,
        description="Significant numeric business rows in the document that do not directly match a canonical metric.",
    )
    period_series: list[RawPeriodRow] = Field(
        default_factory=list,
        description="Multi-period rows ONLY if explicitly present in a table across 2+ time periods. Leave empty if single period.",
    )
    expense_breakdown: list[RawExpenseItem] = Field(
        default_factory=list,
        description="Itemized expense categories ONLY if explicitly listed in the document. Leave empty if none.",
    )
    sales_channels: list[RawChannelItem] = Field(
        default_factory=list,
        description="Revenue by sales channel/segment ONLY if explicitly listed in the document.",
    )
    document_summaries: list[DocumentReadSummary] = Field(default_factory=list)

    @field_validator("document_type", mode="before")
    @classmethod
    def _v_doc_type(cls, v: Any) -> str:
        return _normalize_enum(v, _VALID_DOC_TYPES, "financial_report")

    @field_validator("period_granularity", mode="before")
    @classmethod
    def _v_gran(cls, v: Any) -> str:
        return _normalize_enum(v, _VALID_GRANULARITIES, "unknown")

    @field_validator("decimal_separator", mode="before")
    @classmethod
    def _v_dec(cls, v: Any) -> str:
        if isinstance(v, str) and v.strip() in _VALID_DEC_SEPS:
            return v.strip()
        return "unknown"

    @field_validator("thousands_separator", mode="before")
    @classmethod
    def _v_thou(cls, v: Any) -> str:
        if isinstance(v, str):
            if v == " ":
                return " "
            s = v.strip().lower()
            if s in _VALID_THOU_SEPS:
                return s
        return "unknown"

    @field_validator("scale_factor", mode="before")
    @classmethod
    def _v_scale(cls, v: Any) -> int:
        return _normalize_scale_factor(v)


class TargetedRetryExtraction(BaseModel):
    metrics: list[RawExtractedMetric] = Field(
        default_factory=list,
        description="Only newly found missing canonical metrics with verbatim evidence quotes and valid page numbers.",
    )
    unmapped_items: list[RawUnmappedItem] = Field(
        default_factory=list,
        description="Additional significant unmapped numeric rows discovered on the targeted pages.",
    )
    still_missing_notes: list[str] = Field(
        default_factory=list,
        description="Concise notes explaining why specific requested metrics genuinely do not exist on these pages.",
    )


class RecommendedKpi(BaseModel):
    key: str = Field(..., description="Snake_case KPI identifier")
    label: str = Field(..., description="Clear metric title")
    unit: Literal["currency", "percent", "number", "ratio"] = "number"
    description: str = Field(default="", description="Why this KPI matters specifically for this business")

    @field_validator("unit", mode="before")
    @classmethod
    def _v_unit(cls, v: Any) -> str:
        return _normalize_enum(v, _VALID_KPI_UNITS, "number")


class GroundedNarrativeOutput(BaseModel):
    business_summary: str = Field(
        ...,
        description="Executive 2-3 sentence summary referencing ONLY the backend-validated final metrics provided in JSON.",
    )
    initial_insights: list[str] = Field(
        default_factory=list,
        description="3 to 4 grounded observations strictly referencing only validated backend numbers (never invent figures).",
    )
    missing_data_questions: list[str] = Field(
        default_factory=list,
        description="Up to 3 concise questions about genuinely missing data that would unlock locked KPIs.",
    )
    recommended_kpis: list[RecommendedKpi] = Field(
        default_factory=list,
        description="4 to 6 tailored KPIs for the workspace KPI dictionary.",
    )


# =============================================================================
# LAYER B: Deterministic Backend Output Contracts (Superset & Backward-Compatible)
# =============================================================================

MetricSourceType = Literal[
    "manual_input",
    "user_mapped_item",
    "verified_document",
    "deterministic_derived",
]

DashboardDisplayMode = Literal[
    "invalid_document",
    "document_summary",
    "full_dashboard",
]


class VerifiedMetricRecord(BaseModel):
    key: str
    label: str
    value: float
    raw_value: str | None = None
    display_value: str
    unit: MetricUnit = "number"
    source_type: MetricSourceType = "verified_document"
    source_reference: str
    evidence_quote: str | None = None
    page_number: int | None = None
    period_label: str | None = None
    period_column: str | None = None
    confidence: Literal["high", "medium", "low"] = "high"
    formula: str | None = None
    needs_review: bool = False


class UnmappedItemRecord(BaseModel):
    id: str
    original_label: str
    value: float
    raw_value: str
    display_value: str
    unit: MetricUnit = "currency"
    evidence_quote: str
    page_number: int | None = None
    period_column: str | None = None
    source_reference: str
    suggested_metric_key: str | None = None
    confidence: Literal["high", "medium", "low"] = "medium"


class RequiredInputSpec(BaseModel):
    key: str
    label: str
    unit: MetricUnit = "currency"
    hint: str = ""


class LockedMetricRecord(BaseModel):
    key: str
    label: str
    unit: MetricUnit = "currency"
    description: str
    missing_reason: str
    required_inputs: list[RequiredInputSpec] = Field(default_factory=list)
    suggested_unmapped_ids: list[str] = Field(default_factory=list)


class VerificationWarning(BaseModel):
    code: str
    severity: Literal["info", "warning", "error"] = "warning"
    title: str
    message: str
    affected_metric_keys: list[str] = Field(default_factory=list)
    needs_review: bool = True


class MetricConflictCandidate(BaseModel):
    value: float
    raw_value: str | None = None
    display_value: str
    source_type: MetricSourceType
    source_reference: str
    evidence_quote: str | None = None
    page_number: int | None = None
    period_column: str | None = None


class MetricConflict(BaseModel):
    metric_key: str
    metric_label: str
    period_label: str | None = None
    candidates: list[MetricConflictCandidate] = Field(default_factory=list)


class DocumentDiagnostics(BaseModel):
    document_type: DocumentType = "financial_report"
    is_valid_business_document: bool = True
    invalid_reason: str | None = None
    detected_language: str = "en"
    detected_period: str | None = None
    selected_period_column: str | None = None
    period_granularity: str = "unknown"
    has_comparison_period: bool = False
    comparison_period_label: str | None = None
    currency: str = "IDR"
    decimal_separator: str = "unknown"
    thousands_separator: str = "unknown"
    scale_factor: int = 1
    scale_evidence: str | None = None
    available_sections: list[str] = Field(default_factory=list)
    missing_sections: list[str] = Field(default_factory=list)
    completeness_warnings: list[str] = Field(default_factory=list)
    pages_analyzed: list[int] = Field(default_factory=list)
    total_pages: int = 0
    retry_performed: bool = False
    retry_recovered_keys: list[str] = Field(default_factory=list)
    rejected_unverified_count: int = 0


class CompletenessSummary(BaseModel):
    verified_core_count: int = 0
    total_core_count: int = 0
    coverage_pct: int = 0
    needs_review: bool = False


class ExtractedMetric(BaseModel):
    key: str = Field(..., description="Snake_case canonical KPI key")
    label: str = Field(..., description="Human readable metric name")
    value: float | None = Field(default=None)
    display_value: str
    unit: MetricUnit = "number"
    period: str | None = None
    source_reference: str
    confidence: Literal["high", "medium", "low"] = "medium"
    source_type: MetricSourceType | None = None
    evidence_quote: str | None = None
    page_number: int | None = None
    period_column: str | None = None
    raw_value: str | None = None
    formula: str | None = None


class FinancialPeriodPoint(BaseModel):
    period_label: str = Field(..., max_length=48)
    revenue: float | None = None
    expenses: float | None = None
    profit: float | None = None
    source_reference: str = Field(..., max_length=160)


class ExpenseBreakdownItem(BaseModel):
    category: str = Field(..., max_length=80)
    amount: float = Field(..., ge=0)
    source_reference: str = Field(..., max_length=160)


class SalesChannelItem(BaseModel):
    channel_name: str = Field(..., max_length=80)
    revenue: float = Field(..., ge=0)
    source_reference: str = Field(..., max_length=160)
    evidence_quote: str | None = None
    page_number: int | None = None


class AiBusinessAnalysis(BaseModel):
    business_summary: str
    detected_business_type: str
    extracted_metrics: list[ExtractedMetric] = Field(default_factory=list)
    recommended_kpis: list[RecommendedKpi] = Field(default_factory=list)
    document_summaries: list[DocumentReadSummary] = Field(default_factory=list)
    period_series: list[FinancialPeriodPoint] = Field(default_factory=list)
    expense_breakdown: list[ExpenseBreakdownItem] = Field(default_factory=list)
    sales_channels: list[SalesChannelItem] = Field(default_factory=list)
    initial_insights: list[str] = Field(default_factory=list)
    missing_data_questions: list[str] = Field(default_factory=list)
    readiness_score: int = Field(..., ge=0, le=100)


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
    document_diagnostics: DocumentDiagnostics | None = None
    verified_metrics: list[VerifiedMetricRecord] = Field(default_factory=list)
    unmapped_items: list[UnmappedItemRecord] = Field(default_factory=list)
    locked_metrics: list[LockedMetricRecord] = Field(default_factory=list)
    verification_warnings: list[VerificationWarning] = Field(default_factory=list)
    metric_conflicts: list[MetricConflict] = Field(default_factory=list)
    display_mode: DashboardDisplayMode = "full_dashboard"
    completeness: CompletenessSummary | None = None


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
