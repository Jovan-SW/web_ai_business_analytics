"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileCheck2,
  FileWarning,
  Link2,
  Loader2,
  Lock,
  PencilLine,
  Quote,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import type {
  CompletenessSummaryDTO,
  DocumentDiagnosticsDTO,
  LockedMetricDTO,
  MetricConflictCandidateDTO,
  MetricConflictDTO,
  MetricSourceType,
  UnmappedItemDTO,
  VerificationWarningDTO,
  VerifiedMetricDTO,
} from "@/lib/onboarding/ai-types";
import type { CurrencyCode } from "@/lib/onboarding/schema";
import {
  formatIntDeterministic,
  type AdaptiveKpiTileItem,
} from "@/lib/dashboard/derive-dashboard";
import {
  CANONICAL_METRIC_META,
  formatMetricValueCompact,
} from "@/lib/dashboard/accounting-engine";

export const SOURCE_TYPE_META: Record<
  MetricSourceType,
  { label: string; textClass: string; desc: string }
> = {
  manual_input: {
    label: "Manual",
    textClass: "text-[var(--jv-primary-ink)]",
    desc: "Priority 1 — Direct user manual input",
  },
  user_mapped_item: {
    label: "Mapped",
    textClass: "text-[#92400E]",
    desc: "Priority 2 — Mapped from verified document line item",
  },
  verified_document: {
    label: "Document",
    textClass: "text-[var(--jv-faint)]",
    desc: "Priority 3 — Extracted with verified text evidence",
  },
  deterministic_derived: {
    label: "Derived",
    textClass: "text-[var(--jv-up)]",
    desc: "Priority 4 — Computed deterministically in backend",
  },
};

export function SourceBadge({
  sourceType,
  needsReview = false,
  compact = false,
}: {
  sourceType: MetricSourceType;
  needsReview?: boolean;
  compact?: boolean;
}) {
  const meta = SOURCE_TYPE_META[sourceType];
  return (
    <span className="inline-flex items-center gap-2">
      <span
        title={meta.desc}
        className={`inline-flex items-center gap-1 font-semibold tracking-wide uppercase ${
          compact ? "text-[10.5px]" : "text-[11px]"
        } ${meta.textClass}`}
      >
        {sourceType === "deterministic_derived" ? (
          <Calculator size={10} aria-hidden="true" />
        ) : sourceType === "verified_document" ? (
          <FileCheck2 size={10} aria-hidden="true" />
        ) : sourceType === "user_mapped_item" ? (
          <Link2 size={10} aria-hidden="true" />
        ) : (
          <PencilLine size={10} aria-hidden="true" />
        )}
        {meta.label}
      </span>
      {needsReview && (
        <span
          title="Flagged by accounting consistency check — click to review"
          className="inline-flex items-center gap-0.5 text-[10.5px] font-bold uppercase tracking-wide text-[var(--jv-warn)]"
        >
          <AlertTriangle size={10} aria-hidden="true" />
          Review
        </span>
      )}
    </span>
  );
}

/* ── 1. Invalid Document Diagnostic Gate (blocks empty dashboard) ────────── */
export function InvalidDocumentDiagnosticCard({
  diagnostics,
  businessName,
  onUploadClick,
  onQuickManualSave,
  isSaving,
}: {
  diagnostics: DocumentDiagnosticsDTO | null;
  businessName: string;
  onUploadClick: () => void;
  onQuickManualSave: (entries: Array<{ metricKey: string; value: string }>) => Promise<boolean>;
  isSaving: boolean;
}) {
  const [showManual, setShowManual] = useState(false);
  const [revInput, setRevInput] = useState("");
  const [expInput, setExpInput] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const docTypeLabel = (diagnostics?.documentType ?? "non_financial").replace(/_/g, " ");
  const reason =
    diagnostics?.invalidReason ||
    "The uploaded file does not contain verifiable financial tables or numeric business metrics.";

  const handleSubmitQuick = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const entries: Array<{ metricKey: string; value: string }> = [];
    if (revInput.trim()) entries.push({ metricKey: "revenue", value: revInput.trim() });
    if (expInput.trim()) entries.push({ metricKey: "total_expenses", value: expInput.trim() });
    if (entries.length === 0) {
      setLocalError("Enter at least Revenue or Total Expenses to build your dashboard.");
      return;
    }
    const ok = await onQuickManualSave(entries);
    if (!ok) {
      setLocalError("Please enter valid numeric values (e.g. 120000000 or 45,000).");
    }
  };

  return (
    <section
      role="alert"
      aria-label="Invalid document diagnostic"
      data-jv-3d="wide"
      className="jv-pane border-2 border-[var(--jv-warn)]/35 p-6 sm:p-8"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <span className="jv-z3 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--jv-warn-soft)] text-[var(--jv-warn)]">
            <FileWarning size={24} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="jv-z1 flex flex-wrap items-center gap-2">
              <span className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-[var(--jv-warn)]">
                Document Rejected Before Dashboard
              </span>
              <span className="jv-faint text-xs font-semibold capitalize">
                · {docTypeLabel}
              </span>
            </div>
            <h2 className="jv-z2 jv-z2-title mt-2 text-[22px] font-bold tracking-[-0.02em]">
              No verifiable financial figures found for {businessName}
            </h2>
            <p className="jv-muted jv-z1 mt-2 max-w-2xl text-[15px] leading-relaxed">
              {reason}
            </p>
            {diagnostics && diagnostics.completenessWarnings.length > 0 && (
              <ul className="mt-3 space-y-1 text-[13.5px] text-[var(--jv-muted)]">
                {diagnostics.completenessWarnings.map((w, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <AlertCircle size={14} className="mt-0.5 shrink-0 text-[var(--jv-warn)]" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onUploadClick}
            className="jv-btn jv-btn-ink"
          >
            <UploadCloud size={15} aria-hidden="true" />
            Upload financial report
          </button>
          <button
            type="button"
            onClick={() => setShowManual((s) => !s)}
            className="jv-btn"
          >
            <PencilLine size={15} aria-hidden="true" />
            {showManual ? "Hide quick input" : "Enter numbers here"}
          </button>
          <Link href="/onboarding" className="jv-btn">
            Full guided setup
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {showManual && (
        <form
          onSubmit={(e) => void handleSubmitQuick(e)}
          className="mt-6 rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-4 sm:p-5"
        >
          <p className="text-sm font-bold">Quick manual baseline (unlocks core KPIs immediately)</p>
          <p className="jv-faint mt-0.5 text-xs">
            Enter your actual revenue and expenses — Jovix will compute profit and net margin deterministically.
          </p>
          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold">Revenue</label>
              <input
                type="text"
                inputMode="decimal"
                value={revInput}
                onChange={(e) => setRevInput(e.target.value)}
                placeholder="e.g. 150,000,000"
                className="jv-input mt-1 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Total Expenses</label>
              <input
                type="text"
                inputMode="decimal"
                value={expInput}
                onChange={(e) => setExpInput(e.target.value)}
                placeholder="e.g. 110,000,000"
                className="jv-input mt-1 text-sm"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={isSaving}
                className="jv-btn jv-btn-ink w-full"
              >
                {isSaving ? (
                  <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCircle2 size={14} aria-hidden="true" />
                )}
                Save &amp; unlock dashboard
              </button>
            </div>
          </div>
          {localError && (
            <p className="mt-2 text-xs font-semibold text-[var(--jv-down)]">{localError}</p>
          )}
        </form>
      )}
    </section>
  );
}

/* ── 2. Verification & Consistency Warning Banner (+ Conflict Resolver) ─── */
export function VerificationWarningBanner({
  warnings,
  conflicts,
  completeness,
  diagnostics,
  onResolveConflict,
  onReviewClick,
  isSaving,
}: {
  warnings: VerificationWarningDTO[];
  conflicts: MetricConflictDTO[];
  completeness: CompletenessSummaryDTO;
  diagnostics: DocumentDiagnosticsDTO | null;
  onResolveConflict: (metricKey: string, candidate: MetricConflictCandidateDTO) => Promise<void>;
  onReviewClick: () => void;
  isSaving: boolean;
}) {
  const [expanded, setExpanded] = useState(conflicts.length > 0);
  const actionableWarnings = warnings.filter((w) => w.severity !== "info" || w.needsReview);
  const hasBanner = actionableWarnings.length > 0 || conflicts.length > 0;

  if (!hasBanner) return null;

  return (
    <section
      role="status"
      aria-label="Verification warnings"
      data-jv-3d="wide"
      className="jv-pane jv-warn-glass rounded-2xl border border-[var(--jv-warn)]/40 bg-[var(--jv-warn-soft)]/75 p-4 text-[var(--jv-text)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="jv-z3 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--jv-warn)]/15 text-[var(--jv-warn)]">
            <ShieldAlert size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="jv-z2 text-[14px] font-bold">
              {conflicts.length > 0
                ? `${conflicts.length} metric conflict(s) & ${actionableWarnings.length} verification notice(s) need review`
                : `${actionableWarnings.length} accounting verification notice(s) detected`}
            </p>
            <p className="jv-muted jv-z1 text-[12.5px]">
              Numbers are preserved verbatim without silent edits.
              {diagnostics?.scaleEvidence
                ? ` Detected scale: ${diagnostics.scaleEvidence} (×${formatIntDeterministic(diagnostics.scaleFactor)}).`
                : ""}
              {` Coverage: ${completeness.verifiedCoreCount}/${completeness.totalCoreCount} core KPIs (${completeness.coveragePct}%).`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReviewClick}
            className="jv-btn jv-btn-sm"
          >
            Inspect ledger
          </button>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="jv-btn jv-btn-sm jv-btn-ink"
          >
            {expanded ? "Hide details" : "Review flags"}
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 space-y-3 border-t border-[var(--jv-warn)]/20 pt-3.5">
          {actionableWarnings.map((w, idx) => (
            <div
              key={`${w.code}-${idx}`}
              className="rounded-xl border border-[var(--jv-line)] bg-[var(--jv-surface)] p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13.5px] font-bold">{w.title}</p>
                {w.affectedMetricKeys.length > 0 && (
                  <span className="jv-faint text-[11.5px] font-mono">
                    {w.affectedMetricKeys.join(", ")}
                  </span>
                )}
              </div>
              <p className="jv-muted mt-1 text-[13px] leading-relaxed">{w.message}</p>
            </div>
          ))}

          {conflicts.map((conflict) => (
            <div
              key={conflict.metricKey}
              className="rounded-xl border border-[var(--jv-warn)]/35 bg-[var(--jv-surface)] p-3.5"
            >
              <p className="text-[13.5px] font-bold">
                Resolve conflict for {conflict.metricLabel}
                {conflict.periodLabel ? ` (${conflict.periodLabel})` : ""}
              </p>
              <p className="jv-muted mt-0.5 text-[12.5px]">
                Multiple sources reported differing figures. Select the authoritative value:
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {conflict.candidates.map((cand, idx) => (
                  <button
                    key={`${conflict.metricKey}-${idx}`}
                    type="button"
                    disabled={isSaving}
                    data-jv-3d="sub"
                    onClick={() => void onResolveConflict(conflict.metricKey, cand)}
                    className="jv-surface-card flex items-start justify-between gap-3 rounded-xl border border-[var(--jv-line-2)] bg-[var(--jv-surface-2)] p-3 text-left transition-colors hover:border-[var(--jv-primary)]"
                  >
                    <div className="min-w-0">
                      <p className="jv-z4 font-mono text-[15px] font-bold">{cand.displayValue}</p>
                      <p className="jv-faint jv-z1 mt-0.5 truncate text-[12px]">{cand.sourceReference}</p>
                      {cand.evidenceQuote && (
                        <p className="jv-muted mt-1 line-clamp-2 font-mono text-[11px]">
                          &ldquo;{cand.evidenceQuote}&rdquo;
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 text-[11.5px] font-bold text-[var(--jv-primary-ink)]">
                      Use this
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ── 3. Verified Highlights & Substituted Analytics Card ────────────────── */
export function VerifiedHighlightsCard({
  metrics,
  unmappedItems,
  diagnostics,
  currency,
  onInspectMetric,
  onMapUnmapped,
  isSaving,
}: {
  metrics: VerifiedMetricDTO[];
  unmappedItems: UnmappedItemDTO[];
  diagnostics: DocumentDiagnosticsDTO | null;
  currency: CurrencyCode;
  onInspectMetric: (m: VerifiedMetricDTO) => void;
  onMapUnmapped: (targetKey: string, item: UnmappedItemDTO) => Promise<void>;
  isSaving: boolean;
}) {
  const [selectedTargets, setSelectedTargets] = useState<Record<string, string>>({});

  const editableKeyOptions = Object.values(CANONICAL_METRIC_META).filter((m) => !m.isDerivedOnly);

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="jv-z2 jv-z2-title text-[17px] font-bold">
            Verified Document Metrics &amp; Line Items
          </h2>
          <p className="jv-faint jv-z1 text-[13px]">
            {diagnostics?.detectedPeriod
              ? `Period: ${diagnostics.detectedPeriod}${
                  diagnostics.selectedPeriodColumn &&
                  diagnostics.selectedPeriodColumn !== diagnostics.detectedPeriod
                    ? ` · Column "${diagnostics.selectedPeriodColumn}"`
                    : ""
                }`
              : "Every figure below is backed by verbatim text evidence or deterministic backend math"}
          </p>
        </div>
      </header>

      <div className="space-y-3">
        {metrics.length > 0 && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {metrics.slice(0, 6).map((rec) => (
              <button
                key={rec.key}
                type="button"
                data-jv-3d="sub"
                onClick={() => onInspectMetric(rec)}
                className="jv-surface-card flex flex-col justify-between rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-3.5 text-left transition-colors hover:border-[var(--jv-primary)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="jv-faint jv-z2 truncate text-[12.5px] font-semibold">{rec.label}</p>
                  {rec.needsReview && (
                    <span className="jv-z3 shrink-0 text-[11px] font-bold text-[var(--jv-warn)]">
                      Review
                    </span>
                  )}
                </div>
                <p className="jv-z4 mt-1 font-mono text-[19px] font-bold leading-tight">
                  {rec.displayValue}
                </p>
                <p className="jv-faint jv-z1 mt-1 truncate text-[11.5px]">{rec.sourceReference}</p>
              </button>
            ))}
          </div>
        )}

        {unmappedItems.length > 0 && (
          <div className="rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-3.5">
            <p className="text-[12.5px] font-bold uppercase tracking-wider text-[var(--jv-primary-ink)]">
              Additional Verified Figures in Document ({unmappedItems.length})
            </p>
            <div className="mt-2.5 space-y-2">
              {unmappedItems.slice(0, 4).map((item) => {
                const chosenKey =
                  selectedTargets[item.id] ?? item.suggestedMetricKey ?? "operating_expenses";
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--jv-line)] bg-[var(--jv-surface)] px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[13.5px] font-bold">{item.originalLabel}</p>
                        <span className="font-mono text-[13.5px] font-bold text-[var(--jv-primary-ink)]">
                          {formatMetricValueCompact(item.value, item.unit, currency)}
                        </span>
                      </div>
                      <p className="jv-faint truncate text-[11.5px]">{item.sourceReference}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <select
                        aria-label={`Map ${item.originalLabel} to KPI`}
                        value={chosenKey}
                        onChange={(e) =>
                          setSelectedTargets((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        className="jv-input !min-h-[34px] !py-1 text-xs"
                      >
                        {editableKeyOptions.map((opt) => (
                          <option key={opt.key} value={opt.key}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void onMapUnmapped(chosenKey, item)}
                        className="jv-btn jv-btn-sm jv-btn-ink shrink-0"
                      >
                        Map
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── 4. Document Summary Mode View (valid doc with < 2 core KPIs) ────────── */
export function DocumentSummaryModeView({
  businessName,
  diagnostics,
  completeness,
  adaptiveTiles,
  unmappedItems,
  currency,
  onInspectTile,
  onMapUnmapped,
  onUploadClick,
  isSaving,
}: {
  businessName: string;
  diagnostics: DocumentDiagnosticsDTO | null;
  completeness: CompletenessSummaryDTO;
  adaptiveTiles: AdaptiveKpiTileItem[];
  unmappedItems: UnmappedItemDTO[];
  currency: CurrencyCode;
  onInspectTile: (tile: AdaptiveKpiTileItem) => void;
  onMapUnmapped: (targetKey: string, item: UnmappedItemDTO) => Promise<void>;
  onUploadClick: () => void;
  isSaving: boolean;
}) {
  const docTypeLabel = (diagnostics?.documentType ?? "financial_report").replace(/_/g, " ");

  return (
    <section
      aria-label="Document summary mode"
      data-jv-3d="wide"
      className="jv-pane p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--jv-line)] pb-4">
        <div className="min-w-0">
          <div className="jv-z1 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.1em] text-[var(--jv-primary-ink)]">
              <Sparkles size={12} aria-hidden="true" />
              Document Summary
            </span>
            <span className="jv-faint text-xs font-semibold capitalize">
              · {docTypeLabel}
              {diagnostics?.detectedPeriod ? ` · ${diagnostics.detectedPeriod}` : ""}
            </span>
          </div>
          <h2 className="jv-z2 jv-z2-title mt-2 text-[20px] font-bold">
            Partial financial snapshot verified for {businessName}
          </h2>
          <p className="jv-muted jv-z1 mt-1 max-w-2xl text-[14px] leading-relaxed">
            Your document is valid, with{" "}
            <strong>
              {completeness.verifiedCoreCount} of {completeness.totalCoreCount}
            </strong>{" "}
            core KPIs available so far. Empty dashboard widgets are hidden automatically — map a document line item, enter missing variables below, or upload a complementary statement to unlock the full dashboard.
          </p>
        </div>

        <button type="button" onClick={onUploadClick} className="jv-btn jv-btn-ink jv-z3 shrink-0">
          <UploadCloud size={15} aria-hidden="true" />
          Upload complementary report
        </button>
      </div>

      {adaptiveTiles.length > 0 && (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {adaptiveTiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              data-jv-3d="sub"
              onClick={() => onInspectTile(tile)}
              className="jv-surface-card flex flex-col justify-between rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-4 text-left transition-colors hover:border-[var(--jv-primary)]"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="jv-faint jv-z2 truncate text-[13px] font-semibold">{tile.label}</p>
                <span className="jv-z3">
                  <SourceBadge sourceType={tile.sourceType} needsReview={tile.needsReview} compact />
                </span>
              </div>
              <p className="jv-z4 mt-2 font-mono text-[24px] font-bold leading-tight">
                {tile.displayValue}
              </p>
              <p className="jv-faint jv-z1 mt-2 truncate text-[12px]">{tile.sublineText}</p>
            </button>
          ))}
        </div>
      )}

      {unmappedItems.length > 0 && (
        <div className="mt-5">
          <VerifiedHighlightsCard
            metrics={[]}
            unmappedItems={unmappedItems}
            diagnostics={diagnostics}
            currency={currency}
            onInspectMetric={() => {}}
            onMapUnmapped={onMapUnmapped}
            isSaving={isSaving}
          />
        </div>
      )}
    </section>
  );
}

/* ── 5. Consolidated Locked Metrics Quick-Action Panel (OUTSIDE Main Grid) ─ */
export function LockedMetricsQuickActionPanel({
  lockedMetrics,
  unmappedItems,
  completeness,
  diagnostics,
  currency,
  onSaveManualInputs,
  onMapUnmapped,
  onUploadComplementary,
  isSaving,
}: {
  lockedMetrics: LockedMetricDTO[];
  unmappedItems: UnmappedItemDTO[];
  completeness: CompletenessSummaryDTO;
  diagnostics: DocumentDiagnosticsDTO | null;
  currency: CurrencyCode;
  onSaveManualInputs: (entries: Array<{ metricKey: string; value: string }>) => Promise<boolean>;
  onMapUnmapped: (targetKey: string, item: UnmappedItemDTO) => Promise<void>;
  onUploadComplementary: () => void;
  isSaving: boolean;
}) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  if (lockedMetrics.length === 0 && unmappedItems.length === 0) {
    return null;
  }

  const unmappedById = new Map(unmappedItems.map((u) => [u.id, u]));

  const handleMicroSave = async (metric: LockedMetricDTO, e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const entries: Array<{ metricKey: string; value: string }> = [];
    for (const req of metric.requiredInputs) {
      const val = (draftValues[`${metric.key}:${req.key}`] ?? "").trim();
      if (val !== "") {
        entries.push({ metricKey: req.key, value: val });
      }
    }
    if (entries.length === 0) {
      setFormError("Enter a numeric value (including 0 if explicitly zero) before saving.");
      return;
    }
    const ok = await onSaveManualInputs(entries);
    if (ok) {
      setOpenKey(null);
      setFormError(null);
    } else {
      setFormError("Invalid number format. Example: 125000000 or 45,500.");
    }
  };

  return (
    <section
      aria-label="Locked KPIs and quick completion actions"
      data-jv-3d="wide"
      className="jv-pane mt-2 p-5 sm:p-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="jv-z3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--jv-well)] text-[var(--jv-primary-ink)]">
            <Lock size={17} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="jv-z2 jv-z2-title text-[16.5px] font-bold">
                Unavailable KPIs ({lockedMetrics.length})
              </h2>
              <span className="jv-faint jv-z3 font-mono text-[12px] font-semibold">
                {completeness.verifiedCoreCount}/{completeness.totalCoreCount} active
              </span>
            </div>
            <p className="jv-faint jv-z1 mt-0.5 text-[13px]">
              Consolidated outside the main grid so you never see empty cards — unlock any metric via 1-click mapping, micro-input, or a complementary report.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onUploadComplementary}
            className="jv-btn jv-btn-sm jv-btn-ink"
          >
            <UploadCloud size={14} aria-hidden="true" />
            Upload complementary doc
            {diagnostics?.detectedPeriod ? ` (${diagnostics.detectedPeriod})` : ""}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="jv-btn jv-btn-sm"
          >
            {collapsed ? "Expand" : "Minimize"}
            {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
        </div>
      </header>

      {!collapsed && (
        <div className="mt-4 space-y-2.5">
          {lockedMetrics.map((lm) => {
            const isMicroOpen = openKey === lm.key;
            const suggestedItems = lm.suggestedUnmappedIds
              .map((id) => unmappedById.get(id))
              .filter((u): u is UnmappedItemDTO => Boolean(u));
            const fallbackUnmapped =
              suggestedItems.length > 0 ? suggestedItems : unmappedItems.slice(0, 2);
            const primaryInputKey = lm.requiredInputs[0]?.key ?? lm.key;

            return (
              <div
                key={lm.key}
                data-jv-3d="sub"
                className="jv-surface-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="jv-z2 text-[14.5px] font-bold">{lm.label}</p>
                      <span className="jv-faint jv-z1 text-[11.5px] uppercase tracking-wider">
                        {lm.unit}
                      </span>
                    </div>
                    <p className="jv-muted jv-z1 mt-1 text-[13px] leading-relaxed">
                      {lm.missingReason}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Action 1: 1-click Map from verified unmapped document items */}
                    {fallbackUnmapped.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        disabled={isSaving}
                        onClick={() => void onMapUnmapped(primaryInputKey, item)}
                        className="jv-btn jv-btn-sm"
                        title={`Map "${item.originalLabel}" (${item.sourceReference}) to ${CANONICAL_METRIC_META[primaryInputKey]?.label ?? primaryInputKey}`}
                      >
                        <Link2 size={13} aria-hidden="true" />
                        Map &ldquo;{item.originalLabel.slice(0, 22)}&rdquo; (
                        {formatMetricValueCompact(item.value, item.unit, currency)})
                      </button>
                    ))}

                    {/* Action 2: Inline Micro-Manual Input for ONLY missing variables */}
                    {lm.requiredInputs.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormError(null);
                          setOpenKey(isMicroOpen ? null : lm.key);
                        }}
                        className={`jv-btn jv-btn-sm ${isMicroOpen ? "jv-btn-ink" : ""}`}
                      >
                        <PencilLine size={13} aria-hidden="true" />
                        {isMicroOpen ? "Cancel" : "Enter variable"}
                      </button>
                    )}

                    {/* Action 3: Upload complementary document for same period */}
                    <button
                      type="button"
                      onClick={onUploadComplementary}
                      className="jv-btn jv-btn-sm"
                    >
                      <UploadCloud size={13} aria-hidden="true" />
                      Add doc
                    </button>
                  </div>
                </div>

                {/* Inline Micro-Manual Form */}
                {isMicroOpen && (
                  <form
                    onSubmit={(e) => void handleMicroSave(lm, e)}
                    className="mt-3.5 border-t border-[var(--jv-line)] pt-3.5"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {lm.requiredInputs.map((req) => {
                        const fieldId = `${lm.key}:${req.key}`;
                        return (
                          <div key={fieldId}>
                            <label htmlFor={fieldId} className="block text-xs font-semibold">
                              {req.label} ({req.unit === "currency" ? currency : req.unit})
                            </label>
                            <input
                              id={fieldId}
                              type="text"
                              inputMode="decimal"
                              value={draftValues[fieldId] ?? ""}
                              onChange={(e) =>
                                setDraftValues((prev) => ({
                                  ...prev,
                                  [fieldId]: e.target.value,
                                }))
                              }
                              placeholder={req.hint || "Enter exact figure (0 allowed)"}
                              className="jv-input mt-1 !min-h-[38px] text-sm"
                            />
                          </div>
                        );
                      })}
                      <div className="flex items-end">
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="jv-btn jv-btn-sm jv-btn-ink w-full !min-h-[38px]"
                        >
                          {isSaving ? (
                            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 size={14} aria-hidden="true" />
                          )}
                          Save &amp; recalculate
                        </button>
                      </div>
                    </div>
                    {formError && (
                      <p className="mt-2 text-xs font-semibold text-[var(--jv-down)]">
                        {formError}
                      </p>
                    )}
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* ── 6. Metric Provenance & Citation Drawer Body ────────────────────────── */
export function MetricProvenanceDetails({
  metric,
  canClearOverride,
  onClearOverride,
  isSaving,
}: {
  metric: {
    key: string;
    label: string;
    displayValue: string;
    rawValue: string | null;
    sourceType: MetricSourceType;
    sourceReference: string;
    evidenceQuote: string | null;
    pageNumber: number | null;
    periodLabel: string | null;
    periodColumn: string | null;
    formula: string | null;
    needsReview: boolean;
  };
  canClearOverride: boolean;
  onClearOverride: (metricKey: string) => Promise<void>;
  isSaving: boolean;
}) {
  const sourceMeta = SOURCE_TYPE_META[metric.sourceType];

  return (
    <div className="space-y-4">
      <div
        data-jv-3d="sub"
        className="jv-surface-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="jv-faint jv-z2 text-xs font-semibold uppercase tracking-wider">
            Verified Figure
          </p>
          <span className="jv-z3">
            <SourceBadge sourceType={metric.sourceType} needsReview={metric.needsReview} />
          </span>
        </div>
        <p className="jv-z4 mt-2 font-mono text-[28px] font-bold leading-tight">
          {metric.displayValue}
        </p>
        <p className="jv-muted jv-z1 mt-1 text-xs">{sourceMeta.desc}</p>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div
          data-jv-3d="sub"
          className="jv-surface-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-3.5"
        >
          <dt className="jv-faint jv-z1 text-xs">Source</dt>
          <dd className="jv-z2 m-0 mt-1 font-semibold break-words">{metric.sourceReference}</dd>
        </div>
        <div
          data-jv-3d="sub"
          className="jv-surface-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-3.5"
        >
          <dt className="jv-faint jv-z1 text-xs">Period / Column</dt>
          <dd className="jv-z2 m-0 mt-1 font-semibold">
            {metric.periodColumn || metric.periodLabel || "Active period"}
          </dd>
        </div>
        {metric.pageNumber !== null && (
          <div
            data-jv-3d="sub"
            className="jv-surface-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-3.5"
          >
            <dt className="jv-faint jv-z1 text-xs">PDF Page</dt>
            <dd className="jv-z3 m-0 mt-1 font-mono font-bold">Page {metric.pageNumber}</dd>
          </div>
        )}
        {metric.rawValue !== null && (
          <div
            data-jv-3d="sub"
            className="jv-surface-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-3.5"
          >
            <dt className="jv-faint jv-z1 text-xs">Raw Verbatim String</dt>
            <dd className="jv-z3 m-0 mt-1 font-mono font-bold">{metric.rawValue}</dd>
          </div>
        )}
      </dl>

      {metric.formula && (
        <div className="rounded-2xl border border-[var(--jv-up)]/25 bg-[var(--jv-up-soft)] p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--jv-up)]">
            <Calculator size={13} aria-hidden="true" />
            Deterministic Backend Formula
          </p>
          <p className="mt-1.5 font-mono text-sm font-bold">{metric.formula}</p>
        </div>
      )}

      {metric.evidenceQuote && (
        <div className="rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-4">
          <p className="jv-faint flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
            <Quote size={13} aria-hidden="true" />
            Verbatim Document Evidence
          </p>
          <blockquote className="m-0 mt-2 rounded-xl border border-[var(--jv-line)] bg-[var(--jv-surface)] p-3 font-mono text-xs leading-relaxed">
            &ldquo;{metric.evidenceQuote}&rdquo;
          </blockquote>
        </div>
      )}

      {canClearOverride && (
        <div className="border-t border-[var(--jv-line)] pt-3">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void onClearOverride(metric.key)}
            className="jv-btn w-full"
          >
            {isSaving ? (
              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            ) : (
              <RotateCcw size={14} aria-hidden="true" />
            )}
            Remove override &amp; revert to document value
          </button>
        </div>
      )}
    </div>
  );
}
