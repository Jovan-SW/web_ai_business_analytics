"use client";

import { useEffect, useRef } from "react";

interface RGB {
  r: number;
  g: number;
  b: number;
}

function parseCssColor(raw: string, fallback: RGB): RGB {
  const s = raw.trim();
  if (!s) return fallback;

  // Hex (#RGB or #RRGGBB)
  if (s.startsWith("#")) {
    const hex = s.slice(1);
    if (hex.length === 3) {
      return {
        r: parseInt(hex[0] + hex[0], 16),
        g: parseInt(hex[1] + hex[1], 16),
        b: parseInt(hex[2] + hex[2], 16),
      };
    }
    if (hex.length >= 6) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
      };
    }
  }

  // rgb(...) or rgba(...)
  const match = s.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (match) {
    return {
      r: Math.round(Number(match[1])),
      g: Math.round(Number(match[2])),
      b: Math.round(Number(match[3])),
    };
  }

  return fallback;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * High-performance, theme-adaptive Interactive Hover Dot Grid.
 *
 * - Reads live `.jv` CSS palette & light/dark tokens (`--jv-primary`, `--jv-c3`, `--jv-text`)
 *   and auto-repaints whenever theme or palette switches.
 * - Zero idle CPU: lazy rAF runs only while the pointer moves or eases back to rest.
 * - Respects `prefers-reduced-motion: reduce`, `document.hidden`, and touch viewports
 *   (renders a crisp static architectural dot matrix with zero frame overhead on mobile).
 */
export function InteractiveDotGrid() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const jvRoot = canvas.closest(".jv") as HTMLElement | null;
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    let reducedMotion = mqReduced.matches;
    let interactive = mqFinePointer.matches && !reducedMotion;

    // Theme-synced color state
    let isDark = false;
    let baseRgb: RGB = { r: 24, g: 34, b: 30 };
    let primaryRgb: RGB = { r: 19, g: 78, b: 74 };
    let accentRgb: RGB = { r: 217, g: 119, b: 6 };

    const syncThemeColors = () => {
      const target = jvRoot ?? document.documentElement;
      const styles = window.getComputedStyle(target);
      isDark = target.getAttribute("data-theme") === "dark";
      baseRgb = parseCssColor(
        styles.getPropertyValue("--jv-text"),
        isDark ? { r: 238, g: 242, b: 240 } : { r: 24, g: 34, b: 30 }
      );
      primaryRgb = parseCssColor(
        styles.getPropertyValue("--jv-primary"),
        isDark ? { r: 94, g: 234, b: 212 } : { r: 19, g: 78, b: 74 }
      );
      accentRgb = parseCssColor(
        styles.getPropertyValue("--jv-c3"),
        { r: 217, g: 119, b: 6 }
      );
    };

    const SPACING = 24;
    const BASE_RADIUS = 1.2;
    const MAX_EXTRA_RADIUS = 2.05;
    const INFLUENCE_RADIUS = 152;
    const INFLUENCE_SQ = INFLUENCE_RADIUS * INFLUENCE_RADIUS;
    const MAX_DISPLACE = 3.8;

    let width = 0;
    let height = 0;
    let dpr = 1;

    // Smoothed pointer state (velvet inertia)
    let targetX = -9999;
    let targetY = -9999;
    let curX = -9999;
    let curY = -9999;
    let targetEnergy = 0;
    let curEnergy = 0;

    let rafId = 0;

    const drawFrame = () => {
      rafId = 0;
      if (width === 0 || height === 0) return;

      // Smooth pointer interpolation
      if (interactive) {
        if (targetEnergy > 0 && curEnergy < 0.01) {
          curX = targetX;
          curY = targetY;
        } else {
          curX = lerp(curX, targetX, 0.18);
          curY = lerp(curY, targetY, 0.18);
        }
        curEnergy = lerp(curEnergy, targetEnergy, targetEnergy > curEnergy ? 0.2 : 0.09);
      } else {
        curEnergy = 0;
      }

      ctx.clearRect(0, 0, width, height);

      const baseAlpha = isDark ? 0.14 : 0.13;
      const activeAlphaMax = isDark ? 0.92 : 0.85;

      // Soft localized ambient aura around the pointer
      if (curEnergy > 0.015) {
        const aura = ctx.createRadialGradient(
          curX,
          curY,
          0,
          curX,
          curY,
          INFLUENCE_RADIUS * 1.15
        );
        aura.addColorStop(
          0,
          `rgba(${primaryRgb.r},${primaryRgb.g},${primaryRgb.b},${(isDark ? 0.14 : 0.1) * curEnergy})`
        );
        aura.addColorStop(
          0.52,
          `rgba(${accentRgb.r},${accentRgb.g},${accentRgb.b},${(isDark ? 0.055 : 0.04) * curEnergy})`
        );
        aura.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = aura;
        ctx.fillRect(
          curX - INFLUENCE_RADIUS * 1.2,
          curY - INFLUENCE_RADIUS * 1.2,
          INFLUENCE_RADIUS * 2.4,
          INFLUENCE_RADIUS * 2.4
        );
      }

      const startX = ((width % SPACING) * 0.5) | 0;
      const startY = ((height % SPACING) * 0.5) | 0;
      const baseFill = `rgba(${baseRgb.r},${baseRgb.g},${baseRgb.b},${baseAlpha})`;

      // Batch all resting dots outside the influence circle into ONE path for 60fps speed
      ctx.beginPath();
      const hotDots: Array<{
        x: number;
        y: number;
        radius: number;
        t: number;
      }> = [];

      for (let gx = startX; gx <= width; gx += SPACING) {
        for (let gy = startY; gy <= height; gy += SPACING) {
          if (curEnergy > 0.01) {
            const dx = gx - curX;
            const dy = gy - curY;
            const distSq = dx * dx + dy * dy;
            if (distSq < INFLUENCE_SQ) {
              const dist = Math.sqrt(distSq);
              const norm = 1 - dist / INFLUENCE_RADIUS;
              const smooth = norm * norm * (3 - 2 * norm); // smoothstep falloff
              const strength = smooth * curEnergy;
              const push =
                dist > 0.5 ? (strength * MAX_DISPLACE) / dist : 0;
              hotDots.push({
                x: gx + dx * push,
                y: gy + dy * push,
                radius: BASE_RADIUS + strength * MAX_EXTRA_RADIUS,
                t: strength,
              });
              continue;
            }
          }
          ctx.moveTo(gx + BASE_RADIUS, gy);
          ctx.arc(gx, gy, BASE_RADIUS, 0, Math.PI * 2);
        }
      }
      ctx.fillStyle = baseFill;
      ctx.fill();

      // Draw interactive illuminated dots near pointer
      for (let i = 0; i < hotDots.length; i++) {
        const d = hotDots[i];
        // Blend primary -> accent smoothly right at the hot center
        const accentMix = d.t > 0.65 ? (d.t - 0.65) * 1.1 : 0;
        const r = Math.round(
          lerp(
            lerp(baseRgb.r, primaryRgb.r, d.t),
            accentRgb.r,
            accentMix
          )
        );
        const g = Math.round(
          lerp(
            lerp(baseRgb.g, primaryRgb.g, d.t),
            accentRgb.g,
            accentMix
          )
        );
        const b = Math.round(
          lerp(
            lerp(baseRgb.b, primaryRgb.b, d.t),
            accentRgb.b,
            accentMix
          )
        );
        const a = lerp(baseAlpha, activeAlphaMax, d.t);
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
        ctx.fill();
      }

      // Continue ticking ONLY while energy or cursor is still settling
      const needsMore =
        interactive &&
        !document.hidden &&
        (Math.abs(curEnergy - targetEnergy) > 0.004 ||
          (curEnergy > 0.01 &&
            (Math.abs(curX - targetX) > 0.4 ||
              Math.abs(curY - targetY) > 0.4)));

      if (needsMore) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const scheduleDraw = () => {
      if (!rafId && !document.hidden) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scheduleDraw();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const rect = canvas.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      targetEnergy = 1;
      scheduleDraw();
    };

    const onPointerLeave = () => {
      targetEnergy = 0;
      scheduleDraw();
    };

    const onVisibility = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden) {
        scheduleDraw();
      }
    };

    const onReducedChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      interactive = mqFinePointer.matches && !reducedMotion;
      if (!interactive) {
        targetEnergy = 0;
      }
      scheduleDraw();
    };

    syncThemeColors();
    resize();

    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    let mo: MutationObserver | null = null;
    if (jvRoot && typeof MutationObserver !== "undefined") {
      mo = new MutationObserver(() => {
        syncThemeColors();
        scheduleDraw();
      });
      mo.observe(jvRoot, {
        attributes: true,
        attributeFilter: ["data-theme", "data-palette"],
      });
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);
    mqReduced.addEventListener?.("change", onReducedChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      mo?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", onPointerLeave);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave
      );
      document.removeEventListener("visibilitychange", onVisibility);
      mqReduced.removeEventListener?.("change", onReducedChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="jv-chat-dot-grid pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
}
