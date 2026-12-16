"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Loader2 } from "lucide-react";
import { authClient } from "@/lib/neon/auth-client";
import type { UserProfileDTO } from "@/lib/onboarding/schema";

interface OnboardingTopBarProps {
  profile: UserProfileDTO;
}

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.split("@")[0] || "J";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function OnboardingTopBar({ profile }: OnboardingTopBarProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await authClient.signOut();
    } catch {
      // Proceed to sign-in even if session cookie is already cleared
    } finally {
      router.replace("/sign-in");
      router.refresh();
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#18221E]/10 bg-[#F7F5F0]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Wordmark + Workspace Setup Context */}
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            aria-label="Jovix home"
            className="shrink-0 rounded-sm text-[25px] font-extrabold tracking-[-0.045em] text-[#18221E] transition-colors hover:text-[#134E4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]"
          >
            Jovix
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-[#18221E]/15 sm:inline-block"
          />
          <span className="hidden items-center gap-1.5 text-[13px] font-semibold text-[#18221E]/70 sm:inline-flex">
            Workspace Onboarding
          </span>
        </div>

        {/* Right: Dashboard shortcut + Synced User Identity + Sign Out */}
        <div className="flex items-center gap-2 sm:gap-3">
          {profile.onboardingCompleted && (
            <Link
              href="/dashboard"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#134E4A] px-3.5 text-[13px] font-semibold text-white shadow-2xs transition-all duration-150 hover:bg-[#0F3F3C] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]"
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          )}

          <div className="flex min-w-0 items-center gap-2.5 rounded-full border border-[#18221E]/10 bg-white py-1 pl-1.5 pr-3 shadow-2xs">
            <div
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#134E4A] text-xs font-bold text-white"
            >
              {getInitials(profile.fullName, profile.email)}
            </div>
            <div className="hidden min-w-0 sm:block">
              <p className="max-w-[180px] truncate text-[13px] font-semibold leading-tight text-[#18221E]">
                {profile.fullName || profile.email}
              </p>
            </div>
            <span className="max-w-[100px] truncate text-xs font-semibold text-[#18221E] sm:hidden">
              {profile.fullName || profile.email.split("@")[0]}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#18221E]/12 bg-white px-3 text-[13px] font-semibold text-[#18221E] transition-all duration-150 hover:border-[#18221E]/25 hover:bg-[#EFECE6]/70 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0] disabled:opacity-60"
            aria-label="Sign out"
          >
            {isSigningOut ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
