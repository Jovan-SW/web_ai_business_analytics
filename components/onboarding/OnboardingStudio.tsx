"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileUp,
  LayoutDashboard,
  Loader2,
  PencilLine,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BUSINESS_MODEL_OPTIONS,
  CURRENCY_OPTIONS,
  GOAL_SUGGESTIONS,
  INDUSTRY_OPTIONS,
  REPORTING_CADENCE_OPTIONS,
  TEAM_SIZE_OPTIONS,
  formatMoneyCompact,
  getCurrencySymbol,
  getIndustryOption,
  validateOnboardingPayload,
  type BusinessModelId,
  type CurrencyCode,
  type DataSourceDTO,
  type IndustryId,
  type OnboardingMode,
  type ReportingCadence,
  type TeamSizeBand,
  type UserProfileDTO,
  type WorkspaceDTO,
} from "@/lib/onboarding/schema";
import { OnboardingTopBar } from "./OnboardingTopBar";
import { DocumentUploadPanel } from "./DocumentUploadPanel";
import { WorkspacePreviewCard } from "./WorkspacePreviewCard";
import { AiAnalysisPreview } from "./AiAnalysisPreview";
import type { IngestionJobDTO } from "@/lib/onboarding/ai-types";

const EASE_TASTE = [0.16, 1, 0.3, 1] as const;

export interface OnboardingInitialState {
  profile: UserProfileDTO;
  workspace: WorkspaceDTO | null;
  dataSources: DataSourceDTO[];
  latestJob: IngestionJobDTO | null;
}

interface OnboardingStudioProps {
  initialState: OnboardingInitialState;
}

function parseNumberInput(raw: string): number | null {
  const cleaned = raw.replace(/[\s,]/g, "").trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function OnboardingStudio({ initialState }: OnboardingStudioProps) {
  const initialWs = initialState.workspace;
  const hasSavedActiveWorkspace = Boolean(
    initialState.profile.onboardingCompleted &&
      initialWs &&
      initialWs.status === "active"
  );

  const [profile, setProfile] = useState<UserProfileDTO>(initialState.profile);
  const [workspaceId, setWorkspaceId] = useState<string | null>(
    initialWs?.id ?? null
  );
  const [documents, setDocuments] = useState<DataSourceDTO[]>(
    initialState.dataSources
  );

  // Input mode: 'document' (PDF/CSV/Excel first) vs 'guided' (structured columns)
  const [selectedTab, setSelectedTab] = useState<"document" | "guided">(
    initialWs?.onboardingMode === "document" ? "document" : "guided"
  );
  const [showExtraUploadInGuided, setShowExtraUploadInGuided] = useState(
    initialState.dataSources.length > 0
  );
  const [showExtraStoryInDocument, setShowExtraStoryInDocument] = useState(
    Boolean(initialWs?.businessStory || initialWs?.primaryGoal)
  );
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  // Form fields
  const [businessName, setBusinessName] = useState(
    initialWs && initialWs.businessName !== "Untitled Business"
      ? initialWs.businessName
      : ""
  );
  const [industry, setIndustry] = useState<IndustryId>(
    initialWs?.industry ?? "fnb"
  );
  const [businessModel, setBusinessModel] = useState<BusinessModelId>(
    initialWs?.businessModel ?? "b2c"
  );
  const [currency, setCurrency] = useState<CurrencyCode>(
    initialWs?.currency ?? "IDR"
  );
  const [reportingCadence, setReportingCadence] = useState<ReportingCadence>(
    initialWs?.reportingCadence ?? "monthly"
  );
  const [teamSize, setTeamSize] = useState<TeamSizeBand>(
    initialWs?.teamSize ?? "2-10"
  );
  const [monthlyRevenueRaw, setMonthlyRevenueRaw] = useState(
    initialWs?.monthlyRevenue != null ? String(initialWs.monthlyRevenue) : ""
  );
  const [monthlyExpensesRaw, setMonthlyExpensesRaw] = useState(
    initialWs?.monthlyExpenses != null ? String(initialWs.monthlyExpenses) : ""
  );
  const [targetMarginRaw, setTargetMarginRaw] = useState(
    initialWs?.targetMarginPct != null ? String(initialWs.targetMarginPct) : ""
  );
  const [primaryGoal, setPrimaryGoal] = useState(initialWs?.primaryGoal ?? "");
  const [businessStory, setBusinessStory] = useState(
    initialWs?.businessStory ?? ""
  );
  const [keyChallenges, setKeyChallenges] = useState(
    initialWs?.keyChallenges ?? ""
  );

  // Submission & View state
  const [viewMode, setViewMode] = useState<"form" | "completed">(
    hasSavedActiveWorkspace ? "completed" : "form"
  );
  const [savedWorkspace, setSavedWorkspace] = useState<WorkspaceDTO | null>(
    hasSavedActiveWorkspace ? initialWs : null
  );
  const [latestJob, setLatestJob] = useState<IngestionJobDTO | null>(
    initialState.latestJob
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Derived numeric values for live preview & instant margin indicator
  const parsedRevenue = parseNumberInput(monthlyRevenueRaw);
  const parsedExpenses = parseNumberInput(monthlyExpensesRaw);
  const parsedTargetMargin = parseNumberInput(targetMarginRaw);

  const liveProfit =
    parsedRevenue !== null && parsedExpenses !== null
      ? parsedRevenue - parsedExpenses
      : null;
  const liveMarginPct =
    parsedRevenue !== null && parsedRevenue > 0 && liveProfit !== null
      ? Math.round((liveProfit / parsedRevenue) * 1000) / 10
      : null;

  const currencySymbol = getCurrencySymbol(currency);

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleDocumentUploaded = (
    doc: DataSourceDTO,
    resolvedWorkspaceId: string
  ) => {
    setWorkspaceId(resolvedWorkspaceId);
    setDocuments((prev) => [doc, ...prev.filter((item) => item.id !== doc.id)]);
    clearFieldError("documents");
  };

  const handleDocumentRemoved = (docId: string) => {
    setDocuments((prev) => prev.filter((item) => item.id !== docId));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);

    const hasNarrativeInput = Boolean(
      businessStory.trim() || primaryGoal.trim() || parsedRevenue !== null
    );
    const computedMode: OnboardingMode =
      documents.length > 0 && hasNarrativeInput
        ? "hybrid"
        : selectedTab;

    const payload = {
      draftWorkspaceId: workspaceId,
      onboardingMode: computedMode,
      businessName,
      industry,
      businessModel,
      currency,
      reportingCadence,
      teamSize,
      monthlyRevenue: monthlyRevenueRaw,
      monthlyExpenses: monthlyExpensesRaw,
      targetMarginPct: targetMarginRaw,
      primaryGoal,
      businessStory,
      keyChallenges,
    };

    const clientCheck = validateOnboardingPayload(payload, {
      hasUploadedDocuments: documents.length > 0,
    });

    if (!clientCheck.ok) {
      setFieldErrors(clientCheck.fieldErrors);
      setSubmitError(clientCheck.message);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await response.json().catch(() => null)) as {
        profile?: UserProfileDTO;
        workspace?: WorkspaceDTO;
        dataSources?: DataSourceDTO[];
        latestJob?: IngestionJobDTO | null;
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!response.ok || !result?.workspace) {
        if (result?.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        setSubmitError(
          result?.error || "We could not save your workspace. Please try again."
        );
        return;
      }

      if (result.profile) setProfile(result.profile);
      setWorkspaceId(result.workspace.id);
      setSavedWorkspace(result.workspace);
      if (result.latestJob !== undefined) {
        setLatestJob(result.latestJob);
      }
      if (Array.isArray(result.dataSources)) {
        setDocuments(result.dataSources);
      }
      setViewMode("completed");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError(
        "Network error while saving your workspace. Check your connection and retry."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStep = viewMode === "completed" ? 3 : businessName.trim() ? 2 : 1;

  return (
    <div className="min-h-dvh bg-[#F7F5F0] text-[#18221E] pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      <OnboardingTopBar profile={profile} />

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-9 lg:px-8">
        {/* Progress Stepper */}
        <nav aria-label="Onboarding progress" className="mb-6 sm:mb-8">
          <ol className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:gap-4">
            {[
              { step: 1, label: "Input method" },
              { step: 2, label: "Business details" },
              { step: 3, label: "Workspace ready" },
            ].map((item) => {
              const isDone = activeStep > item.step;
              const isCurrent = activeStep === item.step;

              return (
                <li
                  key={item.step}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:rounded-full sm:px-3.5 sm:py-1.5",
                    isCurrent
                      ? "border-[#134E4A]/30 bg-white text-[#134E4A] shadow-2xs"
                      : isDone
                        ? "border-[#134E4A]/20 bg-[#E6F0EE] text-[#134E4A]"
                        : "border-[#18221E]/8 bg-[#EFECE6]/70 text-[#18221E]/55"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                      isDone
                        ? "bg-[#134E4A] text-white"
                        : isCurrent
                          ? "bg-[#134E4A] text-white"
                          : "bg-[#18221E]/10 text-[#18221E]/60"
                    )}
                  >
                    {isDone ? (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      item.step
                    )}
                  </span>
                  <span className="truncate">{item.label}</span>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* COMPLETED STATE */}
        {viewMode === "completed" && savedWorkspace ? (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_TASTE }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            <div className="space-y-6 lg:col-span-7 xl:col-span-8">
              <div className="rounded-3xl border border-[#18221E]/10 bg-white p-6 shadow-xs sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F0EE] px-3 py-1 text-xs font-semibold text-[#134E4A]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Workspace saved in Neon Postgres
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#92400E]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Ready for AI Dashboard Engine
                  </span>
                </div>

                <h1 className="mt-4 text-[26px] font-extrabold leading-tight tracking-[-0.03em] text-[#18221E] sm:text-[34px]">
                  {savedWorkspace.businessName} is configured
                </h1>
                <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#18221E]/70">
                  Your account profile, business baseline, and AI-extracted KPI workspace are saved under Postgres Row-Level Security. Open your interactive dashboard anytime or update your baseline and reports below.
                </p>

                {/* Structured Summary Grid */}
                <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#18221E]/10 bg-[#F7F5F0]/70 p-4">
                    <dt className="text-xs font-semibold text-[#18221E]/60">
                      Industry &amp; Model
                    </dt>
                    <dd className="mt-1 text-sm font-bold text-[#18221E]">
                      {getIndustryOption(savedWorkspace.industry).label} ·{" "}
                      {savedWorkspace.businessModel.toUpperCase()}
                    </dd>
                  </div>
                  <div className="rounded-2xl border border-[#18221E]/10 bg-[#F7F5F0]/70 p-4">
                    <dt className="text-xs font-semibold text-[#18221E]/60">
                      Reporting Setup
                    </dt>
                    <dd className="mt-1 text-sm font-bold capitalize text-[#18221E]">
                      {savedWorkspace.reportingCadence} · {savedWorkspace.currency}
                      {savedWorkspace.teamSize ? ` · ${savedWorkspace.teamSize}` : ""}
                    </dd>
                  </div>
                  {savedWorkspace.monthlyRevenue !== null && (
                    <div className="rounded-2xl border border-[#18221E]/10 bg-[#F7F5F0]/70 p-4">
                      <dt className="text-xs font-semibold text-[#18221E]/60">
                        Monthly Revenue Baseline
                      </dt>
                      <dd className="mt-1 font-mono text-base font-bold text-[#18221E] tabular-nums">
                        {formatMoneyCompact(
                          savedWorkspace.monthlyRevenue,
                          savedWorkspace.currency
                        )}
                      </dd>
                    </div>
                  )}
                  {savedWorkspace.primaryGoal && (
                    <div className="rounded-2xl border border-[#18221E]/10 bg-[#F7F5F0]/70 p-4">
                      <dt className="text-xs font-semibold text-[#18221E]/60">
                        Primary Goal
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-[#18221E]">
                        {savedWorkspace.primaryGoal}
                      </dd>
                    </div>
                  )}
                </dl>

                {savedWorkspace.businessStory && (
                  <div className="mt-4 rounded-2xl border border-[#18221E]/10 bg-[#F7F5F0]/50 p-4">
                    <p className="text-xs font-semibold text-[#18221E]/60">
                      Business context provided
                    </p>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#18221E]/85">
                      {savedWorkspace.businessStory}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Link
                    href="/dashboard"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#134E4A] px-5 text-sm font-semibold text-white shadow-xs transition-all duration-150 hover:bg-[#0F3F3C] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2"
                  >
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    Open AI Dashboard
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTab("guided");
                      setViewMode("form");
                    }}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#18221E]/15 bg-white px-5 text-sm font-semibold text-[#18221E] transition-all duration-150 hover:border-[#134E4A] hover:text-[#134E4A] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2"
                  >
                    <PencilLine className="h-4 w-4" aria-hidden="true" />
                    Edit workspace details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTab("document");
                      setViewMode("form");
                    }}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#18221E]/15 bg-white px-5 text-sm font-semibold text-[#18221E] transition-all duration-150 hover:border-[#134E4A] hover:text-[#134E4A] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2"
                  >
                    <FileUp className="h-4 w-4" aria-hidden="true" />
                    Upload another document
                  </button>
                </div>
              </div>
              {/* Live AI Reading Progress & Extracted Understanding Preview */}
              <AiAnalysisPreview
                key={`${savedWorkspace.id}:${latestJob?.id ?? "none"}`}
                workspaceId={savedWorkspace.id}
                initialJob={latestJob}
                initialAnalysis={savedWorkspace.aiAnalysis ?? null}
                onAnalysisSynced={(updatedWs, updatedDocs) => {
                  if (updatedWs) setSavedWorkspace(updatedWs);
                  if (updatedDocs.length > 0) setDocuments(updatedDocs);
                }}
              />
            </div>

            <div className="lg:col-span-5 xl:col-span-4">
              <WorkspacePreviewCard
                profile={profile}
                businessName={savedWorkspace.businessName}
                industry={savedWorkspace.industry}
                businessModel={savedWorkspace.businessModel}
                currency={savedWorkspace.currency}
                reportingCadence={savedWorkspace.reportingCadence}
                monthlyRevenue={savedWorkspace.monthlyRevenue}
                monthlyExpenses={savedWorkspace.monthlyExpenses}
                targetMarginPct={savedWorkspace.targetMarginPct}
                primaryGoal={savedWorkspace.primaryGoal ?? ""}
                documents={documents}
                customKpis={savedWorkspace.kpiDictionary}
                aiAnalysis={
                  latestJob?.resultPayload ?? savedWorkspace.aiAnalysis ?? null
                }
                isCompleted
              />
            </div>
          </motion.section>
        ) : (
          /* ONBOARDING FORM STATE */
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_TASTE }}
          >
            {/* Page Heading */}
            <header className="mb-6 sm:mb-8">
              <h1 className="text-[28px] font-extrabold leading-[1.14] tracking-[-0.03em] text-[#18221E] sm:text-[36px]">
                Set up your business workspace
              </h1>
              <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-[#18221E]/72 sm:text-base">
                Upload a financial PDF or spreadsheet, or fill in the guided columns below. Jovix maps your KPIs and saves your workspace so you can update data every period.
              </p>
            </header>

            {/* Mobile Collapsible Live Blueprint Toggle (< lg) */}
            <div className="mb-5 lg:hidden">
              <button
                type="button"
                aria-expanded={showMobilePreview}
                onClick={() => setShowMobilePreview((prev) => !prev)}
                className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-[#18221E]/12 bg-[#111815] px-4 py-3 text-left text-white shadow-xs"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#F59E0B]">
                    Live Workspace Blueprint
                  </p>
                  <p className="truncate text-sm font-bold">
                    {businessName.trim() || "Your Business"} ·{" "}
                    {getIndustryOption(industry).shortLabel}
                    {documents.length > 0 ? ` · ${documents.length} file` : ""}
                  </p>
                </div>
                {showMobilePreview ? (
                  <ChevronUp className="h-5 w-5 shrink-0 text-white/75" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 text-white/75" aria-hidden="true" />
                )}
              </button>

              {showMobilePreview && (
                <div className="mt-3">
                  <WorkspacePreviewCard
                    profile={profile}
                    businessName={businessName}
                    industry={industry}
                    businessModel={businessModel}
                    currency={currency}
                    reportingCadence={reportingCadence}
                    monthlyRevenue={parsedRevenue}
                    monthlyExpenses={parsedExpenses}
                    targetMarginPct={parsedTargetMargin}
                    primaryGoal={primaryGoal}
                    documents={documents}
                    aiAnalysis={
                      latestJob?.resultPayload ??
                      savedWorkspace?.aiAnalysis ??
                      null
                    }
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Left Column: Mode Switcher + Structured Form */}
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-6 lg:col-span-7 xl:col-span-8"
              >
                {/* Step 1: Choose Input Method */}
                <section aria-labelledby="onboarding-method-heading">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2
                      id="onboarding-method-heading"
                      className="text-[15px] font-bold tracking-tight text-[#18221E]"
                    >
                      1. Choose how to bring your business data
                    </h2>
                    <span className="text-xs font-medium text-[#18221E]/55">
                      You can combine both
                    </span>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label="Onboarding input method"
                    className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
                  >
                    {/* Mode A: Upload PDF / Spreadsheet */}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selectedTab === "document"}
                      onClick={() => {
                        setSelectedTab("document");
                        clearFieldError("businessStory");
                      }}
                      className={cn(
                        "group flex min-h-[116px] flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0] sm:p-5",
                        selectedTab === "document"
                          ? "border-[#134E4A] bg-white ring-1 ring-[#134E4A] shadow-sm"
                          : "border-[#18221E]/12 bg-white/80 hover:border-[#134E4A]/45 hover:bg-white"
                      )}
                    >
                      <div className="flex w-full items-start justify-between gap-3">
                        <div
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                            selectedTab === "document"
                              ? "bg-[#134E4A] text-white"
                              : "bg-[#EFECE6] text-[#18221E]"
                          )}
                        >
                          <FileUp className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span
                          className={cn(
                            "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                            selectedTab === "document"
                              ? "border-[#134E4A] bg-[#134E4A] text-white"
                              : "border-[#18221E]/25 bg-white"
                          )}
                        >
                          {selectedTab === "document" && (
                            <Check className="h-3 w-3" aria-hidden="true" />
                          )}
                        </span>
                      </div>
                      <div className="mt-3">
                        <p className="text-[15px] font-bold text-[#18221E]">
                          Upload PDF or spreadsheet
                        </p>
                        <p className="mt-1 text-[13px] leading-snug text-[#18221E]/65">
                          Attach P&amp;L reports, PDF statements, CSV, or Excel sales exports.
                        </p>
                      </div>
                    </button>

                    {/* Mode B: Guided Business Fields */}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selectedTab === "guided"}
                      onClick={() => {
                        setSelectedTab("guided");
                        clearFieldError("documents");
                      }}
                      className={cn(
                        "group flex min-h-[116px] flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0] sm:p-5",
                        selectedTab === "guided"
                          ? "border-[#134E4A] bg-white ring-1 ring-[#134E4A] shadow-sm"
                          : "border-[#18221E]/12 bg-white/80 hover:border-[#134E4A]/45 hover:bg-white"
                      )}
                    >
                      <div className="flex w-full items-start justify-between gap-3">
                        <div
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                            selectedTab === "guided"
                              ? "bg-[#134E4A] text-white"
                              : "bg-[#EFECE6] text-[#18221E]"
                          )}
                        >
                          <PencilLine className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span
                          className={cn(
                            "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                            selectedTab === "guided"
                              ? "border-[#134E4A] bg-[#134E4A] text-white"
                              : "border-[#18221E]/25 bg-white"
                          )}
                        >
                          {selectedTab === "guided" && (
                            <Check className="h-3 w-3" aria-hidden="true" />
                          )}
                        </span>
                      </div>
                      <div className="mt-3">
                        <p className="text-[15px] font-bold text-[#18221E]">
                          Fill &amp; describe your business
                        </p>
                        <p className="mt-1 text-[13px] leading-snug text-[#18221E]/65">
                          Enter your industry, monthly figures, and story in guided columns.
                        </p>
                      </div>
                    </button>
                  </div>
                </section>

                {/* DOCUMENT MODE: Upload Card First */}
                {selectedTab === "document" && (
                  <section
                    aria-labelledby="upload-card-heading"
                    className="rounded-2xl border border-[#18221E]/10 bg-white p-5 shadow-2xs sm:p-6"
                  >
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div>
                        <h2
                          id="upload-card-heading"
                          className="text-[16px] font-bold tracking-tight text-[#18221E]"
                        >
                          Business documents
                        </h2>
                        <p className="mt-0.5 text-[13.5px] text-[#18221E]/65">
                          Upload your latest financial or operational file so Jovix can extract your baseline KPIs.
                        </p>
                      </div>
                    </div>

                    <DocumentUploadPanel
                      workspaceId={workspaceId}
                      documents={documents}
                      onUploaded={handleDocumentUploaded}
                      onRemoved={handleDocumentRemoved}
                      errorMessage={fieldErrors.documents}
                    />
                  </section>
                )}

                {/* BUSINESS IDENTITY COLUMNS (Required in both modes) */}
                <section
                  aria-labelledby="business-identity-heading"
                  className="rounded-2xl border border-[#18221E]/10 bg-white p-5 shadow-2xs sm:p-6"
                >
                  <div className="mb-5 flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F0EE] text-[#134E4A]">
                      <Building2 className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h2
                        id="business-identity-heading"
                        className="text-[16px] font-bold tracking-tight text-[#18221E]"
                      >
                        Business profile
                      </h2>
                      <p className="text-[13px] text-[#18221E]/60">
                        Used to name your workspace and tailor your starter KPI dictionary.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    {/* Business Name */}
                    <div>
                      <label
                        htmlFor="business-name"
                        className="block text-[13.5px] font-semibold text-[#18221E]"
                      >
                        Business name <span className="text-[#C2410C]">*</span>
                      </label>
                      <input
                        id="business-name"
                        name="businessName"
                        type="text"
                        required
                        maxLength={120}
                        value={businessName}
                        onChange={(e) => {
                          setBusinessName(e.target.value);
                          clearFieldError("businessName");
                        }}
                        placeholder="e.g. Kopi Senja Roastery or Northstar Logistics"
                        aria-invalid={Boolean(fieldErrors.businessName)}
                        aria-describedby={
                          fieldErrors.businessName
                            ? "business-name-error"
                            : undefined
                        }
                        className={cn(
                          "mt-1.5 flex h-12 w-full rounded-xl border bg-white px-3.5 text-base font-medium text-[#18221E] placeholder:font-normal placeholder:text-[#18221E]/40 transition-colors focus-visible:outline-none focus-visible:ring-3 sm:text-sm",
                          fieldErrors.businessName
                            ? "border-[#C2410C] focus-visible:border-[#C2410C] focus-visible:ring-[#C2410C]/15"
                            : "border-[#18221E]/15 hover:border-[#134E4A]/45 focus-visible:border-[#134E4A] focus-visible:ring-[#134E4A]/15"
                        )}
                      />
                      {fieldErrors.businessName && (
                        <p
                          id="business-name-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[#C2410C]"
                        >
                          {fieldErrors.businessName}
                        </p>
                      )}
                    </div>

                    {/* Industry Selector Chips */}
                    <div>
                      <span className="block text-[13.5px] font-semibold text-[#18221E]">
                        Industry <span className="text-[#C2410C]">*</span>
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Business industry"
                        className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4"
                      >
                        {INDUSTRY_OPTIONS.map((opt) => {
                          const isSelected = industry === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              onClick={() => {
                                setIndustry(opt.id);
                                clearFieldError("industry");
                              }}
                              className={cn(
                                "min-h-[44px] rounded-xl border px-3 py-2 text-left text-[13px] font-semibold transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]",
                                isSelected
                                  ? "border-[#134E4A] bg-[#134E4A] text-white shadow-2xs"
                                  : "border-[#18221E]/12 bg-[#F7F5F0]/70 text-[#18221E] hover:border-[#134E4A]/45 hover:bg-white"
                              )}
                            >
                              {opt.shortLabel}
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-1.5 text-xs text-[#18221E]/60">
                        {getIndustryOption(industry).hint}
                      </p>
                      {fieldErrors.industry && (
                        <p
                          role="alert"
                          className="mt-1 text-xs font-medium text-[#C2410C]"
                        >
                          {fieldErrors.industry}
                        </p>
                      )}
                    </div>

                    {/* 2x2 Compact Config Columns */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="business-model"
                          className="block text-[13px] font-semibold text-[#18221E]"
                        >
                          Business model
                        </label>
                        <select
                          id="business-model"
                          value={businessModel}
                          onChange={(e) =>
                            setBusinessModel(e.target.value as BusinessModelId)
                          }
                          className="mt-1.5 flex h-11 w-full rounded-xl border border-[#18221E]/15 bg-white px-3 text-base font-medium text-[#18221E] transition-colors hover:border-[#134E4A]/45 focus-visible:border-[#134E4A] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#134E4A]/15 sm:text-sm"
                        >
                          {BUSINESS_MODEL_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="currency-code"
                          className="block text-[13px] font-semibold text-[#18221E]"
                        >
                          Primary currency
                        </label>
                        <select
                          id="currency-code"
                          value={currency}
                          onChange={(e) =>
                            setCurrency(e.target.value as CurrencyCode)
                          }
                          className="mt-1.5 flex h-11 w-full rounded-xl border border-[#18221E]/15 bg-white px-3 text-base font-medium text-[#18221E] transition-colors hover:border-[#134E4A]/45 focus-visible:border-[#134E4A] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#134E4A]/15 sm:text-sm"
                        >
                          {CURRENCY_OPTIONS.map((opt) => (
                            <option key={opt.code} value={opt.code}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="reporting-cadence"
                          className="block text-[13px] font-semibold text-[#18221E]"
                        >
                          Data update cadence
                        </label>
                        <select
                          id="reporting-cadence"
                          value={reportingCadence}
                          onChange={(e) =>
                            setReportingCadence(
                              e.target.value as ReportingCadence
                            )
                          }
                          className="mt-1.5 flex h-11 w-full rounded-xl border border-[#18221E]/15 bg-white px-3 text-base font-medium text-[#18221E] transition-colors hover:border-[#134E4A]/45 focus-visible:border-[#134E4A] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#134E4A]/15 sm:text-sm"
                        >
                          {REPORTING_CADENCE_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="team-size"
                          className="block text-[13px] font-semibold text-[#18221E]"
                        >
                          Team size
                        </label>
                        <select
                          id="team-size"
                          value={teamSize}
                          onChange={(e) =>
                            setTeamSize(e.target.value as TeamSizeBand)
                          }
                          className="mt-1.5 flex h-11 w-full rounded-xl border border-[#18221E]/15 bg-white px-3 text-base font-medium text-[#18221E] transition-colors hover:border-[#134E4A]/45 focus-visible:border-[#134E4A] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#134E4A]/15 sm:text-sm"
                        >
                          {TEAM_SIZE_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </section>

                {/* GUIDED MODE (or Expanded Context in Document Mode) */}
                {(selectedTab === "guided" || showExtraStoryInDocument) && (
                  <>
                    {/* Financial Baseline Columns */}
                    <section
                      aria-labelledby="financial-baseline-heading"
                      className="rounded-2xl border border-[#18221E]/10 bg-white p-5 shadow-2xs sm:p-6"
                    >
                      <div className="mb-5 flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
                          <TrendingUp className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div>
                          <h2
                            id="financial-baseline-heading"
                            className="text-[16px] font-bold tracking-tight text-[#18221E]"
                          >
                            Monthly financial snapshot
                          </h2>
                          <p className="text-[13px] text-[#18221E]/60">
                            Approximate numbers are fine—you can refine or upload files anytime.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {/* Monthly Revenue */}
                        <div>
                          <label
                            htmlFor="monthly-revenue"
                            className="block text-[13px] font-semibold text-[#18221E]"
                          >
                            Monthly revenue
                          </label>
                          <div className="relative mt-1.5">
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center font-mono text-xs font-semibold text-[#18221E]/55"
                            >
                              {currencySymbol}
                            </span>
                            <input
                              id="monthly-revenue"
                              type="text"
                              inputMode="decimal"
                              value={monthlyRevenueRaw}
                              onChange={(e) => {
                                setMonthlyRevenueRaw(e.target.value);
                                clearFieldError("monthlyRevenue");
                                clearFieldError("businessStory");
                              }}
                              placeholder="150000000"
                              aria-invalid={Boolean(fieldErrors.monthlyRevenue)}
                              className={cn(
                                "flex h-11 w-full rounded-xl border bg-white pl-11 pr-3.5 font-mono text-base font-medium text-[#18221E] tabular-nums placeholder:font-sans placeholder:font-normal placeholder:text-[#18221E]/38 transition-colors focus-visible:outline-none focus-visible:ring-3 sm:text-sm",
                                fieldErrors.monthlyRevenue
                                  ? "border-[#C2410C] focus-visible:ring-[#C2410C]/15"
                                  : "border-[#18221E]/15 hover:border-[#134E4A]/45 focus-visible:border-[#134E4A] focus-visible:ring-[#134E4A]/15"
                              )}
                            />
                          </div>
                          {fieldErrors.monthlyRevenue && (
                            <p
                              role="alert"
                              className="mt-1 text-xs font-medium text-[#C2410C]"
                            >
                              {fieldErrors.monthlyRevenue}
                            </p>
                          )}
                        </div>

                        {/* Monthly Expenses */}
                        <div>
                          <label
                            htmlFor="monthly-expenses"
                            className="block text-[13px] font-semibold text-[#18221E]"
                          >
                            Monthly expenses
                          </label>
                          <div className="relative mt-1.5">
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center font-mono text-xs font-semibold text-[#18221E]/55"
                            >
                              {currencySymbol}
                            </span>
                            <input
                              id="monthly-expenses"
                              type="text"
                              inputMode="decimal"
                              value={monthlyExpensesRaw}
                              onChange={(e) => {
                                setMonthlyExpensesRaw(e.target.value);
                                clearFieldError("monthlyExpenses");
                              }}
                              placeholder="112000000"
                              aria-invalid={Boolean(fieldErrors.monthlyExpenses)}
                              className={cn(
                                "flex h-11 w-full rounded-xl border bg-white pl-11 pr-3.5 font-mono text-base font-medium text-[#18221E] tabular-nums placeholder:font-sans placeholder:font-normal placeholder:text-[#18221E]/38 transition-colors focus-visible:outline-none focus-visible:ring-3 sm:text-sm",
                                fieldErrors.monthlyExpenses
                                  ? "border-[#C2410C] focus-visible:ring-[#C2410C]/15"
                                  : "border-[#18221E]/15 hover:border-[#134E4A]/45 focus-visible:border-[#134E4A] focus-visible:ring-[#134E4A]/15"
                              )}
                            />
                          </div>
                          {fieldErrors.monthlyExpenses && (
                            <p
                              role="alert"
                              className="mt-1 text-xs font-medium text-[#C2410C]"
                            >
                              {fieldErrors.monthlyExpenses}
                            </p>
                          )}
                        </div>

                        {/* Target Margin % */}
                        <div>
                          <label
                            htmlFor="target-margin"
                            className="block text-[13px] font-semibold text-[#18221E]"
                          >
                            Target net margin
                          </label>
                          <div className="relative mt-1.5">
                            <input
                              id="target-margin"
                              type="text"
                              inputMode="decimal"
                              value={targetMarginRaw}
                              onChange={(e) => {
                                setTargetMarginRaw(e.target.value);
                                clearFieldError("targetMarginPct");
                              }}
                              placeholder="25"
                              aria-invalid={Boolean(fieldErrors.targetMarginPct)}
                              className={cn(
                                "flex h-11 w-full rounded-xl border bg-white pl-3.5 pr-9 font-mono text-base font-medium text-[#18221E] tabular-nums placeholder:font-sans placeholder:font-normal placeholder:text-[#18221E]/38 transition-colors focus-visible:outline-none focus-visible:ring-3 sm:text-sm",
                                fieldErrors.targetMarginPct
                                  ? "border-[#C2410C] focus-visible:ring-[#C2410C]/15"
                                  : "border-[#18221E]/15 hover:border-[#134E4A]/45 focus-visible:border-[#134E4A] focus-visible:ring-[#134E4A]/15"
                              )}
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center font-mono text-xs font-semibold text-[#18221E]/55"
                            >
                              %
                            </span>
                          </div>
                          {fieldErrors.targetMarginPct && (
                            <p
                              role="alert"
                              className="mt-1 text-xs font-medium text-[#C2410C]"
                            >
                              {fieldErrors.targetMarginPct}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Derived Live Margin Strip */}
                      {liveProfit !== null && liveMarginPct !== null && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#134E4A]/20 bg-[#E6F0EE]/60 px-4 py-3 text-sm">
                          <span className="font-medium text-[#18221E]">
                            Estimated monthly profit:{" "}
                            <strong className="font-mono font-bold tabular-nums">
                              {formatMoneyCompact(liveProfit, currency)}
                            </strong>
                          </span>
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums",
                              liveMarginPct < 0
                                ? "bg-[#C2410C]/15 text-[#9A3412]"
                                : "bg-[#134E4A] text-white"
                            )}
                          >
                            {liveMarginPct}% net margin
                          </span>
                        </div>
                      )}
                    </section>

                    {/* Story, Goals & Challenges Columns */}
                    <section
                      aria-labelledby="business-story-heading"
                      className="rounded-2xl border border-[#18221E]/10 bg-white p-5 shadow-2xs sm:p-6"
                    >
                      <div className="mb-5 flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F0EE] text-[#134E4A]">
                          <Target className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div>
                          <h2
                            id="business-story-heading"
                            className="text-[16px] font-bold tracking-tight text-[#18221E]"
                          >
                            Tell Jovix about your business
                          </h2>
                          <p className="text-[13px] text-[#18221E]/60">
                            Describe what you sell, your channels, and the decisions you want help making.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-5">
                        {/* Primary Goal + Quick Pick Chips */}
                        <div>
                          <label
                            htmlFor="primary-goal"
                            className="block text-[13.5px] font-semibold text-[#18221E]"
                          >
                            Primary goal for the next 90 days
                          </label>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {GOAL_SUGGESTIONS.map((suggestion) => {
                              const isPicked =
                                primaryGoal.trim().toLowerCase() ===
                                suggestion.toLowerCase();
                              return (
                                <button
                                  key={suggestion}
                                  type="button"
                                  onClick={() => {
                                    setPrimaryGoal(suggestion);
                                    clearFieldError("businessStory");
                                  }}
                                  className={cn(
                                    "min-h-[36px] rounded-full border px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]",
                                    isPicked
                                      ? "border-[#134E4A] bg-[#134E4A] text-white"
                                      : "border-[#18221E]/12 bg-[#F7F5F0] text-[#18221E]/80 hover:border-[#134E4A]/45 hover:bg-white"
                                  )}
                                >
                                  {suggestion}
                                </button>
                              );
                            })}
                          </div>
                          <input
                            id="primary-goal"
                            type="text"
                            maxLength={240}
                            value={primaryGoal}
                            onChange={(e) => {
                              setPrimaryGoal(e.target.value);
                              clearFieldError("businessStory");
                            }}
                            placeholder="Or write your own target, e.g. Reach 28% net margin before Q3"
                            className="mt-2.5 flex h-11 w-full rounded-xl border border-[#18221E]/15 bg-white px-3.5 text-base font-medium text-[#18221E] placeholder:font-normal placeholder:text-[#18221E]/40 transition-colors hover:border-[#134E4A]/45 focus-visible:border-[#134E4A] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#134E4A]/15 sm:text-sm"
                          />
                        </div>

                        {/* Business Story & Operations */}
                        <div>
                          <label
                            htmlFor="business-story"
                            className="block text-[13.5px] font-semibold text-[#18221E]"
                          >
                            Business overview &amp; revenue streams
                          </label>
                          <textarea
                            id="business-story"
                            rows={4}
                            maxLength={4000}
                            value={businessStory}
                            onChange={(e) => {
                              setBusinessStory(e.target.value);
                              clearFieldError("businessStory");
                            }}
                            placeholder="Example: We run 3 coffee outlets in Jakarta plus GrabFood/GoFood delivery. 65% of sales come from beverages and 35% from pastries. Peak days are Friday–Sunday."
                            aria-invalid={Boolean(fieldErrors.businessStory)}
                            aria-describedby={
                              fieldErrors.businessStory
                                ? "business-story-error"
                                : undefined
                            }
                            className={cn(
                              "mt-1.5 w-full rounded-xl border bg-white p-3.5 text-base leading-relaxed text-[#18221E] placeholder:text-[#18221E]/40 transition-colors focus-visible:outline-none focus-visible:ring-3 sm:text-sm",
                              fieldErrors.businessStory
                                ? "border-[#C2410C] focus-visible:ring-[#C2410C]/15"
                                : "border-[#18221E]/15 hover:border-[#134E4A]/45 focus-visible:border-[#134E4A] focus-visible:ring-[#134E4A]/15"
                            )}
                          />
                          {fieldErrors.businessStory && (
                            <p
                              id="business-story-error"
                              role="alert"
                              className="mt-1.5 text-xs font-medium text-[#C2410C]"
                            >
                              {fieldErrors.businessStory}
                            </p>
                          )}
                        </div>

                        {/* Current Challenges / Decisions Needed */}
                        <div>
                          <label
                            htmlFor="key-challenges"
                            className="block text-[13.5px] font-semibold text-[#18221E]"
                          >
                            Key challenges or decisions you want Jovix to help with{" "}
                            <span className="font-normal text-[#18221E]/55">
                              (optional)
                            </span>
                          </label>
                          <textarea
                            id="key-challenges"
                            rows={3}
                            maxLength={1500}
                            value={keyChallenges}
                            onChange={(e) => setKeyChallenges(e.target.value)}
                            placeholder="Example: Ad spend grew 30% last month while net profit stayed flat. Need help deciding which channel or SKU to cut."
                            className="mt-1.5 w-full rounded-xl border border-[#18221E]/15 bg-white p-3.5 text-base leading-relaxed text-[#18221E] placeholder:text-[#18221E]/40 transition-colors hover:border-[#134E4A]/45 focus-visible:border-[#134E4A] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#134E4A]/15 sm:text-sm"
                          />
                        </div>
                      </div>
                    </section>
                  </>
                )}

                {/* Optional Cross-Mode Toggles (Hybrid Support) */}
                {selectedTab === "document" && (
                  <div className="rounded-2xl border border-[#18221E]/10 bg-[#EFECE6]/55 p-4">
                    <button
                      type="button"
                      onClick={() =>
                        setShowExtraStoryInDocument((prev) => !prev)
                      }
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left text-sm font-semibold text-[#18221E]"
                    >
                      <span>
                        {showExtraStoryInDocument
                          ? "Hide optional business story & financial baseline"
                          : "Add optional business story or target margin (recommended)"}
                      </span>
                      {showExtraStoryInDocument ? (
                        <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                )}

                {selectedTab === "guided" && (
                  <div className="rounded-2xl border border-[#18221E]/10 bg-white p-5 shadow-2xs sm:p-6">
                    <button
                      type="button"
                      onClick={() =>
                        setShowExtraUploadInGuided((prev) => !prev)
                      }
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left"
                    >
                      <div>
                        <p className="text-[15px] font-bold text-[#18221E]">
                          Have a PDF or Excel file too?{" "}
                          <span className="font-normal text-[#18221E]/55">
                            (optional)
                          </span>
                        </p>
                        <p className="text-[13px] text-[#18221E]/60">
                          Attach supporting reports now for richer KPI extraction.
                        </p>
                      </div>
                      {showExtraUploadInGuided ? (
                        <ChevronUp className="h-5 w-5 shrink-0 text-[#18221E]/60" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-5 w-5 shrink-0 text-[#18221E]/60" aria-hidden="true" />
                      )}
                    </button>

                    {showExtraUploadInGuided && (
                      <div className="mt-4 border-t border-[#18221E]/8 pt-4">
                        <DocumentUploadPanel
                          workspaceId={workspaceId}
                          documents={documents}
                          onUploaded={handleDocumentUploaded}
                          onRemoved={handleDocumentRemoved}
                          compact
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Form-level Error Banner */}
                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-[#C2410C]/30 bg-[#C2410C]/[0.07] px-4 py-3.5 text-sm font-medium text-[#9A3412]"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <p>{submitError}</p>
                  </div>
                )}

                {/* Primary Submit Action */}
                <div className="flex flex-col gap-3 rounded-2xl border border-[#18221E]/10 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div className="text-xs leading-relaxed text-[#18221E]/65">
                    <p className="font-semibold text-[#18221E]">
                      Saved privately to your Neon workspace
                    </p>
                    <p>You can edit details or upload new period reports anytime.</p>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#134E4A] px-6 text-[15px] font-semibold text-white shadow-sm transition-all duration-150 hover:bg-[#0F3F3C] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 sm:w-auto"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        Saving workspace...
                      </>
                    ) : (
                      <>
                        Save business profile
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Right Column: Sticky Live Dashboard Blueprint Preview (Desktop) */}
              <div className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block xl:col-span-4">
                <WorkspacePreviewCard
                  profile={profile}
                  businessName={businessName}
                  industry={industry}
                  businessModel={businessModel}
                  currency={currency}
                  reportingCadence={reportingCadence}
                  monthlyRevenue={parsedRevenue}
                  monthlyExpenses={parsedExpenses}
                  targetMarginPct={parsedTargetMargin}
                  primaryGoal={primaryGoal}
                  documents={documents}
                  aiAnalysis={
                    latestJob?.resultPayload ??
                    savedWorkspace?.aiAnalysis ??
                    null
                  }
                />
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
