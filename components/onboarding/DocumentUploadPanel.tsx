"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Loader2,
  Lock,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ALLOWED_UPLOAD_EXTENSIONS,
  MAX_UPLOAD_BYTES,
  type DataSourceDTO,
  type WorkspaceDTO,
} from "@/lib/onboarding/schema";
import type { IngestionJobDTO } from "@/lib/onboarding/ai-types";

export interface DocumentMutationSyncState {
  workspace?: WorkspaceDTO | null;
  dataSources?: DataSourceDTO[];
  latestJob?: IngestionJobDTO | null;
}

interface DocumentUploadPanelProps {
  workspaceId: string | null;
  documents: DataSourceDTO[];
  onUploaded: (
    doc: DataSourceDTO,
    resolvedWorkspaceId: string,
    syncState?: DocumentMutationSyncState
  ) => void;
  onRemoved: (docId: string, syncState?: DocumentMutationSyncState) => void;
  errorMessage?: string | null;
  compact?: boolean;
  defaultPeriodLabel?: string | null;
}

function formatFileSize(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function getSourceBadge(type: DataSourceDTO["sourceType"]) {
  if (type === "pdf") {
    return {
      label: "PDF",
      bg: "bg-[#FEF3C7] text-[#92400E] border-[#D97706]/25",
      Icon: FileText,
    };
  }
  return {
    label: type.toUpperCase(),
    bg: "bg-[#E6F0EE] text-[#134E4A] border-[#134E4A]/20",
    Icon: FileSpreadsheet,
  };
}

export function DocumentUploadPanel({
  workspaceId,
  documents,
  onUploaded,
  onRemoved,
  errorMessage,
  compact = false,
  defaultPeriodLabel = null,
}: DocumentUploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [periodLabel, setPeriodLabel] = useState(defaultPeriodLabel ?? "");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const uploadSingleFile = async (file: File) => {
    setLocalError(null);

    const lower = file.name.toLowerCase();
    const hasValidExt = ALLOWED_UPLOAD_EXTENSIONS.some((ext) =>
      lower.endsWith(ext)
    );
    if (!hasValidExt) {
      setLocalError("Upload a PDF (.pdf), CSV (.csv), or Excel (.xlsx) file.");
      return;
    }

    if (file.size === 0) {
      setLocalError("The selected file is empty.");
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setLocalError("File size must be 10 MB or smaller.");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (periodLabel.trim()) {
        formData.append("periodLabel", periodLabel.trim());
      }
      if (workspaceId) {
        formData.append("workspaceId", workspaceId);
      }

      const response = await fetch("/api/onboarding/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json().catch(() => null)) as {
        dataSource?: DataSourceDTO;
        workspaceId?: string;
        workspace?: WorkspaceDTO | null;
        dataSources?: DataSourceDTO[];
        latestJob?: IngestionJobDTO | null;
        error?: string;
      } | null;

      if (!response.ok || !data?.dataSource || !data?.workspaceId) {
        setLocalError(
          data?.error || "Could not upload this file. Please try again."
        );
        return;
      }

      onUploaded(data.dataSource, data.workspaceId, {
        workspace: data.workspace,
        dataSources: data.dataSources,
        latestJob: data.latestJob,
      });
    } catch {
      setLocalError("Network error while uploading. Check your connection and retry.");
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    await uploadSingleFile(fileList[0]);
  };

  const handleRemove = async (docId: string) => {
    if (removingId) return;
    setLocalError(null);
    setRemovingId(docId);
    try {
      const res = await fetch(`/api/onboarding/upload?id=${encodeURIComponent(docId)}`, {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => null)) as {
        workspace?: WorkspaceDTO | null;
        dataSources?: DataSourceDTO[];
        latestJob?: IngestionJobDTO | null;
        error?: string;
      } | null;
      if (!res.ok) {
        setLocalError(data?.error || "Unable to remove document right now.");
        return;
      }
      onRemoved(docId, {
        workspace: data?.workspace,
        dataSources: data?.dataSources,
        latestJob: data?.latestJob,
      });
    } catch {
      setLocalError("Network error while removing document.");
    } finally {
      setRemovingId(null);
    }
  };

  const activeError = localError || errorMessage || null;

  return (
    <div className="space-y-4">
      {/* Period tag input (optional, helps periodic living sync) */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1">
          <label
            htmlFor="onboarding-doc-period"
            className="block text-[13px] font-semibold text-[#18221E]"
          >
            Reporting period{" "}
            <span className="font-normal text-[#18221E]/55">(optional)</span>
          </label>
          <input
            id="onboarding-doc-period"
            type="text"
            maxLength={32}
            value={periodLabel}
            onChange={(e) => setPeriodLabel(e.target.value)}
            placeholder="e.g. Dec 2026 or Q4 2026"
            className="mt-1.5 flex h-11 w-full rounded-xl border border-[#18221E]/15 bg-white px-3.5 text-base font-medium text-[#18221E] placeholder:font-normal placeholder:text-[#18221E]/40 transition-colors hover:border-[#134E4A]/45 focus-visible:border-[#134E4A] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#134E4A]/15 sm:max-w-xs sm:text-sm"
          />
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#18221E]/65">
          <Lock className="h-3.5 w-3.5 shrink-0 text-[#134E4A]" aria-hidden="true" />
          <span>Stored privately per account</span>
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void handleFilesSelected(e.dataTransfer.files);
        }}
        className={cn(
          "relative rounded-2xl border-2 border-dashed transition-all duration-200",
          compact ? "p-5" : "p-6 sm:p-8",
          isDragging
            ? "border-[#134E4A] bg-[#E6F0EE]/60"
            : activeError
              ? "border-[#C2410C]/60 bg-[#C2410C]/[0.03]"
              : "border-[#18221E]/18 bg-[#F7F5F0]/70 hover:border-[#134E4A]/50 hover:bg-[#EFECE6]/60"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.csv,.xlsx,application/pdf,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="sr-only"
          aria-label="Upload business document"
          onChange={(e) => void handleFilesSelected(e.target.files)}
          disabled={isUploading}
        />

        <div className="flex flex-col items-center text-center">
          <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#134E4A] text-white shadow-sm">
            {isUploading ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <UploadCloud className="h-5 w-5" aria-hidden="true" />
            )}
          </div>

          <h3 className="text-[16px] font-bold tracking-tight text-[#18221E]">
            {isUploading
              ? "Uploading document to private storage..."
              : "Drop your business PDF, CSV, or Excel file"}
          </h3>
          <p className="mt-1 max-w-md text-[13.5px] leading-relaxed text-[#18221E]/65">
            Financial statements, P&amp;L reports, POS sales exports, or monthly summaries. Maximum 10 MB per file.
          </p>

          <button
            type="button"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#18221E]/15 bg-white px-5 text-sm font-semibold text-[#18221E] shadow-2xs transition-all duration-150 hover:-translate-y-px hover:border-[#134E4A] hover:text-[#134E4A] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60"
          >
            {isUploading ? "Uploading..." : documents.length > 0 ? "Upload another document" : "Upload document"}
          </button>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[12px] font-medium text-[#18221E]/55">
            <span className="rounded-md border border-[#18221E]/10 bg-white px-2 py-0.5">
              .PDF
            </span>
            <span className="rounded-md border border-[#18221E]/10 bg-white px-2 py-0.5">
              .CSV
            </span>
            <span className="rounded-md border border-[#18221E]/10 bg-white px-2 py-0.5">
              .XLSX
            </span>
          </div>
        </div>
      </div>

      {/* Inline Upload Error */}
      {activeError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#C2410C]/30 bg-[#C2410C]/[0.06] px-3.5 py-3 text-[13px] font-medium text-[#9A3412]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{activeError}</p>
        </div>
      )}

      {/* Uploaded Files List */}
      {documents.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-semibold text-[#18221E]">
              Attached documents ({documents.length})
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#134E4A]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Ready for AI extraction
            </span>
          </div>

          <ul className="space-y-2">
            {documents.map((doc) => {
              const badge = getSourceBadge(doc.sourceType);
              const Icon = badge.Icon;
              const isRemoving = removingId === doc.id;

              return (
                <li
                  key={doc.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#18221E]/10 bg-white p-3 shadow-2xs"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                        badge.bg
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#18221E]">
                        {doc.fileName || "Uploaded document"}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#18221E]/60">
                        <span className="font-semibold text-[#18221E]/80">
                          {badge.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatFileSize(doc.fileSizeBytes)}
                        </span>
                        {doc.periodLabel && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Period: {doc.periodLabel}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isRemoving}
                    onClick={() => void handleRemove(doc.id)}
                    aria-label={`Remove ${doc.fileName || "document"}`}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#18221E]/55 transition-colors hover:bg-[#C2410C]/10 hover:text-[#C2410C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] disabled:opacity-50"
                  >
                    {isRemoving ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
