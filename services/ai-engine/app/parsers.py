from __future__ import annotations

import csv
import io
import re
import zipfile
from dataclasses import dataclass, field
from typing import Literal

from openpyxl import load_workbook
from pypdf import PdfReader, PdfWriter

from .accounting import parse_accounting_number
from .schemas import ComputedBaseline, WorkspaceContextInput

MAX_PDF_PAGES_FULL_MULTIMODAL = 8
MAX_PDF_PAGES_TRIAGED = 10
MAX_PDF_PAGES_SCAN = 120
MAX_TEXT_CHARS_PER_DOC = 18_000
MAX_SAMPLE_ROWS = 15
SCANNED_PDF_MIN_CHARS_PER_PAGE = 40
MAX_MULTIMODAL_PDF_BYTES = 12 * 1024 * 1024
MAX_XLSX_ZIP_ENTRIES = 250
MAX_XLSX_SINGLE_UNCOMPRESSED_BYTES = 25 * 1024 * 1024
MAX_XLSX_TOTAL_UNCOMPRESSED_BYTES = 45 * 1024 * 1024
MAX_XLSX_COMPRESSION_RATIO = 100.0

# Multilingual financial / KPI table page scoring keywords (EN + ID + accounting terms)
_HIGH_SIGNAL_FINANCIAL_PATTERNS: list[tuple[int, re.Pattern[str]]] = [
    (
        10,
        re.compile(
            r"(?i)\b(income\s+statement|statement\s+of\s+(?:profit|operations|comprehensive\s+income)|"
            r"profit\s*(?:&|and)\s*loss|p\s*&\s*l|laporan\s+laba\s+rugi|laba\s+rugi\s+komprehensif)\b"
        ),
    ),
    (
        9,
        re.compile(
            r"(?i)\b(balance\s+sheet|statement\s+of\s+financial\s+position|laporan\s+posisi\s+keuangan|neraca)\b"
        ),
    ),
    (
        8,
        re.compile(
            r"(?i)\b(cash\s+flow|statement\s+of\s+cash\s+flows|laporan\s+arus\s+kas|arus\s+kas)\b"
        ),
    ),
    (
        8,
        re.compile(
            r"(?i)\b(financial\s+highlights|key\s+financial|ikhtisar\s+keuangan|ringkasan\s+keuangan|"
            r"executive\s+summary|sales\s+summary|monthly\s+report|laporan\s+penjualan)\b"
        ),
    ),
    (
        5,
        re.compile(
            r"(?i)\b(revenue|net\s+sales|gross\s+profit|operating\s+profit|net\s+income|net\s+profit|"
            r"ebitda|cogs|cost\s+of\s+(?:sales|goods|revenue)|operating\s+expenses|"
            r"pendapatan|penjualan|laba\s+kotor|laba\s+usaha|laba\s+bersih|beban\s+pokok|hpp|beban\s+usaha|omzet)\b"
        ),
    ),
    (
        4,
        re.compile(
            r"(?i)\b(total\s+assets|total\s+liabilities|total\s+equity|cash\s+and\s+cash\s+equivalents|"
            r"total\s+aset|jumlah\s+aset|liabilitas|ekuitas|kas\s+dan\s+setara\s+kas)\b"
        ),
    ),
    (
        3,
        re.compile(
            r"(?i)\b(in\s+(?:thousands|millions|billions)|dalam\s+(?:ribuan|jutaan|miliar)|"
            r"rp\.?\s*juta|idr|usd|margin|orders|customers|transactions)\b"
        ),
    ),
]
_NUMERIC_TOKEN_RE = re.compile(r"\(?\d{1,3}(?:[.,]\d{3})+(?:[.,]\d+)?\)?|\d+[.,]\d+%?")


class DocumentParseError(ValueError):
    """Raised when an uploaded document is password-locked or structurally unreadable."""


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
    total_pages: int = 0
    selected_pages: list[int] = field(default_factory=list)  # 1-indexed original PDF page numbers
    is_scanned_pdf: bool = False
    notes: list[str] = field(default_factory=list)


def _try_parse_number(raw: object) -> float | None:
    return parse_accounting_number(raw).value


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


def _verify_safe_xlsx_zip(data: bytes, file_name: str) -> None:
    """
    Guards openpyxl against ZIP decompression bombs and XML DTD/Entity bombs
    (Billion Laughs / XXE) before XML parsing begins.
    """
    try:
        with zipfile.ZipFile(io.BytesIO(data), "r") as zf:
            infos = zf.infolist()
            if not infos:
                raise DocumentParseError(f"{file_name} is an empty archive.")
            if len(infos) > MAX_XLSX_ZIP_ENTRIES:
                raise DocumentParseError(
                    f"{file_name} contains too many internal archive entries."
                )

            total_uncompressed = 0
            has_content_types = False
            for info in infos:
                norm_name = info.filename.replace("\\", "/")
                if norm_name == "[Content_Types].xml":
                    has_content_types = True
                if info.file_size < 0 or info.file_size > MAX_XLSX_SINGLE_UNCOMPRESSED_BYTES:
                    raise DocumentParseError(
                        f"{file_name} exceeds the safe uncompressed worksheet size limit."
                    )
                if (
                    info.file_size > 1_048_576
                    and info.compress_size > 0
                    and (info.file_size / info.compress_size) > MAX_XLSX_COMPRESSION_RATIO
                ):
                    raise DocumentParseError(
                        f"{file_name} exceeded safe archive compression ratio limits."
                    )
                total_uncompressed += info.file_size
                if total_uncompressed > MAX_XLSX_TOTAL_UNCOMPRESSED_BYTES:
                    raise DocumentParseError(
                        f"{file_name} exceeds the maximum total uncompressed workbook size."
                    )

                lower_entry = norm_name.lower()
                if lower_entry.endswith((".xml", ".rels")):
                    with zf.open(info, "r") as entry_stream:
                        carry = b""
                        read_bytes = 0
                        while True:
                            chunk = entry_stream.read(65536)
                            if not chunk:
                                break
                            read_bytes += len(chunk)
                            if read_bytes > MAX_XLSX_SINGLE_UNCOMPRESSED_BYTES:
                                raise DocumentParseError(
                                    f"{file_name} exceeded streamed XML size limit."
                                )
                            window = (carry + chunk).lower()
                            if b"<!doctype" in window or b"<!entity" in window:
                                raise DocumentParseError(
                                    f"{file_name} contains disallowed XML DTD/entity declarations."
                                )
                            carry = chunk[-32:]

            if not has_content_types:
                raise DocumentParseError(
                    f"{file_name} is not a valid Excel (.xlsx) OpenXML workbook."
                )
    except DocumentParseError:
        raise
    except (zipfile.BadZipFile, OSError, ValueError) as exc:
        raise DocumentParseError(
            f"{file_name} could not be opened as a valid Excel (.xlsx) workbook."
        ) from exc


def _looks_like_recoverable_pdf(data: bytes) -> bool:
    """
    Verifies minimum structural PDF markers before allowing pypdf-rejected files
    to fall back to multimodal Gemini (blocks arbitrary garbage prefixed with %PDF-).
    """
    if len(data) < 64 or len(data) > MAX_MULTIMODAL_PDF_BYTES:
        return False
    if not (data.startswith(b"%PDF-1.") or data.startswith(b"%PDF-2.")):
        return False
    tail = data[-8192:]
    if b"%%EOF" not in tail and b"%%EOF" not in data:
        return False
    has_obj = b" obj" in data and b"endobj" in data
    has_page_marker = b"/Page" in data or b"/Pages" in data or b"/Catalog" in data
    return has_obj and has_page_marker


def parse_xlsx_bytes(data: bytes, file_name: str, period_label: str | None) -> ParsedDocument:
    _verify_safe_xlsx_zip(data, file_name)
    try:
        wb = load_workbook(io.BytesIO(data), read_only=True, data_only=True)
    except Exception as exc:
        raise DocumentParseError(
            f"{file_name} could not be parsed as a valid Excel (.xlsx) workbook."
        ) from exc
    sheet_names = wb.sheetnames[:6]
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
    except Exception as exc:
        raise DocumentParseError(
            f"{file_name} contains unreadable worksheet cells."
        ) from exc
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


def _score_pdf_page_financial_relevance(page_text: str, page_index: int) -> float:
    """
    Deterministic page-triage scorer for long PDFs:
    Ranks pages containing financial statements, KPI tables, and numeric rows highest
    while demoting pure prose/legal boilerplate pages.
    """
    if not page_text.strip():
        return 0.0

    score = 0.0
    for weight, pattern in _HIGH_SIGNAL_FINANCIAL_PATTERNS:
        matches = pattern.findall(page_text)
        if matches:
            score += weight * min(len(matches), 3)

    num_tokens = _NUMERIC_TOKEN_RE.findall(page_text)
    if len(num_tokens) >= 6:
        score += min(len(num_tokens), 40) * 0.45

    # Small boost for early executive summary / highlights pages (pages 1-4)
    if page_index < 4 and score > 0:
        score += 2.0

    # Slight penalty for Table of Contents pages (lots of "..." leaders)
    if page_text.count("...") >= 5 or page_text.count(". . .") >= 4:
        score *= 0.45

    return round(score, 2)


def slice_pdf_pages(raw_pdf_bytes: bytes, one_indexed_pages: list[int]) -> bytes:
    """Builds a compact sub-PDF containing only the selected 1-indexed pages (preserving exact visual layout)."""
    reader = PdfReader(io.BytesIO(raw_pdf_bytes))
    if reader.is_encrypted:
        reader.decrypt("")
    writer = PdfWriter()
    total = len(reader.pages)
    for page_num in one_indexed_pages:
        idx = page_num - 1
        if 0 <= idx < total:
            writer.add_page(reader.pages[idx])
    out = io.BytesIO()
    writer.write(out)
    return out.getvalue()


def select_relevant_pdf_pages(
    reader: PdfReader,
    max_pages: int = MAX_PDF_PAGES_TRIAGED,
) -> tuple[list[int], list[tuple[int, str]], bool]:
    """
    Stage-1 PDF page triage:
    - Inspects up to MAX_PDF_PAGES_SCAN pages to detect scanned vs digital pages and rank financial tables.
    - For compact PDFs (<= MAX_PDF_PAGES_FULL_MULTIMODAL), selects all pages.
    - For long PDFs, selects top financial/table pages (in original page order) + page 1 for title/period context.
    Returns (selected_1_indexed_pages, page_text_pairs, is_scanned_pdf).
    """
    total_pages = len(reader.pages)
    scan_limit = min(total_pages, MAX_PDF_PAGES_SCAN)

    page_texts: list[tuple[int, str]] = []
    non_ws_total = 0
    for idx in range(scan_limit):
        try:
            text = (reader.pages[idx].extract_text() or "").strip()
        except Exception:
            text = ""
        non_ws_total += len("".join(text.split()))
        page_texts.append((idx + 1, text))

    avg_chars = non_ws_total / max(1, scan_limit)
    is_scanned = avg_chars < SCANNED_PDF_MIN_CHARS_PER_PAGE

    if total_pages <= MAX_PDF_PAGES_FULL_MULTIMODAL:
        return list(range(1, total_pages + 1)), page_texts, is_scanned

    if is_scanned:
        # Scanned long PDF: take first max_pages so multimodal vision inspects cover + opening statements
        selected = list(range(1, min(total_pages, max_pages) + 1))
        return selected, page_texts, True

    scored = [
        (page_num, _score_pdf_page_financial_relevance(text, page_num - 1))
        for page_num, text in page_texts
    ]
    positive = [item for item in scored if item[1] > 0]

    if not positive:
        # No financial keywords found at all -> still send first few pages so Gemini can classify non-financial honestly
        selected = list(range(1, min(total_pages, 5) + 1))
        return selected, page_texts, False

    # Always keep page 1 for document title/entity/period context, plus top financial table pages
    top_scored = sorted(positive, key=lambda x: (-x[1], x[0]))[: max_pages - 1]
    chosen_set = {1} | {page_num for page_num, _ in top_scored}
    selected = sorted(chosen_set)[:max_pages]
    return selected, page_texts, False


def parse_pdf_bytes(data: bytes, file_name: str, period_label: str | None) -> ParsedDocument:
    """
    Multimodal-first PDF preparation with Stage-1 page triage:
    - Handles owner-encrypted public PDFs (empty user password) cleanly.
    - Keeps exact visual table layout & row-column relationships intact by attaching the PDF
      (or focused financial sub-PDF for long documents) directly to Gemini multimodal input.
    - Preserves original 1-indexed page numbers so citations & evidence checks remain exact.
    """
    notes: list[str] = []
    try:
        reader = PdfReader(io.BytesIO(data))
        if reader.is_encrypted:
            decrypt_res = reader.decrypt("")
            if not decrypt_res:
                raise DocumentParseError(
                    f"{file_name} is password-protected. Remove the password and upload again."
                )
            notes.append(f"{file_name}: Unlocked owner-permission encrypted PDF cleanly.")
        total_pages = len(reader.pages)
    except DocumentParseError:
        raise
    except Exception as exc:
        # Exotic PDF xref/structure that pypdf rejects can still be read by Gemini multimodal
        # ONLY if it passes structural PDF markers (rejecting arbitrary binary garbage prefixed with %PDF-).
        if _looks_like_recoverable_pdf(data):
            notes.append(
                f"{file_name}: Local PDF pre-scan skipped ({type(exc).__name__}); sent directly to Jovix AI document reader."
            )
            return ParsedDocument(
                file_name=file_name,
                source_type="pdf",
                period_label=period_label,
                extracted_text="",
                numeric_summary="Attached PDF directly to Jovix AI document reader.",
                page_or_row_info="multimodal PDF (direct)",
                needs_multimodal_pdf=True,
                raw_pdf_bytes=data,
                total_pages=0,
                selected_pages=[],
                is_scanned_pdf=False,
                notes=notes,
            )
        raise DocumentParseError(
            f"{file_name} could not be opened as a valid PDF. Try re-exporting or uploading a fresh copy."
        ) from exc

    if total_pages == 0:
        return ParsedDocument(
            file_name=file_name,
            source_type="pdf",
            period_label=period_label,
            extracted_text="",
            numeric_summary="Empty PDF file (0 pages).",
            page_or_row_info="0 pages",
            needs_multimodal_pdf=False,
            total_pages=0,
            selected_pages=[],
            notes=[f"{file_name}: PDF contains 0 pages."],
        )

    selected_pages, page_texts, is_scanned = select_relevant_pdf_pages(reader)
    text_by_page = {p_num: txt for p_num, txt in page_texts}

    # Build compact focused PDF bytes when document is long so Gemini focuses strictly on financial pages
    pdf_payload_bytes: bytes | None = None
    if len(selected_pages) == total_pages and len(data) <= MAX_MULTIMODAL_PDF_BYTES:
        pdf_payload_bytes = data
    else:
        try:
            sliced = slice_pdf_pages(data, selected_pages)
            if len(sliced) <= MAX_MULTIMODAL_PDF_BYTES:
                pdf_payload_bytes = sliced
            else:
                # Trim page count if binary PDF is exceptionally image-heavy
                pdf_payload_bytes = slice_pdf_pages(data, selected_pages[:5])
                selected_pages = selected_pages[:5]
        except Exception:
            if len(data) <= MAX_MULTIMODAL_PDF_BYTES:
                pdf_payload_bytes = data
                selected_pages = list(range(1, min(total_pages, MAX_PDF_PAGES_FULL_MULTIMODAL) + 1))

    # Build concise supplemental text index (used as backup / page map reference — multimodal PDF is primary)
    page_chunks: list[str] = []
    for p_num in selected_pages:
        txt = (text_by_page.get(p_num) or "").strip()
        if txt:
            page_chunks.append(f"[Original Page {p_num}]\n{txt[:2500]}")

    if total_pages > len(selected_pages):
        notes.append(
            f"{file_name}: Stage-1 page triage selected {len(selected_pages)} financial/summary page(s) "
            f"out of {total_pages} total pages: {selected_pages}."
        )
    if is_scanned:
        notes.append(
            f"{file_name}: Detected scanned/image PDF; routed to Jovix AI vision reader."
        )

    page_mode = "scanned multimodal" if is_scanned else "multimodal PDF"
    return ParsedDocument(
        file_name=file_name,
        source_type="pdf",
        period_label=period_label,
        extracted_text="\n\n".join(page_chunks)[:MAX_TEXT_CHARS_PER_DOC],
        numeric_summary=(
            f"Attached {len(selected_pages)}/{total_pages} page(s) as multimodal PDF "
            f"(original pages: {', '.join(str(p) for p in selected_pages)})."
        ),
        page_or_row_info=f"{len(selected_pages)}/{total_pages} page(s) ({page_mode})",
        needs_multimodal_pdf=pdf_payload_bytes is not None,
        raw_pdf_bytes=pdf_payload_bytes,
        total_pages=total_pages,
        selected_pages=selected_pages,
        is_scanned_pdf=is_scanned,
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
