"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  HelpCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  isActiveJobStatus,
  type EnrichedAiAnalysisDTO,
  type IngestionJobDTO,
} from "@/lib/onboarding/ai-types";
import type { DataSourceDTO, WorkspaceDTO } from "@/lib/onboarding/schema";
import { formatIntDeterministic } from "@/lib/dashboard/derive-dashboard";

interface AiAnalysisPreviewProps {
  workspaceId: string;
  initialJob: IngestionJobDTO | null;
  initialAnalysis: EnrichedAiAnalysisDTO | null;
  onAnalysisSynced?: (
    workspace: WorkspaceDTO | null,
    dataSources: DataSourceDTO[]
  ) => void;
}

const POLL_INTERVAL_MS = 2000;
const MAX_POLL_ATTEMPTS = 45;

export function AiAnalysisPreview({
  workspaceId,
  initialJob,
  initialAnalysis,
  onAnalysisSynced,
}: AiAnalysisPreviewProps) {
  const [job, setJob] = useState<IngestionJobDTO | null>(initialJob);
  const [analysis, setAnalysis] = useState<EnrichedAiAnalysisDTO | null>(
    initialJob?.resultPayload ?? initialAnalysis
  );
  const [isTriggering, setIsTriggering] = useState(false);
  const [triggerError, setTriggerError] = useState<string | null>(null);
  const [pollTimedOut, setPollTimedOut] = useState(false);

  const active = isActiveJobStatus(job?.status) && !pollTimedOut;

  // Poll GET /api/onboarding/analysis while job is queued/reading/extracting
  useEffect(() => {
    if (!active) return;

    let cancelled = false;
    let attempts = 0;

    const poll = async () => {
      if (cancelled) return;
      attempts += 1;

      try {
        const res = await fetch("/api/onboarding/analysis", {
          method: "GET",
          cache: "no-store",
        });
        if (!res.ok) return;

        const data = (await res.json().catch(() => null)) as {
          workspace?: WorkspaceDTO | null;
          dataSources?: DataSourceDTO[];
          job?: IngestionJobDTO | null;
        } | null;

        if (cancelled || !data) return;

        if (data.job) {
          setJob(data.job);
          if (data.job.resultPayload) {
            setAnalysis(data.job.resultPayload);
          }
        }
        if (data.workspace?.aiAnalysis) {
          setAnalysis(data.workspace.aiAnalysis);
        }
        if (
          data.job &&
          !isActiveJobStatus(data.job.status) &&
          onAnalysisSynced
        ) {
          onAnalysisSynced(
            data.workspace ?? null,
            Array.isArray(data.dataSources) ? data.dataSources : []
          );
        }
      } catch {
        // Ignore transient network hiccups during polling
      }
    };

    const timer = window.setInterval(() => {
      if (attempts >= MAX_POLL_ATTEMPTS) {
        window.clearInterval(timer);
        if (!cancelled) setPollTimedOut(true);
        return;
      }
      void poll();
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [active, onAnalysisSynced]);

  const handleReanalyze = async () => {
    if (isTriggering || active) return;
    setTriggerError(null);
    setPollTimedOut(false);
    setIsTriggering(true);

    try {
      const res = await fetch("/api/onboarding/analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId }),
      });

      const data = (await res.json().catch(() => null)) as {
        job?: IngestionJobDTO;
        error?: string;
      } | null;

      if (!res.ok || !data?.job) {
        setTriggerError(
          data?.error || "Unable to start AI analysis. Please try again."
        );
        return;
      }

      setJob(data.job);
      if (data.job.resultPayload) {
        setAnalysis(data.job.resultPayload);
      }
    } catch {
      setTriggerError("Network error while contacting AI engine.");
    } finally {
      setIsTriggering(false);
    }
  };

  return (
    <section
      aria-labelledby="ai-understanding-heading"
      className="onb-panel rounded-3xl p-6 sm:p-8"
    >
      {/* Card Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[13.5px] font-bold text-[#134E4A]">
            AI Understanding Preview
          </p>
          <h2
            id="ai-understanding-heading"
            className="mt-1.5 text-[22px] font-extrabold tracking-tight text-[#141D1A] sm:text-[26px]"
          >
            What Jovix AI read from your business data
          </h2>
        </div>

        <button
          type="button"
          onClick={() => void handleReanalyze()}
          disabled={isTriggering || active}
          className="onb-btn-ghost inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#141D1A]/16 bg-[#F7F5F0] px-4 text-[14px] font-semibold text-[#141D1A] hover:bg-white hover:text-[#134E4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] disabled:pointer-events-none disabled:opacity-60"
        >
          {isTriggering || active ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{active ? "Analyzing..." : "Re-analyze with AI"}</span>
        </button>
      </div>

      {/* Trigger Error */}
      {triggerError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#C2410C]/30 bg-[#C2410C]/[0.06] px-4 py-3 text-sm font-medium text-[#9A3412]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{triggerError}</p>
        </div>
      )}

      {/* LIVE PROGRESS STATE */}
      {active && job && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 rounded-2xl border border-[#134E4A]/20 bg-[#E6F0EE]/55 p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Loader2
                className="h-4 w-4 shrink-0 animate-spin text-[#134E4A]"
                aria-hidden="true"
              />
              <p className="text-sm font-bold text-[#18221E]">
                {job.statusMessage || "Reading your business documents and profile..."}
              </p>
            </div>
            <span className="font-mono text-xs font-bold text-[#134E4A] tabular-nums">
              {job.progressPct}%
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/80">
            <div
              className="h-full rounded-full bg-[#134E4A] transition-all duration-500"
              style={{ width: `${Math.max(12, job.progressPct)}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-[#18221E]/65">
            Python FastAPI is extracting numbers deterministically and synthesizing your business profile with Gemini AI.
          </p>
        </div>
      )}

      {/* POLL TIMEOUT RECOVERY */}
      {pollTimedOut && isActiveJobStatus(job?.status) && (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-[#D97706]/35 bg-[#FEF3C7]/60 p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#92400E]">
                AI analysis is taking longer than expected
              </p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-[#92400E]/85">
                Ensure the Python FastAPI server is running, then click Re-analyze with AI to try again.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* FAILED STATE */}
      {!active && job?.status === "failed" && (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-[#C2410C]/30 bg-[#C2410C]/[0.06] p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#C2410C]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#9A3412]">
                {job.statusMessage || "AI reading did not complete"}
              </p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-[#9A3412]/85">
                {job.errorMessage ||
                  "Make sure the Python FastAPI service is running, then click Re-analyze with AI."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* EMPTY / NOT ANALYZED YET */}
      {!active && !analysis && job?.status !== "failed" && (
        <div className="mt-5 rounded-2xl border border-[#18221E]/10 bg-[#F7F5F0]/70 p-5 text-sm text-[#18221E]/75">
          Click <strong>Re-analyze with AI</strong> to let Python FastAPI and Gemini read your uploaded documents and business description.
        </div>
      )}

      {/* READY ANALYSIS PREVIEW */}
      {analysis && (
        <div className="mt-6 space-y-6">
          {/* Invalid Document Diagnostic Gate in Preview */}
          {analysis.displayMode === "invalid_document" && (
            <div
              role="alert"
              className="rounded-2xl border border-[#C2410C]/35 bg-[#C2410C]/[0.06] p-4 sm:p-5"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C2410C]" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#9A3412]">
                    Document did not contain verifiable financial tables
                  </p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-[#9A3412]/85">
                    {analysis.documentDiagnostics?.invalidReason ||
                      "Upload a financial statement (P&L, Balance Sheet, Cash Flow, or sales CSV/Excel) or fill in manual numbers."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Verification Warnings (Scale mismatch, consistency variance, partial pages) */}
          {analysis.verificationWarnings &&
            analysis.verificationWarnings.filter((w) => w.needsReview).length > 0 && (
              <div
                role="status"
                className="rounded-2xl border border-[#D97706]/35 bg-[#FEF3C7]/60 p-4"
              >
                <p className="text-[13px] font-bold uppercase tracking-wide text-[#92400E]">
                  Verification Notices ({analysis.verificationWarnings.filter((w) => w.needsReview).length})
                </p>
                <ul className="mt-2 space-y-1.5 text-[13.5px] text-[#78350F]">
                  {analysis.verificationWarnings
                    .filter((w) => w.needsReview)
                    .map((w, idx) => (
                      <li key={`${w.code}-${idx}`}>
                        <strong>{w.title}:</strong> {w.message}
                      </li>
                    ))}
                </ul>
              </div>
            )}

          {/* Executive Summary + Readiness Score + Document Diagnostics Pills */}
          <div className="rounded-2xl border border-[#134E4A]/18 bg-[#F7F5F0]/85 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[13.5px] font-bold uppercase tracking-wide text-[#134E4A]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {analysis.analysis.detectedBusinessType}
                </span>
                {analysis.documentDiagnostics?.detectedPeriod && (
                  <span className="rounded-full border border-[#134E4A]/20 bg-white px-2.5 py-0.5 text-[12px] font-semibold text-[#141D1A]">
                    Period: {analysis.documentDiagnostics.detectedPeriod}
                  </span>
                )}
                {analysis.documentDiagnostics && analysis.documentDiagnostics.scaleFactor > 1 && (
                  <span className="rounded-full border border-[#134E4A]/20 bg-white px-2.5 py-0.5 font-mono text-[11.5px] font-semibold text-[#134E4A]">
                    Scale ×{formatIntDeterministic(analysis.documentDiagnostics.scaleFactor)}
                  </span>
                )}
              </div>
              <span className="onb-num text-[14px] font-extrabold text-[#134E4A]">
                {analysis.completeness
                  ? `Core Coverage: ${analysis.completeness.verifiedCoreCount}/${analysis.completeness.totalCoreCount} (${analysis.completeness.coveragePct}%)`
                  : `Data Readiness: ${analysis.analysis.readinessScore}/100`}
              </span>
            </div>
            <p className="mt-3 text-[15.5px] leading-relaxed text-[#141D1A]">
              {analysis.analysis.businessSummary}
            </p>
          </div>

          {/* Extracted Metrics with Source Citations & Evidence Quotes */}
          {analysis.analysis.extractedMetrics.length > 0 && (
            <div>
              <h3 className="text-[15.5px] font-bold text-[#141D1A]">
                Verified figures &amp; derived KPIs ({analysis.analysis.extractedMetrics.length})
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {analysis.analysis.extractedMetrics.map((metric, idx) => (
                  <div
                    key={`${metric.key}-${idx}`}
                    className="onb-stat-card rounded-2xl border border-[#141D1A]/10 bg-white p-4.5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[13.5px] font-semibold text-[#141D1A]/68">
                        {metric.label}
                      </p>
                      {metric.sourceType && (
                        <span className="shrink-0 rounded-full border border-[#134E4A]/15 bg-[#F7F5F0] px-2 py-0.5 text-[10.5px] font-bold uppercase text-[#134E4A]">
                          {metric.sourceType === "deterministic_derived"
                            ? "Derived"
                            : metric.sourceType === "manual_input"
                              ? "Manual"
                              : "Verified"}
                        </span>
                      )}
                    </div>
                    <p className="onb-num mt-1.5 text-[20px] font-extrabold text-[#141D1A]">
                      {metric.displayValue}
                    </p>
                    <p className="mt-1.5 truncate text-[13px] text-[#141D1A]/62">
                      Source: {metric.sourceReference}
                      {metric.period ? ` · ${metric.period}` : ""}
                    </p>
                    {metric.evidenceQuote && (
                      <p className="mt-1 line-clamp-1 font-mono text-[11.5px] text-[#141D1A]/55">
                        &ldquo;{metric.evidenceQuote}&rdquo;
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Documents Read Summary */}
          {analysis.analysis.documentSummaries.length > 0 && (
            <div>
              <h3 className="text-[15.5px] font-bold text-[#141D1A]">
                Documents read by AI ({analysis.analysis.documentSummaries.length})
              </h3>
              <div className="mt-3 space-y-3">
                {analysis.analysis.documentSummaries.map((doc, idx) => (
                  <div
                    key={`${doc.fileName}-${idx}`}
                    className="onb-stat-card rounded-2xl border border-[#141D1A]/10 bg-[#F7F5F0]/65 p-4.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <FileText
                          className="h-4.5 w-4.5 shrink-0 text-[#134E4A]"
                          aria-hidden="true"
                        />
                        <p className="truncate text-[15px] font-bold text-[#141D1A]">
                          {doc.fileName}
                        </p>
                      </div>
                      {doc.detectedPeriod && (
                        <span className="text-[13px] font-semibold text-[#141D1A]/68">
                          {doc.detectedPeriod}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-[#141D1A]/82">
                      {doc.summary}
                    </p>
                    {doc.keyHighlights.length > 0 && (
                      <ul className="mt-2.5 space-y-1.5 text-[13.5px] text-[#141D1A]/75">
                        {doc.keyHighlights.map((hl, hIdx) => (
                          <li key={hIdx} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]"
                            />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Initial Insights + Missing Data Questions */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {analysis.analysis.initialInsights.length > 0 && (
              <div className="rounded-2xl border border-[#141D1A]/10 bg-[#F7F5F0]/65 p-4.5">
                <h3 className="text-[13.5px] font-bold uppercase tracking-wide text-[#134E4A]">
                  Initial Business Signals
                </h3>
                <ul className="mt-3 space-y-2.5 text-[14.5px] leading-relaxed text-[#141D1A]/85">
                  {analysis.analysis.initialInsights.map((insight, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#134E4A]"
                        aria-hidden="true"
                      />
                      <span>{insight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.analysis.missingDataQuestions.length > 0 && (
              <div className="rounded-2xl border border-[#D97706]/25 bg-[#FEF3C7]/45 p-4.5">
                <h3 className="text-[13.5px] font-bold uppercase tracking-wide text-[#92400E]">
                  Optional Data to Strengthen Dashboard
                </h3>
                <ul className="mt-3 space-y-2.5 text-[14.5px] leading-relaxed text-[#141D1A]/85">
                  {analysis.analysis.missingDataQuestions.map((q, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <HelpCircle
                        className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#B45309]"
                        aria-hidden="true"
                      />
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
