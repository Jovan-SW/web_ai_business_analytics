import type { WorkspaceMetricOverrides } from "./ai-types";
import type { DetailedOnboardingProfile } from "./schema";

/**
 * Canonical metric values the user typed during Onboarding (the Onboarding Baseline).
 * `null` means the field was left empty.
 */
export type OnboardingBaselineValues = Record<string, number | null>;

export function extractOnboardingBaselineValues(input: {
  monthlyRevenue: number | null;
  monthlyExpenses: number | null;
  detailedProfile: DetailedOnboardingProfile;
}): OnboardingBaselineValues {
  const p = input.detailedProfile;
  const cm = p.customerMetrics;
  return {
    revenue: input.monthlyRevenue,
    total_expenses: input.monthlyExpenses,
    cogs: p.costBreakdown.cogs,
    payroll_expense: p.costBreakdown.payroll,
    marketing_expense: p.costBreakdown.marketing,
    cash_on_hand: p.cashOnHand,
    revenue_target: p.monthlyRevenueTarget,
    active_customers: cm.activeCustomers,
    new_customers: cm.newCustomersMonthly,
    orders_count: cm.monthlyOrders,
    avg_order_value: cm.avgOrderValue,
    repeat_customer_pct: cm.repeatCustomerPct,
  };
}

/**
 * When the user edits an Onboarding field to a NEW non-null value, any older
 * Metric Override on the same canonical key would silently shadow it on the
 * dashboard. Drop those stale overrides so the freshly entered value wins.
 * Clearing a field (next = null) or leaving it unchanged keeps overrides intact.
 */
export function pruneShadowedMetricOverrides(
  overrides: WorkspaceMetricOverrides,
  prevBaseline: OnboardingBaselineValues,
  nextBaseline: OnboardingBaselineValues
): WorkspaceMetricOverrides {
  const manualValues = { ...(overrides.manualValues ?? {}) };
  const mappedUnmappedItems = { ...(overrides.mappedUnmappedItems ?? {}) };
  const resolvedConflicts = { ...(overrides.resolvedConflicts ?? {}) };

  for (const [key, nextVal] of Object.entries(nextBaseline)) {
    const prevVal = prevBaseline[key] ?? null;
    if (nextVal === null || nextVal === prevVal) continue;
    delete manualValues[key];
    delete mappedUnmappedItems[key];
    delete resolvedConflicts[key];
  }

  return { manualValues, mappedUnmappedItems, resolvedConflicts };
}
