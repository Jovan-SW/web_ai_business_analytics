from __future__ import annotations

import csv
import io
import math
import re
from dataclasses import dataclass, field
from typing import Literal

from openpyxl import load_workbook
from pypdf import PdfReader

from .schemas import ComputedBaseline, WorkspaceContextInput

MAX_PDF_PAGES = 25
MAX_TEXT_CHARS_PER_DOC = 18_000
MAX_SAMPLE_ROWS = 12
SCANNED_PDF_MIN_CHARS = 60

_NUMERIC_STRIP_RE = re.compile(r"[^\d.\-]")


@dataclass
class ParsedDocument:
    file_name: str
    source_type: Literal["pdf", "csv", "xlsx"]
    period_label: str | None
    extracted_text: str
    numeric_summary: str
    page_or_row_info: str
    needs_multimodal_pdf: bool = False
    raw_pdf_bytes: bytes | None = None
    notes: list[str] = field(default_factory=list)


def _try_parse_number(raw: object) -> float | None:
    if isinstance(raw, bool) or raw is None:
        return None
    if isinstance(raw, (int, float)):
        return float(raw) if math.isfinite(float(raw)) else None
    text = str(raw).strip()
    if not text:
        return None
    # Handle Indonesian/European thousands dots vs decimals conservatively:
    # Remove currency prefixes & spaces first
    cleaned = text.replace("Rp", "").replace("IDR", "").replace("$", "").replace("€", "").strip()
    if cleaned.count(",") == 1 and cleaned.count(".") == 0 and len(cleaned.split(",")[1]) <= 2:
        cleaned = cleaned.replace(",", ".")
    elif cleaned.count(".") > 1 and "," not in cleaned:
        cleaned = cleaned.replace(".", "")
    else:
        cleaned = cleaned.replace(",", "")
    cleaned = _NUMERIC_STRIP_RE.sub("", cleaned)
    if cleaned in {"", "-", ".", "-."}:
        return None
    try:
        val = float(cleaned)
        return val if math.isfinite(val) else None
    except ValueError:
        return None


def _summarize_tabular_rows(headers: list[str], rows: list[list[object]]) -> tuple[str, str]:
    """Deterministically summarizes tabular columns in Python (0 LLM tokens)."""
    clean_headers = [
        (str(h).strip() if h is not None and str(h).strip() else f"col_{idx + 1}")[:64]
        for idx, h in enumerate(headers)
    ]

    sample_lines = [" | ".join(clean_headers)]
    for row in rows[:MAX_SAMPLE_ROWS]:
        cells = [
            (str(row[i]).strip().replace("\n", " ")[:80] if i < len(row) and row[i] is not None else "")
            for i in range(len(clean_headers))
        ]
        sample_lines.append(" | ".join(cells))

    # Deterministic column numeric aggregation in Python
    col_stats_lines: list[str] = []
    for col_idx, header in enumerate(clean_headers[:25]):
        nums: list[float] = []
        for row in rows:
            if col_idx < len(row):
                parsed = _try_parse_number(row[col_idx])
                if parsed is not None:
                    nums.append(parsed)
        if len(nums) >= max(2, int(len(rows) * 0.4)) and nums:
            total = sum(nums)
            avg = total / len(nums)
            col_stats_lines.append(
                f"- {header}: count={len(nums)}, sum={total:,.2f}, avg={avg:,.2f}, "
                f"min={min(nums):,.2f}, max={max(nums):,.2f}"
            )

    sample_text = "\n".join(sample_lines)[:MAX_TEXT_CHARS_PER_DOC]
    stats_text = "\n".join(col_stats_lines) if col_stats_lines else "No numeric columns auto-aggregated."
    return sample_text, stats_text


def parse_csv_bytes(data: bytes, file_name: str, period_label: str | None) -> ParsedDocument:
    text = data.decode("utf-8-sig", errors="replace")
    reader = csv.reader(io.StringIO(text))
    all_rows = [row for row in reader if any(cell.strip() for cell in row)]

    if not all_rows:
        return ParsedDocument(
            file_name=file_name,
            source_type="csv",
            period_label=period_label,
            extracted_text="",
            numeric_summary="Empty CSV file.",
            page_or_row_info="0 rows",
            notes=[f"{file_name}: CSV contained no non-empty rows."],
        )

    headers = all_rows[0]
    body_rows = all_rows[1:5001]
    sample_text, stats_text = _summarize_tabular_rows(headers, body_rows)

    notes: list[str] = []
    if len(all_rows) - 1 > 5000:
        notes.append(f"{file_name}: Summarized first 5,000 rows out of {len(all_rows) - 1}.")

    return ParsedDocument(
        file_name=file_name,
        source_type="csv",
        period_label=period_label,
        extracted_text=sample_text,
        numeric_summary=stats_text,
        page_or_row_info=f"{len(body_rows)} data rows, {len(headers)} columns",
        notes=notes,
    )


def parse_xlsx_bytes(data: bytes, file_name: str, period_label: str | None) -> ParsedDocument:
    wb = load_workbook(io.BytesIO(data), read_only=True, data_only=True)
    sheet_names = wb.sheetnames[:4]
    text_sections: list[str] = []
    stat_sections: list[str] = []
    total_rows = 0

    try:
        for sheet_name in sheet_names:
            ws = wb[sheet_name]
            raw_rows: list[list[object]] = []
            for row in ws.iter_rows(values_only=True):
                row_list = list(row)
                if any(cell is not None and str(cell).strip() != "" for cell in row_list):
                    raw_rows.append(row_list)
                if len(raw_rows) >= 2501:
                    break

            if not raw_rows:
                continue

            headers = [str(c) if c is not None else "" for c in raw_rows[0]]
            body_rows = raw_rows[1:]
            total_rows += len(body_rows)
            sample_text, stats_text = _summarize_tabular_rows(headers, body_rows)
            text_sections.append(f"[Sheet: {sheet_name} ({len(body_rows)} rows)]\n{sample_text}")
            stat_sections.append(f"[Sheet: {sheet_name}]\n{stats_text}")
    finally:
        wb.close()

    combined_text = "\n\n".join(text_sections)[:MAX_TEXT_CHARS_PER_DOC]
    combined_stats = "\n\n".join(stat_sections) if stat_sections else "No tabular metrics extracted."
    return ParsedDocument(
        file_name=file_name,
        source_type="xlsx",
        period_label=period_label,
        extracted_text=combined_text,
        numeric_summary=combined_stats,
        page_or_row_info=f"{len(sheet_names)} sheet(s), {total_rows} rows",
    )


def parse_pdf_bytes(data: bytes, file_name: str, period_label: str | None) -> ParsedDocument:
    """
    Python-first PDF extraction (0 LLM tokens for digital PDFs).
    Automatically detects scanned/image-only PDFs and flags them for Gemini multimodal reading.
    """
    reader = PdfReader(io.BytesIO(data))
    total_pages = len(reader.pages)
    pages_to_read = min(total_pages, MAX_PDF_PAGES)

    page_chunks: list[str] = []
    non_ws_chars = 0

    for idx in range(pages_to_read):
        page_text = (reader.pages[idx].extract_text() or "").strip()
        if page_text:
            non_ws_chars += len("".join(page_text.split()))
            page_chunks.append(f"[Page {idx + 1}]\n{page_text}")

    # Optional structured table extraction via pdfplumber for financial PDFs
    table_chunks: list[str] = []
    try:
        import pdfplumber  # Lazy import keeps startup light

        with pdfplumber.open(io.BytesIO(data)) as pdf:
            for idx, page in enumerate(pdf.pages[: min(pages_to_read, 10)]):
                tables = page.extract_tables() or []
                for t_idx, table in enumerate(tables[:3]):
                    cleaned_rows = [
                        " | ".join((cell or "").replace("\n", " ").strip()[:60] for cell in row)
                        for row in table[:20]
                        if row and any((cell or "").strip() for cell in row)
                    ]
                    if cleaned_rows:
                        table_chunks.append(
                            f"[Table Page {idx + 1}.{t_idx + 1}]\n" + "\n".join(cleaned_rows)
                        )
    except Exception:
        # Fallback gracefully to pypdf text if pdfplumber encounters exotic PDF encoding
        pass

    notes: list[str] = []
    if total_pages > MAX_PDF_PAGES:
        notes.append(f"{file_name}: Read first {MAX_PDF_PAGES} of {total_pages} pages.")

    if non_ws_chars < SCANNED_PDF_MIN_CHARS:
        notes.append(
            f"{file_name}: Detected scanned/image PDF ({non_ws_chars} selectable chars); routed to Gemini multimodal vision."
        )
        return ParsedDocument(
            file_name=file_name,
            source_type="pdf",
            period_label=period_label,
            extracted_text="",
            numeric_summary="Scanned PDF routed directly to Gemini multimodal reader.",
            page_or_row_info=f"{total_pages} page(s) (scanned)",
            needs_multimodal_pdf=True,
            raw_pdf_bytes=data,
            notes=notes,
        )

    combined = "\n\n".join(page_chunks)
    if table_chunks:
        combined = f"{combined}\n\n--- EXTRACTED TABLES ---\n" + "\n\n".join(table_chunks)

    return ParsedDocument(
        file_name=file_name,
        source_type="pdf",
        period_label=period_label,
        extracted_text=combined[:MAX_TEXT_CHARS_PER_DOC],
        numeric_summary=f"Extracted digital text & {len(table_chunks)} table(s) locally in Python.",
        page_or_row_info=f"{pages_to_read}/{total_pages} page(s) (digital text)",
        needs_multimodal_pdf=False,
        notes=notes,
    )


def parse_document_bytes(
    data: bytes,
    source_type: Literal["pdf", "csv", "xlsx"],
    file_name: str,
    period_label: str | None,
) -> ParsedDocument:
    if source_type == "csv":
        return parse_csv_bytes(data, file_name, period_label)
    if source_type == "xlsx":
        return parse_xlsx_bytes(data, file_name, period_label)
    return parse_pdf_bytes(data, file_name, period_label)


def compute_deterministic_baseline(
    workspace: WorkspaceContextInput,
    parsed_docs: list[ParsedDocument],
) -> ComputedBaseline:
    """
    100% deterministic financial baseline calculation in Python (never delegated to LLM math).
    """
    rev = workspace.monthly_revenue
    exp = workspace.monthly_expenses
    target = workspace.target_margin_pct

    est_profit: float | None = None
    est_margin: float | None = None
    margin_gap: float | None = None

    if rev is not None and exp is not None:
        est_profit = round(rev - exp, 2)
        if rev > 0:
            est_margin = round((est_profit / rev) * 100.0, 2)
            if target is not None:
                margin_gap = round(est_margin - target, 2)

    return ComputedBaseline(
        currency=workspace.currency,
        monthly_revenue=rev,
        monthly_expenses=exp,
        estimated_monthly_profit=est_profit,
        estimated_net_margin_pct=est_margin,
        target_margin_pct=target,
        margin_gap_pct=margin_gap,
        documents_parsed_count=len(parsed_docs),
        documents_multimodal_count=sum(1 for d in parsed_docs if d.needs_multimodal_pdf),
    )
