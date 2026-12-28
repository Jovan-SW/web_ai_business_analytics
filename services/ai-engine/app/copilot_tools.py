from __future__ import annotations

from typing import Any

from .copilot_schemas import CopilotScenarioCard, CopilotWorkspaceDigest


def _round2(value: float | None) -> float | None:
    if value is None:
        return None
    return round(float(value), 2)


def forecast_business_trend(
    digest: CopilotWorkspaceDigest,
    months_ahead: int = 3,
) -> dict[str, Any]:
    """
    Deterministic multi-scenario business projection using verified workspace numbers.
    Zero AI math — computes Conservative, Baseline, and Optimistic trajectories.
    """
    horizon = max(1, min(int(months_ahead or 3), 12))
    series = [
        p
        for p in digest.period_series
        if p.revenue is not None and p.revenue >= 0
    ]

    base_rev = digest.monthly_revenue
    base_exp = digest.monthly_expenses

    if base_rev is None and series:
        base_rev = series[-1].revenue
    if base_exp is None and series:
        base_exp = series[-1].expenses

    if base_rev is None:
        return {
            "status": "insufficient_data",
            "reason": (
                "No verified revenue figures are available in this workspace yet to "
                "calculate a quantitative projection."
            ),
            "missing_inputs": ["monthly_revenue", "monthly_expenses"],
            "scenarios": [],
        }

    # Estimate historical periodic revenue & expense slopes if >= 2 verified periods exist
    basis = "single_period_baseline"
    rev_growth_rate = 0.0
    exp_growth_rate = 0.0

    if len(series) >= 2:
        rev_deltas: list[float] = []
        exp_deltas: list[float] = []
        for idx in range(1, len(series)):
            prev_p = series[idx - 1]
            curr_p = series[idx]
            if prev_p.revenue and prev_p.revenue > 0 and curr_p.revenue is not None:
                delta = (curr_p.revenue - prev_p.revenue) / prev_p.revenue
                rev_deltas.append(max(-0.35, min(0.45, delta)))
            if (
                prev_p.expenses
                and prev_p.expenses > 0
                and curr_p.expenses is not None
            ):
                e_delta = (curr_p.expenses - prev_p.expenses) / prev_p.expenses
                exp_deltas.append(max(-0.30, min(0.40, e_delta)))

        if rev_deltas:
            # Give slightly higher weight to the most recent period change
            weights = list(range(1, len(rev_deltas) + 1))
            rev_growth_rate = sum(d * w for d, w in zip(rev_deltas, weights)) / sum(weights)
            rev_growth_rate = max(-0.20, min(0.25, rev_growth_rate))
            basis = f"historical_{len(series)}_periods"
        if exp_deltas:
            e_weights = list(range(1, len(exp_deltas) + 1))
            exp_growth_rate = sum(d * w for d, w in zip(exp_deltas, e_weights)) / sum(e_weights)
            exp_growth_rate = max(-0.15, min(0.25, exp_growth_rate))

    # Build 3 deterministic scenarios compounded over `horizon` periods
    if basis == "single_period_baseline":
        scenario_specs = [
            ("Conservative", -0.04, 0.02, "Assumes -4%/period demand pressure and +2%/period cost inflation."),
            ("Baseline", 0.00, 0.00, "Maintains current verified run-rate (requires >=2 periods for historical trend)."),
            ("Optimistic", 0.06, -0.015, "Assumes +6%/period growth execution with -1.5%/period cost efficiency."),
        ]
    else:
        scenario_specs = [
            (
                "Conservative",
                max(-0.22, rev_growth_rate - 0.04),
                min(0.25, exp_growth_rate + 0.02),
                f"Deceleration of -4 percentage points below historical trend ({rev_growth_rate * 100:.1f}%/period).",
            ),
            (
                "Baseline",
                rev_growth_rate,
                exp_growth_rate,
                f"Continuation of the weighted average trend across the last {len(series)} periods ({rev_growth_rate * 100:.1f}%/period).",
            ),
            (
                "Optimistic",
                min(0.30, rev_growth_rate + 0.045),
                max(-0.15, exp_growth_rate - 0.015),
                "Acceleration of +4.5 percentage points above historical trend with cost discipline.",
            ),
        ]

    scenarios: list[dict[str, Any]] = []
    for name, r_rate, e_rate, assumption in scenario_specs:
        proj_rev = base_rev * ((1.0 + r_rate) ** horizon)
        proj_exp = base_exp * ((1.0 + e_rate) ** horizon) if base_exp is not None else None
        proj_profit = (proj_rev - proj_exp) if proj_exp is not None else None
        proj_margin = (
            (proj_profit / proj_rev * 100.0)
            if (proj_profit is not None and proj_rev > 0)
            else None
        )
        scenarios.append(
            CopilotScenarioCard(
                name=name,
                horizon_label=f"+{horizon} {'period' if horizon == 1 else 'periods'}",
                projected_revenue=_round2(proj_rev),
                projected_expenses=_round2(proj_exp),
                projected_profit=_round2(proj_profit),
                projected_margin_pct=_round2(proj_margin),
                assumption=assumption,
            ).model_dump()
        )

    trend_direction = "stable"
    if rev_growth_rate >= 0.02:
        trend_direction = "up"
    elif rev_growth_rate <= -0.02:
        trend_direction = "down"

    return {
        "status": "ok",
        "currency": digest.currency,
        "horizon_periods": horizon,
        "basis": basis,
        "historical_revenue_growth_pct_per_period": _round2(rev_growth_rate * 100.0),
        "historical_expense_growth_pct_per_period": _round2(exp_growth_rate * 100.0),
        "trend_direction": trend_direction,
        "current_baseline": {
            "revenue": _round2(base_rev),
            "expenses": _round2(base_exp),
            "profit": _round2(base_rev - base_exp) if base_exp is not None else None,
            "cash_on_hand": _round2(digest.cash_on_hand),
            "runway_months": _round2(digest.runway_months),
        },
        "scenarios": scenarios,
    }


def run_what_if_simulation(
    digest: CopilotWorkspaceDigest,
    revenue_change_pct: float = 0.0,
    expense_change_pct: float = 0.0,
    target_category: str | None = None,
) -> dict[str, Any]:
    """
    Deterministic sensitivity / what-if calculator for margin, profit, and runway impact.
    """
    base_rev = digest.monthly_revenue
    base_exp = digest.monthly_expenses
    if base_rev is None or base_exp is None:
        return {
            "status": "insufficient_data",
            "reason": (
                "What-if simulation requires verified revenue and expense figures."
            ),
            "missing_inputs": [
                key
                for key, val in (("monthly_revenue", base_rev), ("monthly_expenses", base_exp))
                if val is None
            ],
        }

    clamped_rev_pct = max(-80.0, min(200.0, float(revenue_change_pct or 0.0)))
    clamped_exp_pct = max(-80.0, min(200.0, float(expense_change_pct or 0.0)))

    sim_rev = base_rev * (1.0 + clamped_rev_pct / 100.0)
    category_savings: float | None = None
    matched_category: str | None = None

    if target_category and digest.expense_breakdown:
        needle = target_category.strip().lower()
        for item in digest.expense_breakdown:
            if needle in item.category.lower():
                matched_category = item.category
                category_delta = item.amount * (clamped_exp_pct / 100.0)
                category_savings = -category_delta
                sim_exp = max(0.0, base_exp + category_delta)
                break
        else:
            sim_exp = max(0.0, base_exp * (1.0 + clamped_exp_pct / 100.0))
    else:
        sim_exp = max(0.0, base_exp * (1.0 + clamped_exp_pct / 100.0))

    base_profit = base_rev - base_exp
    sim_profit = sim_rev - sim_exp
    base_margin = (base_profit / base_rev * 100.0) if base_rev > 0 else 0.0
    sim_margin = (sim_profit / sim_rev * 100.0) if sim_rev > 0 else 0.0

    new_runway: float | None = None
    if digest.cash_on_hand is not None and digest.cash_on_hand > 0:
        if sim_profit < 0:
            new_runway = digest.cash_on_hand / abs(sim_profit)
        elif sim_exp > 0:
            new_runway = digest.cash_on_hand / sim_exp

    scenario = CopilotScenarioCard(
        name=(
            f"What-If ({matched_category or 'Total'} {clamped_exp_pct:+.1f}% cost, "
            f"{clamped_rev_pct:+.1f}% revenue)"
        ),
        horizon_label="Per period",
        projected_revenue=_round2(sim_rev),
        projected_expenses=_round2(sim_exp),
        projected_profit=_round2(sim_profit),
        projected_margin_pct=_round2(sim_margin),
        assumption=(
            f"Simulates a {clamped_rev_pct:+.1f}% revenue change and "
            f"{clamped_exp_pct:+.1f}% {matched_category or 'total'} cost change."
        ),
    )

    return {
        "status": "ok",
        "currency": digest.currency,
        "matched_category": matched_category,
        "category_savings": _round2(category_savings),
        "before": {
            "revenue": _round2(base_rev),
            "expenses": _round2(base_exp),
            "profit": _round2(base_profit),
            "net_margin_pct": _round2(base_margin),
        },
        "after": {
            "revenue": _round2(sim_rev),
            "expenses": _round2(sim_exp),
            "profit": _round2(sim_profit),
            "net_margin_pct": _round2(sim_margin),
            "estimated_runway_months": _round2(new_runway),
        },
        "delta": {
            "profit_change": _round2(sim_profit - base_profit),
            "margin_change_pp": _round2(sim_margin - base_margin),
            "meets_target_margin": (
                sim_margin >= digest.target_margin_pct
                if digest.target_margin_pct is not None
                else None
            ),
        },
        "scenario": scenario.model_dump(),
    }


def build_deterministic_follow_ups(
    digest: CopilotWorkspaceDigest,
    user_message: str,
) -> list[str]:
    """
    Zero-LLM fallback follow-up generator grounded strictly in the user's unique
    business context (top expense, industry, warnings, locked KPIs, or goals).
    """
    lower = user_message.lower()
    suggestions: list[str] = []

    if digest.expense_breakdown:
        top_cat = max(digest.expense_breakdown, key=lambda x: x.amount)
        if "simula" not in lower and "cost" not in lower and "biaya" not in lower:
            suggestions.append(f"Simulate a 10% cost reduction in {top_cat.category}")

    if digest.top_product_name and digest.top_product_name.lower() not in lower:
        suggestions.append(f"How can I improve {digest.top_product_name}'s margin?")

    if digest.warnings and "risk" not in lower and "risiko" not in lower:
        suggestions.append(f"Action plan for alert: {digest.warnings[0].title[:45]}")

    if digest.locked_metrics and len(suggestions) < 3:
        suggestions.append(
            f"What data unlocks the {digest.locked_metrics[0].label} metric?"
        )

    if digest.target_margin_pct is not None and len(suggestions) < 3:
        suggestions.append(
            f"30-day plan to reach {digest.target_margin_pct:.0f}% margin at {digest.business_name}"
        )

    if len(suggestions) < 2:
        suggestions.append(
            f"Forecast {digest.business_name}'s revenue for the next 3 months"
        )
    if len(suggestions) < 3:
        suggestions.append(
            f"Top action priorities for my {digest.industry_label} business this week"
        )

    return suggestions[:3]
