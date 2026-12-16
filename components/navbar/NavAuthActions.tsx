"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  Loader2,
  LogOut,
  SlidersHorizontal,
} from "lucide-react";
import { authClient } from "@/lib/neon/auth-client";

export interface NavbarSessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
}

interface NavAuthActionsProps {
  user?: NavbarSessionUser | null;
  className?: string;
  onActionClick?: () => void;
}

export function getNavUserDisplay(user: NavbarSessionUser): {
  displayName: string;
  initials: string;
  email: string;
} {
  const email = (user.email ?? "").trim();
  const rawName = (user.name ?? "").trim();
  const displayName = rawName || email.split("@")[0] || "Account";
  const words = displayName.replace(/&/g, "").split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : displayName.slice(0, 2).toUpperCase();
  return { displayName, initials, email };
}

export function NavAuthActions({
  user = null,
  className = "",
  onActionClick,
}: NavAuthActionsProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await authClient.signOut();
    } catch {
      // Proceed even if session already cleared
    } finally {
      setIsSigningOut(false);
      setMenuOpen(false);
      onActionClick?.();
      router.refresh();
    }
  };

  if (!user) {
    return (
      <div className={`flex items-center gap-2 sm:gap-3 ${className}`}>
        <Link
          href="/sign-in"
          onClick={onActionClick}
          className="px-3 py-1.5 text-[14px] font-medium text-[#18221E]/80 hover:text-[#134E4A] rounded-md transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]"
        >
          Sign in
        </Link>

        <Link
          href="/sign-up"
          onClick={onActionClick}
          className="inline-flex items-center justify-center px-4 py-1.5 text-[14px] font-medium text-white bg-[#134E4A] hover:bg-[#0F3F3C] active:scale-[0.98] rounded-lg shadow-sm transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]"
        >
          Get started
        </Link>
      </div>
    );
  }

  const { displayName, initials, email } = getNavUserDisplay(user);

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <Link
        href="/dashboard"
        onClick={onActionClick}
        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-[13.5px] font-semibold text-white bg-[#134E4A] hover:bg-[#0F3F3C] active:scale-[0.98] rounded-lg shadow-xs transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]"
      >
        <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Dashboard</span>
      </Link>

      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          aria-label={`Account menu for ${displayName}`}
          className="inline-flex items-center gap-2 rounded-full border border-[#18221E]/12 bg-white py-1 pl-1.5 pr-3 text-[#18221E] shadow-2xs transition-colors duration-150 hover:border-[#134E4A]/40 hover:bg-[#FFFFFF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#134E4A] text-[11px] font-bold text-white"
          >
            {initials}
          </span>
          <span className="max-w-[130px] truncate text-[13px] font-semibold">
            {displayName}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-[#18221E]/55 transition-transform duration-150 ${
              menuOpen ? "rotate-180 text-[#134E4A]" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {menuOpen && (
          <div
            role="menu"
            aria-label="Account options"
            className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-[#18221E]/10 bg-white p-1.5 shadow-[0_18px_40px_-14px_rgba(24,34,30,0.22)]"
          >
            <div className="border-b border-[#18221E]/8 px-3 py-2.5">
              <p className="truncate text-[13.5px] font-bold text-[#18221E]">
                {displayName}
              </p>
              {email && (
                <p className="mt-0.5 truncate text-xs text-[#18221E]/60">
                  {email}
                </p>
              )}
            </div>

            <div className="py-1">
              <Link
                href="/dashboard"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onActionClick?.();
                }}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold text-[#18221E] transition-colors hover:bg-[#F7F5F0] hover:text-[#134E4A]"
              >
                <LayoutDashboard className="h-4 w-4 text-[#134E4A]" aria-hidden="true" />
                <span>AI Dashboard</span>
              </Link>
              <Link
                href="/onboarding"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onActionClick?.();
                }}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold text-[#18221E] transition-colors hover:bg-[#F7F5F0] hover:text-[#134E4A]"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#18221E]/65" aria-hidden="true" />
                <span>Workspace Setup</span>
              </Link>
            </div>

            <div className="border-t border-[#18221E]/8 pt-1">
              <button
                type="button"
                role="menuitem"
                disabled={isSigningOut}
                onClick={() => void handleSignOut()}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-semibold text-[#C2410C] transition-colors hover:bg-[#FCE7DC]/60 disabled:opacity-60"
              >
                {isSigningOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
