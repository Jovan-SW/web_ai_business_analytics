"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { authClient } from "@/lib/neon/auth-client";
import { NavbarLogo } from "./NavbarLogo";
import { NavLinks } from "./NavLinks";
import {
  NavAuthActions,
  getNavUserDisplay,
  type NavbarSessionUser,
} from "./NavAuthActions";
import { MobileMenu } from "./MobileMenu";
import { PwaInstallButton } from "@/components/pwa/PwaInstallButton";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { data: session } = authClient.useSession();
  const sessionUser: NavbarSessionUser | null = session?.user
    ? {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
      }
    : null;
  const mobileUserDisplay = sessionUser ? getNavUserDisplay(sessionUser) : null;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isScrolled
            ? "bg-[#F7F5F0]/85 backdrop-blur-md border-b border-[#18221E]/10 shadow-[0_4px_24px_-4px_rgba(24,34,30,0.06)]"
            : "bg-[#F7F5F0] border-b border-[#18221E]/5"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className={cn(
              "flex items-center justify-between transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
              isScrolled ? "h-14 sm:h-15" : "h-16 sm:h-18"
            )}
          >
            {/* Left Edge: Pure Typographic Wordmark */}
            <div className="flex-shrink-0 flex items-center transition-transform duration-300">
              <NavbarLogo />
            </div>

            {/* Center: Quiet, Disciplined Nav Links */}
            <div className="hidden md:flex items-center justify-center flex-1 px-3 lg:px-8">
              <NavLinks />
            </div>

            {/* Right Edge: PWA Install + Auth Actions (Desktop) */}
            <div className="hidden md:flex items-center gap-2 lg:gap-2.5">
              <PwaInstallButton variant="navbar" />
              <span
                aria-hidden="true"
                className="hidden lg:block h-4 w-px bg-[#18221E]/12"
              />
              <NavAuthActions user={sessionUser} />
            </div>

            {/* Mobile / Tablet Controls (under 768px): Install App + Primary CTA / Account Pill + Menu Button */}
            <div className="flex md:hidden items-center gap-2">
              <PwaInstallButton variant="navbar-icon" />

              {mobileUserDisplay ? (
                <Link
                  href="/dashboard"
                  aria-label={`Open dashboard for ${mobileUserDisplay.displayName}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 sm:gap-2 rounded-full border border-[#18221E]/12 bg-white py-1 pl-1.5 pr-2.5 sm:pr-3 text-[13px] font-semibold text-[#18221E] shadow-2xs transition-all duration-150 hover:border-[#134E4A]/40 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#134E4A] text-[11px] font-bold text-white"
                  >
                    {mobileUserDisplay.initials}
                  </span>
                  <span className="max-w-[72px] sm:max-w-[96px] truncate">
                    {mobileUserDisplay.displayName}
                  </span>
                </Link>
              ) : (
                <Link
                  href="/sign-up"
                  className="inline-flex min-h-[44px] items-center justify-center px-3 sm:px-3.5 py-2 text-[13px] font-semibold text-white bg-[#134E4A] hover:bg-[#0F3F3C] active:scale-[0.98] rounded-lg shadow-xs transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]"
                >
                  Get started
                </Link>
              )}

              {/* 44x44 Touch-Safe Menu Toggle Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                className="w-11 h-11 flex items-center justify-center rounded-lg border border-[#18221E]/12 bg-[#FFFFFF] text-[#18221E] hover:bg-[#EFECE6]/60 active:scale-[0.97] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]"
              >
                {mobileMenuOpen ? (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3.75 7.5h16.5M3.75 16.5h16.5"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Sheet */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        isScrolled={isScrolled}
        user={sessionUser}
        onClose={() => setMobileMenuOpen(false)}
      />
    </>
  );
}
