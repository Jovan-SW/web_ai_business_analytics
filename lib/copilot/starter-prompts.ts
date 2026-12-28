import {
  formatMoneyShort,
  formatPercent,
  type DerivedDashboardData,
} from "@/lib/dashboard/derive-dashboard";
import type { StarterPromptDTO } from "./types";

function clampLabel(text: string, maxLen = 28): string {
  const cleaned = text.trim().replace(/\s+/g, " ");
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

/**
 * Generates 4 deeply personalized, zero-LLM Suggested Prompts tailored strictly
 * to the authenticated user's active Workspace (industry, margins, top cost category,
 * top product, period history, cash runway, warnings, locked KPIs, and goals).
 */
export function buildPersonalizedStarterPrompts(
  derived: DerivedDashboardData
): StarterPromptDTO[] {
  const prompts: StarterPromptDTO[] = [];
  const biz = derived.businessName;
  const ind = derived.industryLabel;
  const cur = derived.currency;

  // 1. Primary Strategic Growth / Margin Gap / Top Product Prompt
  if (
    derived.netMarginPct !== null &&
    derived.targetMarginPct !== null &&
    derived.marginGapPct !== null &&
    derived.marginGapPct < -0.5
  ) {
    prompts.push({
      id: "margin-gap",
      label: `Reach ${derived.targetMarginPct.toFixed(0)}% Margin`,
      iconKey: "target",
      prompt: `${biz}'s net margin is currently ${formatPercent(derived.netMarginPct)}, below the ${formatPercent(derived.targetMarginPct)} target. What are the most realistic strategies to close this gap in ${ind}?`,
    });
  } else if (derived.cashAndTarget.topProductName) {
    const product = derived.cashAndTarget.topProductName;
    prompts.push({
      id: "top-product",
      label: clampLabel(`Scale ${product}`),
      iconKey: "product",
      prompt: `${biz}'s top product is "${product}". How can I grow its margin contribution and repeat orders while keeping my ${ind} business diversified?`,
    });
  } else if (derived.primaryGoal) {
    prompts.push({
      id: "primary-goal",
      label: clampLabel(`${biz} Growth Plan`),
      iconKey: "profit",
      prompt: `${biz}'s primary goal is "${derived.primaryGoal.slice(0, 120)}". Build a 30–90 day action plan grounded in my dashboard numbers to achieve it.`,
    });
  } else {
    prompts.push({
      id: "profit-strategy",
      label: clampLabel(`${ind} Strategy`),
      iconKey: "profit",
      prompt: `What highest-impact strategy should I execute next month to grow ${biz}'s profitability (${ind}) based on my verified figures?`,
    });
  }

  // 2. Deterministic Forecast / Trend Prediction Prompt
  if (derived.periodSeries.length >= 2) {
    prompts.push({
      id: "forecast-trend",
      label: `${derived.periodSeries.length}-Period Forecast`,
      iconKey: "forecast",
      prompt: `Based on ${biz}'s last ${derived.periodSeries.length} periods (${cur}), is revenue trending up or down over the next 3 months? Build Conservative, Baseline, and Optimistic projections.`,
    });
  } else if (derived.monthlyRevenue !== null) {
    prompts.push({
      id: "forecast-baseline",
      label: "3-Month Forecast",
      iconKey: "forecast",
      prompt: `Starting from a revenue baseline of ${formatMoneyShort(derived.monthlyRevenue, cur)}, what is ${biz}'s 3-month revenue and profit forecast, and what are the key risk factors?`,
    });
  } else {
    prompts.push({
      id: "forecast-readiness",
      label: "Forecast & Targets",
      iconKey: "forecast",
      prompt: `For a ${ind} business like ${biz}, which KPIs best predict whether the next 3 months will trend up or down, and what data should I add first?`,
    });
  }

  // 3. Cost Structure / Top Expense / Channel Efficiency Prompt
  if (derived.expenseBreakdown.length > 0) {
    const sorted = [...derived.expenseBreakdown].sort((a, b) => b.amount - a.amount);
    const biggest = sorted[0];
    prompts.push({
      id: "expense-audit",
      label: clampLabel(`Optimize ${biggest.category}`),
      iconKey: "margin",
      prompt: `${biz}'s largest expense is ${biggest.category} (${formatMoneyShort(biggest.amount, cur)}). Simulate the impact of a 10% efficiency improvement here on my net profit and margin.`,
    });
  } else if (derived.salesChannelStreams.length >= 2) {
    const topChannel = [...derived.salesChannelStreams].sort(
      (a, b) => b.value - a.value
    )[0];
    prompts.push({
      id: "channel-mix",
      label: clampLabel(`${topChannel.name} Mix`),
      iconKey: "margin",
      prompt: `${biz}'s primary sales channel is ${topChannel.name} (${topChannel.sharePct.toFixed(0)}%). Is this channel concentration healthy, and how should I optimize my sales channel mix?`,
    });
  } else if (derived.monthlyExpenses !== null && derived.monthlyRevenue !== null) {
    prompts.push({
      id: "cost-ratio",
      label: "10% Efficiency Sim",
      iconKey: "margin",
      prompt: `Evaluate ${biz}'s expense ratio (${derived.expenseRatioPct !== null ? formatPercent(derived.expenseRatioPct) : "verified"}) and simulate how a 10% cost reduction impacts net margin.`,
    });
  } else {
    prompts.push({
      id: "audit-structure",
      label: "Cost Structure Audit",
      iconKey: "margin",
      prompt: `Help me audit the most critical cost drivers for a ${derived.businessModel.toUpperCase()} model in ${ind} so ${biz} can maintain healthier margins.`,
    });
  }

  // 4. Risk, Cash Runway, Warnings, Locked Metrics, or Key Challenges Prompt
  if (derived.verificationWarnings.length > 0) {
    const warn = derived.verificationWarnings[0];
    prompts.push({
      id: "warning-review",
      label: "Review Risk Alerts",
      iconKey: "risk",
      prompt: `${biz}'s dashboard flagged "${warn.title}". Explain how this affects my business decisions and which corrective steps I should prioritize.`,
    });
  } else if (derived.cashAndTarget.runwayMonths !== null) {
    prompts.push({
      id: "cash-runway",
      label: `${derived.cashAndTarget.runwayMonths.toFixed(1)} Mo Runway`,
      iconKey: "risk",
      prompt: `Given ${biz}'s current cash position (estimated ${derived.cashAndTarget.runwayMonths.toFixed(1)} months of runway), what cashflow risks should I prepare for this quarter?`,
    });
  } else if (derived.keyChallenges) {
    prompts.push({
      id: "key-challenges",
      label: "Solve Top Challenge",
      iconKey: "risk",
      prompt: `${biz}'s top challenge right now: "${derived.keyChallenges.slice(0, 140)}". What concrete actions should I take this week based on my data?`,
    });
  } else if (derived.lockedMetrics.length > 0) {
    const locked = derived.lockedMetrics[0];
    prompts.push({
      id: "unlock-kpi",
      label: clampLabel(`Unlock ${locked.label}`),
      iconKey: "unlock",
      prompt: `Why does "${locked.label}" matter for a ${ind} business like ${biz}, and what data do I need to add to unlock full analysis?`,
    });
  } else {
    prompts.push({
      id: "risk-opportunity",
      label: "Risks & Opportunities",
      iconKey: "risk",
      prompt: `Summarize the 3 biggest business risks and 3 most realistic growth opportunities for ${biz} (${ind}) right now.`,
    });
  }

  return prompts.slice(0, 4);
}
