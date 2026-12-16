"use client";

import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function OnboardingError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#F7F5F0] px-4 text-[#18221E]">
      <div className="w-full max-w-md rounded-3xl border border-[#18221E]/10 bg-white p-6 text-center shadow-xs sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C2410C]/10 text-[#C2410C]">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold tracking-tight text-[#18221E]">
          Unable to load your workspace
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#18221E]/70">
          We ran into a temporary connection issue while syncing your account with Neon. Your data is safe—please retry.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#134E4A] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0F3F3C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry loading
          </button>
          <Link
            href="/sign-in"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#18221E]/15 bg-white px-5 text-sm font-semibold text-[#18221E] transition-colors hover:bg-[#EFECE6]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
