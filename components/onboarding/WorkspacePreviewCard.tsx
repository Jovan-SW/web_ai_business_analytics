"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  LayoutGrid,
  Moon,
  Sparkles,
  Sun,
} from "lucide-react";
import {
  formatMoneyFull,
  formatMoneyShort,
  getInitials,
} from "@/lib/dashboard/derive-dashboard";
import type { EnrichedAiAnalysisDTO } from "@/lib/onboarding/ai-types";
import {
  getIndustryOption,
  type BusinessModelId,
  type CurrencyCode,
  type DataSourceDTO,
  type IndustryId,
  type ReportingCadence,
  type StarterKpi,
  type UserProfileDTO,
} from "@/lib/onboarding/schema";

export interface WorkspacePreviewDetailedSummary {
  itemizedCostCount: number;
  periodCount: number;
  channelCount: number;
  customerMetricCount: number;
  cashOnHand: number | null;
  monthlyRevenueTarget: number | null;
}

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
  aiAnalysis?: EnrichedAiAnalysisDTO | null;
  detailedSummary?: WorkspacePreviewDetailedSummary;
  isCompleted?: boolean;
}

type PreviewTab = "overview" | "kpis" | "sources";
type PreviewTheme = "light" | "dark";

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const round2 = (n: number) => Math.round(n * 100) / 100;
const GAUGE_TICKS = 19;
const GAUGE_ARC = "M22 92 A68 68 0 0 1 158 92";
const GAUGE_TICK_LINES = Array.from({ length: GAUGE_TICKS }, (_, i) => {
  const angle = Math.PI - (i / (GAUGE_TICKS - 1)) * Math.PI;
  const r1 = 78;
  const r2 = i % 3 === 0 ? 85 : 82;
  return {
    x1: round2(90 + r1 * Math.cos(angle)),
    y1: round2(92 - r1 * Math.sin(angle)),
    x2: round2(90 + r2 * Math.cos(angle)),
    y2: round2(92 - r2 * Math.sin(angle)),
  };
});

function formatFileSize(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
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
  aiAnalysis,
  detailedSummary,
  isCompleted = false,
}: WorkspacePreviewCardProps) {
  const svgId = useId().replace(/:/g, "");
  const [activeTab, setActiveTab] = useState<PreviewTab>("overview");
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>("light");
  const [activeBarIdx, setActiveBarIdx] = useState(0);

  const industryMeta = getIndustryOption(industry);
  const displayKpis = useMemo(() => {
    if (aiAnalysis?.analysis.recommendedKpis?.length) {
      return aiAnalysis.analysis.recommendedKpis;
    }
    if (customKpis && customKpis.length > 0) {
      return customKpis;
    }
    return industryMeta.starterKpis;
  }, [aiAnalysis, customKpis, industryMeta.starterKpis]);

  // 100% real figures strictly from form inputs or AI computed baseline
  const resolvedRevenue =
    monthlyRevenue !== null && monthlyRevenue > 0
      ? monthlyRevenue
      : aiAnalysis?.computedBaseline?.monthlyRevenue ?? null;
  const resolvedExpenses =
    monthlyExpenses !== null
      ? monthlyExpenses
      : aiAnalysis?.computedBaseline?.monthlyExpenses ?? null;

  const hasBaseline = resolvedRevenue !== null && resolvedRevenue > 0;
  const estProfit =
    hasBaseline && resolvedExpenses !== null
      ? Math.round(resolvedRevenue - resolvedExpenses)
      : null;
  const netMarginPct =
    hasBaseline && estProfit !== null
      ? Math.round((estProfit / resolvedRevenue) * 1000) / 10
      : null;
  const marginGapPct =
    netMarginPct !== null && targetMarginPct !== null
      ? Math.round((netMarginPct - targetMarginPct) * 10) / 10
      : null;
  const targetProfit =
    hasBaseline && targetMarginPct !== null
      ? Math.round((resolvedRevenue * targetMarginPct) / 100)
      : null;
  const marginTargetShare =
    netMarginPct !== null && targetMarginPct !== null && targetMarginPct > 0
      ? Math.max(0, Math.min(1, netMarginPct / targetMarginPct))
      : netMarginPct !== null
        ? Math.max(0, Math.min(1, netMarginPct / 100))
        : 0;

  // Dynamic live readiness score (updates live as user types or attaches files)
  const readinessScore = useMemo(() => {
    if (aiAnalysis?.analysis.readinessScore) {
      return aiAnalysis.analysis.readinessScore;
    }
    let score = 20;
    if (businessName.trim().length >= 2) score += 15;
    if (hasBaseline) score += 18;
    if (resolvedExpenses !== null) score += 12;
    if (primaryGoal.trim().length >= 6) score += 10;
    if (documents.length > 0) score += 15;
    if (detailedSummary) {
      if (detailedSummary.itemizedCostCount > 0) score += 4;
      if (detailedSummary.periodCount > 0) score += 4;
      if (detailedSummary.channelCount > 0) score += 4;
      if (detailedSummary.customerMetricCount > 0) score += 4;
      if (
        detailedSummary.cashOnHand !== null ||
        detailedSummary.monthlyRevenueTarget !== null
      ) {
        score += 4;
      }
    }
    return Math.min(100, score);
  }, [
    aiAnalysis,
    businessName,
    hasBaseline,
    resolvedExpenses,
    primaryGoal,
    documents.length,
    detailedSummary,
  ]);

  const healthScore = useMemo(() => {
    if (!hasBaseline || netMarginPct === null) return readinessScore;
    const bench = targetMarginPct ?? 20;
    const marginRatioScore = Math.max(
      10,
      Math.min(100, Math.round((Math.max(0, netMarginPct) / Math.max(1, bench)) * 90))
    );
    return Math.round(marginRatioScore * 0.55 + readinessScore * 0.45);
  }, [hasBaseline, netMarginPct, targetMarginPct, readinessScore]);

  const healthHeadline = useMemo(() => {
    if (hasBaseline && netMarginPct !== null) {
      if (targetMarginPct !== null && netMarginPct >= targetMarginPct) {
        return "Net margin meets your target";
      }
      if (targetMarginPct !== null && netMarginPct >= targetMarginPct * 0.7) {
        return "Positive margin, approaching target";
      }
      if (netMarginPct > 0) return "Operating profitably this period";
      return "Expenses exceed monthly revenue";
    }
    if (documents.length > 0) return "Documents attached for AI parsing";
    return "Live blueprint updating as you type";
  }, [hasBaseline, netMarginPct, targetMarginPct, documents.length]);

  const ownerName = profile.fullName || profile.email.split("@")[0] || "Owner";
  const ownerInitials = getInitials(ownerName);
  const displayBusinessName = businessName.trim() || "Your Business Workspace";
  const isDark = previewTheme === "dark";

  // 100% REAL comparison bars (Revenue / Expenses / Profit / Target Profit) — zero synthetic months
  const realBars = useMemo(() => {
    const items: { id: string; label: string; value: number }[] = [];
    if (hasBaseline && resolvedRevenue !== null) {
      items.push({ id: "rev", label: "Revenue", value: resolvedRevenue });
    }
    if (resolvedExpenses !== null && resolvedExpenses >= 0) {
      items.push({ id: "exp", label: "Expenses", value: resolvedExpenses });
    }
    if (estProfit !== null) {
      items.push({
        id: "prof",
        label: estProfit >= 0 ? "Profit" : "Deficit",
        value: estProfit,
      });
    }
    if (targetProfit !== null && targetMarginPct !== null) {
      items.push({
        id: "tgt",
        label: `Target ${targetMarginPct}%`,
        value: targetProfit,
      });
    }
    return items;
  }, [hasBaseline, resolvedRevenue, resolvedExpenses, estProfit, targetProfit, targetMarginPct]);

  const safeBarIdx = Math.min(activeBarIdx, Math.max(0, realBars.length - 1));
  const activeBar = realBars[safeBarIdx] ?? null;
  const maxBarMagnitude = Math.max(
    ...realBars.map((b) => Math.abs(b.value)),
    1
  );

  // Gauge coordinates (rounded to 2dp for deterministic SSR/client hydration)
  const gaugePct = Math.max(0, Math.min(100, healthScore)) / 100;
  const gaugeAngle = Math.PI - gaugePct * Math.PI;
  const knobX = round2(90 + 68 * Math.cos(gaugeAngle));
  const knobY = round2(92 - 68 * Math.sin(gaugeAngle));
  const litTicks = Math.round(gaugePct * (GAUGE_TICKS - 1));

  // Real exact Expenses vs Profit split (zero invented COGS percentage)
  const exactSplit = useMemo(() => {
    if (
      !hasBaseline ||
      resolvedRevenue === null ||
      resolvedExpenses === null ||
      estProfit === null
    ) {
      return null;
    }
    if (estProfit >= 0) {
      const expPct = Math.round((resolvedExpenses / resolvedRevenue) * 100);
      const profPct = Math.max(0, 100 - expPct);
      return {
        isDeficit: false,
        leftLabel: `Expenses ${expPct}%`,
        leftPct: expPct,
        rightLabel: `Profit ${profPct}%`,
        rightPct: profPct,
      };
    }
    const revPct = Math.round((resolvedRevenue / Math.max(1, resolvedExpenses)) * 100);
    return {
      isDeficit: true,
      leftLabel: `Covered ${revPct}%`,
      leftPct: revPct,
      rightLabel: `Deficit ${Math.max(0, 100 - revPct)}%`,
      rightPct: Math.max(0, 100 - revPct),
    };
  }, [hasBaseline, resolvedRevenue, resolvedExpenses, estProfit]);

  const eqHeights = [0.42, 0.58, 0.5, 0.74, 0.65, 0.86, 1].map((w) =>
    Math.max(18, Math.round(w * (readinessScore / 100) * 100))
  );

  // Proportional mini bars for Revenue tile based strictly on real numbers
  const tileMiniBars = useMemo(() => {
    const nums = [
      resolvedRevenue ?? 0,
      resolvedExpenses ?? 0,
      Math.max(0, estProfit ?? 0),
    ].filter((n) => n > 0);
    if (nums.length === 0) return [];
    const max = Math.max(...nums, 1);
    return nums.map((n) => Math.max(18, Math.round((n / max) * 100)));
  }, [resolvedRevenue, resolvedExpenses, estProfit]);

  return (
    <aside
      aria-label="Live workspace blueprint mirroring Jovix AI dashboard"
      className={`relative overflow-hidden rounded-[28px] border transition-colors duration-300 ${
        isDark
          ? "border-white/12 bg-[#0B110F] text-[#EEF2F0] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)]"
          : "border-[#18221E]/12 bg-[#F7F5F0] text-[#18221E] shadow-[0_24px_60px_-28px_rgba(24,34,30,0.22)]"
      }`}
    >
      {/* Subtle Dashboard Atmospheric Mesh */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className={`absolute -left-20 -top-20 h-56 w-56 rounded-full blur-3xl ${
            isDark ? "bg-[#134E4A]/45" : "bg-[#134E4A]/14"
          }`}
        />
        <div
          className={`absolute -bottom-20 -right-16 h-56 w-56 rounded-full blur-3xl ${
            isDark ? "bg-[#D97706]/18" : "bg-[#D97706]/12"
          }`}
        />
      </div>

      {/* Preview Canvas Body */}
      <div className="relative z-10 flex flex-col gap-3.5 p-4 pb-5 sm:p-5">
        {/* Top Row: Plain Label + Quick Live Link when Completed */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[12.5px] font-bold uppercase tracking-[0.1em] ${
              isDark ? "text-[#5EEAD4]" : "text-[#134E4A]"
            }`}
          >
            Live Workspace Preview
          </span>

          {isCompleted ? (
            <Link
              href="/dashboard"
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
                isDark
                  ? "bg-white/10 text-white hover:bg-white/18"
                  : "bg-[#134E4A] text-white hover:bg-[#0F3F3C]"
              }`}
            >
              Open live
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <span
              className={`text-[12.5px] font-semibold capitalize ${
                isDark ? "text-white/70" : "text-[#141D1A]/68"
              }`}
            >
              {currency} · {reportingCadence}
            </span>
          )}
        </div>

        {/* Mobile Dashboard Header Mirror */}
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#141E1A] text-[#F7F5F0] shadow-xs"
            >
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5">
                <rect x="3.5" y="3.5" width="7.2" height="7.2" rx="2" fill="currentColor" opacity="0.92" />
                <rect x="13.3" y="3.5" width="7.2" height="7.2" rx="2" fill="#F59E0B" />
                <rect x="3.5" y="13.3" width="7.2" height="7.2" rx="2" fill="currentColor" opacity="0.45" />
                <path
                  d="M13.3 15.3c0-1.1.9-2 2-2h3.2c1.1 0 2 .9 2 2v3.2c0 1.1-.9 2-2 2h-3.2c-1.1 0-2-.9-2-2v-3.2Z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <div className="min-w-0">
              <p
                className={`truncate text-[12px] font-bold uppercase tracking-[0.08em] ${
                  isDark ? "text-[#5EEAD4]" : "text-[#134E4A]"
                }`}
              >
                Jovix AI · {industryMeta.shortLabel}
              </p>
              <h2 className="truncate text-[18.5px] font-extrabold leading-tight tracking-[-0.02em]">
                {displayBusinessName}
              </h2>
            </div>
          </div>

          <span
            title={ownerName}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#134E4A] text-[12.5px] font-bold text-white shadow-xs"
          >
            {ownerInitials}
          </span>
        </div>

        {/* ── TAB 1: OVERVIEW (Mirrors `/dashboard` Mobile Responsive Layout) ── */}
        {activeTab === "overview" && (
          <div className="space-y-3.5">
            {/* 2x2 Signature Solid KPI Tiles */}
            <div className="grid grid-cols-2 gap-3">
              {/* Tile 1: Hero Forest Teal — Monthly Revenue */}
              <div className="onb-preview-tile flex min-w-0 flex-col justify-between rounded-[18px] bg-[#134E4A] p-3.5 text-[#F7F5F0] shadow-xs">
                <p className="truncate text-[12.5px] font-semibold text-[#F7F5F0]/85">
                  Monthly Revenue
                </p>
                <div className="mt-2 flex items-end justify-between gap-1.5">
                  <p className="onb-num truncate text-[18px] font-extrabold leading-none tracking-[-0.02em]">
                    {hasBaseline && resolvedRevenue !== null
                      ? formatMoneyShort(resolvedRevenue, currency)
                      : "—"}
                  </p>
                  {tileMiniBars.length > 0 && (
                    <span
                      aria-hidden="true"
                      className="flex h-6 items-end gap-[3px]"
                    >
                      {tileMiniBars.map((h, i) => (
                        <span
                          key={i}
                          className="w-[5px] rounded-[3px]"
                          style={{
                            height: `${h}%`,
                            background:
                              i === 0 ? "#F7F5F0" : "rgba(247,245,240,0.42)",
                          }}
                        />
                      ))}
                    </span>
                  )}
                </div>
                <p className="mt-2.5 truncate border-t border-dashed border-white/22 pt-2 text-[12px] font-medium text-[#A7F3D0]">
                  {hasBaseline ? "Monthly baseline" : "Add revenue or PDF"}
                </p>
              </div>

              {/* Tile 2: Soft Mint — Est. Profit */}
              <div
                className={`onb-preview-tile flex min-w-0 flex-col justify-between rounded-[18px] p-3.5 ring-1 ${
                  isDark
                    ? "bg-[#162925] text-[#EEF2F0] ring-white/10"
                    : "bg-[#E6F0EE] text-[#141D1A] ring-[#141D1A]/8"
                }`}
              >
                <p
                  className={`truncate text-[12.5px] font-semibold ${
                    isDark ? "text-[#C0CDC7]" : "text-[#141D1A]/75"
                  }`}
                >
                  Est. Profit
                </p>
                <div className="mt-2 flex items-end justify-between gap-1.5">
                  <p className="onb-num truncate text-[18px] font-extrabold leading-none tracking-[-0.02em]">
                    {estProfit !== null
                      ? formatMoneyShort(estProfit, currency)
                      : "—"}
                  </p>
                </div>
                <p
                  className={`mt-2.5 truncate border-t border-dashed pt-2 text-[12px] font-semibold ${
                    estProfit !== null && estProfit < 0
                      ? isDark
                        ? "border-white/12 text-[#FB923C]"
                        : "border-[#141D1A]/14 text-[#C2410C]"
                      : isDark
                        ? "border-white/12 text-[#5EEAD4]"
                        : "border-[#141D1A]/14 text-[#134E4A]"
                  }`}
                >
                  {netMarginPct !== null
                    ? `${netMarginPct.toFixed(1)}% net margin`
                    : "Awaiting expenses"}
                </p>
              </div>

              {/* Tile 3: Warm Sand — Net Margin */}
              <div
                className={`onb-preview-tile flex min-w-0 flex-col justify-between rounded-[18px] p-3.5 ring-1 ${
                  isDark
                    ? "bg-[#1D2421] text-[#EEF2F0] ring-white/10"
                    : "bg-[#EFECE6] text-[#141D1A] ring-[#141D1A]/8"
                }`}
              >
                <p
                  className={`truncate text-[12.5px] font-semibold ${
                    isDark ? "text-[#C0CDC7]" : "text-[#141D1A]/75"
                  }`}
                >
                  Net Margin
                </p>
                <div className="mt-2 flex items-center justify-between gap-1.5">
                  <p className="onb-num truncate text-[18px] font-extrabold leading-none tracking-[-0.02em]">
                    {netMarginPct !== null ? `${netMarginPct.toFixed(1)}%` : "—"}
                  </p>
                  <span
                    className="relative h-7 w-7 shrink-0"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 32 32" className="h-full w-full -rotate-90">
                      <circle
                        cx="16"
                        cy="16"
                        r="12"
                        fill="none"
                        stroke={
                          isDark
                            ? "rgba(255,255,255,0.12)"
                            : "rgba(24,34,30,0.12)"
                        }
                        strokeWidth="3.5"
                      />
                      <circle
                        cx="16"
                        cy="16"
                        r="12"
                        fill="none"
                        stroke={isDark ? "#5EEAD4" : "#134E4A"}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray={`${Math.round(marginTargetShare * 75.4)} 76`}
                      />
                    </svg>
                  </span>
                </div>
                <p
                  className={`mt-2.5 truncate border-t border-dashed pt-2 text-[12px] font-semibold ${
                    marginGapPct !== null && marginGapPct < 0
                      ? isDark
                        ? "border-white/12 text-[#FB923C]"
                        : "border-[#141D1A]/14 text-[#C2410C]"
                      : isDark
                        ? "border-white/12 text-[#C0CDC7]"
                        : "border-[#141D1A]/14 text-[#141D1A]/70"
                  }`}
                >
                  {marginGapPct !== null && targetMarginPct !== null
                    ? `${marginGapPct >= 0 ? "+" : ""}${marginGapPct.toFixed(1)} pt vs ${targetMarginPct}%`
                    : targetMarginPct !== null
                      ? `Target ${targetMarginPct}%`
                      : "Optional target"}
                </p>
              </div>

              {/* Tile 4: Soft Amber — AI Readiness */}
              <div
                className={`onb-preview-tile flex min-w-0 flex-col justify-between rounded-[18px] p-3.5 ring-1 ${
                  isDark
                    ? "bg-[#2A2215] text-[#EEF2F0] ring-white/10"
                    : "bg-[#FEF3C7] text-[#141D1A] ring-[#141D1A]/8"
                }`}
              >
                <p
                  className={`truncate text-[12.5px] font-semibold ${
                    isDark ? "text-[#FDE68A]/90" : "text-[#92400E]"
                  }`}
                >
                  AI Readiness
                </p>
                <div className="mt-2 flex items-end justify-between gap-1.5">
                  <p className="onb-num truncate text-[18px] font-extrabold leading-none tracking-[-0.02em]">
                    {readinessScore}/100
                  </p>
                  <span
                    aria-hidden="true"
                    className="flex h-6 items-end gap-[2.5px]"
                  >
                    {eqHeights.map((pctH, i) => (
                      <span
                        key={i}
                        className="w-[3px] rounded-full transition-all duration-300"
                        style={{
                          height: `${pctH}%`,
                          background:
                            i === eqHeights.length - 1
                              ? "#D97706"
                              : isDark
                                ? "rgba(251,191,36,0.45)"
                                : "rgba(24,34,30,0.32)",
                        }}
                      />
                    ))}
                  </span>
                </div>
                <p
                  className={`mt-2.5 truncate border-t border-dashed pt-2 text-[12px] font-semibold ${
                    isDark
                      ? "border-white/12 text-[#FBBF24]"
                      : "border-[#141D1A]/14 text-[#92400E]"
                  }`}
                >
                  {documents.length}{" "}
                  {documents.length === 1 ? "doc" : "docs"} ·{" "}
                  {displayKpis.length} KPIs
                </p>
              </div>
            </div>

            {/* Dark Forest Executive Health Gauge Card */}
            <div
              className="onb-preview-tile rounded-[20px] p-4.5 text-[#F7F5F0] shadow-sm ring-1 ring-white/10"
              style={{
                background:
                  "radial-gradient(120% 120% at 100% 0%, rgba(19,78,74,0.6), transparent 60%), linear-gradient(155deg, #111B18, #0C1411)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13.5px] font-semibold text-[#F7F5F0]/90">
                  Business health score
                </p>
                <span className="onb-num text-[13px] font-bold text-[#6EE7B7]">
                  {marginGapPct !== null
                    ? `${marginGapPct >= 0 ? "+" : ""}${marginGapPct.toFixed(1)} pt`
                    : `${readinessScore}%`}
                </span>
              </div>

              <div className="relative mx-auto mt-1 w-full max-w-[196px]">
                <svg
                  viewBox="0 0 180 100"
                  className="block h-auto w-full overflow-visible"
                  role="img"
                  aria-label={`Projected health score ${healthScore} out of 100`}
                >
                  <defs>
                    <linearGradient
                      id={`${svgId}g`}
                      x1="0"
                      x2="1"
                      y1="0"
                      y2="0"
                    >
                      <stop offset="0" stopColor="#F59E0B" />
                      <stop offset="0.55" stopColor="#34D399" />
                      <stop offset="1" stopColor="#A7F3D0" />
                    </linearGradient>
                  </defs>
                  <g>
                    {GAUGE_TICK_LINES.map((t, i) => (
                      <line
                        key={i}
                        x1={t.x1}
                        y1={t.y1}
                        x2={t.x2}
                        y2={t.y2}
                        stroke="#5EEAD4"
                        strokeWidth={1.6}
                        strokeLinecap="round"
                        opacity={i <= litTicks ? 0.85 : 0.18}
                      />
                    ))}
                  </g>
                  <path
                    d={GAUGE_ARC}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth={12}
                    strokeLinecap="round"
                  />
                  <motion.path
                    d={GAUGE_ARC}
                    fill="none"
                    stroke={`url(#${svgId}g)`}
                    strokeWidth={12}
                    strokeLinecap="round"
                    initial={false}
                    animate={{ pathLength: gaugePct }}
                    transition={{ duration: 0.7, ease: EASE_EXPO }}
                  />
                  <circle
                    cx={knobX}
                    cy={knobY}
                    r={7}
                    fill="#13201C"
                    stroke="#5EEAD4"
                    strokeWidth={2.5}
                  />
                  <circle cx={knobX} cy={knobY} r={2.8} fill="#5EEAD4" />
                </svg>

                <div className="absolute inset-x-0 bottom-0 text-center">
                  <p className="onb-num text-[28px] font-extrabold leading-none tracking-[-0.03em]">
                    {healthScore}
                  </p>
                  <p className="mt-1 text-[11.5px] font-medium text-[#F7F5F0]/70">
                    of 100 points
                  </p>
                </div>
              </div>

              <div className="mt-3 border-t border-white/10 pt-3 text-center">
                <p className="text-[14px] font-bold text-white">
                  {healthHeadline}
                </p>
                <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-[#F7F5F0]/72">
                  {primaryGoal.trim()
                    ? `Goal: ${primaryGoal.trim()}`
                    : `${businessModel.toUpperCase()} · ${displayKpis.length} KPIs configured for ${industryMeta.shortLabel}`}
                </p>
              </div>
            </div>

            {/* Grounded Real P&L Comparison Bar Card (Revenue / Expenses / Profit / Target — ZERO fake months) */}
            <div
              className={`onb-preview-tile rounded-[20px] p-4 ring-1 backdrop-blur-md ${
                isDark
                  ? "bg-white/[0.045] ring-white/10"
                  : "bg-white/88 ring-[#141D1A]/8"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold">
                    Revenue, Expenses &amp; Profit
                  </p>
                  <p
                    className={`truncate text-[12.5px] ${
                      isDark ? "text-[#9AA8A2]" : "text-[#4B5953]"
                    }`}
                  >
                    {activeBar
                      ? `${activeBar.label}: ${formatMoneyFull(activeBar.value, currency)}`
                      : "Enter monthly baseline to preview bars"}
                  </p>
                </div>
              </div>

              {realBars.length > 0 ? (
                <div
                  className="relative mt-4 grid h-[96px] items-end gap-2.5 pb-5"
                  style={{
                    gridTemplateColumns: `repeat(${realBars.length}, minmax(0, 1fr))`,
                  }}
                  role="group"
                  aria-label="Real financial figures preview"
                >
                  {realBars.map((bar, idx) => {
                    const isSelected = idx === safeBarIdx;
                    const pctHeight = Math.max(
                      12,
                      Math.round((Math.abs(bar.value) / maxBarMagnitude) * 94)
                    );
                    return (
                      <button
                        key={bar.id}
                        type="button"
                        onClick={() => setActiveBarIdx(idx)}
                        onMouseEnter={() => setActiveBarIdx(idx)}
                        aria-label={`${bar.label}: ${formatMoneyFull(bar.value, currency)}`}
                        className="group relative flex h-full flex-col items-center justify-end focus-visible:outline-none"
                      >
                        <span
                          className="relative w-full max-w-[36px] rounded-xl transition-all duration-300"
                          style={{
                            height: `${pctHeight}%`,
                            background: isSelected
                              ? isDark
                                ? "linear-gradient(180deg, #99F6E4, #5EEAD4)"
                                : "linear-gradient(180deg, #2C7A74, #134E4A)"
                              : isDark
                                ? "repeating-linear-gradient(-45deg, rgba(94,234,212,0.28) 0 2px, transparent 2px 5px), rgba(94,234,212,0.06)"
                                : "repeating-linear-gradient(-45deg, rgba(19,78,74,0.20) 0 2px, transparent 2px 5px), rgba(19,78,74,0.05)",
                          }}
                        />
                        <span
                          className={`absolute -bottom-5 max-w-full truncate text-[11px] font-semibold ${
                            isSelected
                              ? isDark
                                ? "text-[#5EEAD4]"
                                : "text-[#134E4A]"
                              : isDark
                                ? "text-white/55"
                                : "text-[#141D1A]/65"
                          }`}
                        >
                          {bar.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div
                  className={`mt-3 rounded-xl border border-dashed px-3 py-5 text-center text-[13px] ${
                    isDark
                      ? "border-white/14 text-white/65"
                      : "border-[#141D1A]/16 text-[#141D1A]/62"
                  }`}
                >
                  Bars appear live once you enter revenue or expenses.
                </div>
              )}

              {/* Exact Expenses vs Profit Allocation Bar (ZERO guessed percentages) */}
              {exactSplit && (
                <div
                  className={`mt-4 border-t pt-3 ${
                    isDark ? "border-white/10" : "border-[#141D1A]/10"
                  }`}
                >
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-black/10">
                    <span
                      style={{ width: `${exactSplit.leftPct}%` }}
                      className={
                        exactSplit.isDeficit ? "bg-[#134E4A]" : "bg-[#D97706]"
                      }
                    />
                    <span
                      style={{ width: `${exactSplit.rightPct}%` }}
                      className={
                        exactSplit.isDeficit ? "bg-[#C2410C]" : "bg-[#134E4A]"
                      }
                    />
                  </div>
                  <div
                    className={`mt-2 flex items-center justify-between gap-2 text-[12px] font-semibold ${
                      isDark ? "text-[#C0CDC7]" : "text-[#3D4B45]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <i
                        className={`h-2.5 w-2.5 rounded-[3px] ${
                          exactSplit.isDeficit ? "bg-[#134E4A]" : "bg-[#D97706]"
                        }`}
                      />
                      {exactSplit.leftLabel}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <i
                        className={`h-2.5 w-2.5 rounded-[3px] ${
                          exactSplit.isDeficit ? "bg-[#C2410C]" : "bg-[#134E4A]"
                        }`}
                      />
                      {exactSplit.rightLabel}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── TAB 2: KPIs & AI INSIGHTS PREVIEW ── */}
        {activeTab === "kpis" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[13.5px] font-bold">
                Auto-configured KPI Dictionary
              </p>
              <span
                className={`text-[12.5px] font-semibold ${
                  isDark ? "text-[#9AA8A2]" : "text-[#4B5953]"
                }`}
              >
                {displayKpis.length} tracked
              </span>
            </div>

            <ul className="space-y-2.5">
              {displayKpis.map((kpi) => (
                <li
                  key={kpi.key}
                  className={`onb-preview-tile rounded-2xl p-3.5 ring-1 ${
                    isDark
                      ? "bg-white/[0.05] ring-white/10"
                      : "bg-white/90 ring-[#141D1A]/8"
                  }`}
                >
                  <p className="truncate text-[14px] font-bold">{kpi.label}</p>
                  <p
                    className={`mt-1 text-[13px] leading-snug ${
                      isDark ? "text-[#B8C4BE]" : "text-[#3D4B45]"
                    }`}
                  >
                    {kpi.description}
                  </p>
                </li>
              ))}
            </ul>

            {primaryGoal.trim() && (
              <div
                className={`flex items-start gap-2.5 rounded-2xl p-3.5 text-[13.5px] ring-1 ${
                  isDark
                    ? "bg-[#2A2215] text-[#FDE68A] ring-white/10"
                    : "bg-[#FEF3C7]/80 text-[#92400E] ring-[#D97706]/20"
                }`}
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span className="line-clamp-2 font-semibold">
                  90-day goal: {primaryGoal.trim()}
                </span>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 3: DATA SOURCES PREVIEW ── */}
        {activeTab === "sources" && (
          <div className="space-y-3">
            <div
              className={`onb-preview-tile flex items-center gap-3 rounded-2xl p-3.5 ring-1 ${
                isDark
                  ? "bg-white/[0.05] ring-white/10"
                  : "bg-white/90 ring-[#141D1A]/8"
              }`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#134E4A] text-white">
                <Database className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[14px] font-bold">
                  Guided Business Baseline
                </p>
                <p
                  className={`truncate text-[12.5px] ${
                    isDark ? "text-[#9AA8A2]" : "text-[#4B5953]"
                  }`}
                >
                  {hasBaseline && resolvedRevenue !== null
                    ? `${formatMoneyShort(resolvedRevenue, currency)}/mo · ${industryMeta.shortLabel}`
                    : `${industryMeta.shortLabel} · awaiting revenue`}
                </p>
              </div>
            </div>

            {documents.length > 0 ? (
              <ul className="space-y-2.5">
                {documents.slice(0, 4).map((doc) => {
                  const isPdf = doc.sourceType === "pdf";
                  return (
                    <li
                      key={doc.id}
                      className={`onb-preview-tile flex items-center justify-between gap-2.5 rounded-2xl p-3.5 ring-1 ${
                        isDark
                          ? "bg-white/[0.05] ring-white/10"
                          : "bg-white/90 ring-[#141D1A]/8"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            isPdf
                              ? "bg-[#FEF3C7] text-[#92400E]"
                              : "bg-[#E6F0EE] text-[#134E4A]"
                          }`}
                        >
                          {isPdf ? (
                            <FileText className="h-4.5 w-4.5" aria-hidden="true" />
                          ) : (
                            <FileSpreadsheet
                              className="h-4.5 w-4.5"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-bold">
                            {doc.fileName || "Business file"}
                          </p>
                          <p
                            className={`text-[12px] ${
                              isDark ? "text-[#9AA8A2]" : "text-[#4B5953]"
                            }`}
                          >
                            {doc.sourceType.toUpperCase()} ·{" "}
                            {formatFileSize(doc.fileSizeBytes)}
                            {doc.periodLabel ? ` · ${doc.periodLabel}` : ""}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div
                className={`rounded-2xl border border-dashed p-5 text-center ${
                  isDark ? "border-white/15" : "border-[#141D1A]/18"
                }`}
              >
                <p className="text-[14px] font-bold">No files attached yet</p>
                <p
                  className={`mt-1 text-[13px] leading-relaxed ${
                    isDark ? "text-[#9AA8A2]" : "text-[#4B5953]"
                  }`}
                >
                  Upload a PDF, CSV, or Excel report on the left to see it
                  appear here.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Signature Floating Mobile Pill Dock */}
        <div className="flex justify-center pt-1.5">
          <nav
            aria-label="Live blueprint preview views"
            className="inline-flex items-center gap-1 rounded-full bg-[#141E1A] p-1.5 text-[#F7F5F0] shadow-[0_14px_32px_-12px_rgba(20,30,26,0.55)]"
          >
            {(
              [
                { id: "overview", label: "Overview", Icon: LayoutGrid },
                { id: "kpis", label: "KPIs", Icon: Sparkles },
                {
                  id: "sources",
                  label: "Sources",
                  Icon: FolderOpen,
                  badge: documents.length,
                },
              ] as const
            ).map((item) => {
              const Icon = item.Icon;
              const isOn = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-pressed={isOn}
                  aria-label={`Preview ${item.label}`}
                  className={`relative inline-flex h-11 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors ${
                    isOn
                      ? "bg-white/18 text-white"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                  {"badge" in item && item.badge > 0 && (
                    <span className="onb-num text-[12px] font-bold text-[#F59E0B]">
                      ({item.badge})
                    </span>
                  )}
                </button>
              );
            })}

            <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-white/15" />

            <button
              type="button"
              onClick={() =>
                setPreviewTheme((t) => (t === "light" ? "dark" : "light"))
              }
              aria-label={
                isDark ? "Preview light dashboard" : "Preview dark dashboard"
              }
              className="grid h-11 w-11 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/12 hover:text-white"
            >
              {isDark ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </nav>
        </div>
      </div>
    </aside>
  );
}
