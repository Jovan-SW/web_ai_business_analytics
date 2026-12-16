"use client";

import {
  CheckCircle2,
  Database,
  FileText,
  Layers,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  formatMoneyCompact,
  getIndustryOption,
  type BusinessModelId,
  type CurrencyCode,
  type DataSourceDTO,
  type IndustryId,
  type ReportingCadence,
  type StarterKpi,
  type UserProfileDTO,
} from "@/lib/onboarding/schema";

interface WorkspacePreviewCardProps {
  profile: UserProfileDTO;
  businessName: string;
  industry: IndustryId;
  businessModel: BusinessModelId;
  currency: CurrencyCode;
  reportingCadence: ReportingCadence;
  monthlyRevenue: number | null;
  monthlyExpenses: number | null;
  targetMarginPct: number | null;
  primaryGoal: string;
  documents: DataSourceDTO[];
  customKpis?: StarterKpi[];
}

export function WorkspacePreviewCard({
  profile,
  businessName,
  industry,
  businessModel,
  currency,
  reportingCadence,
  monthlyRevenue,
  monthlyExpenses,
  targetMarginPct,
  primaryGoal,
  documents,
  customKpis,
}: WorkspacePreviewCardProps) {
  const industryMeta = getIndustryOption(industry);
  const displayKpis =
    customKpis && customKpis.length > 0 ? customKpis : industryMeta.starterKpis;

  const hasBaseline = monthlyRevenue !== null && monthlyRevenue > 0;
  const estProfit =
    hasBaseline && monthlyExpenses !== null
      ? monthlyRevenue - monthlyExpenses
      : null;
  const currentMargin =
    hasBaseline && estProfit !== null
      ? Math.round((estProfit / monthlyRevenue) * 1000) / 10
      : null;

  const marginBarWidth =
    currentMargin !== null ? Math.max(0, Math.min(100, currentMargin)) : 0;

  const isGoogle =
    profile.primaryAuthProvider === "google" ||
    profile.authProviders.includes("google");

  return (
    <aside
      aria-label="Live workspace blueprint preview"
      className="relative overflow-hidden rounded-3xl border border-[#18221E]/15 bg-[#111815] p-5 text-white shadow-[0_24px_60px_-24px_rgba(24,34,30,0.45)] sm:p-6"
    >
      {/* Subtle architectural corner glow (Forest Teal + restrained Amber) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-[#134E4A]/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-[#D97706]/15 blur-3xl"
      />

      <div className="relative z-10 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#F59E0B]">
              <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Live Workspace Blueprint
            </span>
            <h2 className="mt-1.5 truncate text-xl font-extrabold tracking-tight text-white">
              {businessName.trim() || "Your Business Workspace"}
            </h2>
            <p className="mt-1 text-[13px] text-white/65">
              {industryMeta.shortLabel} · {businessModel.toUpperCase()} ·{" "}
              <span className="capitalize">{reportingCadence}</span> updates
            </p>
          </div>
          <span className="shrink-0 rounded-lg border border-white/12 bg-white/[0.06] px-2.5 py-1 font-mono text-xs font-semibold text-white/90">
            {currency}
          </span>
        </div>

        {/* Live Baseline Profitability Snapshot */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80">
              <TrendingUp className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
              Financial Baseline
            </span>
            {targetMarginPct !== null && (
              <span className="font-mono text-[11px] font-semibold text-[#F59E0B]">
                Target: {targetMarginPct}%
              </span>
            )}
          </div>

          {hasBaseline ? (
            <div className="mt-3 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-white/8 bg-black/30 p-2.5">
                  <p className="text-[11px] text-white/55">Monthly Revenue</p>
                  <p className="mt-0.5 truncate font-mono text-sm font-bold text-white tabular-nums">
                    {formatMoneyCompact(monthlyRevenue, currency)}
                  </p>
                </div>
                <div className="rounded-xl border border-white/8 bg-black/30 p-2.5">
                  <p className="text-[11px] text-white/55">
                    {estProfit !== null ? "Est. Monthly Profit" : "Expenses"}
                  </p>
                  <p
                    className={`mt-0.5 truncate font-mono text-sm font-bold tabular-nums ${
                      estProfit !== null && estProfit < 0
                        ? "text-[#FB923C]"
                        : "text-[#34D399]"
                    }`}
                  >
                    {estProfit !== null
                      ? formatMoneyCompact(estProfit, currency)
                      : "Pending"}
                  </p>
                </div>
              </div>

              {currentMargin !== null && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-white/65">Estimated Net Margin</span>
                    <span className="font-mono font-bold text-white tabular-nums">
                      {currentMargin}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${marginBarWidth}%`,
                        backgroundColor:
                          currentMargin < 0
                            ? "#C2410C"
                            : targetMarginPct !== null && currentMargin < targetMarginPct
                              ? "#D97706"
                              : "#10B981",
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-2 text-[13px] leading-relaxed text-white/55">
              Enter your monthly revenue and expenses, or attach a financial PDF/CSV so Jovix can benchmark your margin automatically.
            </p>
          )}
        </div>

        {/* Starter KPI Dictionary (adapts live to chosen industry) */}
        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-xs font-semibold text-white/85">
              Auto-configured KPI Dictionary
            </p>
            <span className="text-[11px] text-white/50">
              {displayKpis.length} core metrics
            </span>
          </div>
          <ul className="space-y-2">
            {displayKpis.map((kpi) => (
              <li
                key={kpi.key}
                className="flex items-start justify-between gap-3 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-white">
                    {kpi.label}
                  </p>
                  <p className="mt-0.5 text-[12px] leading-snug text-white/55">
                    {kpi.description}
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-[#134E4A]/70 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-emerald-100">
                  {kpi.unit}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Attached Files & Goal Summary */}
        {(documents.length > 0 || primaryGoal.trim()) && (
          <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 text-[13px]">
            {documents.length > 0 && (
              <div className="flex items-center gap-2 text-emerald-300">
                <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-medium">
                  {documents.length} private{" "}
                  {documents.length === 1 ? "document" : "documents"} ready
                </span>
              </div>
            )}
            {primaryGoal.trim() && (
              <div className="flex items-start gap-2 text-white/80">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]"
                  aria-hidden="true"
                />
                <span className="line-clamp-2">Goal: {primaryGoal.trim()}</span>
              </div>
            )}
          </div>
        )}

        {/* Neon Database + RLS Protection Footer */}
        <div className="rounded-2xl border border-[#134E4A]/60 bg-[#134E4A]/25 p-3.5">
          <div className="flex items-start gap-2.5">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
              aria-hidden="true"
            />
            <div className="min-w-0 text-[12px] leading-relaxed text-emerald-50/90">
              <p className="font-semibold text-white">
                Isolated Neon Postgres + RLS Active
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-emerald-100/75">
                <Database className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {isGoogle ? "Google account" : "Email account"} synced uniquely to Neon
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
