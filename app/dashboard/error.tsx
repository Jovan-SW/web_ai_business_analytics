"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#F7F5F0] px-4 py-12 text-[#18221E]">
      <div className="w-full max-w-md rounded-3xl border border-[#18221E]/10 bg-white p-7 text-center shadow-xs">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FCE7DC] text-[#C2410C]">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-bold tracking-[-0.02em]">
          Could not load your AI dashboard
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#18221E]/70">
          There was a temporary issue loading your workspace from Neon Postgres. Your data is safe—try refreshing or return to workspace setup.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#134E4A] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0F3F3C]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/onboarding"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#18221E]/15 bg-white px-5 text-sm font-semibold text-[#18221E] transition-colors hover:border-[#134E4A] hover:text-[#134E4A]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Workspace setup
          </Link>
        </div>
      </div>
    </main>
  );
}
