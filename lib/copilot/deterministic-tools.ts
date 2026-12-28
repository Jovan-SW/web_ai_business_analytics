import type {
  ChatScenarioCardDTO,
  CopilotWorkspaceDigestPayload,
} from "./types";

function round2(value: number | null | undefined): number | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  return Math.round(value * 100) / 100;
}

export function forecastBusinessTrendTS(
  digest: CopilotWorkspaceDigestPayload,
  monthsAhead = 3
): {
  status: "ok" | "insufficient_data";
  reason?: string;
  currency?: string;
  horizon_periods?: number;
  basis?: string;
  trend_direction?: string;
  historical_revenue_growth_pct_per_period?: number | null;
  scenarios: ChatScenarioCardDTO[];
} {
  const horizon = Math.max(1, Math.min(Math.round(monthsAhead || 3), 12));
  const series = digest.period_series.filter(
    (p) => p.revenue !== null && p.revenue >= 0
  );

  const baseRev =
    digest.monthly_revenue ?? (series.length > 0 ? series[series.length - 1].revenue : null);
  const baseExp =
    digest.monthly_expenses ?? (series.length > 0 ? series[series.length - 1].expenses : null);

  if (baseRev === null) {
    return {
      status: "insufficient_data",
      reason:
        "No verified revenue figures are available in this workspace yet to calculate a quantitative projection.",
      scenarios: [],
    };
  }

  let basis = "single_period_baseline";
  let revGrowth = 0;
  let expGrowth = 0;

  if (series.length >= 2) {
    const revDeltas: number[] = [];
    const expDeltas: number[] = [];
    for (let i = 1; i < series.length; i++) {
      const prev = series[i - 1];
      const curr = series[i];
      if (prev.revenue && prev.revenue > 0 && curr.revenue !== null) {
        revDeltas.push(Math.max(-0.35, Math.min(0.45, (curr.revenue - prev.revenue) / prev.revenue)));
      }
      if (prev.expenses && prev.expenses > 0 && curr.expenses !== null) {
        expDeltas.push(Math.max(-0.3, Math.min(0.4, (curr.expenses - prev.expenses) / prev.expenses)));
      }
    }
    if (revDeltas.length > 0) {
      let wSum = 0;
      let totalW = 0;
      revDeltas.forEach((d, idx) => {
        const w = idx + 1;
        wSum += d * w;
        totalW += w;
      });
      revGrowth = Math.max(-0.2, Math.min(0.25, wSum / totalW));
      basis = `historical_${series.length}_periods`;
    }
    if (expDeltas.length > 0) {
      let wSum = 0;
      let totalW = 0;
      expDeltas.forEach((d, idx) => {
        const w = idx + 1;
        wSum += d * w;
        totalW += w;
      });
      expGrowth = Math.max(-0.15, Math.min(0.25, wSum / totalW));
    }
  }

  const specs: Array<[string, number, number, string]> =
    basis === "single_period_baseline"
      ? [
          ["Conservative", -0.04, 0.02, "Assumes -4%/period demand pressure and +2%/period cost inflation."],
          ["Baseline", 0, 0, "Maintains current verified run-rate (requires >=2 periods for historical trend)."],
          ["Optimistic", 0.06, -0.015, "Assumes +6%/period growth with -1.5%/period cost efficiency."],
        ]
      : [
          [
            "Conservative",
            Math.max(-0.22, revGrowth - 0.04),
            Math.min(0.25, expGrowth + 0.02),
            `Deceleration of -4 percentage points below historical trend (${(revGrowth * 100).toFixed(1)}%/period).`,
          ],
          [
            "Baseline",
            revGrowth,
            expGrowth,
            `Continuation of the weighted average trend across the last ${series.length} periods (${(revGrowth * 100).toFixed(1)}%/period).`,
          ],
          [
            "Optimistic",
            Math.min(0.3, revGrowth + 0.045),
            Math.max(-0.15, expGrowth - 0.015),
            "Acceleration of +4.5 percentage points above historical trend with cost discipline.",
          ],
        ];

  const scenarios: ChatScenarioCardDTO[] = specs.map(([name, rRate, eRate, assumption]) => {
    const projRev = baseRev * Math.pow(1 + rRate, horizon);
    const projExp = baseExp !== null ? baseExp * Math.pow(1 + eRate, horizon) : null;
    const projProfit = projExp !== null ? projRev - projExp : null;
    const projMargin = projProfit !== null && projRev > 0 ? (projProfit / projRev) * 100 : null;
    return {
      name,
      horizon_label: `+${horizon} ${horizon === 1 ? "period" : "periods"}`,
      projected_revenue: round2(projRev),
      projected_expenses: round2(projExp),
      projected_profit: round2(projProfit),
      projected_margin_pct: round2(projMargin),
      assumption,
    };
  });

  const trendDirection =
    revGrowth >= 0.02 ? "up" : revGrowth <= -0.02 ? "down" : "stable";

  return {
    status: "ok",
    currency: digest.currency,
    horizon_periods: horizon,
    basis,
    trend_direction: trendDirection,
    historical_revenue_growth_pct_per_period: round2(revGrowth * 100),
    scenarios,
  };
}

export function runWhatIfSimulationTS(
  digest: CopilotWorkspaceDigestPayload,
  revenueChangePct = 0,
  expenseChangePct = 0,
  targetCategory?: string | null
): Record<string, unknown> {
  const baseRev = digest.monthly_revenue;
  const baseExp = digest.monthly_expenses;
  if (baseRev === null || baseExp === null) {
    return {
      status: "insufficient_data",
      reason: "What-if simulation requires verified revenue and expense figures.",
    };
  }

  const revPct = Math.max(-80, Math.min(200, Number(revenueChangePct) || 0));
  const expPct = Math.max(-80, Math.min(200, Number(expenseChangePct) || 0));
  const simRev = baseRev * (1 + revPct / 100);

  let simExp = Math.max(0, baseExp * (1 + expPct / 100));
  let matchedCategory: string | null = null;
  let categorySavings: number | null = null;

  if (targetCategory && digest.expense_breakdown.length > 0) {
    const needle = targetCategory.trim().toLowerCase();
    const match = digest.expense_breakdown.find((item) =>
      item.category.toLowerCase().includes(needle)
    );
    if (match) {
      matchedCategory = match.category;
      const categoryDelta = match.amount * (expPct / 100);
      categorySavings = -categoryDelta;
      simExp = Math.max(0, baseExp + categoryDelta);
    }
  }

  const baseProfit = baseRev - baseExp;
  const simProfit = simRev - simExp;
  const baseMargin = baseRev > 0 ? (baseProfit / baseRev) * 100 : 0;
  const simMargin = simRev > 0 ? (simProfit / simRev) * 100 : 0;

  let newRunway: number | null = null;
  if (digest.cash_on_hand !== null && digest.cash_on_hand > 0) {
    if (simProfit < 0) {
      newRunway = digest.cash_on_hand / Math.abs(simProfit);
    } else if (simExp > 0) {
      newRunway = digest.cash_on_hand / simExp;
    }
  }

  const scenario: ChatScenarioCardDTO = {
    name: `What-If (${matchedCategory ?? "Total"} ${expPct >= 0 ? "+" : ""}${expPct.toFixed(1)}% cost, ${revPct >= 0 ? "+" : ""}${revPct.toFixed(1)}% revenue)`,
    horizon_label: "Per period",
    projected_revenue: round2(simRev),
    projected_expenses: round2(simExp),
    projected_profit: round2(simProfit),
    projected_margin_pct: round2(simMargin),
    assumption: `Simulates a ${revPct >= 0 ? "+" : ""}${revPct.toFixed(1)}% revenue change and ${expPct >= 0 ? "+" : ""}${expPct.toFixed(1)}% ${matchedCategory ?? "total"} cost change.`,
  };

  return {
    status: "ok",
    currency: digest.currency,
    matched_category: matchedCategory,
    category_savings: round2(categorySavings),
    before: {
      revenue: round2(baseRev),
      expenses: round2(baseExp),
      profit: round2(baseProfit),
      net_margin_pct: round2(baseMargin),
    },
    after: {
      revenue: round2(simRev),
      expenses: round2(simExp),
      profit: round2(simProfit),
      net_margin_pct: round2(simMargin),
      estimated_runway_months: round2(newRunway),
    },
    delta: {
      profit_change: round2(simProfit - baseProfit),
      margin_change_pp: round2(simMargin - baseMargin),
      meets_target_margin:
        digest.target_margin_pct !== null
          ? simMargin >= digest.target_margin_pct
          : null,
    },
    scenario,
  };
}

export function buildDeterministicFollowUpsTS(
  digest: CopilotWorkspaceDigestPayload,
  userMessage: string
): string[] {
  const lower = userMessage.toLowerCase();
  const out: string[] = [];

  if (
    digest.expense_breakdown.length > 0 &&
    !lower.includes("simula") &&
    !lower.includes("cost") &&
    !lower.includes("biaya")
  ) {
    const biggest = [...digest.expense_breakdown].sort((a, b) => b.amount - a.amount)[0];
    out.push(`Simulate a 10% cost reduction in ${biggest.category}`);
  }
  if (digest.top_product_name && !lower.includes(digest.top_product_name.toLowerCase())) {
    out.push(`How can I improve ${digest.top_product_name}'s margin?`);
  }
  if (digest.warnings.length > 0 && !lower.includes("risk") && !lower.includes("risiko")) {
    out.push(`Action plan for alert: ${digest.warnings[0].title.slice(0, 42)}`);
  }
  if (digest.locked_metrics.length > 0 && out.length < 3) {
    out.push(`What data unlocks the ${digest.locked_metrics[0].label} metric?`);
  }
  if (out.length < 2) {
    out.push(`Forecast ${digest.business_name}'s revenue for the next 3 months`);
  }
  if (out.length < 3) {
    out.push(`Top action priorities for my ${digest.industry_label} business this week`);
  }
  return out.slice(0, 3);
}
