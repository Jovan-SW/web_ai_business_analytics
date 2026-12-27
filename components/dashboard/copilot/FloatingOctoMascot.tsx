"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Eye,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import {
  OCTO_POSES,
  getOctoPoseMeta,
  type OctoPose,
  type OctoVariant,
} from "./octo-mascot-types";
import { OctoMascotSvg } from "./OctoMascotSvg";
import type { OctoMascotGsapHandle } from "./useOctoMascotGsap";

export interface FloatingOctoMascotProps {
  /** Active workspace display name (verified from DashboardGate) */
  businessName: string;
  /** True while an AI ingestion analysis job is actively running */
  isAnalyzing?: boolean;
  /** True when dashboard has active verification warnings */
  hasWarnings?: boolean;
}

type CopilotSurfaceMode = "closed" | "drawer" | "full";

const PANEL_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Floating Octo Mascot companion mounted strictly inside `/dashboard`
 * (post-onboarding active workspaces only).
 *
 * - Default state: Full-body GSAP-rigged Octo floating cleanly at bottom-right
 *   plus a dedicated Head-Mascot button for expanded full-stage view.
 * - Clicking opens the VisionOS Glass Side-Drawer or Full Workspace preview
 *   where every pose (`idle`, `thinking`, `listening`, `explaining`, `happy`, `caution`)
 *   and micro-animation (`hop`, `blink`, `pause/play`) can be triggered smoothly.
 */
export function FloatingOctoMascot({
  businessName,
  isAnalyzing = false,
  hasWarnings = false,
}: FloatingOctoMascotProps) {
  const [surfaceMode, setSurfaceMode] = useState<CopilotSurfaceMode>("closed");
  const [manualPose, setManualPose] = useState<OctoPose | null>(null);
  const [previewVariant, setPreviewVariant] = useState<OctoVariant>("full");
  const [motionPaused, setMotionPaused] = useState<boolean>(false);
  const [floatingHovered, setFloatingHovered] = useState<boolean>(false);

  const floatingMascotRef = useRef<OctoMascotGsapHandle | null>(null);
  const stageMascotRef = useRef<OctoMascotGsapHandle | null>(null);
  const headBtnMascotRef = useRef<OctoMascotGsapHandle | null>(null);

  // Derive ambient pose from live dashboard signals unless manually overridden
  const ambientPose: OctoPose = isAnalyzing
    ? "thinking"
    : hasWarnings
      ? "caution"
      : "idle";
  const activePose: OctoPose = manualPose ?? ambientPose;
  const activeMeta = getOctoPoseMeta(activePose);

  // Escape key closes open drawer / full workspace cleanly
  useEffect(() => {
    if (surfaceMode === "closed") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSurfaceMode("closed");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [surfaceMode]);

  const handleOpenDrawer = () => {
    floatingMascotRef.current?.triggerHop();
    setSurfaceMode((prev) => (prev === "closed" ? "drawer" : "closed"));
  };

  const handleOpenFull = () => {
    headBtnMascotRef.current?.triggerHop();
    setSurfaceMode((prev) => (prev === "full" ? "drawer" : "full"));
  };

  const handleTriggerHop = () => {
    stageMascotRef.current?.triggerHop();
    floatingMascotRef.current?.triggerHop();
  };

  const handleTriggerBlink = () => {
    stageMascotRef.current?.triggerBlink();
    floatingMascotRef.current?.triggerBlink();
    headBtnMascotRef.current?.triggerBlink();
  };

  return (
    <>
      {/* =====================================================================
          FLOATING FULL-BODY MASCOT ANCHOR + HEAD-ICON FULL MODE BUTTON
          Always clear of desktop layout & mobile bottom dock safe-area.
         ===================================================================== */}
      <div className="jv-octo-dock" aria-label="Jovix AI Mascot Controls">
        {/* Quiet floating hover prompt chip (desktop hover / active pose badge) */}
        <AnimatePresence>
          {(floatingHovered || isAnalyzing) && surfaceMode === "closed" && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.22, ease: PANEL_EASE }}
              className="jv-octo-bubble pointer-events-none"
            >
              <span
                className="jv-octo-status-dot"
                style={{ backgroundColor: activeMeta.cyberColor }}
                aria-hidden="true"
              />
              <span className="truncate font-semibold">
                {isAnalyzing
                  ? "Analyzing workspace..."
                  : `Jovix Octo · ${activeMeta.label}`}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="jv-octo-anchor-row">
          {/* Quick Head-Mascot Button -> Opens Full Workspace Mode directly */}
          <button
            type="button"
            onClick={handleOpenFull}
            onPointerEnter={() => headBtnMascotRef.current?.triggerBlink()}
            aria-label={
              surfaceMode === "full"
                ? "Switch mascot panel to side drawer"
                : "Open full-screen Octo Copilot workspace"
            }
            aria-expanded={surfaceMode === "full"}
            className="jv-octo-head-fab"
            title="Full Workspace Mode"
          >
            <OctoMascotSvg
              ref={headBtnMascotRef}
              pose={activePose}
              variant="head"
              paused={motionPaused || surfaceMode !== "closed"}
              trackCursor={false}
              className="h-9 w-9"
            />
          </button>

          {/* Full-Body Floating Animated Octo Mascot Button */}
          <button
            type="button"
            onClick={handleOpenDrawer}
            onPointerEnter={() => {
              setFloatingHovered(true);
              floatingMascotRef.current?.triggerGreet();
            }}
            onPointerLeave={() => setFloatingHovered(false)}
            aria-label={
              surfaceMode === "closed"
                ? `Open Jovix Octo Copilot (${activeMeta.label} pose)`
                : "Close Jovix Octo Copilot"
            }
            aria-expanded={surfaceMode !== "closed"}
            className={`jv-octo-fab ${surfaceMode !== "closed" ? "is-open" : ""}`}
          >
            <OctoMascotSvg
              ref={floatingMascotRef}
              pose={activePose}
              variant="full"
              paused={motionPaused}
              trackCursor={surfaceMode === "closed"}
              className="jv-octo-fab-svg"
            />
            {/* Compact live pose indicator pill tucked neatly beneath */}
            <span className="jv-octo-fab-pill">
              <span
                className="jv-octo-status-dot"
                style={{ backgroundColor: activeMeta.cyberColor }}
                aria-hidden="true"
              />
              <span>{activeMeta.label}</span>
            </span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          HYBRID VISIONOS GLASS PANEL (SIDE-DRAWER OR FULL WORKSPACE OVERLAY)
         ===================================================================== */}
      <AnimatePresence>
        {surfaceMode !== "closed" && (
          <>
            {/* Backdrop scrim (light on drawer, deeper on full-workspace) */}
            <motion.div
              key="octo-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setSurfaceMode("closed")}
              className={`jv-octo-scrim ${surfaceMode === "full" ? "is-full" : ""}`}
              aria-hidden="true"
            />

            <motion.aside
              key="octo-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Jovix Octo Mascot & Copilot Stage"
              initial={
                surfaceMode === "full"
                  ? { opacity: 0, scale: 0.96, y: 14 }
                  : { opacity: 0, x: 36, scale: 0.98 }
              }
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={
                surfaceMode === "full"
                  ? { opacity: 0, scale: 0.96, y: 14 }
                  : { opacity: 0, x: 36, scale: 0.98 }
              }
              transition={{ duration: 0.32, ease: PANEL_EASE }}
              className={`jv-octo-panel ${surfaceMode === "full" ? "is-full" : "is-drawer"}`}
            >
              {/* Header Bar */}
              <div className="jv-octo-panel-head">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="jv-octo-head-badge" aria-hidden="true">
                    <OctoMascotSvg
                      pose={activePose}
                      variant="head"
                      paused={motionPaused}
                      trackCursor={false}
                      className="h-8 w-8"
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h2 className="truncate text-sm font-bold tracking-tight">
                        Jovix Octo
                      </h2>
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                        style={{
                          background: "var(--jv-primary-soft)",
                          color: "var(--jv-primary-ink)",
                        }}
                      >
                        <span
                          className="jv-octo-status-dot"
                          style={{ backgroundColor: activeMeta.cyberColor }}
                          aria-hidden="true"
                        />
                        {activeMeta.label}
                      </span>
                    </div>
                    <p className="jv-faint truncate text-[11.5px]">
                      {businessName} · GSAP Live Rig
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMotionPaused((p) => !p)}
                    aria-label={
                      motionPaused
                        ? "Resume mascot animation"
                        : "Pause mascot animation"
                    }
                    title={motionPaused ? "Resume motion" : "Pause motion"}
                    className="jv-octo-icon-btn"
                  >
                    {motionPaused ? (
                      <Play size={14} aria-hidden="true" />
                    ) : (
                      <Pause size={14} aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSurfaceMode((m) => (m === "full" ? "drawer" : "full"))
                    }
                    aria-label={
                      surfaceMode === "full"
                        ? "Collapse to side drawer"
                        : "Expand to full workspace"
                    }
                    title={
                      surfaceMode === "full"
                        ? "Side drawer"
                        : "Expand full workspace"
                    }
                    className="jv-octo-icon-btn"
                  >
                    {surfaceMode === "full" ? (
                      <Minimize2 size={14} aria-hidden="true" />
                    ) : (
                      <Maximize2 size={14} aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSurfaceMode("closed")}
                    aria-label="Close panel"
                    className="jv-octo-icon-btn"
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Body Layout (Drawer stacked vs Full 2-column stage) */}
              <div
                className={`jv-octo-panel-body ${surfaceMode === "full" ? "is-full" : ""}`}
              >
                {/* Live Mascot Showcase Stage */}
                <div className="jv-octo-stage-card">
                  <div className="flex items-center justify-between gap-2">
                    <span className="jv-faint text-[11px] font-semibold uppercase tracking-wider">
                      Live Character Rig
                    </span>
                    <div
                      className="inline-flex rounded-full p-0.5"
                      style={{
                        background: "var(--jv-well)",
                        border: "1px solid var(--jv-line)",
                      }}
                      role="group"
                      aria-label="Mascot view framing"
                    >
                      {(["full", "head"] as const).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setPreviewVariant(v)}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                            previewVariant === v
                              ? "bg-[var(--jv-pill)] text-[var(--jv-on-pill)]"
                              : "text-[var(--jv-muted)] hover:text-[var(--jv-text)]"
                          }`}
                        >
                          {v === "full" ? "Full Body" : "Head Icon"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Clickable Mascot Display */}
                  <button
                    type="button"
                    onClick={handleTriggerHop}
                    aria-label="Tap Octo mascot to trigger jump animation"
                    className="jv-octo-stage-canvas group"
                  >
                    <OctoMascotSvg
                      ref={stageMascotRef}
                      pose={activePose}
                      variant={previewVariant}
                      paused={motionPaused}
                      trackCursor
                      decorative={false}
                      ariaLabel={`Jovix Octo Mascot in ${activeMeta.label} pose`}
                      className={
                        previewVariant === "head"
                          ? "h-44 w-44 sm:h-52 sm:w-52"
                          : surfaceMode === "full"
                            ? "h-64 w-56 sm:h-80 sm:w-64"
                            : "h-52 w-44"
                      }
                    />
                  </button>

                  {/* Active Pose Hint + Micro-Action Triggers */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <p className="jv-muted text-xs leading-snug">
                      {activeMeta.shortHint}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleTriggerHop}
                        className="jv-octo-chip-btn"
                      >
                        <Zap size={12} aria-hidden="true" />
                        Hop
                      </button>
                      <button
                        type="button"
                        onClick={handleTriggerBlink}
                        className="jv-octo-chip-btn"
                      >
                        <Eye size={12} aria-hidden="true" />
                        Blink
                      </button>
                    </div>
                  </div>
                </div>

                {/* Pose Switcher Controls */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="jv-faint text-[11px] font-semibold uppercase tracking-wider">
                      Animation Poses
                    </span>
                    {manualPose !== null && (
                      <button
                        type="button"
                        onClick={() => setManualPose(null)}
                        className="jv-octo-reset-btn"
                      >
                        <RotateCcw size={11} aria-hidden="true" />
                        Auto ({getOctoPoseMeta(ambientPose).label})
                      </button>
                    )}
                  </div>

                  <div
                    className="grid grid-cols-2 gap-2 sm:grid-cols-3"
                    role="radiogroup"
                    aria-label="Select mascot animation pose"
                  >
                    {OCTO_POSES.map((p) => {
                      const selected = activePose === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setManualPose(p.id)}
                          className={`jv-octo-pose-btn ${selected ? "is-active" : ""}`}
                        >
                          <span className="flex items-center gap-1.5">
                            <span
                              className="jv-octo-status-dot"
                              style={{ backgroundColor: p.cyberColor }}
                              aria-hidden="true"
                            />
                            <span className="text-xs font-bold">{p.label}</span>
                          </span>
                          <span className="jv-faint line-clamp-1 text-[10.5px]">
                            {p.shortHint}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Motion Specs Footnote */}
                  <div className="jv-octo-spec-strip">
                    <Sparkles
                      size={13}
                      className="shrink-0 text-[var(--jv-primary)]"
                      aria-hidden="true"
                    />
                    <p className="jv-muted text-[11.5px] leading-snug">
                      7-bone GSAP rig (~154 KB total) · auto-pauses when tab is
                      hidden &amp; respects reduced motion. Ready for Gemini
                      Interactions API &amp; Voice integration.
                    </p>
                  </div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
