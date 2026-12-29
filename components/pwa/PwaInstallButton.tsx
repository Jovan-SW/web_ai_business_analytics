"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  Check,
  Copy,
  Download,
  Loader2,
  MonitorSmartphone,
  MoreVertical,
  PlusSquare,
  Share,
  X,
} from "lucide-react";
import {
  usePwaInstall,
  type InstallPlatform,
} from "@/lib/pwa/install-store";
import { cn } from "@/lib/utils";

export type PwaInstallButtonVariant =
  | "navbar"
  | "navbar-icon"
  | "mobile-menu"
  | "footer";

interface PwaInstallButtonProps {
  variant: PwaInstallButtonVariant;
  className?: string;
  onActionComplete?: () => void;
}

interface GuideStep {
  title: string;
  detail: string;
  icon: "share" | "plus" | "menu" | "download";
}

function getPlatformGuide(platform: InstallPlatform): {
  heading: string;
  subtitle: string;
  steps: GuideStep[];
  showCopyLink?: boolean;
} {
  switch (platform) {
    case "ios":
      return {
        heading: "Install Jovix AI on iPhone & iPad",
        subtitle:
          "Add Jovix AI to your Home Screen for one-tap full-screen access.",
        steps: [
          {
            title: "Tap the Share button",
            detail: "Select the Share icon in Safari's bottom or top toolbar.",
            icon: "share",
          },
          {
            title: "Choose Add to Home Screen",
            detail: "Scroll down the share sheet and tap Add to Home Screen.",
            icon: "plus",
          },
          {
            title: "Confirm with Add",
            detail: "Jovix AI will appear on your Home Screen like a native app.",
            icon: "download",
          },
        ],
      };
    case "macos-safari":
      return {
        heading: "Install Jovix AI on macOS Safari",
        subtitle:
          "Pin Jovix AI directly to your Dock for a dedicated desktop window.",
        steps: [
          {
            title: "Open the Share or File menu",
            detail: "Click the Share button in Safari's toolbar or File in the menu bar.",
            icon: "share",
          },
          {
            title: "Click Add to Dock",
            detail: "Select Add to Dock from the menu options.",
            icon: "plus",
          },
          {
            title: "Launch anytime from your Dock",
            detail: "Click Add to finish and open Jovix AI in its own window.",
            icon: "download",
          },
        ],
      };
    case "android":
      return {
        heading: "Install Jovix AI on Android",
        subtitle:
          "Install Jovix AI from your browser menu to launch directly from your Home Screen.",
        steps: [
          {
            title: "Open your browser menu",
            detail: "Tap the three-dot menu icon in the upper-right corner.",
            icon: "menu",
          },
          {
            title: "Tap Install app",
            detail: "Select Install app or Add to Home screen from the list.",
            icon: "download",
          },
          {
            title: "Confirm installation",
            detail: "Tap Install to add Jovix AI to your app drawer and Home Screen.",
            icon: "plus",
          },
        ],
      };
    case "firefox":
      return {
        heading: "Install Jovix AI as an App",
        subtitle:
          "Desktop Firefox does not yet support one-click web app installation. Open this link in Chrome, Edge, or Safari to install Jovix AI.",
        steps: [
          {
            title: "Copy the Jovix AI address",
            detail: "Use the button below to copy the current link.",
            icon: "share",
          },
          {
            title: "Open in Chrome, Edge, or Safari",
            detail: "Paste the link and click the Install icon in the address bar or Add to Dock.",
            icon: "download",
          },
        ],
        showCopyLink: true,
      };
    default:
      return {
        heading: "Install Jovix AI on Your Device",
        subtitle:
          "Launch Jovix AI directly from your desktop or Home Screen without reopening browser tabs.",
        steps: [
          {
            title: "Click the Install icon in your address bar",
            detail:
              "Look for the monitor-and-arrow icon on the right side of Chrome or Edge's address bar.",
            icon: "download",
          },
          {
            title: "Or use the browser menu",
            detail:
              "Open the browser menu (⋮) → Cast, save, and share → Install page as app.",
            icon: "menu",
          },
          {
            title: "Confirm Install",
            detail:
              "Jovix AI opens in its own standalone window and pins cleanly to your taskbar or Dock.",
            icon: "plus",
          },
        ],
      };
  }
}

function StepIcon({ type }: { type: GuideStep["icon"] }) {
  switch (type) {
    case "share":
      return <Share className="h-4 w-4 text-[#134E4A]" aria-hidden="true" />;
    case "plus":
      return <PlusSquare className="h-4 w-4 text-[#134E4A]" aria-hidden="true" />;
    case "menu":
      return <MoreVertical className="h-4 w-4 text-[#134E4A]" aria-hidden="true" />;
    case "download":
      return <Download className="h-4 w-4 text-[#134E4A]" aria-hidden="true" />;
  }
}

interface PwaInstallDialogProps {
  isOpen: boolean;
  platform: InstallPlatform;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onStatusAnnouncement: (message: string) => void;
}

function PwaInstallDialog({
  isOpen,
  platform,
  returnFocusRef,
  onClose,
  onStatusAnnouncement,
}: PwaInstallDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const triggerEl =
      returnFocusRef.current ??
      (document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown, true);
      if (triggerEl && document.contains(triggerEl)) {
        triggerEl.focus();
      }
    };
  }, [isOpen, onClose, returnFocusRef]);

  if (!isOpen || typeof document === "undefined") {
    return null;
  }

  const guide = getPlatformGuide(platform);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      onStatusAnnouncement("Jovix AI link copied to clipboard.");
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2400);
    } catch {
      onStatusAnnouncement("Could not copy link automatically.");
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#18221E]/45 p-0 sm:p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClick={(event) => event.stopPropagation()}
        className="w-full sm:max-w-[440px] rounded-t-2xl sm:rounded-2xl border border-[#18221E]/12 bg-[#F7F5F0] p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-6 shadow-[0_24px_64px_-16px_rgba(24,34,30,0.34)] text-[#18221E]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Image
              src="/icons/icon-192x192.png"
              alt="Jovix AI app icon"
              width={44}
              height={44}
              loading="eager"
              unoptimized
              className="h-11 w-11 shrink-0 rounded-xl border border-[#18221E]/10 bg-[#FBF7EC] shadow-2xs"
            />
            <div className="min-w-0">
              <h2
                id={titleId}
                className="text-[16px] font-bold tracking-[-0.02em] text-[#18221E] leading-snug"
              >
                {guide.heading}
              </h2>
              <p className="text-[12px] font-mono text-[#18221E]/55 truncate mt-0.5">
                Jovix AI · Desktop &amp; Mobile App
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close install instructions"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#18221E]/10 bg-white text-[#18221E]/75 transition-colors hover:border-[#18221E]/25 hover:text-[#18221E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p
          id={descriptionId}
          className="mt-3.5 text-[13.5px] leading-relaxed text-[#18221E]/75 text-pretty"
        >
          {guide.subtitle}
        </p>

        <ol className="mt-4 space-y-2.5">
          {guide.steps.map((step, index) => (
            <li
              key={step.title}
              className="flex items-start gap-3 rounded-xl border border-[#18221E]/8 bg-white px-3.5 py-3"
            >
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F0EE]"
              >
                <StepIcon type={step.icon} />
              </span>
              <div className="min-w-0">
                <p className="text-[13.5px] font-semibold text-[#18221E] leading-snug">
                  <span className="font-mono text-[12px] text-[#134E4A] mr-1.5 tabular-nums">
                    {index + 1}.
                  </span>
                  {step.title}
                </p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#18221E]/68">
                  {step.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          {guide.showCopyLink && (
            <button
              type="button"
              onClick={() => void handleCopyUrl()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#18221E]/15 bg-white px-4 text-[13.5px] font-semibold text-[#18221E] transition-colors hover:border-[#134E4A]/45 hover:text-[#134E4A] active:scale-[0.98] motion-reduce:transform-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]"
            >
              {copied ? (
                <Check className="h-4 w-4 text-[#134E4A]" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 text-[#134E4A]" aria-hidden="true" />
              )}
              <span>{copied ? "Link copied" : "Copy link"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#134E4A] px-5 text-[13.5px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0F3F3C] active:scale-[0.98] motion-reduce:transform-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]"
          >
            Got it
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function PwaInstallButton({
  variant,
  className = "",
  onActionComplete,
}: PwaInstallButtonProps) {
  const { isInstalled, isPrompting, platform, promptInstall } = usePwaInstall();
  const [guideOpen, setGuideOpen] = useState(false);
  const [liveMessage, setLiveMessage] = useState("");
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClick = async () => {
    if (isPrompting) return;

    if (isInstalled) {
      setLiveMessage("Jovix AI is already installed on this device.");
      return;
    }

    const outcome = await promptInstall();

    if (outcome === "accepted") {
      setLiveMessage("Jovix AI app installation started.");
      onActionComplete?.();
      return;
    }

    if (outcome === "dismissed" || outcome === "aborted") {
      setLiveMessage("App installation prompt closed.");
      return;
    }

    if (outcome === "already-installed") {
      setLiveMessage("Jovix AI is already installed on this device.");
      return;
    }

    setGuideOpen(true);
  };

  const isDisabled = isPrompting || isInstalled;

  const renderLeadingIcon = (iconSizeClass: string) => {
    if (isPrompting) {
      return (
        <Loader2
          className={cn(
            iconSizeClass,
            "animate-spin motion-reduce:animate-none shrink-0"
          )}
          aria-hidden="true"
        />
      );
    }
    if (isInstalled) {
      return <Check className={cn(iconSizeClass, "shrink-0")} aria-hidden="true" />;
    }
    return (
      <Download
        className={cn(
          iconSizeClass,
          "shrink-0 transition-transform duration-150 group-hover:translate-y-[1px] motion-reduce:transform-none"
        )}
        aria-hidden="true"
      />
    );
  };

  const buttonNode = (() => {
    if (variant === "navbar-icon") {
      return (
        <button
          ref={buttonRef}
          type="button"
          onClick={() => void handleClick()}
          disabled={isDisabled}
          aria-busy={isPrompting}
          aria-label={
            isInstalled
              ? "Jovix AI app installed"
              : isPrompting
                ? "Confirm Jovix AI installation in browser"
                : "Install Jovix AI app"
          }
          title={isInstalled ? "App Installed" : "Install Jovix AI App"}
          className={cn(
            "group inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-all duration-150 motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]",
            isInstalled
              ? "border-[#134E4A]/25 bg-[#E6F0EE] text-[#134E4A] cursor-default"
              : "border-[#18221E]/14 bg-white text-[#134E4A] shadow-2xs hover:border-[#134E4A]/45 hover:bg-[#E6F0EE]/60 active:scale-[0.97] motion-reduce:transform-none disabled:opacity-65",
            className
          )}
        >
          {renderLeadingIcon("h-4 w-4")}
        </button>
      );
    }

    if (variant === "navbar") {
      return (
        <button
          ref={buttonRef}
          type="button"
          onClick={() => void handleClick()}
          disabled={isDisabled}
          aria-busy={isPrompting}
          className={cn(
            "group inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13.5px] font-semibold transition-all duration-150 motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]",
            isInstalled
              ? "border-[#134E4A]/25 bg-[#E6F0EE] text-[#134E4A] cursor-default"
              : "border-[#18221E]/14 bg-white text-[#18221E] shadow-2xs hover:-translate-y-[1px] hover:border-[#134E4A]/45 hover:bg-[#E6F0EE]/55 hover:text-[#134E4A] hover:shadow-[0_4px_12px_-4px_rgba(19,78,74,0.16)] active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none disabled:opacity-65",
            className
          )}
        >
          <span className="text-[#134E4A] flex items-center">
            {renderLeadingIcon("h-3.5 w-3.5")}
          </span>
          <span className="whitespace-nowrap">
            {isInstalled ? (
              "Installed"
            ) : isPrompting ? (
              "Confirm..."
            ) : (
              <>
                <span className="hidden lg:inline">Install App</span>
                <span className="lg:hidden">Install</span>
              </>
            )}
          </span>
        </button>
      );
    }

    if (variant === "mobile-menu") {
      return (
        <button
          ref={buttonRef}
          type="button"
          onClick={() => void handleClick()}
          disabled={isDisabled}
          aria-busy={isPrompting}
          className={cn(
            "group w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl border px-4 text-[14px] font-semibold transition-all duration-150 motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A]",
            isInstalled
              ? "border-[#134E4A]/25 bg-[#E6F0EE] text-[#134E4A] cursor-default"
              : "border-[#134E4A]/25 bg-[#E6F0EE]/70 text-[#134E4A] hover:bg-[#E6F0EE] active:scale-[0.98] motion-reduce:transform-none disabled:opacity-65",
            className
          )}
        >
          {renderLeadingIcon("h-4 w-4")}
          <span>
            {isInstalled
              ? "Jovix App Installed"
              : isPrompting
                ? "Confirm in browser..."
                : "Install Jovix App"}
          </span>
        </button>
      );
    }

    return (
      <button
        ref={buttonRef}
        type="button"
        onClick={() => void handleClick()}
        disabled={isDisabled}
        aria-busy={isPrompting}
        className={cn(
          "group inline-flex w-full sm:w-auto min-h-[48px] items-center justify-between sm:justify-start gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] focus-visible:ring-offset-2 focus-visible:ring-offset-[#18221E]",
          isInstalled
            ? "border-[#F7F5F0]/18 bg-[#22302B] text-[#F7F5F0] cursor-default"
            : "border-[#F7F5F0]/15 bg-[#F7F5F0] text-[#18221E] shadow-[0_6px_20px_-8px_rgba(0,0,0,0.45)] hover:-translate-y-[1px] hover:bg-white hover:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.55)] active:translate-y-0 active:scale-[0.985] motion-reduce:transform-none disabled:opacity-70",
          className
        )}
      >
        <span className="flex items-center gap-3 min-w-0">
          <Image
            src="/icons/icon-192x192.png"
            alt=""
            aria-hidden="true"
            width={28}
            height={28}
            loading="eager"
            unoptimized
            className="h-7 w-7 shrink-0 rounded-lg border border-[#18221E]/10 bg-[#FBF7EC]"
          />
          <span className="flex flex-col min-w-0">
            <span className="text-[13.5px] font-bold tracking-[-0.015em] leading-tight truncate">
              {isInstalled
                ? "Jovix App Installed"
                : isPrompting
                  ? "Confirm in browser..."
                  : "Install Jovix App"}
            </span>
            <span
              className={cn(
                "mt-0.5 inline-flex items-center gap-1 text-[11.5px] leading-tight",
                isInstalled ? "text-[#F7F5F0]/70" : "text-[#18221E]/68"
              )}
            >
              <MonitorSmartphone className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {isInstalled
                  ? "Ready on this device"
                  : "Desktop & Mobile · Instant access"}
              </span>
            </span>
          </span>
        </span>

        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-150",
            isInstalled
              ? "bg-[#134E4A] text-white"
              : "bg-[#134E4A] text-white group-hover:bg-[#0F3F3C]"
          )}
        >
          {renderLeadingIcon("h-4 w-4")}
        </span>
      </button>
    );
  })();

  return (
    <>
      {buttonNode}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {liveMessage}
      </div>
      {guideOpen && !isInstalled && (
        <PwaInstallDialog
          isOpen={guideOpen}
          platform={platform}
          returnFocusRef={buttonRef}
          onClose={() => setGuideOpen(false)}
          onStatusAnnouncement={setLiveMessage}
        />
      )}
    </>
  );
}
