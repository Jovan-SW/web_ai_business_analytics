import type {
  EnrichedAiAnalysisDTO,
  ManualMetricOverrideDTO,
  ResolvedConflictOverrideDTO,
  UserMappedMetricDTO,
  WorkspaceMetricOverrides,
} from "./ai-types";

export type IndustryId =
  | "fnb"
  | "retail"
  | "ecommerce"
  | "saas"
  | "services"
  | "manufacturing"
  | "healthcare"
  | "other";

export type BusinessModelId =
  | "b2c"
  | "b2b"
  | "hybrid"
  | "subscription"
  | "marketplace";

export type CurrencyCode = "IDR" | "USD" | "SGD" | "MYR" | "EUR";

export type ReportingCadence = "weekly" | "monthly" | "quarterly";

export type TeamSizeBand =
  | "solo"
  | "2-10"
  | "11-50"
  | "51-200"
  | "200+"
  | (string & {});

export type OnboardingMode = "document" | "guided" | "hybrid";

export interface StarterKpi {
  key: string;
  label: string;
  unit: "currency" | "percent" | "number" | "ratio";
  description: string;
}

export interface IndustryOption {
  id: IndustryId;
  label: string;
  shortLabel: string;
  hint: string;
  starterKpis: StarterKpi[];
}

export const INDUSTRY_OPTIONS: readonly IndustryOption[] = [
  {
    id: "fnb",
    label: "Food & Beverage / Cafe",
    shortLabel: "F&B & Cafe",
    hint: "Restaurants, cafes, cloud kitchens, catering",
    starterKpis: [
      { key: "gross_revenue", label: "Gross Revenue", unit: "currency", description: "Total dine-in, takeaway, and delivery sales" },
      { key: "food_cost_pct", label: "Food Cost (COGS %)", unit: "percent", description: "Raw ingredients share of total sales" },
      { key: "net_margin_pct", label: "Net Profit Margin", unit: "percent", description: "Bottom-line profit after rent, labor, and COGS" },
      { key: "avg_order_value", label: "Average Ticket Size", unit: "currency", description: "Average spend per customer receipt" },
    ],
  },
  {
    id: "retail",
    label: "Retail & Physical Store",
    shortLabel: "Retail",
    hint: "Outlets, boutiques, distributors, minimarkets",
    starterKpis: [
      { key: "net_sales", label: "Net Store Sales", unit: "currency", description: "Total sales net of returns and discounts" },
      { key: "gross_margin_pct", label: "Gross Margin", unit: "percent", description: "Product margin before store overhead" },
      { key: "inventory_turnover", label: "Inventory Turnover", unit: "ratio", description: "How fast stock converts into revenue" },
      { key: "operating_expense_ratio", label: "OpEx Ratio", unit: "percent", description: "Store payroll, rent, and utilities vs revenue" },
    ],
  },
  {
    id: "ecommerce",
    label: "E-Commerce & Online Brand",
    shortLabel: "E-Commerce",
    hint: "Direct-to-consumer, Shopee/Tokopedia, TikTok Shop",
    starterKpis: [
      { key: "gmv", label: "Monthly GMV", unit: "currency", description: "Total order volume across online channels" },
      { key: "roas", label: "Blended ROAS", unit: "ratio", description: "Revenue generated per ad spend unit" },
      { key: "contribution_margin_pct", label: "Contribution Margin", unit: "percent", description: "Margin after COGS, marketplace fees, and ads" },
      { key: "repeat_order_rate", label: "Repeat Purchase Rate", unit: "percent", description: "Share of orders from returning customers" },
    ],
  },
  {
    id: "saas",
    label: "SaaS & Software",
    shortLabel: "SaaS & Tech",
    hint: "Recurring software, digital platforms, API products",
    starterKpis: [
      { key: "mrr", label: "Monthly Recurring Revenue", unit: "currency", description: "Predictable subscription revenue per month" },
      { key: "net_margin_pct", label: "Net Operating Margin", unit: "percent", description: "Profitability after cloud, product, and GTM costs" },
      { key: "churn_rate", label: "Monthly Churn", unit: "percent", description: "Percentage of recurring revenue lost monthly" },
      { key: "burn_multiple", label: "Efficiency Ratio", unit: "ratio", description: "Cost spent to generate each new unit of MRR" },
    ],
  },
  {
    id: "services",
    label: "Agency & Professional Services",
    shortLabel: "Services",
    hint: "Consulting, creative studio, software house, legal",
    starterKpis: [
      { key: "billable_revenue", label: "Retainer & Project Revenue", unit: "currency", description: "Invoiced revenue from active clients" },
      { key: "gross_margin_pct", label: "Delivery Margin", unit: "percent", description: "Margin after team delivery and contractor costs" },
      { key: "utilization_pct", label: "Team Utilization", unit: "percent", description: "Billable hours versus available capacity" },
      { key: "cash_collection_days", label: "Receivables Days (DSO)", unit: "number", description: "Average days to collect client invoices" },
    ],
  },
  {
    id: "manufacturing",
    label: "Manufacturing & Production",
    shortLabel: "Manufacturing",
    hint: "Factories, workshops, OEM, wholesale production",
    starterKpis: [
      { key: "production_revenue", label: "Total Shipped Revenue", unit: "currency", description: "Value of completed orders delivered" },
      { key: "unit_cogs", label: "Material & Production Cost", unit: "percent", description: "Direct raw materials and factory labor ratio" },
      { key: "net_margin_pct", label: "Operating Margin", unit: "percent", description: "Net profitability across production batches" },
      { key: "fulfillment_rate", label: "On-Time Fulfillment", unit: "percent", description: "Orders shipped within committed SLA" },
    ],
  },
  {
    id: "healthcare",
    label: "Clinic, Wellness & Healthcare",
    shortLabel: "Healthcare",
    hint: "Clinics, dental, pharmacy, fitness studios",
    starterKpis: [
      { key: "clinic_revenue", label: "Monthly Service Revenue", unit: "currency", description: "Consultations, treatments, and pharmacy sales" },
      { key: "net_margin_pct", label: "Net Operating Margin", unit: "percent", description: "Margin after medical supplies and practitioner share" },
      { key: "patient_retention", label: "Return Visit Rate", unit: "percent", description: "Patients booking follow-up sessions" },
      { key: "avg_revenue_visit", label: "Revenue per Visit", unit: "currency", description: "Average invoice value per appointment" },
    ],
  },
  {
    id: "other",
    label: "Other Business",
    shortLabel: "Other",
    hint: "Custom model — AI will infer KPIs from your data",
    starterKpis: [
      { key: "total_revenue", label: "Total Revenue", unit: "currency", description: "Primary top-line income per period" },
      { key: "total_expenses", label: "Operating Expenses", unit: "currency", description: "All recurring costs and direct expenses" },
      { key: "net_profit", label: "Net Profit", unit: "currency", description: "Revenue minus total expenses" },
      { key: "net_margin_pct", label: "Net Profit Margin", unit: "percent", description: "Percentage of revenue retained as profit" },
    ],
  },
] as const;

export const BUSINESS_MODEL_OPTIONS: readonly { id: BusinessModelId; label: string }[] = [
  { id: "b2c", label: "B2C (Direct to Consumer)" },
  { id: "b2b", label: "B2B (Business Clients)" },
  { id: "hybrid", label: "Hybrid (B2B + B2C)" },
  { id: "subscription", label: "Subscription / Retainer" },
  { id: "marketplace", label: "Marketplace / Multi-Channel" },
] as const;

export const CURRENCY_OPTIONS: readonly { code: CurrencyCode; symbol: string; label: string }[] = [
  { code: "IDR", symbol: "Rp", label: "IDR (Rp)" },
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "SGD", symbol: "S$", label: "SGD (S$)" },
  { code: "MYR", symbol: "RM", label: "MYR (RM)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
] as const;

export const REPORTING_CADENCE_OPTIONS: readonly { id: ReportingCadence; label: string }[] = [
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "quarterly", label: "Quarterly" },
] as const;

export const TEAM_SIZE_OPTIONS: readonly { id: TeamSizeBand; label: string }[] = [
  { id: "solo", label: "Solo founder" },
  { id: "2-10", label: "2–10 people" },
  { id: "11-50", label: "11–50 people" },
  { id: "51-200", label: "51–200 people" },
  { id: "200+", label: "200+ people" },
] as const;

export const GOAL_SUGGESTIONS: readonly string[] = [
  "Increase net profit margin",
  "Detect hidden cost leaks",
  "Scale monthly revenue predictably",
  "Improve cashflow stability",
  "Optimize marketing & ad spend ROI",
] as const;

export const ALLOWED_UPLOAD_EXTENSIONS = [".pdf", ".csv", ".xlsx"] as const;
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (safely under Vercel's 4.5 MB serverless body limit)

export const ALLOWED_MIME_TYPES = new Set<string>([
  "application/pdf",
  "text/csv",
  "application/csv",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

export function getIndustryOption(id: string | null | undefined): IndustryOption {
  return (
    INDUSTRY_OPTIONS.find((item) => item.id === id) ??
    INDUSTRY_OPTIONS[INDUSTRY_OPTIONS.length - 1]
  );
}

export function getCurrencySymbol(code: string | null | undefined): string {
  return CURRENCY_OPTIONS.find((c) => c.code === code)?.symbol ?? "Rp";
}

export function formatMoneyCompact(value: number, currency: CurrencyCode): string {
  const symbol = getCurrencySymbol(currency);
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (currency === "IDR") {
    if (abs >= 1_000_000_000) {
      return `${sign}${symbol} ${(abs / 1_000_000_000).toFixed(2).replace(/\.00$/, "")}B`;
    }
    if (abs >= 1_000_000) {
      return `${sign}${symbol} ${(abs / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
    }
    return `${sign}${symbol} ${Math.round(abs).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  }

  if (abs >= 1_000_000) {
    return `${sign}${symbol}${(abs / 1_000_000).toFixed(2).replace(/\.00$/, "")}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${symbol}${(abs / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return `${sign}${symbol}${Math.round(abs).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

export interface UserProfileDTO {
  userId: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  emailVerified: boolean;
  primaryAuthProvider: string;
  authProviders: string[];
  onboardingCompleted: boolean;
}

export interface OnboardingPeriodEntry {
  periodLabel: string;
  revenue: number | null;
  expenses: number | null;
}

export interface OnboardingCostBreakdown {
  cogs: number | null;
  payroll: number | null;
  marketing: number | null;
  operations: number | null;
}

export interface OnboardingSalesChannel {
  name: string;
  monthlyRevenue: number;
}

export interface OnboardingCustomerMetrics {
  activeCustomers: number | null;
  newCustomersMonthly: number | null;
  monthlyOrders: number | null;
  avgOrderValue: number | null;
  repeatCustomerPct: number | null;
}

export interface DetailedOnboardingProfile {
  cashOnHand: number | null;
  monthlyRevenueTarget: number | null;
  topProductName: string | null;
  topProductRevenue: number | null;
  costBreakdown: OnboardingCostBreakdown;
  recentPeriods: OnboardingPeriodEntry[];
  salesChannels: OnboardingSalesChannel[];
  customerMetrics: OnboardingCustomerMetrics;
  metricOverrides?: WorkspaceMetricOverrides;
}

export function createEmptyDetailedProfile(): DetailedOnboardingProfile {
  return {
    cashOnHand: null,
    monthlyRevenueTarget: null,
    topProductName: null,
    topProductRevenue: null,
    costBreakdown: {
      cogs: null,
      payroll: null,
      marketing: null,
      operations: null,
    },
    recentPeriods: [],
    salesChannels: [],
    customerMetrics: {
      activeCustomers: null,
      newCustomersMonthly: null,
      monthlyOrders: null,
      avgOrderValue: null,
      repeatCustomerPct: null,
    },
    metricOverrides: {
      manualValues: {},
      mappedUnmappedItems: {},
      resolvedConflicts: {},
    },
  };
}

export interface WorkspaceDTO {
  id: string;
  businessName: string;
  industry: IndustryId;
  businessModel: BusinessModelId;
  currency: CurrencyCode;
  reportingCadence: ReportingCadence;
  teamSize: TeamSizeBand | null;
  monthlyRevenue: number | null;
  monthlyExpenses: number | null;
  targetMarginPct: number | null;
  primaryGoal: string | null;
  businessStory: string | null;
  keyChallenges: string | null;
  onboardingMode: OnboardingMode;
  kpiDictionary: StarterKpi[];
  detailedProfile?: DetailedOnboardingProfile | null;
  aiAnalysis?: EnrichedAiAnalysisDTO | null;
  status: string;
  updatedAt: string;
}

export interface DataSourceDTO {
  id: string;
  workspaceId: string;
  sourceType: "pdf" | "csv" | "xlsx" | "guided_form";
  fileName: string | null;
  mimeType: string | null;
  fileSizeBytes: number | null;
  periodLabel: string | null;
  status: string;
  createdAt: string;
}

export interface OnboardingPayload {
  draftWorkspaceId?: string | null;
  onboardingMode: OnboardingMode;
  businessName: string;
  industry: IndustryId;
  businessModel: BusinessModelId;
  currency: CurrencyCode;
  reportingCadence: ReportingCadence;
  teamSize: TeamSizeBand | null;
  monthlyRevenue: number | null;
  monthlyExpenses: number | null;
  targetMarginPct: number | null;
  primaryGoal: string | null;
  businessStory: string | null;
  keyChallenges: string | null;
  detailedProfile: DetailedOnboardingProfile;
}

export interface ValidationResult<T> {
  ok: true;
  data: T;
}

export interface ValidationFailure {
  ok: false;
  fieldErrors: Record<string, string>;
  message: string;
}

const VALID_INDUSTRIES = new Set<string>(INDUSTRY_OPTIONS.map((o) => o.id));
const VALID_MODELS = new Set<string>(BUSINESS_MODEL_OPTIONS.map((o) => o.id));
const VALID_CURRENCIES = new Set<string>(CURRENCY_OPTIONS.map((o) => o.code));
const VALID_CADENCES = new Set<string>(REPORTING_CADENCE_OPTIONS.map((o) => o.id));
const VALID_MODES = new Set<string>(["document", "guided", "hybrid"]);
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseOptionalMoney(raw: unknown): { value: number | null; error?: string } {
  if (raw === null || raw === undefined || raw === "") {
    return { value: null };
  }
  const num = typeof raw === "number" ? raw : Number(String(raw).replace(/[\s,]/g, ""));
  if (!Number.isFinite(num) || num < 0 || num > 1e15) {
    return { value: null, error: "Enter a valid non-negative number." };
  }
  return { value: Math.round(num * 100) / 100 };
}

function parseOptionalCount(raw: unknown): { value: number | null; error?: string } {
  if (raw === null || raw === undefined || raw === "") {
    return { value: null };
  }
  const num = typeof raw === "number" ? raw : Number(String(raw).replace(/[\s,]/g, ""));
  if (!Number.isFinite(num) || num < 0 || num > 1e9) {
    return { value: null, error: "Enter a valid non-negative whole number." };
  }
  return { value: Math.round(num) };
}

function parseOptionalPercent(raw: unknown): { value: number | null; error?: string } {
  if (raw === null || raw === undefined || raw === "") {
    return { value: null };
  }
  const num = typeof raw === "number" ? raw : Number(String(raw).trim());
  if (!Number.isFinite(num) || num < 0 || num > 100) {
    return { value: null, error: "Enter a percentage between 0% and 100%." };
  }
  return { value: Math.round(num * 100) / 100 };
}

function trimOptionalText(raw: unknown, maxLen: number): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

/**
 * Safely normalizes any stored `detailedProfile` JSONB from Postgres into a
 * strictly allowlisted `DetailedOnboardingProfile` (returns empty structure if absent).
 */
export function normalizeDetailedProfile(raw: unknown): DetailedOnboardingProfile {
  const empty = createEmptyDetailedProfile();
  if (!raw || typeof raw !== "object") return empty;
  const obj = raw as Record<string, unknown>;

  const nested =
    obj.detailedProfile && typeof obj.detailedProfile === "object"
      ? (obj.detailedProfile as Record<string, unknown>)
      : obj;

  const cashOnHand = parseOptionalMoney(nested.cashOnHand).value;
  const monthlyRevenueTarget = parseOptionalMoney(nested.monthlyRevenueTarget).value;
  const topProductName = trimOptionalText(nested.topProductName, 100);
  const topProductRevenue = parseOptionalMoney(nested.topProductRevenue).value;

  const rawCosts =
    nested.costBreakdown && typeof nested.costBreakdown === "object"
      ? (nested.costBreakdown as Record<string, unknown>)
      : {};
  const costBreakdown: OnboardingCostBreakdown = {
    cogs: parseOptionalMoney(rawCosts.cogs).value,
    payroll: parseOptionalMoney(rawCosts.payroll).value,
    marketing: parseOptionalMoney(rawCosts.marketing).value,
    operations: parseOptionalMoney(rawCosts.operations).value,
  };

  const rawPeriods = Array.isArray(nested.recentPeriods) ? nested.recentPeriods : [];
  const recentPeriods: OnboardingPeriodEntry[] = rawPeriods
    .slice(0, 6)
    .map((item): OnboardingPeriodEntry | null => {
      if (!item || typeof item !== "object") return null;
      const p = item as Record<string, unknown>;
      const periodLabel = trimOptionalText(p.periodLabel, 32);
      const revenue = parseOptionalMoney(p.revenue).value;
      const expenses = parseOptionalMoney(p.expenses).value;
      if (!periodLabel || (revenue === null && expenses === null)) return null;
      return { periodLabel, revenue, expenses };
    })
    .filter((item): item is OnboardingPeriodEntry => item !== null);

  const rawChannels = Array.isArray(nested.salesChannels) ? nested.salesChannels : [];
  const salesChannels: OnboardingSalesChannel[] = rawChannels
    .slice(0, 6)
    .map((item): OnboardingSalesChannel | null => {
      if (!item || typeof item !== "object") return null;
      const c = item as Record<string, unknown>;
      const name = trimOptionalText(c.name, 60);
      const monthlyRevenue = parseOptionalMoney(c.monthlyRevenue).value;
      if (!name || monthlyRevenue === null || monthlyRevenue <= 0) return null;
      return { name, monthlyRevenue };
    })
    .filter((item): item is OnboardingSalesChannel => item !== null);

  const rawCustomers =
    nested.customerMetrics && typeof nested.customerMetrics === "object"
      ? (nested.customerMetrics as Record<string, unknown>)
      : {};
  const customerMetrics: OnboardingCustomerMetrics = {
    activeCustomers: parseOptionalCount(rawCustomers.activeCustomers).value,
    newCustomersMonthly: parseOptionalCount(rawCustomers.newCustomersMonthly).value,
    monthlyOrders: parseOptionalCount(rawCustomers.monthlyOrders).value,
    avgOrderValue: parseOptionalMoney(rawCustomers.avgOrderValue).value,
    repeatCustomerPct: parseOptionalPercent(rawCustomers.repeatCustomerPct).value,
  };

  const rawOverrides =
    nested.metricOverrides && typeof nested.metricOverrides === "object"
      ? (nested.metricOverrides as Record<string, unknown>)
      : {};

  const manualValues: Record<string, ManualMetricOverrideDTO> = {};
  if (rawOverrides.manualValues && typeof rawOverrides.manualValues === "object") {
    for (const [k, v] of Object.entries(rawOverrides.manualValues as Record<string, unknown>)) {
      if (!v || typeof v !== "object") continue;
      const entry = v as Record<string, unknown>;
      const num = typeof entry.value === "number" ? entry.value : Number(entry.value);
      const safeKey = k.trim().toLowerCase().slice(0, 64);
      if (!safeKey || !Number.isFinite(num)) continue;
      manualValues[safeKey] = {
        value: Math.round(num * 100) / 100,
        periodLabel: trimOptionalText(entry.periodLabel, 48),
        updatedAt: trimOptionalText(entry.updatedAt, 48) ?? "",
        note: trimOptionalText(entry.note, 180),
      };
    }
  }

  const mappedUnmappedItems: Record<string, UserMappedMetricDTO> = {};
  if (rawOverrides.mappedUnmappedItems && typeof rawOverrides.mappedUnmappedItems === "object") {
    for (const [k, v] of Object.entries(
      rawOverrides.mappedUnmappedItems as Record<string, unknown>
    )) {
      if (!v || typeof v !== "object") continue;
      const entry = v as Record<string, unknown>;
      const num = typeof entry.value === "number" ? entry.value : Number(entry.value);
      const safeKey = k.trim().toLowerCase().slice(0, 64);
      const unmappedId = trimOptionalText(entry.unmappedId, 64);
      const originalLabel = trimOptionalText(entry.originalLabel, 120);
      if (!safeKey || !unmappedId || !originalLabel || !Number.isFinite(num)) continue;
      mappedUnmappedItems[safeKey] = {
        unmappedId,
        originalLabel,
        value: Math.round(num * 100) / 100,
        rawValue: trimOptionalText(entry.rawValue, 64) ?? String(num),
        sourceReference: trimOptionalText(entry.sourceReference, 160) ?? "Uploaded document",
        evidenceQuote: trimOptionalText(entry.evidenceQuote, 280),
        pageNumber:
          typeof entry.pageNumber === "number" && Number.isInteger(entry.pageNumber) && entry.pageNumber >= 1
            ? entry.pageNumber
            : null,
        periodColumn: trimOptionalText(entry.periodColumn, 64),
        updatedAt: trimOptionalText(entry.updatedAt, 48) ?? "",
      };
    }
  }

  const resolvedConflicts: Record<string, ResolvedConflictOverrideDTO> = {};
  if (rawOverrides.resolvedConflicts && typeof rawOverrides.resolvedConflicts === "object") {
    for (const [k, v] of Object.entries(
      rawOverrides.resolvedConflicts as Record<string, unknown>
    )) {
      if (!v || typeof v !== "object") continue;
      const entry = v as Record<string, unknown>;
      const num = typeof entry.value === "number" ? entry.value : Number(entry.value);
      const safeKey = k.trim().toLowerCase().slice(0, 64);
      if (!safeKey || !Number.isFinite(num)) continue;
      resolvedConflicts[safeKey] = {
        value: Math.round(num * 100) / 100,
        sourceReference: trimOptionalText(entry.sourceReference, 160) ?? "Selected source",
        evidenceQuote: trimOptionalText(entry.evidenceQuote, 280),
        pageNumber:
          typeof entry.pageNumber === "number" && Number.isInteger(entry.pageNumber) && entry.pageNumber >= 1
            ? entry.pageNumber
            : null,
        periodColumn: trimOptionalText(entry.periodColumn, 64),
        updatedAt: trimOptionalText(entry.updatedAt, 48) ?? "",
      };
    }
  }

  return {
    cashOnHand,
    monthlyRevenueTarget,
    topProductName,
    topProductRevenue,
    costBreakdown,
    recentPeriods,
    salesChannels,
    customerMetrics,
    metricOverrides: {
      manualValues,
      mappedUnmappedItems,
      resolvedConflicts,
    },
  };
}

export function hasDetailedProfileData(profile: DetailedOnboardingProfile | null | undefined): boolean {
  if (!profile) return false;
  const ov = profile.metricOverrides;
  const hasOverrides = Boolean(
    ov &&
      (Object.keys(ov.manualValues ?? {}).length > 0 ||
        Object.keys(ov.mappedUnmappedItems ?? {}).length > 0 ||
        Object.keys(ov.resolvedConflicts ?? {}).length > 0)
  );
  return Boolean(
    hasOverrides ||
      profile.cashOnHand !== null ||
      profile.monthlyRevenueTarget !== null ||
      profile.topProductName ||
      profile.topProductRevenue !== null ||
      profile.costBreakdown.cogs !== null ||
      profile.costBreakdown.payroll !== null ||
      profile.costBreakdown.marketing !== null ||
      profile.costBreakdown.operations !== null ||
      profile.recentPeriods.length > 0 ||
      profile.salesChannels.length > 0 ||
      profile.customerMetrics.activeCustomers !== null ||
      profile.customerMetrics.newCustomersMonthly !== null ||
      profile.customerMetrics.monthlyOrders !== null ||
      profile.customerMetrics.avgOrderValue !== null ||
      profile.customerMetrics.repeatCustomerPct !== null
  );
}

export function hasAnyGuidedWorkspaceInput(input: {
  monthlyRevenue: number | null;
  monthlyExpenses: number | null;
  targetMarginPct: number | null;
  primaryGoal: string | null;
  businessStory: string | null;
  keyChallenges: string | null;
  detailedProfile: DetailedOnboardingProfile | null | undefined;
}): boolean {
  return Boolean(
    input.businessStory ||
      input.keyChallenges ||
      input.primaryGoal ||
      input.monthlyRevenue !== null ||
      input.monthlyExpenses !== null ||
      input.targetMarginPct !== null ||
      hasDetailedProfileData(input.detailedProfile)
  );
}

export function validateOnboardingPayload(
  raw: unknown,
  options?: {
    hasUploadedDocuments?: boolean;
    isExistingWorkspace?: boolean;
  }
): ValidationResult<OnboardingPayload> | ValidationFailure {
  if (!raw || typeof raw !== "object") {
    return {
      ok: false,
      fieldErrors: {},
      message: "Invalid request payload.",
    };
  }

  const input = raw as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const onboardingModeRaw = typeof input.onboardingMode === "string" ? input.onboardingMode : "guided";
  const onboardingMode: OnboardingMode = VALID_MODES.has(onboardingModeRaw)
    ? (onboardingModeRaw as OnboardingMode)
    : "guided";

  const businessName = typeof input.businessName === "string" ? input.businessName.trim() : "";
  if (businessName.length < 2) {
    fieldErrors.businessName = "Write your business name (at least 2 characters).";
  } else if (businessName.length > 120) {
    fieldErrors.businessName = "Business name must be 120 characters or fewer.";
  }

  const industryRaw = typeof input.industry === "string" ? input.industry : "";
  if (!VALID_INDUSTRIES.has(industryRaw)) {
    fieldErrors.industry = "Select the industry that best matches your business.";
  }

  const businessModelRaw = typeof input.businessModel === "string" ? input.businessModel : "b2c";
  const businessModel: BusinessModelId = VALID_MODELS.has(businessModelRaw)
    ? (businessModelRaw as BusinessModelId)
    : "b2c";

  const currencyRaw = typeof input.currency === "string" ? input.currency : "IDR";
  const currency: CurrencyCode = VALID_CURRENCIES.has(currencyRaw)
    ? (currencyRaw as CurrencyCode)
    : "IDR";

  const cadenceRaw = typeof input.reportingCadence === "string" ? input.reportingCadence : "monthly";
  const reportingCadence: ReportingCadence = VALID_CADENCES.has(cadenceRaw)
    ? (cadenceRaw as ReportingCadence)
    : "monthly";

  const teamSize: TeamSizeBand | null = trimOptionalText(input.teamSize, 40);

  const rev = parseOptionalMoney(input.monthlyRevenue);
  if (rev.error) fieldErrors.monthlyRevenue = rev.error;

  const exp = parseOptionalMoney(input.monthlyExpenses);
  if (exp.error) fieldErrors.monthlyExpenses = exp.error;

  const margin = parseOptionalPercent(input.targetMarginPct);
  if (margin.error) fieldErrors.targetMarginPct = margin.error;

  const primaryGoal = trimOptionalText(input.primaryGoal, 240);
  const businessStory = trimOptionalText(input.businessStory, 4000);
  const keyChallenges = trimOptionalText(input.keyChallenges, 1500);

  // Strict schema-first validation for expanded detailedProfile fields
  const rawDetailed =
    input.detailedProfile && typeof input.detailedProfile === "object"
      ? (input.detailedProfile as Record<string, unknown>)
      : {};

  const cashOnHand = parseOptionalMoney(rawDetailed.cashOnHand);
  if (cashOnHand.error) fieldErrors["detailedProfile.cashOnHand"] = cashOnHand.error;

  const monthlyRevenueTarget = parseOptionalMoney(rawDetailed.monthlyRevenueTarget);
  if (monthlyRevenueTarget.error) {
    fieldErrors["detailedProfile.monthlyRevenueTarget"] = monthlyRevenueTarget.error;
  }

  const topProductName = trimOptionalText(rawDetailed.topProductName, 100);
  const topProductRevenue = parseOptionalMoney(rawDetailed.topProductRevenue);
  if (topProductRevenue.error) {
    fieldErrors["detailedProfile.topProductRevenue"] = topProductRevenue.error;
  }

  const rawCosts =
    rawDetailed.costBreakdown && typeof rawDetailed.costBreakdown === "object"
      ? (rawDetailed.costBreakdown as Record<string, unknown>)
      : {};
  const cogs = parseOptionalMoney(rawCosts.cogs);
  if (cogs.error) fieldErrors["detailedProfile.costBreakdown.cogs"] = cogs.error;
  const payroll = parseOptionalMoney(rawCosts.payroll);
  if (payroll.error) fieldErrors["detailedProfile.costBreakdown.payroll"] = payroll.error;
  const marketing = parseOptionalMoney(rawCosts.marketing);
  if (marketing.error) fieldErrors["detailedProfile.costBreakdown.marketing"] = marketing.error;
  const operations = parseOptionalMoney(rawCosts.operations);
  if (operations.error) fieldErrors["detailedProfile.costBreakdown.operations"] = operations.error;

  const rawPeriods = Array.isArray(rawDetailed.recentPeriods)
    ? rawDetailed.recentPeriods.slice(0, 6)
    : [];
  const recentPeriods: OnboardingPeriodEntry[] = [];
  rawPeriods.forEach((entry, idx) => {
    if (!entry || typeof entry !== "object") return;
    const p = entry as Record<string, unknown>;
    const periodLabel = trimOptionalText(p.periodLabel, 32);
    const pRev = parseOptionalMoney(p.revenue);
    const pExp = parseOptionalMoney(p.expenses);
    if (pRev.error) fieldErrors[`detailedProfile.recentPeriods.${idx}.revenue`] = pRev.error;
    if (pExp.error) fieldErrors[`detailedProfile.recentPeriods.${idx}.expenses`] = pExp.error;
    if (pRev.value === null && pExp.value === null) return;
    if (!periodLabel) {
      fieldErrors[`detailedProfile.recentPeriods.${idx}.periodLabel`] =
        "Add a month or period label (e.g. Oct, Nov, Dec).";
      return;
    }
    recentPeriods.push({
      periodLabel,
      revenue: pRev.value,
      expenses: pExp.value,
    });
  });

  const rawChannels = Array.isArray(rawDetailed.salesChannels)
    ? rawDetailed.salesChannels.slice(0, 6)
    : [];
  const salesChannels: OnboardingSalesChannel[] = [];
  rawChannels.forEach((entry, idx) => {
    if (!entry || typeof entry !== "object") return;
    const c = entry as Record<string, unknown>;
    const name = trimOptionalText(c.name, 60);
    const cRev = parseOptionalMoney(c.monthlyRevenue);
    if (cRev.error) {
      fieldErrors[`detailedProfile.salesChannels.${idx}.monthlyRevenue`] = cRev.error;
    }
    if (!name && cRev.value === null) return;
    if (cRev.value !== null && cRev.value > 0 && !name) {
      fieldErrors[`detailedProfile.salesChannels.${idx}.name`] =
        "Enter the channel name (e.g. Storefront, Shopee, B2B).";
      return;
    }
    if (name && cRev.value !== null && cRev.value > 0) {
      salesChannels.push({ name, monthlyRevenue: cRev.value });
    }
  });

  const rawCustomers =
    rawDetailed.customerMetrics && typeof rawDetailed.customerMetrics === "object"
      ? (rawDetailed.customerMetrics as Record<string, unknown>)
      : {};
  const activeCustomers = parseOptionalCount(rawCustomers.activeCustomers);
  if (activeCustomers.error) {
    fieldErrors["detailedProfile.customerMetrics.activeCustomers"] = activeCustomers.error;
  }
  const newCustomersMonthly = parseOptionalCount(rawCustomers.newCustomersMonthly);
  if (newCustomersMonthly.error) {
    fieldErrors["detailedProfile.customerMetrics.newCustomersMonthly"] =
      newCustomersMonthly.error;
  }
  const monthlyOrders = parseOptionalCount(rawCustomers.monthlyOrders);
  if (monthlyOrders.error) {
    fieldErrors["detailedProfile.customerMetrics.monthlyOrders"] = monthlyOrders.error;
  }
  const avgOrderValue = parseOptionalMoney(rawCustomers.avgOrderValue);
  if (avgOrderValue.error) {
    fieldErrors["detailedProfile.customerMetrics.avgOrderValue"] = avgOrderValue.error;
  }
  const repeatCustomerPct = parseOptionalPercent(rawCustomers.repeatCustomerPct);
  if (repeatCustomerPct.error) {
    fieldErrors["detailedProfile.customerMetrics.repeatCustomerPct"] =
      repeatCustomerPct.error;
  }

  const detailedProfile: DetailedOnboardingProfile = {
    cashOnHand: cashOnHand.value,
    monthlyRevenueTarget: monthlyRevenueTarget.value,
    topProductName,
    topProductRevenue: topProductRevenue.value,
    costBreakdown: {
      cogs: cogs.value,
      payroll: payroll.value,
      marketing: marketing.value,
      operations: operations.value,
    },
    recentPeriods,
    salesChannels,
    customerMetrics: {
      activeCustomers: activeCustomers.value,
      newCustomersMonthly: newCustomersMonthly.value,
      monthlyOrders: monthlyOrders.value,
      avgOrderValue: avgOrderValue.value,
      repeatCustomerPct: repeatCustomerPct.value,
    },
  };

  let draftWorkspaceId: string | null = null;
  if (typeof input.draftWorkspaceId === "string" && input.draftWorkspaceId.trim()) {
    if (!UUID_REGEX.test(input.draftWorkspaceId.trim())) {
      fieldErrors.draftWorkspaceId = "Invalid workspace reference.";
    } else {
      draftWorkspaceId = input.draftWorkspaceId.trim();
    }
  }

  const hasGuidedInput = hasAnyGuidedWorkspaceInput({
    monthlyRevenue: rev.value,
    monthlyExpenses: exp.value,
    targetMarginPct: margin.value,
    primaryGoal,
    businessStory,
    keyChallenges,
    detailedProfile,
  });

  if (onboardingMode === "document" && !options?.hasUploadedDocuments) {
    fieldErrors.documents = "Upload at least one PDF, CSV, or Excel file, or switch to the guided form.";
  }

  if (
    onboardingMode === "guided" &&
    !hasGuidedInput &&
    !options?.hasUploadedDocuments &&
    !options?.isExistingWorkspace &&
    !draftWorkspaceId
  ) {
    fieldErrors.businessStory =
      "Share a short overview of your business, or add your monthly numbers so Jovix can tailor your dashboard.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      fieldErrors,
      message: "Please review the highlighted fields before continuing.",
    };
  }

  return {
    ok: true,
    data: {
      draftWorkspaceId,
      onboardingMode,
      businessName,
      industry: industryRaw as IndustryId,
      businessModel,
      currency,
      reportingCadence,
      teamSize,
      monthlyRevenue: rev.value,
      monthlyExpenses: exp.value,
      targetMarginPct: margin.value,
      primaryGoal,
      businessStory,
      keyChallenges,
      detailedProfile,
    },
  };
}

/**
 * Validates and normalizes post-auth internal redirect targets.
 * Blocks protocol-relative URLs, backslashes (`/\evil.com`), ASCII control characters,
 * external origins, and `/sign-in` or `/sign-up` redirect loops.
 */
export function sanitizeRedirectPath(
  target: string | null | undefined,
  fallback = "/onboarding"
): string {
  if (typeof target !== "string") return fallback;
  const trimmed = target.trim();
  if (!trimmed || !trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  if (
    trimmed.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(trimmed) ||
    trimmed.includes("://")
  ) {
    return fallback;
  }
  try {
    const parsed = new URL(trimmed, "http://jovix.local");
    if (parsed.origin !== "http://jovix.local") {
      return fallback;
    }
    const pathname = parsed.pathname;
    if (
      !pathname.startsWith("/") ||
      pathname.startsWith("//") ||
      pathname.includes("\\") ||
      /[\u0000-\u001F\u007F]/.test(pathname)
    ) {
      return fallback;
    }
    const pathLower = pathname.toLowerCase();
    if (
      pathLower === "/sign-in" ||
      pathLower.startsWith("/sign-in/") ||
      pathLower === "/sign-up" ||
      pathLower.startsWith("/sign-up/")
    ) {
      return fallback;
    }
    return `${pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
