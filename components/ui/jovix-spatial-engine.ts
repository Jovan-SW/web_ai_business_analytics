"use client";

import { useEffect, type RefObject } from "react";

export type Spatial3DProfile = "hero" | "card" | "sub" | "wide" | "nav";

interface TrackedNodeState {
  nx: number;
  ny: number;
  h: number;
  tnx: number;
  tny: number;
  th: number;
}

const REFERENCE_WIDTH_PX = 480;
const MIN_WIDTH_SCALE = 0.35;
const PARENT_DAMP = 0.35;
const PLOT_DAMP = 0.25;
const SETTLE_EPSILON = 0.002;
const BASE_LERP_60HZ = 0.16;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function isEditableElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  return (el as HTMLElement).isContentEditable === true;
}

/**
 * Zero-React-re-render, lazy rAF spatial pointer controller for Jovix Dashboard.
 *
 * - Runs strictly on fine-pointer hover-capable devices without `prefers-reduced-motion`.
 * - Tracks at most 2 nested `[data-jv-3d]` targets (innermost at 1.0, enclosing parent dampened to 0.35).
 * - Automatically width-normalizes `hero` / `card` tilt so wide/col-span-12 cards never over-swing.
 * - Dampens outer card tilt to 0.25x inside `[data-jv-3d-damp="plot"]` chart/neural scrubbing zones.
 * - Pauses tilt cleanly while an `<input>`/`<textarea>`/`<select>` inside a card has focus.
 * - Halts `requestAnimationFrame` completely when all nodes settle (`0%` idle CPU) and removes
 *   `data-jv-3d-active` so GPU `will-change: transform` is never held on idle cards.
 */
export function useJovixSpatialEngine(
  rootRef: RefObject<HTMLElement | null>
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === "undefined") return;

    const hoverFineMql = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMql = window.matchMedia("(prefers-reduced-motion: reduce)");

    const isEnabled = () => hoverFineMql.matches && !reducedMql.matches;

    const activeMap = new Map<HTMLElement, TrackedNodeState>();
    let rafId: number | null = null;
    let lastFrameTs = 0;

    const clearNodeVars = (el: HTMLElement) => {
      el.style.removeProperty("--jnx");
      el.style.removeProperty("--jny");
      el.style.removeProperty("--jhover");
      el.removeAttribute("data-jv-3d-active");
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastFrameTs = 0;
    };

    const tick = (now: number) => {
      const dt = lastFrameTs > 0 ? Math.min(32, Math.max(4, now - lastFrameTs)) : 16.67;
      lastFrameTs = now;
      // Frame-rate-independent exponential smoothing normalized to 60Hz
      const alpha = 1 - Math.pow(1 - BASE_LERP_60HZ, dt / 16.67);

      const toDelete: HTMLElement[] = [];

      activeMap.forEach((st, el) => {
        if (!el.isConnected) {
          toDelete.push(el);
          return;
        }

        st.nx += (st.tnx - st.nx) * alpha;
        st.ny += (st.tny - st.ny) * alpha;
        st.h += (st.th - st.h) * alpha;

        const resting =
          st.tnx === 0 &&
          st.tny === 0 &&
          st.th === 0 &&
          Math.abs(st.nx) < SETTLE_EPSILON &&
          Math.abs(st.ny) < SETTLE_EPSILON &&
          Math.abs(st.h) < SETTLE_EPSILON;

        if (resting) {
          clearNodeVars(el);
          toDelete.push(el);
          return;
        }

        el.style.setProperty("--jnx", st.nx.toFixed(4));
        el.style.setProperty("--jny", st.ny.toFixed(4));
        el.style.setProperty("--jhover", clamp(st.h, 0, 1).toFixed(4));
      });

      for (let i = 0; i < toDelete.length; i += 1) {
        activeMap.delete(toDelete[i]);
      }

      if (activeMap.size > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        stopLoop();
      }
    };

    const ensureLoop = () => {
      if (rafId === null && activeMap.size > 0) {
        lastFrameTs = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const relaxAll = () => {
      activeMap.forEach((st) => {
        st.tnx = 0;
        st.tny = 0;
        st.th = 0;
      });
      ensureLoop();
    };

    const resetAllImmediately = () => {
      stopLoop();
      activeMap.forEach((_st, el) => {
        if (el.isConnected) clearNodeVars(el);
      });
      activeMap.clear();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;

      const targetEl = e.target as HTMLElement | null;
      if (!targetEl) return;

      // Preserve legacy spotlight `--jx`/`--jy` on any non-migrated tabs (Financials/Insights/Sources/Settings)
      const spotlightSelector =
        "[data-jv-3d], .jv-pane, .jv-forest, .jv-tile, .jv-surface-card:not(.jv-float), .jv-picker-card";
      let spotNode = targetEl.closest<HTMLElement>(spotlightSelector);
      let spotDepth = 0;
      while (spotNode && spotDepth < 3 && root.contains(spotNode)) {
        const sRect = spotNode.getBoundingClientRect();
        spotNode.style.setProperty("--jx", `${(e.clientX - sRect.left).toFixed(1)}px`);
        spotNode.style.setProperty("--jy", `${(e.clientY - sRect.top).toFixed(1)}px`);
        spotNode = spotNode.parentElement?.closest<HTMLElement>(spotlightSelector) ?? null;
        spotDepth += 1;
      }

      if (!isEnabled()) return;

      // Resolve up to 2 nested `[data-jv-3d]` targets under pointer
      const matched: HTMLElement[] = [];
      let cur = targetEl.closest<HTMLElement>("[data-jv-3d]");
      while (cur && matched.length < 2 && root.contains(cur)) {
        matched.push(cur);
        cur = cur.parentElement?.closest<HTMLElement>("[data-jv-3d]") ?? null;
      }

      // Check if pointer is currently inside an interactive chart/neural scrubbing zone
      const inPlotZone = targetEl.closest("[data-jv-3d-damp='plot']") !== null;
      const focusedEl = document.activeElement;
      const hasEditableFocus = isEditableElement(focusedEl);

      // Relax any previously hovered nodes no longer under cursor
      activeMap.forEach((st, el) => {
        if (!matched.includes(el)) {
          st.tnx = 0;
          st.tny = 0;
          st.th = 0;
        }
      });

      for (let depth = 0; depth < matched.length; depth += 1) {
        const el = matched[depth];
        const profile = (el.getAttribute("data-jv-3d") || "card") as Spatial3DProfile;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;

        const rawNx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
        const rawNy = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);

        // Input-focus stability: freeze tilt while editing an input inside this card
        if (hasEditableFocus && focusedEl && el.contains(focusedEl)) {
          const existing = activeMap.get(el);
          if (existing) {
            existing.tnx = 0;
            existing.tny = 0;
            existing.th = 0.6;
          }
          continue;
        }

        // Dampen enclosing parent when hovering inner sub-card, and dampen when scrubbing chart plots
        let damp = depth === 0 ? 1.0 : PARENT_DAMP;
        if (inPlotZone && (profile === "card" || profile === "hero" || profile === "wide")) {
          damp = Math.min(damp, PLOT_DAMP);
        }

        // Width-adaptive normalization for `hero` and `card` so col-span-12 cards stay calm & crisp
        let widthScale = 1.0;
        if ((profile === "hero" || profile === "card") && rect.width > REFERENCE_WIDTH_PX) {
          widthScale = clamp(REFERENCE_WIDTH_PX / rect.width, MIN_WIDTH_SCALE, 1.0);
        }

        const tnx = rawNx * damp * widthScale;
        const tny = rawNy * damp * widthScale;
        const th = depth === 0 ? 1 : 0.72;

        let st = activeMap.get(el);
        if (!st) {
          st = { nx: 0, ny: 0, h: 0, tnx, tny, th };
          activeMap.set(el, st);
          el.setAttribute("data-jv-3d-active", "true");
        } else {
          st.tnx = tnx;
          st.tny = tny;
          st.th = th;
        }
      }

      ensureLoop();
    };

    const onPointerLeave = () => {
      relaxAll();
    };

    const onWindowBlur = () => {
      relaxAll();
    };

    const onMediaChange = () => {
      if (!isEnabled()) {
        resetAllImmediately();
      }
    };

    root.addEventListener("pointermove", onPointerMove, { passive: true });
    root.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("blur", onWindowBlur);
    hoverFineMql.addEventListener("change", onMediaChange);
    reducedMql.addEventListener("change", onMediaChange);

    return () => {
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onWindowBlur);
      hoverFineMql.removeEventListener("change", onMediaChange);
      reducedMql.removeEventListener("change", onMediaChange);
      resetAllImmediately();
    };
  }, [rootRef]);
}
