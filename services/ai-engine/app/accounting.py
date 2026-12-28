from __future__ import annotations

import hashlib
import math
import re
from dataclasses import dataclass
from typing import Iterable

from .kpi_registry import (
    CANONICAL_METRICS,
    EXPECTED_RAW_METRICS_BY_DOC_TYPE,
    MetricUnit,
    normalize_metric_key,
)
from .schemas import (
    CompletenessSummary,
    DashboardDisplayMode,
    DocumentDiagnostics,
    ExpenseBreakdownItem,
    FinancialPeriodPoint,
    LockedMetricRecord,
    MetricConflict,
    MetricConflictCandidate,
    MetricSourceType,
    RawDocumentExtraction,
    RawExtractedMetric,
    RawUnmappedItem,
    RequiredInputSpec,
    SalesChannelItem,
    UnmappedItemRecord,
    VerificationWarning,
    VerifiedMetricRecord,
    WorkspaceContextInput,
)

# Priority order: higher rank wins (1 = highest)
SOURCE_PRIORITY: dict[MetricSourceType, int] = {
    "manual_input": 1,
    "user_mapped_item": 2,
    "verified_document": 3,
    "deterministic_derived": 4,
}

_MISSING_TOKENS = frozenset(
    {
        "",
        "-",
        "--",
        "---",
        "—",
        "–",
        "−",
        "n/a",
        "na",
        "n.a.",
        "n.a",
        "none",
        "null",
        "nil",
        "nihil",
        "tbd",
        "...",
        "*",
        "not available",
        "tidak tersedia",
        "kosong",
    }
)

_CURRENCY_PREFIX_RE = re.compile(
    r"(?i)(?:rp\.?|idr|usd|us\$|sgd|s\$|myr|rm|eur|gbp|jpy|aud|cad|[$€£¥])"
)
_INLINE_SCALE_RE = re.compile(
    r"(?i)(?<=\d)\s*(triliun|trillion|t|miliar|milyar|billion|bn|b|juta|jt|million|mn|m|ribu|rb|thousand|k)\b\.?$"
)
_DIGITS_ONLY_RE = re.compile(r"\d+")

_SCALE_EVIDENCE_PATTERNS: list[tuple[int, re.Pattern[str]]] = [
    (
        1_000_000_000,
        re.compile(
            r"(?i)\b(in\s+billions?|billions?\s+of|dalam\s+miliaran|dalam\s+milyaran|dalam\s+miliar|dalam\s+milyar|rp\.?\s*miliar|\$\s*billions?|\(\s*\$?\s*b\s*\))"
        ),
    ),
    (
        1_000_000,
        re.compile(
            r"(?i)\b(in\s+millions?|millions?\s+of|dalam\s+jutaan|dalam\s+juta|jutaan\s+rupiah|rp\.?\s*jutaan|rp\.?\s*juta|\$\s*millions?|\(\s*in\s+idr\s+millions?\s*\))"
        ),
    ),
    (
        1_000,
        re.compile(
            r"(?i)(\bin\s+thousands?\b|\bthousands?\s+of\b|\bdalam\s+ribuan\b|\bribuan\s+rupiah\b|\brp\.?\s*ribuan\b|\(\s*\$?\s*000s?\s*\)|\bin\s+000s?\b)"
        ),
    ),
    (
        1,
        re.compile(r"(?i)\b(in\s+full|satuan\s+penuh|actual\s+amounts?|full\s+rupiah)\b"),
    ),
]

_CURRENCY_SYMBOLS: dict[str, str] = {
    "IDR": "Rp ",
    "USD": "$",
    "SGD": "S$",
    "MYR": "RM ",
    "EUR": "€",
    "GBP": "£",
    "JPY": "¥",
}


@dataclass(frozen=True)
class ParsedAccountingNumber:
    value: float | None
    has_inline_scale: bool = False
    inline_scale_factor: float = 1.0


def parse_accounting_number(
    raw: object,
    *,
    decimal_separator: str = "unknown",
    thousands_separator: str = "unknown",
    unit: MetricUnit = "currency",
    currency: str = "IDR",
) -> ParsedAccountingNumber:
    """
    Pure deterministic accounting number parser:
    - Maps missing/dash/N/A tokens to None explicitly.
    - Preserves explicit 0 / 0.0 (never treated as missing).
    - Recognizes accounting negative notation: (1,250), -1,250, −1,250, 1,250-.
    - Strips currency symbols safely without damaging decimal/thousands separators.
    - Disambiguates '.' vs ',' using document convention + structural heuristics.
    - Detects inline scale suffixes (K/M/B/jt/miliar) so callers never double-scale.
    """
    if isinstance(raw, bool) or raw is None:
        return ParsedAccountingNumber(None)
    if isinstance(raw, (int, float)):
        val = float(raw)
        if not math.isfinite(val):
            return ParsedAccountingNumber(None)
        return ParsedAccountingNumber(0.0 if val == 0.0 else val)

    text = str(raw).replace("\u00a0", " ").replace("\u2009", " ").strip()
    if not text:
        return ParsedAccountingNumber(None)

    if text.lower() in _MISSING_TOKENS:
        return ParsedAccountingNumber(None)

    # Check accounting negative notation: parentheses or leading/trailing minus
    is_negative = False
    if "(" in text and ")" in text:
        # Handle "(1,250)", "Rp (1,250)", "($1,250)"
        paren_match = re.search(r"\(([^()]+)\)", text)
        if paren_match:
            inner = paren_match.group(1).strip()
            if inner.lower() in _MISSING_TOKENS:
                return ParsedAccountingNumber(None)
            is_negative = True
            text = inner

    # Strip currency symbols & percent/ratio markers
    cleaned = _CURRENCY_PREFIX_RE.sub("", text)
    cleaned = cleaned.replace("%", "").strip()
    if unit == "ratio":
        cleaned = re.sub(r"(?i)x$", "", cleaned).strip()

    # Check inline scale suffixes (e.g. "12.5M", "150 jt")
    has_inline_scale = False
    inline_scale_factor = 1.0
    scale_match = _INLINE_SCALE_RE.search(cleaned)
    if scale_match:
        token = scale_match.group(1).lower()
        if token in {"k", "rb", "ribu", "thousand"}:
            inline_scale_factor = 1_000.0
            has_inline_scale = True
        elif token in {"m", "mn", "million", "jt", "juta"}:
            inline_scale_factor = 1_000_000.0
            has_inline_scale = True
        elif token in {"b", "bn", "billion", "miliar", "milyar"}:
            inline_scale_factor = 1_000_000_000.0
            has_inline_scale = True
        elif token in {"t", "trillion", "triliun"}:
            inline_scale_factor = 1_000_000_000_000.0
            has_inline_scale = True
        if has_inline_scale:
            cleaned = cleaned[: scale_match.start()].strip()

    # Normalize unicode minus signs
    cleaned = cleaned.replace("−", "-").replace("–", "-").replace("—", "-").strip()
    if cleaned in _MISSING_TOKENS:
        return ParsedAccountingNumber(None)

    if cleaned.startswith("-"):
        is_negative = True
        cleaned = cleaned[1:].strip()
    elif cleaned.startswith("+"):
        cleaned = cleaned[1:].strip()

    if cleaned.endswith("-"):
        is_negative = True
        cleaned = cleaned[:-1].strip()

    # Strip internal spaces/apostrophes used as thousands separators ("1 250 000" or "1'250'000")
    cleaned = re.sub(r"[\s'_]", "", cleaned)

    # Ensure remaining text only has digits, dots, commas
    if not cleaned or not re.fullmatch(r"\d+(?:[.,]\d+)*", cleaned):
        # Extract first valid numeric token if surrounded by short unit text (e.g. "120 days")
        fallback_match = re.search(r"\d+(?:[.,]\d+)*", cleaned)
        if not fallback_match:
            return ParsedAccountingNumber(None)
        cleaned = fallback_match.group(0)

    normalized_str = _disambiguate_separators(
        cleaned,
        decimal_separator=decimal_separator,
        thousands_separator=thousands_separator,
        unit=unit,
        currency=currency,
    )
    if not normalized_str:
        return ParsedAccountingNumber(None)

    try:
        val = float(normalized_str)
    except ValueError:
        return ParsedAccountingNumber(None)

    if not math.isfinite(val):
        return ParsedAccountingNumber(None)

    val *= inline_scale_factor
    if is_negative and val != 0.0:
        val = -abs(val)
    if val == 0.0:
        val = 0.0  # avoid -0.0

    return ParsedAccountingNumber(
        value=val,
        has_inline_scale=has_inline_scale,
        inline_scale_factor=inline_scale_factor,
    )


def _disambiguate_separators(
    num_str: str,
    *,
    decimal_separator: str,
    thousands_separator: str,
    unit: MetricUnit,
    currency: str,
) -> str:
    dot_count = num_str.count(".")
    comma_count = num_str.count(",")

    if dot_count == 0 and comma_count == 0:
        return num_str

    # Both '.' and ',' present -> the rightmost separator is decimal, the other is thousands
    if dot_count > 0 and comma_count > 0:
        last_dot = num_str.rfind(".")
        last_comma = num_str.rfind(",")
        if last_comma > last_dot:
            # European/Indonesian: 1.250.000,50
            return num_str.replace(".", "").replace(",", ".")
        # US/UK: 1,250,000.50
        return num_str.replace(",", "")

    # Only commas present
    if comma_count > 0:
        if comma_count > 1:
            return num_str.replace(",", "")
        left, right = num_str.split(",", 1)
        if decimal_separator == "," and thousands_separator != ",":
            return f"{left}.{right}"
        if thousands_separator == "," and len(right) == 3:
            return f"{left}{right}"
        if len(right) != 3:
            # e.g. "12,5" or "12,50" -> decimal
            return f"{left}.{right}"
        # Exactly 3 digits after comma (e.g. "1,250" or "0,125")
        if left == "0":
            return f"{left}.{right}"
        return f"{left}{right}"

    # Only dots present
    if dot_count > 1:
        return num_str.replace(".", "")

    left, right = num_str.split(".", 1)
    if unit in {"percent", "ratio"}:
        return num_str
    # Zero-decimal currencies (IDR, VND, JPY, KRW) and explicit '.' thousands tables
    # never print 3 decimal places for currency values -> "1.200" is 1,200!
    if len(right) == 3 and left != "0":
        if thousands_separator == ".":
            return f"{left}{right}"
        if unit == "currency" and currency.upper() in {"IDR", "VND", "JPY", "KRW"}:
            return f"{left}{right}"
    if decimal_separator == ".":
        return num_str
    return num_str


def infer_scale_from_evidence(scale_evidence: str | None) -> int | None:
    """Detects numeric scale factor implied by a verbatim scale evidence string."""
    if not scale_evidence or not scale_evidence.strip():
        return None
    for factor, pattern in _SCALE_EVIDENCE_PATTERNS:
        if pattern.search(scale_evidence):
            return factor
    return None


_QUOTE_NUM_TOKEN_RE = re.compile(r"\d+(?:[.,]\d+)*")


def verify_evidence_quote(
    raw_value: str | None,
    evidence_quote: str | None,
    *,
    parsed_value: float | None,
    page_number: int | None,
    is_pdf_source: bool,
    total_pages: int | None = None,
) -> tuple[bool, str | None]:
    """
    Strict anti-hallucination evidence gate:
    - Rejects any AI-extracted document metric without a substantive verbatim quote.
    - Requires valid page_number >= 1 for PDF sources.
    - Verifies numeric token from raw_value actually appears in evidence_quote.
    """
    if raw_value is None or parsed_value is None:
        return False, "No parseable value"

    quote = (evidence_quote or "").strip()
    if len(quote) < 3:
        return False, "Missing verbatim evidence quote"

    if is_pdf_source:
        if page_number is None or page_number < 1:
            return False, "Missing valid PDF page number"
        if total_pages is not None and total_pages > 0 and page_number > total_pages:
            return False, f"Page number {page_number} exceeds document length ({total_pages})"

    raw_str = str(raw_value).strip()
    raw_digit_groups = _DIGITS_ONLY_RE.findall(raw_str)
    if not raw_digit_groups:
        return False, "Raw value has no numeric digits"

    # Build candidate numeric tokens from quote (both direct tokens & space-grouped thousands like "1 250 000")
    quote_tokens_raw = _QUOTE_NUM_TOKEN_RE.findall(quote)
    space_grouped_tokens = re.findall(r"\d{1,3}(?:[ \u00a0]\d{3})+(?:[.,]\d+)?", quote)
    all_quote_tokens = quote_tokens_raw + space_grouped_tokens

    if not all_quote_tokens:
        # Allow explicit zero wording in quote when value is 0
        if parsed_value == 0.0 and re.search(r"(?i)\b(zero|nihil|nol)\b", quote):
            return True, None
        return False, "Evidence quote does not contain any number"

    raw_digits = "".join(raw_digit_groups)
    raw_norm = raw_digits.lstrip("0") or "0"
    has_decimal_sep = bool(re.search(r"\d[.,]\d{1,2}\b", raw_str))

    for tok in all_quote_tokens:
        tok_digits = "".join(_DIGITS_ONLY_RE.findall(tok))
        tok_norm = tok_digits.lstrip("0") or "0"
        if raw_norm == tok_norm:
            return True, None
        if has_decimal_sep and (raw_norm.rstrip("0") or "0") == (tok_norm.rstrip("0") or "0"):
            return True, None

    return False, "Numeric token in raw_value does not match evidence_quote"


def format_metric_display(value: float, unit: MetricUnit, currency: str) -> str:
    """Deterministic human-readable formatting preserving explicit zeros."""
    if unit == "percent":
        return f"{value:.1f}%"
    if unit == "ratio":
        return f"{value:.2f}x"
    if unit == "number":
        if abs(value - round(value)) < 1e-6:
            return f"{int(round(value)):,}"
        return f"{value:,.2f}"
    if unit == "currency":
        sym = _CURRENCY_SYMBOLS.get(currency.upper(), f"{currency.upper()} ")
        sign = "-" if value < 0 else ""
        abs_val = abs(value)
        if abs_val >= 1_000_000_000:
            return f"{sign}{sym}{abs_val / 1_000_000_000:.2f}B".replace(".00B", "B")
        if abs_val >= 1_000_000:
            return f"{sign}{sym}{abs_val / 1_000_000:.2f}M".replace(".00M", "M")
        if abs_val == 0:
            return f"{sym}0"
        if abs(abs_val - round(abs_val)) < 1e-6:
            return f"{sign}{sym}{int(round(abs_val)):,}"
        return f"{sign}{sym}{abs_val:,.2f}"
    return str(value)


def _apply_scale(
    parsed: ParsedAccountingNumber,
    *,
    scale_factor: int,
    apply_monetary_scale: bool,
) -> float | None:
    if parsed.value is None:
        return None
    if not apply_monetary_scale or parsed.has_inline_scale or scale_factor <= 1:
        return round(parsed.value, 4)
    return round(parsed.value * float(scale_factor), 2)


_DOC_EXT_SUFFIX_RE = re.compile(r"\.(?:pdf|csv|xlsx)$", re.IGNORECASE)
_FILENAME_SEP_RE = re.compile(r"[\s_.\-]+")


def _normalize_filename_token(name: str) -> str:
    base = (name or "").strip().replace("\\", "/").split("/")[-1]
    stem = _DOC_EXT_SUFFIX_RE.sub("", base)
    return _FILENAME_SEP_RE.sub("_", stem.lower()).strip("_")


def resolve_uploaded_file_name(
    raw_name: str | None,
    uploaded_names: list[str],
) -> str | None:
    """
    Maps an LLM-reported `source_file_name` strictly to one of the workspace's actual
    uploaded filenames (handling space-vs-underscore sanitization differences cleanly),
    while refusing spoofed labels like 'Guided business profile' when documents exist.
    """
    if not uploaded_names:
        return None

    candidate = (raw_name or "").strip()
    if not candidate:
        return uploaded_names[0] if len(uploaded_names) == 1 else None

    if candidate in uploaded_names:
        return candidate

    cand_lower = candidate.lower()
    for u in uploaded_names:
        if u.lower() == cand_lower:
            return u

    cand_token = _normalize_filename_token(candidate)
    if cand_token:
        for u in uploaded_names:
            u_token = _normalize_filename_token(u)
            if u_token and (
                cand_token == u_token
                or (len(u_token) >= 6 and (u_token in cand_token or cand_token in u_token))
            ):
                return u

    if len(uploaded_names) == 1 and cand_lower in {
        "uploaded document",
        "uploaded report",
        "document",
        "report",
        "financial report",
    }:
        return uploaded_names[0]

    return None


def _format_citation(
    file_name: str | None,
    page_number: int | None,
    period_column: str | None,
    fallback: str = "Uploaded document",
) -> str:
    base = (file_name or "").strip() or fallback
    parts: list[str] = []
    if page_number is not None and page_number >= 1:
        parts.append(f"Page {page_number}")
    if period_column and period_column.strip():
        parts.append(period_column.strip())
    if parts:
        return f"{base} ({', '.join(parts)})"
    return base


def _make_unmapped_id(label: str, source_ref: str, raw_value: str) -> str:
    digest = hashlib.sha256(f"{label}|{source_ref}|{raw_value}".encode("utf-8")).hexdigest()
    return f"unm_{digest[:12]}"


def _add_or_track_conflict(
    store: dict[str, VerifiedMetricRecord],
    conflicts: dict[str, MetricConflict],
    candidate: VerifiedMetricRecord,
) -> None:
    """
    Priority-aware metric store with multi-source conflict detection.
    Higher priority wins immediately; equal-priority differing values (>2%) are flagged as conflicts.
    """
    existing = store.get(candidate.key)
    if existing is None:
        store[candidate.key] = candidate
        return

    existing_prio = SOURCE_PRIORITY[existing.source_type]
    cand_prio = SOURCE_PRIORITY[candidate.source_type]

    if cand_prio < existing_prio:
        store[candidate.key] = candidate
        return
    if cand_prio > existing_prio:
        return

    # Equal priority (e.g. two uploaded documents for the same period)
    denom = max(abs(existing.value), abs(candidate.value), 1.0)
    rel_diff = abs(existing.value - candidate.value) / denom
    if rel_diff > 0.02 and existing.source_reference != candidate.source_reference:
        if candidate.key not in conflicts:
            conflicts[candidate.key] = MetricConflict(
                metric_key=candidate.key,
                metric_label=existing.label,
                period_label=existing.period_label or candidate.period_label,
                candidates=[
                    MetricConflictCandidate(
                        value=existing.value,
                        raw_value=existing.raw_value,
                        display_value=existing.display_value,
                        source_type=existing.source_type,
                        source_reference=existing.source_reference,
                        evidence_quote=existing.evidence_quote,
                        page_number=existing.page_number,
                        period_column=existing.period_column,
                    )
                ],
            )
        conflicts[candidate.key].candidates.append(
            MetricConflictCandidate(
                value=candidate.value,
                raw_value=candidate.raw_value,
                display_value=candidate.display_value,
                source_type=candidate.source_type,
                source_reference=candidate.source_reference,
                evidence_quote=candidate.evidence_quote,
                page_number=candidate.page_number,
                period_column=candidate.period_column,
            )
        )
        existing.needs_review = True


def compute_deterministic_derivations(
    metrics: dict[str, VerifiedMetricRecord],
    comparison_metrics: dict[str, VerifiedMetricRecord],
    *,
    currency: str,
    detected_period: str | None,
) -> list[VerifiedMetricRecord]:
    """
    100% deterministic algebraic derivations & KPI ratios (ZERO AI math).
    Handles sign normalization for cost components & zero-division guards.
    Returns newly derived metrics (respecting priority: never overwrites verified/manual facts).
    """
    derived: list[VerifiedMetricRecord] = []

    def val(k: str) -> float | None:
        rec = metrics.get(k)
        return rec.value if rec is not None else None

    def register_derived(
        key: str,
        value: float,
        formula: str,
        source_keys: Iterable[str],
    ) -> None:
        if key in metrics:
            return
        if not math.isfinite(value):
            return
        spec = CANONICAL_METRICS[key]
        rounded = round(value, 2) if spec.unit in {"currency", "percent", "ratio"} else round(value, 2)
        if rounded == 0.0:
            rounded = 0.0
        deps = [metrics[k].label for k in source_keys if k in metrics]
        rec = VerifiedMetricRecord(
            key=key,
            label=spec.label,
            value=rounded,
            raw_value=None,
            display_value=format_metric_display(rounded, spec.unit, currency),
            unit=spec.unit,
            source_type="deterministic_derived",
            source_reference=f"Computed from {' & '.join(deps)}" if deps else "Deterministic calculation",
            evidence_quote=None,
            page_number=None,
            period_label=detected_period,
            period_column=None,
            confidence="high",
            formula=formula,
            needs_review=any(metrics[k].needs_review for k in source_keys if k in metrics),
        )
        metrics[key] = rec
        derived.append(rec)

    # 1. Exact algebraic P&L derivations (multi-pass because one derivation can unlock another)
    rev = val("revenue")
    cogs = val("cogs")
    gp = val("gross_profit")
    opex = val("operating_expenses")
    op_prof = val("operating_profit")
    tot_exp = val("total_expenses")
    net_prof = val("net_profit")

    # Gross Profit <-> COGS
    if gp is None and rev is not None and cogs is not None:
        register_derived("gross_profit", rev - abs(cogs), "Revenue − COGS", ("revenue", "cogs"))
        gp = val("gross_profit")
    elif cogs is None and rev is not None and gp is not None:
        inferred_cogs = rev - gp
        if inferred_cogs >= 0:
            register_derived("cogs", inferred_cogs, "Revenue − Gross Profit", ("revenue", "gross_profit"))
            cogs = val("cogs")

    # Operating Profit <-> OpEx
    if op_prof is None and gp is not None and opex is not None:
        register_derived(
            "operating_profit",
            gp - abs(opex),
            "Gross Profit − Operating Expenses",
            ("gross_profit", "operating_expenses"),
        )
        op_prof = val("operating_profit")
    elif opex is None and gp is not None and op_prof is not None:
        inferred_opex = gp - op_prof
        if inferred_opex >= 0:
            register_derived(
                "operating_expenses",
                inferred_opex,
                "Gross Profit − Operating Profit",
                ("gross_profit", "operating_profit"),
            )
            opex = val("operating_expenses")

    # Total Expenses from COGS + OpEx
    if tot_exp is None and cogs is not None and opex is not None:
        register_derived(
            "total_expenses",
            abs(cogs) + abs(opex),
            "COGS + Operating Expenses",
            ("cogs", "operating_expenses"),
        )
        tot_exp = val("total_expenses")

    # Net Profit from Revenue - Total Expenses (or Total Expenses from Revenue - Net Profit when no separate COGS/OpEx)
    if net_prof is None and rev is not None and tot_exp is not None:
        register_derived(
            "net_profit",
            rev - abs(tot_exp),
            "Revenue − Total Expenses",
            ("revenue", "total_expenses"),
        )
        net_prof = val("net_profit")
    elif tot_exp is None and rev is not None and net_prof is not None and cogs is None and opex is None:
        inferred_exp = rev - net_prof
        if inferred_exp >= 0:
            register_derived(
                "total_expenses",
                inferred_exp,
                "Revenue − Net Profit",
                ("revenue", "net_profit"),
            )
            tot_exp = val("total_expenses")

    # 2. Margin & Cost Ratio KPIs (strictly guarded: revenue > 0)
    if rev is not None and rev > 0:
        if gp is not None:
            register_derived("gross_margin_pct", (gp / rev) * 100.0, "(Gross Profit ÷ Revenue) × 100", ("gross_profit", "revenue"))
        if op_prof is not None:
            register_derived("operating_margin_pct", (op_prof / rev) * 100.0, "(Operating Profit ÷ Revenue) × 100", ("operating_profit", "revenue"))
        if net_prof is not None:
            register_derived("net_margin_pct", (net_prof / rev) * 100.0, "(Net Profit ÷ Revenue) × 100", ("net_profit", "revenue"))
        if tot_exp is not None:
            register_derived("expense_ratio_pct", (abs(tot_exp) / rev) * 100.0, "(Total Expenses ÷ Revenue) × 100", ("total_expenses", "revenue"))
        if cogs is not None:
            register_derived("cogs_ratio_pct", (abs(cogs) / rev) * 100.0, "(COGS ÷ Revenue) × 100", ("cogs", "revenue"))
        ebitda = val("ebitda")
        if ebitda is not None:
            register_derived("ebitda_margin_pct", (ebitda / rev) * 100.0, "(EBITDA ÷ Revenue) × 100", ("ebitda", "revenue"))

    # 3. Growth KPIs from comparison period (strictly guarded: abs(prev) > 0)
    prev_rev = comparison_metrics.get("revenue")
    if rev is not None and prev_rev is not None and abs(prev_rev.value) > 0:
        growth = ((rev - prev_rev.value) / abs(prev_rev.value)) * 100.0
        register_derived(
            "revenue_growth_pct",
            growth,
            f"((Current Revenue − Prior Revenue) ÷ |Prior Revenue|) × 100",
            ("revenue",),
        )

    prev_np = comparison_metrics.get("net_profit")
    if net_prof is not None and prev_np is not None and abs(prev_np.value) > 0:
        np_growth = ((net_prof - prev_np.value) / abs(prev_np.value)) * 100.0
        register_derived(
            "net_profit_growth_pct",
            np_growth,
            f"((Current Net Profit − Prior Net Profit) ÷ |Prior Net Profit|) × 100",
            ("net_profit",),
        )

    # 4. Balance Sheet & Liquidity Ratios (zero-division guarded)
    ca = val("current_assets")
    cl = val("current_liabilities")
    if ca is not None and cl is not None and cl > 0:
        register_derived("current_ratio", ca / cl, "Current Assets ÷ Current Liabilities", ("current_assets", "current_liabilities"))

    tl = val("total_liabilities")
    te = val("total_equity")
    if tl is not None and te is not None and te > 0:
        register_derived("debt_to_equity", tl / te, "Total Liabilities ÷ Total Equity", ("total_liabilities", "total_equity"))

    cash = val("cash_on_hand")
    if cash is not None:
        if net_prof is not None and net_prof < 0:
            register_derived(
                "cash_reserve_months",
                cash / abs(net_prof),
                "Cash on Hand ÷ |Net Deficit|",
                ("cash_on_hand", "net_profit"),
            )
        elif tot_exp is not None and abs(tot_exp) > 0:
            register_derived(
                "cash_reserve_months",
                cash / abs(tot_exp),
                "Cash on Hand ÷ Period Expenses",
                ("cash_on_hand", "total_expenses"),
            )

    # 5. Unit Economics Ratios (zero-division guarded)
    orders = val("orders_count")
    if rev is not None and orders is not None and orders > 0:
        register_derived("avg_order_value", rev / orders, "Revenue ÷ Total Orders", ("revenue", "orders_count"))

    active_cust = val("active_customers")
    if rev is not None and active_cust is not None and active_cust > 0:
        register_derived("revenue_per_customer", rev / active_cust, "Revenue ÷ Active Customers", ("revenue", "active_customers"))

    mkt = val("marketing_expense")
    new_cust = val("new_customers")
    if mkt is not None and new_cust is not None and new_cust > 0:
        register_derived("cac", abs(mkt) / new_cust, "Marketing Expense ÷ New Customers", ("marketing_expense", "new_customers"))
    if rev is not None and mkt is not None and abs(mkt) > 0:
        register_derived("roas", rev / abs(mkt), "Revenue ÷ Marketing Expense", ("revenue", "marketing_expense"))

    return derived


def run_accounting_consistency_checks(
    metrics: dict[str, VerifiedMetricRecord],
    expense_breakdown: list[ExpenseBreakdownItem],
    diagnostics: DocumentDiagnostics,
) -> list[VerificationWarning]:
    """
    Validates fundamental accounting equations with reasonable rounding tolerance.
    NEVER silently alters numbers — records warnings and flags affected metrics for review.
    """
    warnings: list[VerificationWarning] = []
    scale = max(1, diagnostics.scale_factor)

    def val(k: str) -> float | None:
        rec = metrics.get(k)
        return rec.value if rec is not None else None

    def flag_review(keys: list[str]) -> None:
        for k in keys:
            if k in metrics:
                metrics[k].needs_review = True

    # 1. Scale evidence vs scale_factor consistency check
    if diagnostics.scale_evidence:
        inferred = infer_scale_from_evidence(diagnostics.scale_evidence)
        if inferred is not None and inferred != diagnostics.scale_factor:
            monetary_keys = [
                k for k, m in metrics.items()
                if m.unit == "currency" and m.source_type == "verified_document"
            ]
            flag_review(monetary_keys)
            warnings.append(
                VerificationWarning(
                    code="SCALE_FACTOR_MISMATCH",
                    severity="warning",
                    title="Unit scale mismatch detected",
                    message=(
                        f"Document states '{diagnostics.scale_evidence}' (implies ×{inferred:,}), "
                        f"but extraction reported scale factor ×{diagnostics.scale_factor:,}. "
                        "Please verify monetary magnitudes before making decisions."
                    ),
                    affected_metric_keys=monetary_keys,
                    needs_review=True,
                )
            )

    # 2. Gross Profit check: Revenue - COGS ≈ Gross Profit (only when all 3 are directly verified, not derived)
    rev_m, cogs_m, gp_m = metrics.get("revenue"), metrics.get("cogs"), metrics.get("gross_profit")
    if (
        rev_m and cogs_m and gp_m
        and gp_m.source_type != "deterministic_derived"
        and cogs_m.source_type != "deterministic_derived"
    ):
        expected_gp = rev_m.value - abs(cogs_m.value)
        tol = max(abs(rev_m.value) * 0.02, 2.0 * scale)
        if abs(expected_gp - gp_m.value) > tol:
            flag_review(["revenue", "cogs", "gross_profit"])
            warnings.append(
                VerificationWarning(
                    code="GROSS_PROFIT_MISMATCH",
                    severity="warning",
                    title="Gross Profit does not match Revenue − COGS",
                    message=(
                        f"Revenue ({rev_m.display_value}) minus COGS ({cogs_m.display_value}) equals "
                        f"{format_metric_display(expected_gp, 'currency', diagnostics.currency)}, "
                        f"which differs from stated Gross Profit ({gp_m.display_value})."
                    ),
                    affected_metric_keys=["revenue", "cogs", "gross_profit"],
                    needs_review=True,
                )
            )

    # 3. Operating Profit check: Gross Profit - OpEx ≈ Operating Profit
    opex_m, op_m = metrics.get("operating_expenses"), metrics.get("operating_profit")
    if (
        gp_m and opex_m and op_m
        and op_m.source_type != "deterministic_derived"
        and opex_m.source_type != "deterministic_derived"
    ):
        expected_op = gp_m.value - abs(opex_m.value)
        tol = max(abs(gp_m.value) * 0.05, 2.0 * scale)
        if abs(expected_op - op_m.value) > tol:
            flag_review(["gross_profit", "operating_expenses", "operating_profit"])
            warnings.append(
                VerificationWarning(
                    code="OPERATING_PROFIT_MISMATCH",
                    severity="warning",
                    title="Operating Profit differs from Gross Profit − OpEx",
                    message=(
                        f"Gross Profit minus Operating Expenses equals "
                        f"{format_metric_display(expected_op, 'currency', diagnostics.currency)}, "
                        f"whereas stated Operating Profit is {op_m.display_value}. "
                        "Other operating income/expenses may be present."
                    ),
                    affected_metric_keys=["gross_profit", "operating_expenses", "operating_profit"],
                    needs_review=True,
                )
            )

    # 4. Balance Sheet Identity: Total Assets ≈ Total Liabilities + Total Equity
    ta_m, tl_m, te_m = metrics.get("total_assets"), metrics.get("total_liabilities"), metrics.get("total_equity")
    if ta_m and tl_m and te_m:
        rhs = tl_m.value + te_m.value
        tol = max(abs(ta_m.value) * 0.02, 2.0 * scale)
        if abs(ta_m.value - rhs) > tol:
            flag_review(["total_assets", "total_liabilities", "total_equity"])
            warnings.append(
                VerificationWarning(
                    code="BALANCE_SHEET_IMBALANCE",
                    severity="warning",
                    title="Balance sheet identity variance",
                    message=(
                        f"Total Assets ({ta_m.display_value}) differs from Liabilities + Equity "
                        f"({format_metric_display(rhs, 'currency', diagnostics.currency)}). "
                        "Check for minority interest, rounding, or mismatched columns."
                    ),
                    affected_metric_keys=["total_assets", "total_liabilities", "total_equity"],
                    needs_review=True,
                )
            )

    # 5. Itemized expense breakdown sum vs Total Expenses
    tot_exp_m = metrics.get("total_expenses")
    if tot_exp_m and len(expense_breakdown) >= 2:
        itemized_sum = sum(item.amount for item in expense_breakdown)
        tol = max(abs(tot_exp_m.value) * 0.05, 2.0 * scale)
        if itemized_sum > abs(tot_exp_m.value) + tol:
            flag_review(["total_expenses"])
            warnings.append(
                VerificationWarning(
                    code="EXPENSE_BREAKDOWN_EXCEEDS_TOTAL",
                    severity="warning",
                    title="Itemized expenses exceed Total Expenses",
                    message=(
                        f"Sum of extracted expense line items ({format_metric_display(itemized_sum, 'currency', diagnostics.currency)}) "
                        f"exceeds Total Expenses ({tot_exp_m.display_value}). Some subtotals may overlap."
                    ),
                    affected_metric_keys=["total_expenses"],
                    needs_review=True,
                )
            )

    # 6. Truncated document / incomplete pages indicator
    if diagnostics.total_pages > 0 and diagnostics.pages_analyzed and len(diagnostics.pages_analyzed) < diagnostics.total_pages:
        if diagnostics.missing_sections:
            warnings.append(
                VerificationWarning(
                    code="PARTIAL_DOCUMENT_SCAN",
                    severity="info",
                    title="Focused scan of long document",
                    message=(
                        f"Analyzed {len(diagnostics.pages_analyzed)} financial table pages out of {diagnostics.total_pages} total pages. "
                        f"Missing sections: {', '.join(diagnostics.missing_sections[:4])}."
                    ),
                    affected_metric_keys=[],
                    needs_review=False,
                )
            )

    for idx, cw in enumerate(diagnostics.completeness_warnings[:4]):
        warnings.append(
            VerificationWarning(
                code=f"DOCUMENT_COMPLETENESS_{idx + 1}",
                severity="warning",
                title="Document completeness notice",
                message=cw,
                affected_metric_keys=[],
                needs_review=True,
            )
        )

    return warnings


def build_locked_metrics(
    metrics: dict[str, VerifiedMetricRecord],
    unmapped_items: list[UnmappedItemRecord],
    missing_reasons: dict[str, str],
    diagnostics: DocumentDiagnostics,
) -> list[LockedMetricRecord]:
    """
    Builds the consolidated list of core KPIs that truly cannot be computed yet,
    paired with exact missing reasons, missing input specs, and matching unmapped item IDs.
    """
    core_dashboard_kpis = (
        "revenue",
        "total_expenses",
        "net_profit",
        "net_margin_pct",
        "gross_profit",
        "gross_margin_pct",
        "cash_on_hand",
        "cash_reserve_months",
    )

    locked: list[LockedMetricRecord] = []
    for key in core_dashboard_kpis:
        if key in metrics:
            continue
        spec = CANONICAL_METRICS[key]
        missing_inputs: list[RequiredInputSpec] = []

        if spec.depends_on:
            for dep in spec.depends_on:
                if dep not in metrics:
                    dep_spec = CANONICAL_METRICS[dep]
                    missing_inputs.append(
                        RequiredInputSpec(
                            key=dep_spec.key,
                            label=dep_spec.label,
                            unit=dep_spec.unit,
                            hint=dep_spec.required_input_hint or dep_spec.description,
                        )
                    )
        if not missing_inputs and not spec.is_derived_only:
            missing_inputs.append(
                RequiredInputSpec(
                    key=spec.key,
                    label=spec.label,
                    unit=spec.unit,
                    hint=spec.required_input_hint or spec.description,
                )
            )

        # Determine honest missing_reason
        if key in missing_reasons and missing_reasons[key]:
            reason = missing_reasons[key]
        elif spec.depends_on and all(dep in metrics for dep in spec.depends_on):
            # All components exist -> denominator must be 0
            reason = f"Cannot calculate {spec.label} because the denominator is 0 (division by zero prevented)."
        elif missing_inputs:
            needed_labels = ", ".join(inp.label for inp in missing_inputs)
            reason = f"Requires {needed_labels}, which was not found with verified evidence in the uploaded document."
        else:
            reason = f"{spec.label} was not present in the uploaded {diagnostics.document_type.replace('_', ' ')}."

        # Find suggested unmapped items matching this key or its missing dependencies
        target_keys = {key} | {inp.key for inp in missing_inputs}
        suggested_ids = [
            item.id
            for item in unmapped_items
            if item.suggested_metric_key and normalize_metric_key(item.suggested_metric_key) in target_keys
        ]

        locked.append(
            LockedMetricRecord(
                key=spec.key,
                label=spec.label,
                unit=spec.unit,
                description=spec.description,
                missing_reason=reason,
                required_inputs=missing_inputs,
                suggested_unmapped_ids=suggested_ids[:3],
            )
        )

    return locked


def determine_display_mode(
    diagnostics: DocumentDiagnostics,
    verified_metrics: dict[str, VerifiedMetricRecord],
    unmapped_items: list[UnmappedItemRecord],
    has_manual_workspace_numbers: bool,
    has_uploaded_documents: bool = True,
) -> tuple[DashboardDisplayMode, CompletenessSummary]:
    """
    Automatic adaptive display mode selection:
    - invalid_document: uploaded doc is non-financial / invalid OR yields zero verified numeric facts (and no manual numbers).
    - document_summary: valid doc (or guided-only narrative), but too few core KPIs (< 2 core verified/derived metrics) for a full dashboard.
    - full_dashboard: sufficient verified metrics to render an adaptive executive dashboard.
    """
    core_keys = ("revenue", "cogs", "gross_profit", "operating_expenses", "total_expenses", "operating_profit", "net_profit", "cash_on_hand", "net_margin_pct", "gross_margin_pct")
    verified_core_count = sum(1 for k in core_keys if k in verified_metrics)
    total_verified = len(verified_metrics)
    coverage_pct = min(100, round((verified_core_count / len(core_keys)) * 100))
    needs_review = any(m.needs_review for m in verified_metrics.values())

    summary = CompletenessSummary(
        verified_core_count=verified_core_count,
        total_core_count=len(core_keys),
        coverage_pct=coverage_pct,
        needs_review=needs_review,
    )

    if has_uploaded_documents and not diagnostics.is_valid_business_document and not has_manual_workspace_numbers:
        return "invalid_document", summary

    if has_uploaded_documents and total_verified == 0 and len(unmapped_items) == 0 and not has_manual_workspace_numbers:
        diagnostics.is_valid_business_document = False
        if not diagnostics.invalid_reason:
            diagnostics.invalid_reason = (
                "No verifiable numeric business or financial metrics with text evidence were found in the uploaded document."
            )
        return "invalid_document", summary

    if verified_core_count < 2 and total_verified < 3:
        return "document_summary", summary

    return "full_dashboard", summary


def find_expected_missing_keys_for_retry(
    diagnostics: DocumentDiagnostics,
    verified_metrics: dict[str, VerifiedMetricRecord],
) -> list[str]:
    """
    Decides whether conditional 1-pass targeted retry should run:
    Only when document is valid AND expected core metrics for its document_type are still missing.
    """
    if not diagnostics.is_valid_business_document:
        return []
    expected = EXPECTED_RAW_METRICS_BY_DOC_TYPE.get(diagnostics.document_type, ())
    if not expected:
        return []
    missing = [key for key in expected if key not in verified_metrics]
    return missing


@dataclass
class DeterministicProcessingResult:
    diagnostics: DocumentDiagnostics
    verified_metrics: dict[str, VerifiedMetricRecord]
    comparison_metrics: dict[str, VerifiedMetricRecord]
    unmapped_items: list[UnmappedItemRecord]
    period_series: list[FinancialPeriodPoint]
    expense_breakdown: list[ExpenseBreakdownItem]
    sales_channels: list[SalesChannelItem]
    missing_reasons: dict[str, str]
    warnings: list[VerificationWarning]
    conflicts: list[MetricConflict]
    locked_metrics: list[LockedMetricRecord]
    display_mode: DashboardDisplayMode
    completeness: CompletenessSummary


def process_raw_extraction_deterministically(
    extraction: RawDocumentExtraction,
    workspace: WorkspaceContextInput,
    *,
    is_pdf_map: dict[str, bool],
    total_pages_map: dict[str, int],
    pages_analyzed: list[int],
    total_pages: int,
    retry_metrics: list[RawExtractedMetric] | None = None,
    retry_unmapped: list[RawUnmappedItem] | None = None,
    retry_performed: bool = False,
) -> DeterministicProcessingResult:
    """
    End-to-end pure deterministic backend processor (ZERO LLM calls):
    1. Normalizes currency & number conventions.
    2. Applies manual onboarding inputs at Priority 1.
    3. Parses, evidence-gates, and unit-scales AI-extracted document facts at Priority 3.
    4. Merges optional targeted-retry facts through the exact same evidence gate.
    5. Runs all deterministic KPI formulas & algebraic derivations at Priority 4.
    6. Runs accounting consistency & scale mismatch checks without silently mutating numbers.
    7. Builds consolidated locked metrics & automatic display mode.
    """
    resolved_currency = (extraction.currency or workspace.currency or "IDR").upper()[:10]
    uploaded_names = list(is_pdf_map.keys())
    has_uploaded_docs = len(uploaded_names) > 0
    default_is_pdf = any(is_pdf_map.values())

    diagnostics = DocumentDiagnostics(
        document_type=extraction.document_type,
        is_valid_business_document=extraction.is_valid_business_document,
        invalid_reason=extraction.invalid_reason,
        detected_language=extraction.detected_language or "en",
        detected_period=extraction.detected_period,
        selected_period_column=extraction.selected_period_column,
        period_granularity=extraction.period_granularity,
        has_comparison_period=extraction.has_comparison_period,
        comparison_period_label=extraction.comparison_period_label,
        currency=resolved_currency,
        decimal_separator=extraction.decimal_separator,
        thousands_separator=extraction.thousands_separator,
        scale_factor=extraction.scale_factor,
        scale_evidence=extraction.scale_evidence,
        available_sections=list(extraction.available_sections[:12]),
        missing_sections=list(extraction.missing_sections[:12]),
        completeness_warnings=list(extraction.completeness_warnings[:8]),
        pages_analyzed=pages_analyzed,
        total_pages=total_pages,
        retry_performed=retry_performed,
    )

    verified: dict[str, VerifiedMetricRecord] = {}
    comparison: dict[str, VerifiedMetricRecord] = {}
    conflicts: dict[str, MetricConflict] = {}
    missing_reasons: dict[str, str] = {}
    rejected_count = 0

    # Priority 1: Explicit manual inputs from onboarding workspace (always highest priority)
    has_manual_numbers = False
    if workspace.monthly_revenue is not None:
        has_manual_numbers = True
        verified["revenue"] = VerifiedMetricRecord(
            key="revenue",
            label=CANONICAL_METRICS["revenue"].label,
            value=round(float(workspace.monthly_revenue), 2),
            raw_value=str(workspace.monthly_revenue),
            display_value=format_metric_display(float(workspace.monthly_revenue), "currency", workspace.currency),
            unit="currency",
            source_type="manual_input",
            source_reference="Onboarding manual input",
            period_label="Monthly baseline",
            confidence="high",
        )
    if workspace.monthly_expenses is not None:
        has_manual_numbers = True
        verified["total_expenses"] = VerifiedMetricRecord(
            key="total_expenses",
            label=CANONICAL_METRICS["total_expenses"].label,
            value=round(float(workspace.monthly_expenses), 2),
            raw_value=str(workspace.monthly_expenses),
            display_value=format_metric_display(float(workspace.monthly_expenses), "currency", workspace.currency),
            unit="currency",
            source_type="manual_input",
            source_reference="Onboarding manual input",
            period_label="Monthly baseline",
            confidence="high",
        )

    def ingest_raw_metric_list(
        items: list[RawExtractedMetric],
        target_map: dict[str, VerifiedMetricRecord],
        track_retry_keys: list[str] | None = None,
    ) -> None:
        nonlocal rejected_count
        for raw_m in items:
            key = normalize_metric_key(raw_m.key)
            spec = CANONICAL_METRICS.get(key)
            if not spec:
                continue
            if spec.is_derived_only:
                # Strict anti-AI-math rule: AI may NEVER inject derived KPI values directly
                continue

            if raw_m.raw_value is None or str(raw_m.raw_value).strip().lower() in _MISSING_TOKENS:
                if raw_m.missing_reason and key not in missing_reasons:
                    missing_reasons[key] = raw_m.missing_reason.strip()[:220]
                continue

            parsed_num = parse_accounting_number(
                raw_m.raw_value,
                decimal_separator=extraction.decimal_separator,
                thousands_separator=extraction.thousands_separator,
                unit=spec.unit,
                currency=resolved_currency,
            )
            if parsed_num.value is None:
                if raw_m.missing_reason and key not in missing_reasons:
                    missing_reasons[key] = raw_m.missing_reason.strip()[:220]
                continue

            if has_uploaded_docs:
                canonical_file = resolve_uploaded_file_name(raw_m.source_file_name, uploaded_names)
                if canonical_file is None:
                    rejected_count += 1
                    continue
                is_pdf = is_pdf_map.get(canonical_file, default_is_pdf)
                doc_total_pages = total_pages_map.get(
                    canonical_file,
                    total_pages if is_pdf else None,
                )
                ok_ev, _reason = verify_evidence_quote(
                    raw_m.raw_value,
                    raw_m.evidence_quote,
                    parsed_value=parsed_num.value,
                    page_number=raw_m.page_number,
                    is_pdf_source=is_pdf,
                    total_pages=doc_total_pages,
                )
                if not ok_ev:
                    rejected_count += 1
                    continue
                source_type_val: MetricSourceType = "verified_document"
                period_col = raw_m.period_column or extraction.selected_period_column
                citation = _format_citation(canonical_file, raw_m.page_number, period_col)
                effective_page = raw_m.page_number
            else:
                # Zero uploaded documents (narrative-only mode): still require verbatim quote match
                # against the user's narrative text so LLM can never invent unquoted figures.
                ok_ev, _reason = verify_evidence_quote(
                    raw_m.raw_value,
                    raw_m.evidence_quote,
                    parsed_value=parsed_num.value,
                    page_number=None,
                    is_pdf_source=False,
                    total_pages=None,
                )
                if not ok_ev:
                    rejected_count += 1
                    continue
                source_type_val = "manual_input"
                period_col = raw_m.period_column or extraction.selected_period_column
                citation = "Business narrative"
                effective_page = None

            scaled_val = _apply_scale(
                parsed_num,
                scale_factor=extraction.scale_factor,
                apply_monetary_scale=spec.apply_monetary_scale,
            )
            if scaled_val is None:
                continue

            # Normalize expense magnitudes (e.g. COGS '(40,000)' -> positive expense magnitude 40000)
            if spec.is_expense_magnitude:
                scaled_val = abs(scaled_val)

            rec = VerifiedMetricRecord(
                key=key,
                label=spec.label,
                value=scaled_val,
                raw_value=str(raw_m.raw_value).strip(),
                display_value=format_metric_display(scaled_val, spec.unit, resolved_currency),
                unit=spec.unit,
                source_type=source_type_val,
                source_reference=citation,
                evidence_quote=(raw_m.evidence_quote or "").strip()[:280] or None,
                page_number=effective_page,
                period_label=extraction.detected_period,
                period_column=period_col,
                confidence=raw_m.confidence,
            )
            before_present = key in target_map
            _add_or_track_conflict(target_map, conflicts, rec)
            if track_retry_keys is not None and not before_present and key in target_map:
                track_retry_keys.append(key)

    # Ingest Pass 1 metrics & comparison metrics
    ingest_raw_metric_list(extraction.metrics, verified)
    ingest_raw_metric_list(extraction.comparison_metrics, comparison)

    # Ingest targeted retry metrics (if performed) through the exact same evidence gate
    recovered_keys: list[str] = []
    if retry_metrics:
        ingest_raw_metric_list(retry_metrics, verified, track_retry_keys=recovered_keys)
    diagnostics.retry_recovered_keys = recovered_keys

    # Process & evidence-gate unmapped items
    unmapped_records: list[UnmappedItemRecord] = []
    seen_unmapped: set[str] = set()
    all_raw_unmapped = list(extraction.unmapped_items) + list(retry_unmapped or [])
    for raw_u in all_raw_unmapped[:20]:
        if has_uploaded_docs:
            canonical_u_file = resolve_uploaded_file_name(raw_u.source_file_name, uploaded_names)
            if canonical_u_file is None:
                rejected_count += 1
                continue
            file_name = canonical_u_file
            is_pdf = is_pdf_map.get(file_name, default_is_pdf)
            doc_total_pages = total_pages_map.get(file_name, total_pages if is_pdf else None)
        else:
            file_name = "Business narrative"
            is_pdf = False
            doc_total_pages = None
        parsed_u = parse_accounting_number(
            raw_u.raw_value,
            decimal_separator=extraction.decimal_separator,
            thousands_separator=extraction.thousands_separator,
            unit=raw_u.unit,
            currency=resolved_currency,
        )
        if parsed_u.value is None:
            continue
        ok_ev, _ = verify_evidence_quote(
            raw_u.raw_value,
            raw_u.evidence_quote,
            parsed_value=parsed_u.value,
            page_number=raw_u.page_number,
            is_pdf_source=is_pdf,
            total_pages=doc_total_pages,
        )
        if not ok_ev:
            rejected_count += 1
            continue
        scaled_u = _apply_scale(
            parsed_u,
            scale_factor=extraction.scale_factor,
            apply_monetary_scale=(raw_u.unit == "currency"),
        )
        if scaled_u is None:
            continue
        period_col = raw_u.period_column or extraction.selected_period_column
        source_ref = _format_citation(file_name, raw_u.page_number if has_uploaded_docs else None, period_col)
        uid = _make_unmapped_id(raw_u.original_label, source_ref, raw_u.raw_value)
        if uid in seen_unmapped:
            continue
        seen_unmapped.add(uid)
        suggested_norm = (
            normalize_metric_key(raw_u.suggested_metric_key)
            if raw_u.suggested_metric_key
            else None
        )
        if suggested_norm not in CANONICAL_METRICS:
            suggested_norm = None

        unmapped_records.append(
            UnmappedItemRecord(
                id=uid,
                original_label=raw_u.original_label.strip()[:120],
                value=scaled_u,
                raw_value=raw_u.raw_value.strip()[:64],
                display_value=format_metric_display(scaled_u, raw_u.unit, resolved_currency),
                unit=raw_u.unit,
                evidence_quote=raw_u.evidence_quote.strip()[:280],
                page_number=raw_u.page_number if has_uploaded_docs else None,
                period_column=period_col,
                source_reference=source_ref,
                suggested_metric_key=suggested_norm,
                confidence=raw_u.confidence,
            )
        )

    # Parse & verify period series deterministically (every non-null figure MUST match evidence_quote)
    period_series: list[FinancialPeriodPoint] = []
    for raw_p in extraction.period_series[:24]:
        if has_uploaded_docs:
            canonical_p_file = resolve_uploaded_file_name(raw_p.source_file_name, uploaded_names)
            if canonical_p_file is None:
                rejected_count += 1
                continue
            file_name = canonical_p_file
            is_pdf = is_pdf_map.get(file_name, default_is_pdf)
            doc_total_pages = total_pages_map.get(file_name, total_pages if is_pdf else None)
        else:
            file_name = "Business narrative"
            is_pdf = False
            doc_total_pages = None

        def _parse_verified_period_num(raw_val: str | None) -> float | None:
            nonlocal rejected_count
            if raw_val is None or str(raw_val).strip().lower() in _MISSING_TOKENS:
                return None
            parsed_v = parse_accounting_number(
                raw_val,
                decimal_separator=extraction.decimal_separator,
                thousands_separator=extraction.thousands_separator,
                unit="currency",
                currency=resolved_currency,
            )
            if parsed_v.value is None:
                return None
            ok_p, _ = verify_evidence_quote(
                raw_val,
                raw_p.evidence_quote,
                parsed_value=parsed_v.value,
                page_number=raw_p.page_number,
                is_pdf_source=is_pdf,
                total_pages=doc_total_pages,
            )
            if not ok_p:
                rejected_count += 1
                return None
            return _apply_scale(
                parsed_v,
                scale_factor=extraction.scale_factor,
                apply_monetary_scale=True,
            )

        p_rev = _parse_verified_period_num(raw_p.raw_revenue)
        p_exp_raw = _parse_verified_period_num(raw_p.raw_expenses)
        p_exp = abs(p_exp_raw) if p_exp_raw is not None else None
        p_prof = _parse_verified_period_num(raw_p.raw_profit)
        if p_prof is None and p_rev is not None and p_exp is not None:
            p_prof = round(p_rev - p_exp, 2)
        if p_rev is None and p_exp is None and p_prof is None:
            continue
        period_series.append(
            FinancialPeriodPoint(
                period_label=raw_p.period_label.strip()[:48],
                revenue=p_rev,
                expenses=p_exp,
                profit=p_prof,
                source_reference=_format_citation(
                    file_name,
                    raw_p.page_number if has_uploaded_docs else None,
                    None,
                ),
            )
        )

    # Parse & verify expense breakdown deterministically (preserving explicit 0 if non-negative)
    expense_breakdown: list[ExpenseBreakdownItem] = []
    for raw_e in extraction.expense_breakdown[:12]:
        if has_uploaded_docs:
            canonical_e_file = resolve_uploaded_file_name(raw_e.source_file_name, uploaded_names)
            if canonical_e_file is None:
                rejected_count += 1
                continue
            file_name = canonical_e_file
            is_pdf = is_pdf_map.get(file_name, default_is_pdf)
            doc_total_pages = total_pages_map.get(file_name, total_pages if is_pdf else None)
        else:
            file_name = "Business narrative"
            is_pdf = False
            doc_total_pages = None
        parsed_e = parse_accounting_number(
            raw_e.raw_amount,
            decimal_separator=extraction.decimal_separator,
            thousands_separator=extraction.thousands_separator,
            unit="currency",
            currency=resolved_currency,
        )
        if parsed_e.value is None:
            continue
        ok_ev, _ = verify_evidence_quote(
            raw_e.raw_amount,
            raw_e.evidence_quote,
            parsed_value=parsed_e.value,
            page_number=raw_e.page_number,
            is_pdf_source=is_pdf,
            total_pages=doc_total_pages,
        )
        if not ok_ev:
            rejected_count += 1
            continue
        scaled_e = _apply_scale(
            parsed_e,
            scale_factor=extraction.scale_factor,
            apply_monetary_scale=True,
        )
        if scaled_e is None:
            continue
        expense_breakdown.append(
            ExpenseBreakdownItem(
                category=raw_e.category.strip()[:80],
                amount=abs(scaled_e),
                source_reference=_format_citation(
                    file_name,
                    raw_e.page_number if has_uploaded_docs else None,
                    raw_e.period_column,
                ),
            )
        )

    # Parse & verify sales channels deterministically
    sales_channels: list[SalesChannelItem] = []
    for raw_c in extraction.sales_channels[:10]:
        if has_uploaded_docs:
            canonical_c_file = resolve_uploaded_file_name(raw_c.source_file_name, uploaded_names)
            if canonical_c_file is None:
                rejected_count += 1
                continue
            file_name = canonical_c_file
            is_pdf = is_pdf_map.get(file_name, default_is_pdf)
            doc_total_pages = total_pages_map.get(file_name, total_pages if is_pdf else None)
        else:
            file_name = "Business narrative"
            is_pdf = False
            doc_total_pages = None
        parsed_c = parse_accounting_number(
            raw_c.raw_revenue,
            decimal_separator=extraction.decimal_separator,
            thousands_separator=extraction.thousands_separator,
            unit="currency",
            currency=resolved_currency,
        )
        if parsed_c.value is None:
            continue
        ok_ev, _ = verify_evidence_quote(
            raw_c.raw_revenue,
            raw_c.evidence_quote,
            parsed_value=parsed_c.value,
            page_number=raw_c.page_number,
            is_pdf_source=is_pdf,
            total_pages=doc_total_pages,
        )
        if not ok_ev:
            rejected_count += 1
            continue
        scaled_c = _apply_scale(
            parsed_c,
            scale_factor=extraction.scale_factor,
            apply_monetary_scale=True,
        )
        if scaled_c is None or scaled_c < 0:
            continue
        sales_channels.append(
            SalesChannelItem(
                channel_name=raw_c.channel_name.strip()[:80],
                revenue=scaled_c,
                source_reference=_format_citation(
                    file_name,
                    raw_c.page_number if has_uploaded_docs else None,
                    raw_c.period_column,
                ),
                evidence_quote=(raw_c.evidence_quote or "").strip()[:240] or None,
                page_number=raw_c.page_number if has_uploaded_docs else None,
            )
        )

    diagnostics.rejected_unverified_count = rejected_count

    # Run deterministic KPI & algebraic derivations
    compute_deterministic_derivations(
        verified,
        comparison,
        currency=resolved_currency,
        detected_period=extraction.detected_period,
    )

    # Run accounting consistency & completeness checks (never silently modifies numbers)
    warnings = run_accounting_consistency_checks(verified, expense_breakdown, diagnostics)
    if rejected_count > 0:
        warnings.append(
            VerificationWarning(
                code="UNVERIFIED_AI_VALUES_REJECTED",
                severity="info",
                title="Unverified extraction entries filtered",
                message=(
                    f"{rejected_count} extracted entry/entries lacked verifiable verbatim text evidence "
                    "and were automatically discarded by the backend anti-hallucination gate."
                ),
                affected_metric_keys=[],
                needs_review=False,
            )
        )
    if conflicts:
        warnings.append(
            VerificationWarning(
                code="MULTI_SOURCE_CONFLICT",
                severity="warning",
                title="Conflicting values found across documents",
                message=(
                    f"{len(conflicts)} metric(s) have differing values across uploaded sources. "
                    "Review and select the authoritative figure."
                ),
                affected_metric_keys=list(conflicts.keys()),
                needs_review=True,
            )
        )

    # Build locked metrics & automatic display mode
    locked_metrics = build_locked_metrics(verified, unmapped_records, missing_reasons, diagnostics)
    display_mode, completeness = determine_display_mode(
        diagnostics,
        verified,
        unmapped_records,
        has_manual_numbers,
        has_uploaded_documents=bool(is_pdf_map),
    )
    if any(w.needs_review for w in warnings):
        completeness.needs_review = True

    return DeterministicProcessingResult(
        diagnostics=diagnostics,
        verified_metrics=verified,
        comparison_metrics=comparison,
        unmapped_items=unmapped_records,
        period_series=period_series,
        expense_breakdown=expense_breakdown,
        sales_channels=sales_channels,
        missing_reasons=missing_reasons,
        warnings=warnings,
        conflicts=list(conflicts.values()),
        locked_metrics=locked_metrics,
        display_mode=display_mode,
        completeness=completeness,
    )
