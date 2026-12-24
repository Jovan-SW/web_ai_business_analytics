from __future__ import annotations

import io
import pytest
from openpyxl import Workbook
from pypdf import PdfWriter

from app.accounting import (
    find_expected_missing_keys_for_retry,
    infer_scale_from_evidence,
    parse_accounting_number,
    process_raw_extraction_deterministically,
    verify_evidence_quote,
)
from app.parsers import (
    compute_deterministic_baseline,
    parse_csv_bytes,
    parse_pdf_bytes,
    parse_xlsx_bytes,
)
from app.schemas import (
    AiBusinessAnalysis,
    ExpenseBreakdownItem,
    FinancialPeriodPoint,
    RawDocumentExtraction,
    RawExtractedMetric,
    RawUnmappedItem,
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


# =============================================================================
# NEW: Verification Criteria 1–8 Unit Tests
# =============================================================================

@pytest.mark.parametrize(
    ("raw", "dec", "thou", "currency", "expected"),
    [
        # Missing / N/A tokens -> None
        ("-", "unknown", "unknown", "IDR", None),
        ("—", "unknown", "unknown", "IDR", None),
        ("N/A", "unknown", "unknown", "USD", None),
        ("nihil", "unknown", "unknown", "IDR", None),
        ("", "unknown", "unknown", "IDR", None),
        # Explicit zero -> 0.0 (NEVER None!)
        ("0", "unknown", "unknown", "IDR", 0.0),
        ("Rp 0", ",", ".", "IDR", 0.0),
        ("$0.00", ".", ",", "USD", 0.0),
        ("(0)", ".", ",", "USD", 0.0),
        ("0%", ".", ",", "USD", 0.0),
        # Accounting negative notation (parentheses, leading/trailing minus)
        ("(1,250.50)", ".", ",", "USD", -1250.5),
        ("(Rp 1.250.000)", ",", ".", "IDR", -1250000.0),
        ("Rp (45.200)", ",", ".", "IDR", -45200.0),
        ("−850,000", ".", ",", "USD", -850000.0),
        ("1,250-", ".", ",", "USD", -1250.0),
        # Separator disambiguation (Indonesian/EU vs US)
        ("1.250.000,75", ",", ".", "IDR", 1250000.75),
        ("1,250,000.75", ".", ",", "USD", 1250000.75),
        ("1.200", ".", ".", "IDR", 1200.0),
        ("Rp 50.000", "unknown", "unknown", "IDR", 50000.0),
        ("$1,250", "unknown", "unknown", "USD", 1250.0),
        ("12,50", ",", ".", "IDR", 12.5),
        # Inline scale suffix
        ("Rp 150 jt", ",", ".", "IDR", 150_000_000.0),
        ("$2.5M", ".", ",", "USD", 2_500_000.0),
    ],
)
def test_accounting_number_parser_edge_cases(
    raw: str, dec: str, thou: str, currency: str, expected: float | None
) -> None:
    res = parse_accounting_number(
        raw,
        decimal_separator=dec,
        thousands_separator=thou,
        currency=currency,
    )
    if expected is None:
        assert res.value is None
    else:
        assert res.value == pytest.approx(expected)


def test_evidence_gate_rejects_unverified_or_hallucinated_numbers() -> None:
    # Missing quote -> rejected
    ok, _ = verify_evidence_quote("1,250", "", parsed_value=1250.0, page_number=1, is_pdf_source=True)
    assert ok is False

    # Missing page number on PDF -> rejected
    ok, _ = verify_evidence_quote("1,250", "Total Revenue 1,250", parsed_value=1250.0, page_number=None, is_pdf_source=True)
    assert ok is False

    # Hallucinated number not matching quote -> rejected (even when '1' appears in 'Page 1')
    ok, _ = verify_evidence_quote("1,999", "Page 1 FY 2025 Revenue 500", parsed_value=1999.0, page_number=1, is_pdf_source=True)
    assert ok is False

    # Valid quote matching verbatim string -> accepted
    ok, _ = verify_evidence_quote("(45.200)", "Beban Pokok Penjualan (45.200)", parsed_value=-45200.0, page_number=3, is_pdf_source=True, total_pages=10)
    assert ok is True

    # Explicit zero with verbatim quote -> accepted
    ok, _ = verify_evidence_quote("0", "Beban Bunga 0", parsed_value=0.0, page_number=2, is_pdf_source=True)
    assert ok is True


def test_complete_indonesian_scaled_pdf_with_parentheses_and_comparison_column() -> None:
    ws = WorkspaceContextInput(business_name="PT Nusantara", industry="retail", currency="IDR")
    extraction = RawDocumentExtraction(
        document_type="income_statement",
        is_valid_business_document=True,
        detected_language="id",
        detected_business_type="Retail",
        detected_period="FY 2025",
        selected_period_column="2025",
        has_comparison_period=True,
        comparison_period_label="2024",
        currency="IDR",
        decimal_separator=",",
        thousands_separator=".",
        scale_factor=1_000_000,
        scale_evidence="(Dalam jutaan Rupiah)",
        available_sections=["Laporan Laba Rugi"],
        missing_sections=["Neraca"],
        metrics=[
            RawExtractedMetric(
                key="pendapatan",  # Indonesian alias -> revenue
                label="Pendapatan Bersih",
                raw_value="1.200",
                unit="currency",
                evidence_quote="Pendapatan Bersih | 1.200 | 1.000",
                page_number=2,
                period_column="2025",
                source_file_name="laporan_2025.pdf",
                confidence="high",
            ),
            RawExtractedMetric(
                key="hpp",  # Indonesian alias -> cogs (accounting parentheses negative!)
                label="Beban Pokok Pendapatan",
                raw_value="(720)",
                unit="currency",
                evidence_quote="Beban Pokok Pendapatan | (720) | (620)",
                page_number=2,
                period_column="2025",
                source_file_name="laporan_2025.pdf",
                confidence="high",
            ),
            RawExtractedMetric(
                key="beban_usaha",  # operating_expenses
                label="Beban Usaha",
                raw_value="(240)",
                unit="currency",
                evidence_quote="Beban Usaha | (240) | (200)",
                page_number=2,
                period_column="2025",
                source_file_name="laporan_2025.pdf",
                confidence="high",
            ),
            # Hallucinated metric with NO quote -> MUST be rejected!
            RawExtractedMetric(
                key="cash_on_hand",
                label="Kas",
                raw_value="999",
                unit="currency",
                evidence_quote="",
                page_number=2,
                source_file_name="laporan_2025.pdf",
            ),
        ],
        comparison_metrics=[
            RawExtractedMetric(
                key="revenue",
                label="Pendapatan Bersih 2024",
                raw_value="1.000",
                unit="currency",
                evidence_quote="Pendapatan Bersih | 1.200 | 1.000",
                page_number=2,
                period_column="2024",
                source_file_name="laporan_2025.pdf",
            ),
        ],
    )

    result = process_raw_extraction_deterministically(
        extraction,
        ws,
        is_pdf_map={"laporan_2025.pdf": True},
        total_pages_map={"laporan_2025.pdf": 5},
        pages_analyzed=[1, 2, 3, 4, 5],
        total_pages=5,
    )

    assert result.display_mode == "full_dashboard"
    assert result.diagnostics.rejected_unverified_count == 1
    assert "cash_on_hand" not in result.verified_metrics

    # Exact scaled numbers (×1,000,000) & deterministic KPI derivations
    assert result.verified_metrics["revenue"].value == 1_200_000_000.0
    assert result.verified_metrics["cogs"].value == 720_000_000.0
    assert result.verified_metrics["gross_profit"].value == 480_000_000.0
    assert result.verified_metrics["gross_margin_pct"].value == 40.0
    assert result.verified_metrics["operating_profit"].value == 240_000_000.0
    assert result.verified_metrics["total_expenses"].value == 960_000_000.0
    assert result.verified_metrics["net_profit"].value == 240_000_000.0
    assert result.verified_metrics["net_margin_pct"].value == 20.0
    assert result.verified_metrics["revenue_growth_pct"].value == 20.0
    assert result.verified_metrics["gross_margin_pct"].source_type == "deterministic_derived"


def test_scale_mismatch_and_accounting_inconsistency_warn_without_silent_mutation() -> None:
    ws = WorkspaceContextInput(business_name="Acme Corp", industry="other", currency="USD")
    extraction = RawDocumentExtraction(
        document_type="income_statement",
        is_valid_business_document=True,
        currency="USD",
        decimal_separator=".",
        thousands_separator=",",
        scale_factor=1_000,  # Wrong! Evidence says millions!
        scale_evidence="(In millions of USD)",
        metrics=[
            RawExtractedMetric(
                key="revenue",
                label="Revenue",
                raw_value="100",
                unit="currency",
                evidence_quote="Revenue 100",
                page_number=1,
                source_file_name="q4.pdf",
            ),
            RawExtractedMetric(
                key="cogs",
                label="COGS",
                raw_value="40",
                unit="currency",
                evidence_quote="COGS 40",
                page_number=1,
                source_file_name="q4.pdf",
            ),
            RawExtractedMetric(
                key="gross_profit",
                label="Gross Profit",
                raw_value="20",  # Contradicts 100 - 40 = 60!
                unit="currency",
                evidence_quote="Gross Profit 20",
                page_number=1,
                source_file_name="q4.pdf",
            ),
        ],
    )

    assert infer_scale_from_evidence("(In millions of USD)") == 1_000_000
    result = process_raw_extraction_deterministically(
        extraction,
        ws,
        is_pdf_map={"q4.pdf": True},
        total_pages_map={"q4.pdf": 2},
        pages_analyzed=[1, 2],
        total_pages=2,
    )

    warning_codes = {w.code for w in result.warnings}
    assert "SCALE_FACTOR_MISMATCH" in warning_codes
    assert "GROSS_PROFIT_MISMATCH" in warning_codes
    assert result.completeness.needs_review is True
    # Must NOT silently mutate the stated Gross Profit!
    assert result.verified_metrics["gross_profit"].value == 20_000.0
    assert result.verified_metrics["gross_profit"].needs_review is True


def test_invalid_non_financial_document_blocks_full_dashboard() -> None:
    ws = WorkspaceContextInput(business_name="Studio A", industry="services", currency="IDR")
    extraction = RawDocumentExtraction(
        document_type="non_financial",
        is_valid_business_document=False,
        invalid_reason="Document is a marketing brochure with no financial tables.",
        metrics=[],
    )
    result = process_raw_extraction_deterministically(
        extraction,
        ws,
        is_pdf_map={"brochure.pdf": True},
        total_pages_map={"brochure.pdf": 3},
        pages_analyzed=[1, 2, 3],
        total_pages=3,
    )
    assert result.display_mode == "invalid_document"
    assert result.diagnostics.is_valid_business_document is False


def test_explicit_zero_revenue_preserved_and_zero_division_guarded() -> None:
    ws = WorkspaceContextInput(business_name="Pre-Rev Startup", industry="saas", currency="USD")
    extraction = RawDocumentExtraction(
        document_type="income_statement",
        is_valid_business_document=True,
        currency="USD",
        scale_factor=1,
        metrics=[
            RawExtractedMetric(
                key="revenue",
                label="Revenue",
                raw_value="$0",
                unit="currency",
                evidence_quote="Total Revenue $0",
                page_number=1,
                source_file_name="startup.pdf",
            ),
            RawExtractedMetric(
                key="total_expenses",
                label="Total Expenses",
                raw_value="$5,000",
                unit="currency",
                evidence_quote="Total Expenses $5,000",
                page_number=1,
                source_file_name="startup.pdf",
            ),
        ],
    )
    result = process_raw_extraction_deterministically(
        extraction,
        ws,
        is_pdf_map={"startup.pdf": True},
        total_pages_map={"startup.pdf": 1},
        pages_analyzed=[1],
        total_pages=1,
    )
    assert result.verified_metrics["revenue"].value == 0.0
    assert result.verified_metrics["revenue"].display_value == "$0"
    assert result.verified_metrics["net_profit"].value == -5000.0
    # Zero division avoided -> net_margin_pct is locked with explicit reason
    assert "net_margin_pct" not in result.verified_metrics
    locked_margin = next(m for m in result.locked_metrics if m.key == "net_margin_pct")
    assert "division by zero" in locked_margin.missing_reason.lower()


def test_targeted_retry_trigger_and_recovery_and_conflict_detection() -> None:
    ws = WorkspaceContextInput(business_name="PT Maju", industry="retail", currency="IDR")
    pass1 = RawDocumentExtraction(
        document_type="income_statement",
        is_valid_business_document=True,
        currency="IDR",
        scale_factor=1,
        metrics=[
            RawExtractedMetric(
                key="revenue",
                label="Revenue",
                raw_value="500,000",
                unit="currency",
                evidence_quote="Revenue 500,000",
                page_number=1,
                source_file_name="doc_a.pdf",
            ),
            # Conflicting value from a second document for same metric & period!
            RawExtractedMetric(
                key="revenue",
                label="Revenue",
                raw_value="620,000",
                unit="currency",
                evidence_quote="Total Revenue 620,000",
                page_number=1,
                source_file_name="doc_b.pdf",
            ),
        ],
        unmapped_items=[
            RawUnmappedItem(
                original_label="Warehouse Lease",
                raw_value="80,000",
                unit="currency",
                evidence_quote="Warehouse Lease 80,000",
                page_number=2,
                source_file_name="doc_a.pdf",
                suggested_metric_key="operating_expenses",
            )
        ],
    )

    res1 = process_raw_extraction_deterministically(
        pass1,
        ws,
        is_pdf_map={"doc_a.pdf": True, "doc_b.pdf": True},
        total_pages_map={"doc_a.pdf": 2, "doc_b.pdf": 1},
        pages_analyzed=[1, 2],
        total_pages=3,
    )
    missing = find_expected_missing_keys_for_retry(res1.diagnostics, res1.verified_metrics)
    assert "cogs" in missing
    assert "net_profit" in missing
    assert len(res1.conflicts) == 1
    assert res1.conflicts[0].metric_key == "revenue"

    # Simulate targeted retry recovering net_profit
    res2 = process_raw_extraction_deterministically(
        pass1,
        ws,
        is_pdf_map={"doc_a.pdf": True, "doc_b.pdf": True},
        total_pages_map={"doc_a.pdf": 2, "doc_b.pdf": 1},
        pages_analyzed=[1, 2],
        total_pages=3,
        retry_metrics=[
            RawExtractedMetric(
                key="net_profit",
                label="Net Profit",
                raw_value="100,000",
                unit="currency",
                evidence_quote="Net Profit 100,000",
                page_number=2,
                source_file_name="doc_a.pdf",
            )
        ],
        retry_performed=True,
    )
    assert "net_profit" in res2.diagnostics.retry_recovered_keys
    assert res2.verified_metrics["net_profit"].value == 100_000.0
    assert res2.verified_metrics["net_margin_pct"].value == 20.0


def test_multimodal_pdf_parser_attaches_compact_pdf() -> None:
    writer = PdfWriter()
    writer.add_blank_page(width=612, height=792)
    writer.add_blank_page(width=612, height=792)
    buf = io.BytesIO()
    writer.write(buf)

    parsed = parse_pdf_bytes(buf.getvalue(), "blank_scan.pdf", "FY 2025")
    assert parsed.needs_multimodal_pdf is True
    assert parsed.total_pages == 2
    assert parsed.selected_pages == [1, 2]
    assert parsed.raw_pdf_bytes is not None


def test_all_gemini_response_schemas_serialize_cleanly() -> None:
    """Regression test: google-genai rejects integer enums like Literal[1, 1000, ...]."""
    from google.genai import _transformers as t
    from app.schemas import GroundedNarrativeOutput, TargetedRetryExtraction

    for schema_cls in (
        RawDocumentExtraction,
        TargetedRetryExtraction,
        GroundedNarrativeOutput,
    ):
        converted = t.t_schema(None, schema_cls)
        dumped = converted.model_dump(exclude_none=True)
        assert isinstance(dumped, dict)
        assert dumped.get("type") is not None


def test_raw_extraction_schema_tolerates_noisy_llm_output() -> None:
    """Regression test: minor LLM formatting quirks must not crash the entire pipeline."""
    noisy_json = """
    {
      "document_type": "Income Statement",
      "is_valid_business_document": true,
      "scale_factor": "1000000",
      "period_granularity": "ANNUAL",
      "decimal_separator": ",",
      "thousands_separator": ".",
      "metrics": [
        {
          "key": "revenue",
          "label": "Total Revenue",
          "raw_value": "1.200",
          "unit": "CURRENCY",
          "evidence_quote": "Total Revenue 1.200",
          "page_number": 0,
          "confidence": "HIGH"
        }
      ],
      "period_series": [
        {
          "period_label": "Twelve Months Ended December 31, 2025 (Audited Consolidated Financial Statement)",
          "raw_revenue": "1.200",
          "evidence_quote": "1.200",
          "page_number": 0
        }
      ],
      "document_summaries": [
        {
          "file_name": "report.pdf",
          "source_type": "PDF",
          "summary": "Annual report.",
          "key_highlights": ["a", "b", "c", "d", "e", "f", "g"]
        }
      ]
    }
    """
    parsed = RawDocumentExtraction.model_validate_json(noisy_json)
    assert parsed.document_type == "income_statement"
    assert parsed.scale_factor == 1_000_000
    assert parsed.period_granularity == "annual"
    assert parsed.metrics[0].page_number is None  # 0 safely normalized to None
    assert parsed.metrics[0].unit == "currency"
    assert parsed.metrics[0].confidence == "high"
    assert len(parsed.period_series[0].period_label) <= 48
    assert parsed.document_summaries[0].source_type == "pdf"
    assert len(parsed.document_summaries[0].key_highlights) == 5


def test_parse_pdf_handles_owner_encrypted_pdf_with_empty_user_password() -> None:
    """Regression test: many internet financial PDFs have owner-password restrictions with empty user password."""
    writer = PdfWriter()
    writer.add_blank_page(width=612, height=792)
    writer.encrypt(user_password="", owner_password="secret-owner-lock")
    buf = io.BytesIO()
    writer.write(buf)

    parsed = parse_pdf_bytes(buf.getvalue(), "public_annual_report.pdf", "FY 2025")
    assert parsed.needs_multimodal_pdf is True
    assert parsed.total_pages == 1
    assert parsed.raw_pdf_bytes is not None


def test_google_genai_v3_client_timeout_and_httpx2_error_classification() -> None:
    """Regression test: google-genai v3.x configures explicit HTTP timeout and classifies httpx2 failures."""
    import httpx2
    from app.config import Settings
    from app.llm_provider import GeminiProvider, _is_quota_or_transient_error, _is_timeout_error

    settings = Settings(
        gemini_api_key="test-key-not-used-over-network",
        gemini_primary_model="gemini-3.8-flash",
        gemini_lite_model="gemini-3.1-flash-lite",
        gemini_fallback_model="gemini-3.5-flash-lite",
        internal_api_secret="x" * 32,
        next_app_callback_url="http://127.0.0.1:3000",
        allowed_storage_host="storage.example.com",
        max_download_bytes=10 * 1024 * 1024,
        ai_request_timeout_seconds=42,
        callback_timeout_seconds=15,
    )
    provider = GeminiProvider(settings)
    assert provider._client._api_client._http_options.timeout == 42_000
    assert _is_timeout_error(httpx2.ReadTimeout("read timed out")) is True
    assert _is_timeout_error(httpx2.ConnectTimeout("connect timed out")) is True
    assert _is_quota_or_transient_error(httpx2.ConnectError("connection reset")) is True
    assert _is_quota_or_transient_error(httpx2.RemoteProtocolError("peer closed")) is True
    assert _is_quota_or_transient_error(RuntimeError("529 overloaded")) is True

