import type { EnrichedAiAnalysisDTO } from "./ai-types";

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

export type TeamSizeBand = "solo" | "2-10" | "11-50" | "51-200" | "200+";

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
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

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
const VALID_TEAM_SIZES = new Set<string>(TEAM_SIZE_OPTIONS.map((o) => o.id));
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

function parseOptionalPercent(raw: unknown): { value: number | null; error?: string } {
  if (raw === null || raw === undefined || raw === "") {
    return { value: null };
  }
  const num = typeof raw === "number" ? raw : Number(String(raw).trim());
  if (!Number.isFinite(num) || num < 0 || num > 100) {
    return { value: null, error: "Target margin must be between 0% and 100%." };
  }
  return { value: Math.round(num * 100) / 100 };
}

function trimOptionalText(raw: unknown, maxLen: number): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

export function validateOnboardingPayload(
  raw: unknown,
  options?: { hasUploadedDocuments?: boolean }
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

  const teamSizeRaw = typeof input.teamSize === "string" ? input.teamSize : null;
  const teamSize: TeamSizeBand | null =
    teamSizeRaw && VALID_TEAM_SIZES.has(teamSizeRaw) ? (teamSizeRaw as TeamSizeBand) : null;

  const rev = parseOptionalMoney(input.monthlyRevenue);
  if (rev.error) fieldErrors.monthlyRevenue = rev.error;

  const exp = parseOptionalMoney(input.monthlyExpenses);
  if (exp.error) fieldErrors.monthlyExpenses = exp.error;

  const margin = parseOptionalPercent(input.targetMarginPct);
  if (margin.error) fieldErrors.targetMarginPct = margin.error;

  const primaryGoal = trimOptionalText(input.primaryGoal, 240);
  const businessStory = trimOptionalText(input.businessStory, 4000);
  const keyChallenges = trimOptionalText(input.keyChallenges, 1500);

  let draftWorkspaceId: string | null = null;
  if (typeof input.draftWorkspaceId === "string" && input.draftWorkspaceId.trim()) {
    if (!UUID_REGEX.test(input.draftWorkspaceId.trim())) {
      fieldErrors.draftWorkspaceId = "Invalid workspace reference.";
    } else {
      draftWorkspaceId = input.draftWorkspaceId.trim();
    }
  }

  if (onboardingMode === "document" && !options?.hasUploadedDocuments) {
    fieldErrors.documents = "Upload at least one PDF, CSV, or Excel file, or switch to the guided form.";
  }

  if (onboardingMode === "guided" && !businessStory && rev.value === null && !primaryGoal) {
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
    },
  };
}
