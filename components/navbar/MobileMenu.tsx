"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Loader2,
  LogOut,
  SlidersHorizontal,
} from "lucide-react";
import { authClient } from "@/lib/neon/auth-client";
import { NAV_ITEMS } from "./NavLinks";
import {
  getNavUserDisplay,
  type NavbarSessionUser,
} from "./NavAuthActions";
import { PwaInstallButton } from "@/components/pwa/PwaInstallButton";

interface MobileMenuProps {
  isOpen: boolean;
  isScrolled?: boolean;
  user?: NavbarSessionUser | null;
  onClose: () => void;
}

export function MobileMenu({
  isOpen,
  isScrolled = false,
  user = null,
  onClose,
}: MobileMenuProps) {
  const router = useRouter();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await authClient.signOut();
    } catch {
      // Proceed even if session already cleared
    } finally {
      setIsSigningOut(false);
      onClose();
      router.refresh();
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (href.startsWith("#")) {
      const targetId = href.substring(1);
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
        window.history.pushState(null, "", href);
      }
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      className={`md:hidden fixed inset-x-0 bottom-0 z-40 bg-[#18221E]/25 backdrop-blur-xs transition-[top] duration-300 ${
        isScrolled ? "top-14" : "top-16"
      }`}
      onClick={onClose}
    >
      <div
        className={`bg-[#F7F5F0] border-b border-[#18221E]/12 px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-xl overflow-y-auto ${
          isScrolled ? "max-h-[calc(100dvh-3.5rem)]" : "max-h-[calc(100dvh-4rem)]"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <nav aria-label="Mobile sections" className="divide-y divide-[#18221E]/8">
          {NAV_ITEMS.map((item) => {
            const hasSub = Boolean(item.subItems && item.subItems.length > 0);
            const isExpanded = expandedSection === item.label;

            return (
              <div key={item.label} className="py-1">
                {hasSub ? (
                  <div>
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedSection(isExpanded ? null : item.label)
                      }
                      className="w-full min-h-[48px] flex items-center justify-between px-2 rounded-xl text-[15px] font-semibold text-[#18221E] hover:text-[#134E4A] active:bg-[#EFECE6]/70 transition-colors"
                    >
                      <span>{item.label}</span>
                      <svg
                        className={`w-4 h-4 text-[#18221E]/60 transition-transform duration-200 ${
                          isExpanded ? "rotate-180 text-[#134E4A]" : ""
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {isExpanded && (
                      <div className="mt-1 mb-2.5 ml-2 pl-3.5 border-l-2 border-[#134E4A]/35 space-y-1">
                        {item.subItems?.map((sub) => (
                          <Link
                            key={sub.title}
                            href={sub.href}
                            onClick={(e) => handleNavClick(e, sub.href)}
                            className="block min-h-[44px] py-2 px-2.5 rounded-lg active:bg-[#EFECE6]/80 hover:text-[#134E4A] transition-colors"
                          >
                            <p className="text-[14px] font-semibold text-[#18221E]">
                              {sub.title}
                            </p>
                            <p className="text-[12.5px] text-[#18221E]/65 leading-snug mt-0.5">
                              {sub.description}
                            </p>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className="min-h-[48px] flex items-center justify-between px-2 rounded-xl text-[15px] font-semibold text-[#18221E] hover:text-[#134E4A] active:bg-[#EFECE6]/70 transition-colors"
                  >
                    <span>{item.label}</span>
                  </Link>
                )}
              </div>
            );
          })}
        </nav>

        {/* Mobile Action Rows */}
        {user ? (
          (() => {
            const { displayName, initials, email } = getNavUserDisplay(user);
            return (
              <div className="mt-5 pt-4 border-t border-[#18221E]/10 flex flex-col gap-2.5">
                <div className="flex items-center gap-3 rounded-xl border border-[#18221E]/10 bg-white px-3.5 py-3">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#134E4A] text-xs font-bold text-white"
                  >
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-bold text-[#18221E]">
                      {displayName}
                    </p>
                    {email && (
                      <p className="truncate text-xs text-[#18221E]/60">
                        {email}
                      </p>
                    )}
                  </div>
                </div>

                <Link
                  href="/dashboard"
                  onClick={onClose}
                  className="w-full min-h-[46px] flex items-center justify-center gap-2 text-[14px] font-semibold text-white rounded-xl bg-[#134E4A] shadow-sm active:scale-[0.98] hover:bg-[#0F3F3C] transition-all"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  <span>Open AI Dashboard</span>
                </Link>

                <PwaInstallButton
                  variant="mobile-menu"
                  onActionComplete={onClose}
                />

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/onboarding"
                    onClick={onClose}
                    className="min-h-[46px] flex items-center justify-center gap-1.5 text-[13.5px] font-semibold text-[#18221E] rounded-xl border border-[#18221E]/15 bg-white active:scale-[0.98] hover:bg-[#EFECE6]/50 transition-all"
                  >
                    <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                    <span>Setup</span>
                  </Link>
                  <button
                    type="button"
                    disabled={isSigningOut}
                    onClick={() => void handleSignOut()}
                    className="min-h-[46px] flex items-center justify-center gap-1.5 text-[13.5px] font-semibold text-[#C2410C] rounded-xl border border-[#C2410C]/20 bg-white active:scale-[0.98] hover:bg-[#FCE7DC]/50 transition-all disabled:opacity-60"
                  >
                    {isSigningOut ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{isSigningOut ? "Signing out" : "Sign out"}</span>
                  </button>
                </div>
              </div>
            );
          })()
        ) : (
          <div className="mt-5 pt-4 border-t border-[#18221E]/10 flex flex-col gap-2.5">
            <PwaInstallButton
              variant="mobile-menu"
              onActionComplete={onClose}
            />
            <Link
              href="/sign-in"
              onClick={onClose}
              className="w-full min-h-[46px] flex items-center justify-center text-[14px] font-semibold text-[#18221E] rounded-xl border border-[#18221E]/18 bg-[#FFFFFF] active:scale-[0.98] hover:bg-[#EFECE6]/50 transition-all"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              onClick={onClose}
              className="w-full min-h-[46px] flex items-center justify-center text-[14px] font-semibold text-white rounded-xl bg-[#134E4A] shadow-sm active:scale-[0.98] hover:bg-[#0F3F3C] transition-all"
            >
              Get started
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
