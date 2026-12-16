from __future__ import annotations

import io
import pytest
from openpyxl import Workbook

from app.parsers import (
    compute_deterministic_baseline,
    parse_csv_bytes,
    parse_xlsx_bytes,
)
from app.schemas import (
    AiBusinessAnalysis,
    ExpenseBreakdownItem,
    FinancialPeriodPoint,
    WorkspaceContextInput,
)
from app.security import SecurityValidationError, validate_storage_download_url


def test_ssrf_allowlist_permits_matching_https_host() -> None:
    url = "https://storage.ap-southeast-1.neon.tech/assets/users/1/file.pdf?X-Amz-Signature=abc"
    assert validate_storage_download_url(url, "storage.ap-southeast-1.neon.tech") == url


@pytest.mark.parametrize(
    "bad_url",
    [
        "http://storage.ap-southeast-1.neon.tech/assets/file.pdf",
        "https://169.254.169.254/latest/meta-data/",
        "https://evil.example.com/file.pdf",
        "https://user:pass@storage.ap-southeast-1.neon.tech/file.pdf",
        "file:///etc/passwd",
    ],
)
def test_ssrf_allowlist_blocks_untrusted_urls(bad_url: str) -> None:
    with pytest.raises(SecurityValidationError):
        validate_storage_download_url(bad_url, "storage.ap-southeast-1.neon.tech")


def test_parse_csv_computes_deterministic_totals() -> None:
    csv_raw = b"Month,Revenue,Expenses\nJan,100000000,70000000\nFeb,120000000,80000000\n"
    parsed = parse_csv_bytes(csv_raw, "monthly.csv", "Q1 2026")
    assert parsed.source_type == "csv"
    assert "2 data rows" in parsed.page_or_row_info
    assert "220,000,000.00" in parsed.numeric_summary
    assert "150,000,000.00" in parsed.numeric_summary
    assert parsed.needs_multimodal_pdf is False


def test_parse_xlsx_extracts_sheets_and_totals() -> None:
    wb = Workbook()
    ws = wb.active
    assert ws is not None
    ws.title = "PnL"
    ws.append(["Period", "Sales", "COGS"])
    ws.append(["Oct", 50000, 20000])
    ws.append(["Nov", 60000, 24000])
    buf = io.BytesIO()
    wb.save(buf)

    parsed = parse_xlsx_bytes(buf.getvalue(), "pnl.xlsx", "Q4 2026")
    assert parsed.source_type == "xlsx"
    assert "[Sheet: PnL" in parsed.extracted_text
    assert "110,000.00" in parsed.numeric_summary
    assert "44,000.00" in parsed.numeric_summary


def test_deterministic_baseline_margin_math() -> None:
    ws = WorkspaceContextInput(
        business_name="Kopi Senja",
        industry="fnb",
        currency="IDR",
        monthly_revenue=200_000_000,
        monthly_expenses=150_000_000,
        target_margin_pct=30.0,
    )
    baseline = compute_deterministic_baseline(ws, [])
    assert baseline.estimated_monthly_profit == 50_000_000.0
    assert baseline.estimated_net_margin_pct == 25.0
    assert baseline.margin_gap_pct == -5.0


def test_ai_business_analysis_grounded_series_and_costs() -> None:
    analysis = AiBusinessAnalysis(
        business_summary="Specialty coffee shop with strong gross revenue.",
        detected_business_type="Specialty Coffee Shop",
        period_series=[
            FinancialPeriodPoint(
                period_label="Oct 2026",
                revenue=180_000_000,
                expenses=130_000_000,
                profit=50_000_000,
                source_reference="pnl.pdf (Page 1)",
            )
        ],
        expense_breakdown=[
            ExpenseBreakdownItem(
                category="Raw Coffee & Milk",
                amount=65_000_000,
                source_reference="pnl.pdf (Page 1)",
            )
        ],
        readiness_score=85,
    )
    assert len(analysis.period_series) == 1
    assert analysis.period_series[0].period_label == "Oct 2026"
    assert analysis.expense_breakdown[0].amount == 65_000_000
    empty_default = AiBusinessAnalysis(
        business_summary="Early profile.",
        detected_business_type="Retail",
        readiness_score=50,
    )
    assert empty_default.period_series == []
    assert empty_default.expense_breakdown == []
