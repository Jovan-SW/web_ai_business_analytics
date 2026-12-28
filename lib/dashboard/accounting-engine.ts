import type {
  CompletenessSummaryDTO,
  DashboardDisplayMode,
  DocumentDiagnosticsDTO,
  ExpenseBreakdownItemDTO,
  LockedMetricDTO,
  MetricConflictDTO,
  MetricSourceType,
  MetricUnitDTO,
  RequiredInputSpecDTO,
  UnmappedItemDTO,
  VerificationWarningDTO,
  VerifiedMetricDTO,
  WorkspaceMetricOverrides,
} from "@/lib/onboarding/ai-types";
import { getCurrencySymbol, type CurrencyCode } from "@/lib/onboarding/schema";

export interface CanonicalMetricMeta {
  key: string;
  label: string;
  unit: MetricUnitDTO;
  isExpenseMagnitude?: boolean;
  isDerivedOnly?: boolean;
  description: string;
  dependsOn?: readonly string[];
  requiredInputHint?: string;
}

export const CANONICAL_METRIC_META: Record<string, CanonicalMetricMeta> = {
  revenue: {
    key: "revenue",
    label: "Revenue",
    unit: "currency",
    description: "Primary top-line business income for the selected reporting period.",
    requiredInputHint: "Total sales or revenue for the period.",
  },
  cogs: {
    key: "cogs",
    label: "Cost of Goods Sold (COGS)",
    unit: "currency",
    isExpenseMagnitude: true,
    description: "Direct costs attributable to producing goods or delivering services.",
    requiredInputHint: "Direct material, production, or cost of sales.",
  },
  gross_profit: {
    key: "gross_profit",
    label: "Gross Profit",
    unit: "currency",
    description: "Revenue minus direct Cost of Goods Sold.",
    dependsOn: ["revenue", "cogs"],
    requiredInputHint: "Gross profit (or Revenue and COGS).",
  },
  operating_expenses: {
    key: "operating_expenses",
    label: "Operating Expenses (OpEx)",
    unit: "currency",
    isExpenseMagnitude: true,
    description: "Recurring operating costs excluding direct COGS.",
    requiredInputHint: "Total operating expenses (OpEx / SG&A).",
  },
  total_expenses: {
    key: "total_expenses",
    label: "Total Expenses",
    unit: "currency",
    isExpenseMagnitude: true,
    description: "Combined direct costs and operating expenses for the period.",
    dependsOn: ["cogs", "operating_expenses"],
    requiredInputHint: "Total expenses (or COGS + Operating Expenses).",
  },
  operating_profit: {
    key: "operating_profit",
    label: "Operating Profit (EBIT)",
    unit: "currency",
    description: "Profit earned from core operations before interest and tax.",
    dependsOn: ["gross_profit", "operating_expenses"],
    requiredInputHint: "Operating profit / EBIT.",
  },
  ebitda: {
    key: "ebitda",
    label: "EBITDA",
    unit: "currency",
    description: "Earnings before interest, taxes, depreciation, and amortization.",
    requiredInputHint: "EBITDA figure from P&L or financial highlights.",
  },
  net_profit: {
    key: "net_profit",
    label: "Net Profit",
    unit: "currency",
    description: "Bottom-line profit (or net deficit) after all expenses.",
    dependsOn: ["revenue", "total_expenses"],
    requiredInputHint: "Net profit (or Revenue and Total Expenses).",
  },
  marketing_expense: {
    key: "marketing_expense",
    label: "Marketing & Ads Expense",
    unit: "currency",
    isExpenseMagnitude: true,
    description: "Spend on advertising, promotions, and customer acquisition.",
    requiredInputHint: "Marketing and advertising spend.",
  },
  payroll_expense: {
    key: "payroll_expense",
    label: "Payroll & Labor Expense",
    unit: "currency",
    isExpenseMagnitude: true,
    description: "Total employee salaries, wages, and benefits.",
    requiredInputHint: "Total payroll / staff cost.",
  },
  cash_on_hand: {
    key: "cash_on_hand",
    label: "Cash & Cash Equivalents",
    unit: "currency",
    description: "Liquid cash and bank balances available at period end.",
    requiredInputHint: "Ending cash and bank balance.",
  },
  current_assets: {
    key: "current_assets",
    label: "Current Assets",
    unit: "currency",
    description: "Short-term assets convertible to cash within one year.",
    requiredInputHint: "Total current assets from balance sheet.",
  },
  total_assets: {
    key: "total_assets",
    label: "Total Assets",
    unit: "currency",
    description: "Total economic resources owned by the business.",
    requiredInputHint: "Total assets from balance sheet.",
  },
  current_liabilities: {
    key: "current_liabilities",
    label: "Current Liabilities",
    unit: "currency",
    description: "Short-term obligations due within one year.",
    requiredInputHint: "Total current liabilities from balance sheet.",
  },
  total_liabilities: {
    key: "total_liabilities",
    label: "Total Liabilities",
    unit: "currency",
    description: "Combined short-term and long-term obligations.",
    requiredInputHint: "Total liabilities from balance sheet.",
  },
  total_equity: {
    key: "total_equity",
    label: "Total Equity",
    unit: "currency",
    description: "Owners' residual interest in assets after liabilities.",
    requiredInputHint: "Total shareholders/owners equity.",
  },
  operating_cash_flow: {
    key: "operating_cash_flow",
    label: "Operating Cash Flow",
    unit: "currency",
    description: "Net cash generated or consumed by regular business operations.",
    requiredInputHint: "Net cash from operating activities.",
  },
  active_customers: {
    key: "active_customers",
    label: "Active Customers",
    unit: "number",
    description: "Unique paying customers during the reporting period.",
    requiredInputHint: "Count of active customers in the period.",
  },
  new_customers: {
    key: "new_customers",
    label: "New Customers",
    unit: "number",
    description: "First-time customers acquired during the period.",
    requiredInputHint: "Number of newly acquired customers.",
  },
  orders_count: {
    key: "orders_count",
    label: "Total Orders / Transactions",
    unit: "number",
    description: "Completed orders or receipts in the reporting period.",
    requiredInputHint: "Total number of orders or transactions.",
  },
  avg_order_value: {
    key: "avg_order_value",
    label: "Average Order Value (AOV)",
    unit: "currency",
    description: "Average revenue per completed order or transaction.",
    dependsOn: ["revenue", "orders_count"],
    requiredInputHint: "Average order value (or Revenue and Orders).",
  },
  repeat_customer_pct: {
    key: "repeat_customer_pct",
    label: "Repeat Customer Rate",
    unit: "percent",
    description: "Share of customers or orders from returning buyers.",
    requiredInputHint: "Repeat customer percentage (0-100%).",
  },
  revenue_target: {
    key: "revenue_target",
    label: "Revenue Target",
    unit: "currency",
    description: "Target revenue goal for the reporting period.",
    requiredInputHint: "Target revenue for this period.",
  },
  // Derived-only KPIs
  gross_margin_pct: {
    key: "gross_margin_pct",
    label: "Gross Margin",
    unit: "percent",
    isDerivedOnly: true,
    description: "Gross profit divided by revenue (%).",
    dependsOn: ["gross_profit", "revenue"],
  },
  operating_margin_pct: {
    key: "operating_margin_pct",
    label: "Operating Margin",
    unit: "percent",
    isDerivedOnly: true,
    description: "Operating profit (EBIT) divided by revenue (%).",
    dependsOn: ["operating_profit", "revenue"],
  },
  net_margin_pct: {
    key: "net_margin_pct",
    label: "Net Profit Margin",
    unit: "percent",
    isDerivedOnly: true,
    description: "Net profit divided by revenue (%).",
    dependsOn: ["net_profit", "revenue"],
  },
  expense_ratio_pct: {
    key: "expense_ratio_pct",
    label: "Expense Ratio",
    unit: "percent",
    isDerivedOnly: true,
    description: "Total expenses as a share of revenue (%).",
    dependsOn: ["total_expenses", "revenue"],
  },
  cogs_ratio_pct: {
    key: "cogs_ratio_pct",
    label: "COGS Ratio",
    unit: "percent",
    isDerivedOnly: true,
    description: "Cost of goods sold as a percentage of revenue (%).",
    dependsOn: ["cogs", "revenue"],
  },
  ebitda_margin_pct: {
    key: "ebitda_margin_pct",
    label: "EBITDA Margin",
    unit: "percent",
    isDerivedOnly: true,
    description: "EBITDA divided by revenue (%).",
    dependsOn: ["ebitda", "revenue"],
  },
  revenue_growth_pct: {
    key: "revenue_growth_pct",
    label: "Revenue Growth",
    unit: "percent",
    isDerivedOnly: true,
    description: "Period-over-period percentage change in revenue.",
    dependsOn: ["revenue"],
  },
  net_profit_growth_pct: {
    key: "net_profit_growth_pct",
    label: "Net Profit Growth",
    unit: "percent",
    isDerivedOnly: true,
    description: "Period-over-period percentage change in net profit.",
    dependsOn: ["net_profit"],
  },
  current_ratio: {
    key: "current_ratio",
    label: "Current Ratio",
    unit: "ratio",
    isDerivedOnly: true,
    description: "Current assets divided by current liabilities.",
    dependsOn: ["current_assets", "current_liabilities"],
  },
  debt_to_equity: {
    key: "debt_to_equity",
    label: "Debt-to-Equity Ratio",
    unit: "ratio",
    isDerivedOnly: true,
    description: "Total liabilities divided by total equity.",
    dependsOn: ["total_liabilities", "total_equity"],
  },
  revenue_per_customer: {
    key: "revenue_per_customer",
    label: "Revenue per Customer",
    unit: "currency",
    isDerivedOnly: true,
    description: "Revenue divided by active customers.",
    dependsOn: ["revenue", "active_customers"],
  },
  cac: {
    key: "cac",
    label: "Customer Acquisition Cost",
    unit: "currency",
    isDerivedOnly: true,
    description: "Marketing expense divided by newly acquired customers.",
    dependsOn: ["marketing_expense", "new_customers"],
  },
  roas: {
    key: "roas",
    label: "Blended ROAS",
    unit: "ratio",
    isDerivedOnly: true,
    description: "Revenue generated per unit of marketing spend.",
    dependsOn: ["revenue", "marketing_expense"],
  },
  cash_reserve_months: {
    key: "cash_reserve_months",
    label: "Cash Reserve / Runway",
    unit: "number",
    isDerivedOnly: true,
    description: "Cash on hand divided by period operating expenses or net deficit.",
    dependsOn: ["cash_on_hand", "total_expenses"],
  },
};

export const SOURCE_PRIORITY_RANK: Record<MetricSourceType, number> = {
  manual_input: 1,
  user_mapped_item: 2,
  verified_document: 3,
  deterministic_derived: 4,
};

const KEY_ALIAS_MAP: Record<string, string> = {
  monthly_revenue: "revenue",
  gross_revenue: "revenue",
  total_revenue: "revenue",
  net_sales: "revenue",
  sales: "revenue",
  gmv: "revenue",
  mrr: "revenue",
  pendapatan: "revenue",
  omzet: "revenue",
  monthly_expenses: "total_expenses",
  total_cost: "total_expenses",
  total_costs: "total_expenses",
  opex: "operating_expenses",
  beban_usaha: "operating_expenses",
  cost_of_sales: "cogs",
  cost_of_revenue: "cogs",
  cost_of_goods_sold: "cogs",
  hpp: "cogs",
  laba_kotor: "gross_profit",
  operating_income: "operating_profit",
  ebit: "operating_profit",
  laba_usaha: "operating_profit",
  net_income: "net_profit",
  monthly_profit: "net_profit",
  laba_bersih: "net_profit",
  cash: "cash_on_hand",
  cash_and_cash_equivalents: "cash_on_hand",
  kas: "cash_on_hand",
  marketing: "marketing_expense",
  ad_spend: "marketing_expense",
  payroll: "payroll_expense",
  monthly_orders: "orders_count",
  total_orders: "orders_count",
  orders: "orders_count",
  new_customers_monthly: "new_customers",
  aov: "avg_order_value",
  repeat_order_rate: "repeat_customer_pct",
  monthly_revenue_target: "revenue_target",
  food_cost_pct: "cogs_ratio_pct",
  operating_expense_ratio: "expense_ratio_pct",
  billable_revenue: "revenue",
  production_revenue: "revenue",
  clinic_revenue: "revenue",
  avg_revenue_visit: "avg_order_value",
  patient_retention: "repeat_customer_pct",
  unit_cogs: "cogs_ratio_pct",
};

export function normalizeCanonicalKey(rawKey: string): string {
  const cleaned = rawKey.trim().toLowerCase().replace(/[-\s]+/g, "_");
  if (cleaned in CANONICAL_METRIC_META) return cleaned;
  return KEY_ALIAS_MAP[cleaned] ?? cleaned;
}

export function isEditableCanonicalMetricKey(key: string): boolean {
  const meta = CANONICAL_METRIC_META[key];
  return Boolean(meta && !meta.isDerivedOnly);
}

export function validateCanonicalMetricValue(
  rawKey: string,
  value: number
): string | null {
  const key = normalizeCanonicalKey(rawKey);
  const meta = CANONICAL_METRIC_META[key];
  if (!meta || meta.isDerivedOnly) {
    return `Metric '${rawKey}' is not an editable canonical metric.`;
  }
  if (!Number.isFinite(value) || Math.abs(value) > 1e15) {
    return `Value for '${meta.label}' is out of valid numeric bounds.`;
  }
  if (meta.unit === "percent" && (value < 0 || value > 100)) {
    return `${meta.label} must be between 0% and 100%.`;
  }
  if ((meta.unit === "number" || meta.isExpenseMagnitude) && value < 0) {
    return `${meta.label} cannot be negative.`;
  }
  return null;
}

const INLINE_SCALE_SUFFIX_FACTORS: Record<string, number> = {
  trillion: 1e12,
  triliun: 1e12,
  t: 1e12,
  billion: 1e9,
  miliar: 1e9,
  milyar: 1e9,
  bn: 1e9,
  b: 1e9,
  million: 1e6,
  juta: 1e6,
  jt: 1e6,
  mn: 1e6,
  m: 1e6,
  thousand: 1e3,
  ribu: 1e3,
  rb: 1e3,
  k: 1e3,
};

const INLINE_SCALE_SUFFIX_RE =
  /^([0-9.,\s'_]+?)\s*(trillion|triliun|billion|miliar|milyar|million|juta|thousand|ribu|bn|mn|jt|rb|t|b|m|k)\.?$/i;

const MISSING_TOKENS = new Set([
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
]);

/**
 * Pure deterministic accounting number parser (TypeScript mirror of Python `parse_accounting_number`):
 * - Preserves explicit 0 (never treats 0 as empty/falsy).
 * - Handles parentheses negative notation `(1,250)`, unicode minus `−1,250`, trailing minus `1,250-`.
 * - Strips currency prefixes cleanly and disambiguates `.` vs `,` separators.
 */
export function parseAccountingNumberTS(
  raw: unknown,
  options?: {
    decimalSeparator?: string;
    thousandsSeparator?: string;
    unit?: MetricUnitDTO;
    currency?: string;
  }
): number | null {
  if (typeof raw === "boolean" || raw === null || raw === undefined) return null;
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? (raw === 0 ? 0 : raw) : null;
  }

  let text = String(raw).replace(/[\u00a0\u2009]/g, " ").trim();
  if (!text || MISSING_TOKENS.has(text.toLowerCase())) return null;

  let isNegative = false;
  const parenMatch = text.match(/\(([^()]+)\)/);
  if (parenMatch) {
    const inner = parenMatch[1].trim();
    if (MISSING_TOKENS.has(inner.toLowerCase())) return null;
    isNegative = true;
    text = inner;
  }

  let cleaned = text
    .replace(/(?:rp\.?|idr|usd|us\$|sgd|s\$|myr|rm|eur|gbp|jpy|aud|cad|[$€£¥])/gi, "")
    .replace(/%/g, "")
    .trim();

  if (options?.unit === "ratio") {
    cleaned = cleaned.replace(/x$/i, "").trim();
  }

  cleaned = cleaned.replace(/[−–—]/g, "-").trim();
  if (MISSING_TOKENS.has(cleaned.toLowerCase())) return null;

  if (cleaned.startsWith("-")) {
    isNegative = true;
    cleaned = cleaned.slice(1).trim();
  } else if (cleaned.startsWith("+")) {
    cleaned = cleaned.slice(1).trim();
  }
  if (cleaned.endsWith("-")) {
    isNegative = true;
    cleaned = cleaned.slice(0, -1).trim();
  }

  let scaleFactor = 1;
  if (options?.unit !== "percent" && options?.unit !== "ratio") {
    const scaleMatch = cleaned.match(INLINE_SCALE_SUFFIX_RE);
    if (scaleMatch) {
      const suffixKey = scaleMatch[2].toLowerCase();
      scaleFactor = INLINE_SCALE_SUFFIX_FACTORS[suffixKey] ?? 1;
      cleaned = scaleMatch[1].trim();
    }
  }

  cleaned = cleaned.replace(/[\s'_]/g, "");
  const tokenMatch = cleaned.match(/\d+(?:[.,]\d+)*/);
  if (!tokenMatch) return null;
  const numStr = tokenMatch[0];

  const dotCount = (numStr.match(/\./g) ?? []).length;
  const commaCount = (numStr.match(/,/g) ?? []).length;
  const decSep = options?.decimalSeparator ?? "unknown";
  const thouSep = options?.thousandsSeparator ?? "unknown";
  const currency = (options?.currency ?? "IDR").toUpperCase();

  let normalized = numStr;
  if (dotCount > 0 && commaCount > 0) {
    normalized =
      numStr.lastIndexOf(",") > numStr.lastIndexOf(".")
        ? numStr.replace(/\./g, "").replace(",", ".")
        : numStr.replace(/,/g, "");
  } else if (commaCount > 0) {
    if (commaCount > 1) {
      normalized = numStr.replace(/,/g, "");
    } else {
      const [left, right] = numStr.split(",");
      if (decSep === "," && thouSep !== ",") {
        normalized = `${left}.${right}`;
      } else if (thouSep === "," && right.length === 3) {
        normalized = `${left}${right}`;
      } else if (right.length !== 3 || left === "0") {
        normalized = `${left}.${right}`;
      } else {
        normalized = `${left}${right}`;
      }
    }
  } else if (dotCount > 0) {
    if (dotCount > 1) {
      normalized = numStr.replace(/\./g, "");
    } else {
      const [left, right] = numStr.split(".");
      if (options?.unit === "percent" || options?.unit === "ratio") {
        normalized = numStr;
      } else if (
        right.length === 3 &&
        left !== "0" &&
        (thouSep === "." ||
          ((options?.unit ?? "currency") === "currency" &&
            ["IDR", "VND", "JPY", "KRW"].includes(currency)))
      ) {
        normalized = `${left}${right}`;
      } else {
        normalized = numStr;
      }
    }
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) return null;
  const scaled = parsed * scaleFactor;
  if (!Number.isFinite(scaled)) return null;
  if (scaled === 0) return 0;
  return isNegative ? -Math.abs(scaled) : scaled;
}

export function formatMetricValueCompact(
  value: number,
  unit: MetricUnitDTO,
  currency: CurrencyCode
): string {
  if (unit === "percent") return `${value.toFixed(1)}%`;
  if (unit === "ratio") return `${value.toFixed(2)}x`;
  if (unit === "number") {
    if (Math.abs(value - Math.round(value)) < 1e-6) {
      return Math.round(value)
        .toString()
        .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }
    return value.toFixed(1);
  }
  if (unit === "currency") {
    const sym = getCurrencySymbol(currency);
    const spacer = currency === "IDR" || currency === "MYR" ? " " : "";
    const sign = value < 0 ? "-" : "";
    const abs = Math.abs(value);
    if (abs === 0) return `${sym}${spacer}0`;
    if (abs >= 1_000_000_000) {
      return `${sign}${sym}${spacer}${(abs / 1_000_000_000).toFixed(2).replace(/\.00$/, "")}B`;
    }
    if (abs >= 1_000_000) {
      return `${sign}${sym}${spacer}${(abs / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
    }
    if (abs >= 1_000) {
      return `${sign}${sym}${spacer}${(abs / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
    }
    return `${sign}${sym}${spacer}${Math.round(abs)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  }
  return String(value);
}

export function createEmptyMetricOverrides(): WorkspaceMetricOverrides {
  return {
    manualValues: {},
    mappedUnmappedItems: {},
    resolvedConflicts: {},
  };
}

export interface ReconciledMetricLedger {
  metricsByKey: Record<string, VerifiedMetricDTO>;
  orderedMetrics: VerifiedMetricDTO[];
  remainingUnmapped: UnmappedItemDTO[];
  lockedMetrics: LockedMetricDTO[];
  warnings: VerificationWarningDTO[];
  unresolvedConflicts: MetricConflictDTO[];
  displayMode: DashboardDisplayMode;
  completeness: CompletenessSummaryDTO;
}

/**
 * Resolves all metric sources strictly according to priority:
 *   1. manual_input (micro-manual overrides & onboarding baseline)
 *   2. user_mapped_item (1-click mapped unmapped document items)
 *   3. verified_document (AI-extracted facts that passed the evidence gate)
 *   4. deterministic_derived (pure TS KPI formulas & algebraic derivations)
 * Re-computes locked metrics, consistency checks, and adaptive display mode live.
 */
export function reconcileMetricsWithOverrides(params: {
  currency: CurrencyCode;
  detectedPeriod: string | null;
  diagnostics: DocumentDiagnosticsDTO | null;
  documentVerifiedMetrics: VerifiedMetricDTO[];
  unmappedItems: UnmappedItemDTO[];
  backendWarnings: VerificationWarningDTO[];
  backendConflicts: MetricConflictDTO[];
  backendLockedMetrics: LockedMetricDTO[];
  expenseBreakdown: ExpenseBreakdownItemDTO[];
  manualBaseline: Partial<Record<string, { value: number; sourceReference: string }>>;
  overrides: WorkspaceMetricOverrides;
  hasUploadedDocuments: boolean;
}): ReconciledMetricLedger {
  const {
    currency,
    detectedPeriod,
    diagnostics,
    documentVerifiedMetrics,
    unmappedItems,
    backendWarnings,
    backendConflicts,
    backendLockedMetrics,
    expenseBreakdown,
    manualBaseline,
    overrides,
    hasUploadedDocuments,
  } = params;

  const store: Record<string, VerifiedMetricDTO> = {};
  const putIfHigherPriority = (rec: VerifiedMetricDTO) => {
    const existing = store[rec.key];
    if (!existing) {
      store[rec.key] = rec;
      return;
    }
    if (SOURCE_PRIORITY_RANK[rec.sourceType] < SOURCE_PRIORITY_RANK[existing.sourceType]) {
      store[rec.key] = rec;
    }
  };

  // Preserve backend-derived comparison growth KPIs (only if revenue/net_profit wasn't manually overridden)
  const preservedGrowthKpis: VerifiedMetricDTO[] = [];

  // 1. Seed Priority 3: Verified document facts (skipping derived-only so TS recomputes cleanly after overrides)
  for (const m of documentVerifiedMetrics) {
    const key = normalizeCanonicalKey(m.key);
    const meta = CANONICAL_METRIC_META[key];
    if (!meta) continue;
    if (key === "revenue_growth_pct" || key === "net_profit_growth_pct") {
      preservedGrowthKpis.push({ ...m, key });
      continue;
    }
    if (m.sourceType === "deterministic_derived" || meta.isDerivedOnly) {
      continue;
    }
    const normalizedVal = meta.isExpenseMagnitude ? Math.abs(m.value) : m.value;
    putIfHigherPriority({
      ...m,
      key,
      label: meta.label,
      unit: meta.unit,
      value: normalizedVal,
      displayValue: formatMetricValueCompact(normalizedVal, meta.unit, currency),
    });
  }

  // 2. Apply Conflict Resolutions (Priority 2 equivalent — explicit user selection between document candidates)
  const resolvedConflictKeys = new Set<string>();
  for (const [rawKey, res] of Object.entries(overrides.resolvedConflicts ?? {})) {
    const key = normalizeCanonicalKey(rawKey);
    const meta = CANONICAL_METRIC_META[key];
    if (!meta || meta.isDerivedOnly || !Number.isFinite(res.value)) continue;
    resolvedConflictKeys.add(key);
    const val = meta.isExpenseMagnitude ? Math.abs(res.value) : res.value;
    store[key] = {
      key,
      label: meta.label,
      value: val,
      rawValue: String(res.value),
      displayValue: formatMetricValueCompact(val, meta.unit, currency),
      unit: meta.unit,
      sourceType: "user_mapped_item",
      sourceReference: `${res.sourceReference} (selected)`,
      evidenceQuote: res.evidenceQuote ?? null,
      pageNumber: res.pageNumber ?? null,
      periodLabel: detectedPeriod,
      periodColumn: res.periodColumn ?? null,
      confidence: "high",
      formula: null,
      needsReview: false,
    };
  }

  // 3. Apply Priority 2: User-mapped unmapped document items (1-click mapping)
  const mappedUnmappedIds = new Set<string>();
  for (const [rawKey, mapped] of Object.entries(overrides.mappedUnmappedItems ?? {})) {
    const key = normalizeCanonicalKey(rawKey);
    const meta = CANONICAL_METRIC_META[key];
    if (!meta || meta.isDerivedOnly || !Number.isFinite(mapped.value)) continue;
    mappedUnmappedIds.add(mapped.unmappedId);
    const val = meta.isExpenseMagnitude ? Math.abs(mapped.value) : mapped.value;
    putIfHigherPriority({
      key,
      label: meta.label,
      value: val,
      rawValue: mapped.rawValue,
      displayValue: formatMetricValueCompact(val, meta.unit, currency),
      unit: meta.unit,
      sourceType: "user_mapped_item",
      sourceReference: `Mapped "${mapped.originalLabel}" · ${mapped.sourceReference}`,
      evidenceQuote: mapped.evidenceQuote ?? null,
      pageNumber: mapped.pageNumber ?? null,
      periodLabel: detectedPeriod,
      periodColumn: mapped.periodColumn ?? null,
      confidence: "high",
      formula: null,
      needsReview: false,
    });
  }

  // 4. Apply Priority 1a: Explicit manual onboarding baseline inputs
  let hasManualNumbers = false;
  for (const [rawKey, entry] of Object.entries(manualBaseline)) {
    if (!entry || !Number.isFinite(entry.value)) continue;
    const key = normalizeCanonicalKey(rawKey);
    const meta = CANONICAL_METRIC_META[key];
    if (!meta || meta.isDerivedOnly) continue;
    hasManualNumbers = true;
    const val = meta.isExpenseMagnitude ? Math.abs(entry.value) : entry.value;
    putIfHigherPriority({
      key,
      label: meta.label,
      value: val,
      rawValue: String(entry.value),
      displayValue: formatMetricValueCompact(val, meta.unit, currency),
      unit: meta.unit,
      sourceType: "manual_input",
      sourceReference: entry.sourceReference,
      evidenceQuote: null,
      pageNumber: null,
      periodLabel: detectedPeriod ?? "Monthly baseline",
      periodColumn: null,
      confidence: "high",
      formula: null,
      needsReview: false,
    });
  }

  // 5. Apply Priority 1b: Explicit dashboard micro-manual overrides (supersedes even onboarding baseline!)
  for (const [rawKey, entry] of Object.entries(overrides.manualValues ?? {})) {
    const key = normalizeCanonicalKey(rawKey);
    const meta = CANONICAL_METRIC_META[key];
    if (!meta || meta.isDerivedOnly || !Number.isFinite(entry.value)) continue;
    hasManualNumbers = true;
    const val = meta.isExpenseMagnitude ? Math.abs(entry.value) : entry.value;
    store[key] = {
      key,
      label: meta.label,
      value: val,
      rawValue: String(entry.value),
      displayValue: formatMetricValueCompact(val, meta.unit, currency),
      unit: meta.unit,
      sourceType: "manual_input",
      sourceReference: "Manual input (Dashboard)",
      evidenceQuote: entry.note ?? null,
      pageNumber: null,
      periodLabel: entry.periodLabel ?? detectedPeriod,
      periodColumn: null,
      confidence: "high",
      formula: null,
      needsReview: false,
    };
  }

  // 6. Priority 4: Pure deterministic algebraic & KPI ratio derivations (NEVER overwrite higher-priority facts)
  const val = (k: string): number | null => (store[k] !== undefined ? store[k].value : null);

  const registerDerived = (
    key: string,
    rawVal: number,
    formula: string,
    sourceKeys: string[]
  ) => {
    if (store[key] !== undefined || !Number.isFinite(rawVal)) return;
    const meta = CANONICAL_METRIC_META[key];
    if (!meta) return;
    const rounded = Math.round(rawVal * 100) / 100 === 0 ? 0 : Math.round(rawVal * 100) / 100;
    const depLabels = sourceKeys.map((k) => store[k]?.label).filter(Boolean);
    store[key] = {
      key,
      label: meta.label,
      value: rounded,
      rawValue: null,
      displayValue: formatMetricValueCompact(rounded, meta.unit, currency),
      unit: meta.unit,
      sourceType: "deterministic_derived",
      sourceReference:
        depLabels.length > 0 ? `Computed from ${depLabels.join(" & ")}` : "Deterministic calculation",
      evidenceQuote: null,
      pageNumber: null,
      periodLabel: detectedPeriod,
      periodColumn: null,
      confidence: "high",
      formula,
      needsReview: sourceKeys.some((k) => Boolean(store[k]?.needsReview)),
    };
  };

  const rev = val("revenue");
  let cogs = val("cogs");
  let gp = val("gross_profit");
  let opex = val("operating_expenses");
  let opProf = val("operating_profit");
  let totExp = val("total_expenses");
  let netProf = val("net_profit");

  if (gp === null && rev !== null && cogs !== null) {
    registerDerived("gross_profit", rev - Math.abs(cogs), "Revenue − COGS", ["revenue", "cogs"]);
    gp = val("gross_profit");
  } else if (cogs === null && rev !== null && gp !== null && rev - gp >= 0) {
    registerDerived("cogs", rev - gp, "Revenue − Gross Profit", ["revenue", "gross_profit"]);
    cogs = val("cogs");
  }

  if (opProf === null && gp !== null && opex !== null) {
    registerDerived("operating_profit", gp - Math.abs(opex), "Gross Profit − Operating Expenses", [
      "gross_profit",
      "operating_expenses",
    ]);
    opProf = val("operating_profit");
  } else if (opex === null && gp !== null && opProf !== null && gp - opProf >= 0) {
    registerDerived("operating_expenses", gp - opProf, "Gross Profit − Operating Profit", [
      "gross_profit",
      "operating_profit",
    ]);
    opex = val("operating_expenses");
  }

  if (totExp === null && cogs !== null && opex !== null) {
    registerDerived("total_expenses", Math.abs(cogs) + Math.abs(opex), "COGS + Operating Expenses", [
      "cogs",
      "operating_expenses",
    ]);
    totExp = val("total_expenses");
  }

  if (netProf === null && rev !== null && totExp !== null) {
    registerDerived("net_profit", rev - Math.abs(totExp), "Revenue − Total Expenses", [
      "revenue",
      "total_expenses",
    ]);
    netProf = val("net_profit");
  } else if (
    totExp === null &&
    rev !== null &&
    netProf !== null &&
    cogs === null &&
    opex === null &&
    rev - netProf >= 0
  ) {
    registerDerived("total_expenses", rev - netProf, "Revenue − Net Profit", [
      "revenue",
      "net_profit",
    ]);
    totExp = val("total_expenses");
  }

  if (rev !== null && rev > 0) {
    if (gp !== null) {
      registerDerived("gross_margin_pct", (gp / rev) * 100, "(Gross Profit ÷ Revenue) × 100", [
        "gross_profit",
        "revenue",
      ]);
    }
    if (opProf !== null) {
      registerDerived(
        "operating_margin_pct",
        (opProf / rev) * 100,
        "(Operating Profit ÷ Revenue) × 100",
        ["operating_profit", "revenue"]
      );
    }
    if (netProf !== null) {
      registerDerived("net_margin_pct", (netProf / rev) * 100, "(Net Profit ÷ Revenue) × 100", [
        "net_profit",
        "revenue",
      ]);
    }
    if (totExp !== null) {
      registerDerived(
        "expense_ratio_pct",
        (Math.abs(totExp) / rev) * 100,
        "(Total Expenses ÷ Revenue) × 100",
        ["total_expenses", "revenue"]
      );
    }
    if (cogs !== null) {
      registerDerived("cogs_ratio_pct", (Math.abs(cogs) / rev) * 100, "(COGS ÷ Revenue) × 100", [
        "cogs",
        "revenue",
      ]);
    }
    const ebitda = val("ebitda");
    if (ebitda !== null) {
      registerDerived("ebitda_margin_pct", (ebitda / rev) * 100, "(EBITDA ÷ Revenue) × 100", [
        "ebitda",
        "revenue",
      ]);
    }
  }

  // Re-attach preserved comparison growth KPIs when underlying metric was not manually replaced
  for (const g of preservedGrowthKpis) {
    const baseKey = g.key === "revenue_growth_pct" ? "revenue" : "net_profit";
    if (store[baseKey]?.sourceType === "verified_document" && !store[g.key]) {
      store[g.key] = g;
    }
  }

  const ca = val("current_assets");
  const cl = val("current_liabilities");
  if (ca !== null && cl !== null && cl > 0) {
    registerDerived("current_ratio", ca / cl, "Current Assets ÷ Current Liabilities", [
      "current_assets",
      "current_liabilities",
    ]);
  }

  const tl = val("total_liabilities");
  const te = val("total_equity");
  if (tl !== null && te !== null && te > 0) {
    registerDerived("debt_to_equity", tl / te, "Total Liabilities ÷ Total Equity", [
      "total_liabilities",
      "total_equity",
    ]);
  }

  const cash = val("cash_on_hand");
  if (cash !== null) {
    if (netProf !== null && netProf < 0) {
      registerDerived("cash_reserve_months", cash / Math.abs(netProf), "Cash on Hand ÷ |Net Deficit|", [
        "cash_on_hand",
        "net_profit",
      ]);
    } else if (totExp !== null && Math.abs(totExp) > 0) {
      registerDerived("cash_reserve_months", cash / Math.abs(totExp), "Cash on Hand ÷ Period Expenses", [
        "cash_on_hand",
        "total_expenses",
      ]);
    }
  }

  const orders = val("orders_count");
  if (rev !== null && orders !== null && orders > 0) {
    registerDerived("avg_order_value", rev / orders, "Revenue ÷ Total Orders", [
      "revenue",
      "orders_count",
    ]);
  }

  const activeCust = val("active_customers");
  if (rev !== null && activeCust !== null && activeCust > 0) {
    registerDerived("revenue_per_customer", rev / activeCust, "Revenue ÷ Active Customers", [
      "revenue",
      "active_customers",
    ]);
  }

  const mkt = val("marketing_expense");
  const newCust = val("new_customers");
  if (mkt !== null && newCust !== null && newCust > 0) {
    registerDerived("cac", Math.abs(mkt) / newCust, "Marketing Expense ÷ New Customers", [
      "marketing_expense",
      "new_customers",
    ]);
  }
  if (rev !== null && mkt !== null && Math.abs(mkt) > 0) {
    registerDerived("roas", rev / Math.abs(mkt), "Revenue ÷ Marketing Expense", [
      "revenue",
      "marketing_expense",
    ]);
  }

  // 7. Re-filter unmapped items (hide items the user already mapped!)
  const remainingUnmapped = unmappedItems.filter((u) => !mappedUnmappedIds.has(u.id));

  // 8. Re-filter conflicts that user already resolved
  const unresolvedConflicts = backendConflicts.filter(
    (c) => !resolvedConflictKeys.has(normalizeCanonicalKey(c.metricKey)) && !overrides.manualValues[normalizeCanonicalKey(c.metricKey)]
  );

  // 9. Merge backend verification warnings + live consistency checks
  const warnings: VerificationWarningDTO[] = backendWarnings.filter((w) => {
    if (w.code === "MULTI_SOURCE_CONFLICT" && unresolvedConflicts.length === 0) return false;
    return true;
  });

  // Check if itemized expenses exceed total_expenses even after manual updates
  if (store.total_expenses && expenseBreakdown.length >= 2) {
    const itemizedSum = expenseBreakdown.reduce((sum, item) => sum + item.amount, 0);
    const tol = Math.max(Math.abs(store.total_expenses.value) * 0.05, 1);
    if (
      itemizedSum > Math.abs(store.total_expenses.value) + tol &&
      !warnings.some((w) => w.code === "EXPENSE_BREAKDOWN_EXCEEDS_TOTAL")
    ) {
      warnings.push({
        code: "EXPENSE_BREAKDOWN_EXCEEDS_TOTAL",
        severity: "warning",
        title: "Itemized expenses exceed Total Expenses",
        message: "Sum of itemized expense lines is higher than Total Expenses. Review overlapping categories.",
        affectedMetricKeys: ["total_expenses"],
        needsReview: true,
      });
    }
  }

  // 10. Rebuild consolidated Locked Metrics list dynamically so newly unlocked KPIs vanish immediately!
  const backendReasonByKey = new Map<string, string>();
  for (const lm of backendLockedMetrics) {
    backendReasonByKey.set(normalizeCanonicalKey(lm.key), lm.missingReason);
  }

  const coreLockCandidates = [
    "revenue",
    "total_expenses",
    "net_profit",
    "net_margin_pct",
    "gross_profit",
    "gross_margin_pct",
    "cash_on_hand",
    "cash_reserve_months",
  ];

  const lockedMetrics: LockedMetricDTO[] = [];
  for (const key of coreLockCandidates) {
    if (store[key] !== undefined) continue;
    const meta = CANONICAL_METRIC_META[key];
    if (!meta) continue;

    const requiredInputs: RequiredInputSpecDTO[] = [];
    if (meta.dependsOn) {
      for (const dep of meta.dependsOn) {
        if (store[dep] === undefined) {
          const depMeta = CANONICAL_METRIC_META[dep];
          if (depMeta && !depMeta.isDerivedOnly) {
            requiredInputs.push({
              key: depMeta.key,
              label: depMeta.label,
              unit: depMeta.unit,
              hint: depMeta.requiredInputHint ?? depMeta.description,
            });
          } else if (depMeta?.dependsOn) {
            // Flatten 1 level of dependency (e.g. net_margin_pct -> net_profit -> revenue & total_expenses)
            for (const subDep of depMeta.dependsOn) {
              if (store[subDep] === undefined && !requiredInputs.some((r) => r.key === subDep)) {
                const subMeta = CANONICAL_METRIC_META[subDep];
                if (subMeta && !subMeta.isDerivedOnly) {
                  requiredInputs.push({
                    key: subMeta.key,
                    label: subMeta.label,
                    unit: subMeta.unit,
                    hint: subMeta.requiredInputHint ?? subMeta.description,
                  });
                }
              }
            }
          }
        }
      }
    }
    if (requiredInputs.length === 0 && !meta.isDerivedOnly) {
      requiredInputs.push({
        key: meta.key,
        label: meta.label,
        unit: meta.unit,
        hint: meta.requiredInputHint ?? meta.description,
      });
    }

    let missingReason = backendReasonByKey.get(key) ?? "";
    if (!missingReason) {
      if (meta.dependsOn && meta.dependsOn.every((dep) => store[dep] !== undefined)) {
        missingReason = `Cannot calculate ${meta.label} because denominator is 0 (division by zero prevented).`;
      } else if (requiredInputs.length > 0) {
        missingReason = `Missing ${requiredInputs.map((i) => i.label).join(" & ")} in your uploaded document or manual inputs.`;
      } else {
        missingReason = `${meta.label} was not present in the current source document.`;
      }
    }

    const targetKeys = new Set([key, ...requiredInputs.map((i) => i.key)]);
    const suggestedUnmappedIds = remainingUnmapped
      .filter(
        (u) => u.suggestedMetricKey && targetKeys.has(normalizeCanonicalKey(u.suggestedMetricKey))
      )
      .map((u) => u.id)
      .slice(0, 3);

    lockedMetrics.push({
      key: meta.key,
      label: meta.label,
      unit: meta.unit,
      description: meta.description,
      missingReason,
      requiredInputs,
      suggestedUnmappedIds,
    });
  }

  // 11. Automatic Display Mode & Completeness
  const coreKeys = [
    "revenue",
    "cogs",
    "gross_profit",
    "operating_expenses",
    "total_expenses",
    "operating_profit",
    "net_profit",
    "cash_on_hand",
    "net_margin_pct",
    "gross_margin_pct",
  ];
  const verifiedCoreCount = coreKeys.filter((k) => store[k] !== undefined).length;
  const totalVerified = Object.keys(store).length;
  const coveragePct = Math.min(100, Math.round((verifiedCoreCount / coreKeys.length) * 100));
  const needsReview =
    warnings.some((w) => w.needsReview) ||
    unresolvedConflicts.length > 0 ||
    Object.values(store).some((m) => m.needsReview);

  const completeness: CompletenessSummaryDTO = {
    verifiedCoreCount,
    totalCoreCount: coreKeys.length,
    coveragePct,
    needsReview,
  };

  let displayMode: DashboardDisplayMode = "full_dashboard";
  if (
    hasUploadedDocuments &&
    diagnostics &&
    !diagnostics.isValidBusinessDocument &&
    !hasManualNumbers &&
    totalVerified === 0 &&
    remainingUnmapped.length === 0
  ) {
    displayMode = "invalid_document";
  } else if (
    hasUploadedDocuments &&
    diagnostics &&
    !diagnostics.isValidBusinessDocument &&
    !hasManualNumbers &&
    totalVerified === 0
  ) {
    displayMode = "invalid_document";
  } else if (verifiedCoreCount < 2 && totalVerified < 3) {
    displayMode = "document_summary";
  }

  // Stable executive display order
  const preferredOrder = [
    "revenue",
    "gross_profit",
    "operating_profit",
    "net_profit",
    "total_expenses",
    "cogs",
    "operating_expenses",
    "net_margin_pct",
    "gross_margin_pct",
    "operating_margin_pct",
    "expense_ratio_pct",
    "cogs_ratio_pct",
    "ebitda",
    "ebitda_margin_pct",
    "revenue_growth_pct",
    "net_profit_growth_pct",
    "cash_on_hand",
    "cash_reserve_months",
    "operating_cash_flow",
    "current_ratio",
    "debt_to_equity",
    "total_assets",
    "total_liabilities",
    "total_equity",
    "active_customers",
    "orders_count",
    "avg_order_value",
    "revenue_per_customer",
    "cac",
    "roas",
    "repeat_customer_pct",
    "revenue_target",
  ];
  const rankIdx = (k: string) => {
    const idx = preferredOrder.indexOf(k);
    return idx === -1 ? 999 : idx;
  };
  const orderedMetrics = Object.values(store).sort((a, b) => rankIdx(a.key) - rankIdx(b.key));

  return {
    metricsByKey: store,
    orderedMetrics,
    remainingUnmapped,
    lockedMetrics,
    warnings,
    unresolvedConflicts,
    displayMode,
    completeness,
  };
}
