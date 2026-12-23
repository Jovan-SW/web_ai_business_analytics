"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  Award,
  BarChart3,
  FileText,
  Pause,
  PencilLine,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  formatIntDeterministic,
  formatMoneyFull,
  formatMoneyShort,
  type AllocationSegment,
  type CashAndTargetSummary,
  type CustomerUnitEconomics,
  type FinancialBarItem,
  type SalesChannelStream,
} from "@/lib/dashboard/derive-dashboard";
import type { FinancialPeriodPointDTO } from "@/lib/onboarding/ai-types";
import type { CurrencyCode } from "@/lib/onboarding/schema";
import type { Spatial3DProfile } from "./jovix-spatial-engine";

/* ── Motion Curves (Corbel-inspired fast arrival, calm editorial settle) ── */
export const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];
export const SETTLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const round2 = (n: number) => Math.round(n * 100) / 100;
const fillY = (value: number, max: number) => {
  if (max <= 0) return 100;
  return round2((1 - Math.max(0, Math.min(1, value / max))) * 100);
};

/* ── Brand Mark ──────────────────────────────────────────────────────────── */
export function JovixLogoMark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`jv-logo-mark ${className}`} aria-hidden="true">
      <rect x="3.5" y="3.5" width="7.2" height="7.2" rx="2" fill="currentColor" opacity="0.92" />
      <rect x="13.3" y="3.5" width="7.2" height="7.2" rx="2" fill="#F59E0B" />
      <rect x="3.5" y="13.3" width="7.2" height="7.2" rx="2" fill="currentColor" opacity="0.45" />
      <path
        d="M13.3 15.3c0-1.1.9-2 2-2h3.2c1.1 0 2 .9 2 2v3.2c0 1.1-.9 2-2 2h-3.2c-1.1 0-2-.9-2-2v-3.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

/* ── Animated Count-Up ───────────────────────────────────────────────────── */
export function Count({
  value,
  format,
  duration = 1.1,
  delay = 0,
  className,
}: {
  value: number;
  format: (n: number) => string;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const hasMounted = useRef(false);
  const text = useTransform(mv, (v) => format(v));

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    if (!hasMounted.current) {
      hasMounted.current = true;
      mv.set(0);
    }
    const ctrl = animate(mv, value, {
      duration,
      delay,
      ease: [0.33, 1, 0.68, 1],
    });
    return () => ctrl.stop();
  }, [value, duration, delay, reduce, mv]);

  return <motion.span className={className}>{text}</motion.span>;
}

/* ── Slot-Machine Rolling Digit Counter ──────────────────────────────────── */
// Each digit of the final formatted string is a vertical reel (0-9 repeated)
// that spins a few full cycles super fast and decelerates onto its digit.
// Reels land left → right in a tight cascade (~1s total). Non-digit glyphs
// (currency, separators, suffixes) stay static so formatting is untouched.
const SLOT_EASE: [number, number, number, number] = [0.12, 0.78, 0.18, 1];
const SLOT_CELL = "1.1em";

function SlotReel({
  digit,
  order,
  delay,
  reduce,
}: {
  digit: number;
  order: number;
  delay: number;
  reduce: boolean;
}) {
  const cycles = Math.min(2 + order, 4);
  const cells = (cycles + 1) * 10;
  const target = cycles * 10 + digit;
  const duration = reduce ? 0 : 0.62 + order * 0.07;
  const startDelay = reduce ? 0 : delay + order * 0.035;

  return (
    <span
      className="relative inline-block overflow-hidden"
      style={{ height: SLOT_CELL, lineHeight: SLOT_CELL }}
    >
      {/* Invisible sizer keeps the exact width/height of the landed digit */}
      <span className="invisible">{digit}</span>
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col items-center will-change-transform"
        initial={{ y: "0%" }}
        animate={{
          y: `${-(target / cells) * 100}%`,
          filter: reduce
            ? "blur(0px)"
            : ["blur(0px)", "blur(1.1px)", "blur(1.1px)", "blur(0px)"],
        }}
        transition={{
          y: { duration, delay: startDelay, ease: SLOT_EASE },
          filter: {
            duration,
            delay: startDelay,
            times: [0, 0.12, 0.6, 1],
            ease: "linear",
          },
        }}
      >
        {Array.from({ length: cells }, (_, k) => (
          <span key={k} style={{ height: SLOT_CELL, lineHeight: SLOT_CELL }}>
            {k % 10}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export function SlotCount({
  value,
  format,
  delay = 0,
  className = "",
}: {
  value: number;
  format: (n: number) => string;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion() ?? false;
  const text = format(value);
  const chars = [...text];
  let digitOrder = 0;

  return (
    <span className={`inline-flex items-start tabular-nums ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex items-start">
        {chars.map((ch, idx) => {
          // Key from the right so units/decimals keep their reel on updates
          const key = `p${chars.length - 1 - idx}`;
          if (ch >= "0" && ch <= "9") {
            const order = digitOrder++;
            return (
              <SlotReel
                key={key}
                digit={Number(ch)}
                order={order}
                delay={delay}
                reduce={reduce}
              />
            );
          }
          return (
            <span
              key={key}
              className="inline-block whitespace-pre"
              style={{ height: SLOT_CELL, lineHeight: SLOT_CELL }}
            >
              {ch}
            </span>
          );
        })}
      </span>
    </span>
  );
}

/* ── Delta Pill ──────────────────────────────────────────────────────────── */
export function DeltaPill({
  value,
  suffix = "%",
  positiveGood = true,
  labelPrefix,
}: {
  value: number;
  suffix?: string;
  positiveGood?: boolean;
  labelPrefix?: string;
}) {
  const isNegative = value < 0;
  const isDownStyle = positiveGood ? isNegative : !isNegative;
  const formatted = `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value).toFixed(1)}${suffix}`;

  return (
    <span className={`jv-delta ${isDownStyle ? "is-down" : ""}`}>
      <ArrowUp size={11} strokeWidth={2.5} aria-hidden="true" />
      <span className="sr-only">
        {labelPrefix ? `${labelPrefix} ` : ""}
        {isNegative ? "down " : "up "}
      </span>
      {formatted}
    </span>
  );
}

/* ── Equal-Column Segmented Control ──────────────────────────────────────── */
export function Segmented<T extends string>({
  items,
  value,
  onChange,
  label,
  small = false,
  tabs = false,
  counts,
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  small?: boolean;
  tabs?: boolean;
  counts?: Partial<Record<T, number>>;
}) {
  const activeIdx = Math.max(
    0,
    items.findIndex((x) => x.id === value)
  );

  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const nextIdx =
      (activeIdx + (e.key === "ArrowRight" ? 1 : items.length - 1)) %
      items.length;
    const next = items[nextIdx];
    if (!next) return;
    onChange(next.id);
    const btn = e.currentTarget.querySelectorAll("button")[nextIdx];
    btn?.focus();
  };

  return (
    <div
      role={tabs ? "tablist" : "group"}
      aria-label={label}
      onKeyDown={onKey}
      className="jv-seg-track jv-well relative inline-grid auto-cols-fr grid-flow-col rounded-full p-[3px]"
    >
      <span
        className="pointer-events-none absolute inset-y-[3px] left-[3px]"
        style={{ width: `calc((100% - 6px) / ${items.length})` }}
        aria-hidden="true"
      >
        <motion.span
          className="jv-seg-thumb block h-full rounded-full bg-[var(--jv-glass-3)] shadow-[0_2px_8px_rgba(24,34,30,.10)] [.jv[data-theme=dark]_&]:bg-white/15"
          initial={false}
          animate={{ x: `${activeIdx * 100}%` }}
          transition={{ duration: 0.45, ease: EXPO }}
        />
      </span>
      {items.map((it) => {
        const isOn = it.id === value;
        const n = counts?.[it.id];
        return (
          <button
            key={it.id}
            type="button"
            role={tabs ? "tab" : undefined}
            aria-selected={tabs ? isOn : undefined}
            aria-pressed={tabs ? undefined : isOn}
            tabIndex={tabs && !isOn ? -1 : 0}
            onClick={() => onChange(it.id)}
            className={`jv-seg-btn relative z-[1] inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-semibold transition-colors ${
              small ? "h-8 max-sm:h-10 px-3 max-sm:px-2.5 text-xs max-sm:text-[12.5px]" : "h-9 max-sm:h-10 px-3.5 text-[12.5px]"
            } ${isOn ? "" : "jv-muted hover:text-[var(--jv-text)]"}`}
          >
            {it.label}
            {n !== undefined && (
              <span
                className={`jv-nav-badge min-w-5 rounded-full px-1.5 text-center text-[11px] font-semibold leading-[18px] transition-colors ${
                  isOn
                    ? "bg-[var(--jv-primary-soft)] text-[var(--jv-primary-ink)]"
                    : "jv-well jv-faint"
                }`}
              >
                {n}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ── Liquid Gooey Dual-Edge Sliding Pill Tabs (Top Navigation) ───────────── */
export interface PillTabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export function PillTabs<T extends string>({
  items,
  value,
  onSelect,
  label,
}: {
  items: PillTabItem<T>[];
  value: T;
  onSelect: (v: T) => void;
  label: string;
}) {
  const navRef = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const gooId = `jv-tab-goo-${useId().replace(/:/g, "")}`;
  const reduce = useReducedMotion();

  // Active pill bounds
  const left = useMotionValue(0);
  const right = useMotionValue(0);
  const top = useMotionValue(0);
  const bottom = useMotionValue(0);
  const opacity = useMotionValue(0);
  const clip = useTransform(
    [left, right, top, bottom],
    ([l, r, t, b]) => `inset(${t}px ${r}px ${b}px ${l}px round 999px)`
  );
  const prev = useRef<[number, number] | null>(null);

  // Liquid hover droplet bounds (asymmetric viscous leading/trailing edges)
  const hLeft = useMotionValue(0);
  const hRight = useMotionValue(0);
  const hTop = useMotionValue(0);
  const hBottom = useMotionValue(0);
  const hOpacity = useMotionValue(0);
  const hClip = useTransform(
    [hLeft, hRight, hTop, hBottom],
    ([l, r, t, b]) => `inset(${t}px ${r}px ${b}px ${l}px round 999px)`
  );

  // Secondary trailing liquid micro-droplet inside the SVG gooey stage
  const trailX = useMotionValue(0);
  const trailY = useMotionValue(0);
  const trailOpacity = useMotionValue(0);

  const [hoveredId, setHoveredId] = useState<T | null>(null);
  const prevHover = useRef<[number, number] | null>(null);

  const measureTab = useCallback((tabId: T) => {
    const box = track.current;
    if (!box) return null;
    const el = box.querySelector<HTMLElement>(`[data-tab="${tabId}"]`);
    if (!el || !el.offsetWidth) return null;
    const W = box.scrollWidth;
    const H = box.offsetHeight;
    return {
      L: el.offsetLeft,
      R: W - (el.offsetLeft + el.offsetWidth),
      T: el.offsetTop,
      B: H - (el.offsetTop + el.offsetHeight),
      cx: el.offsetLeft + el.offsetWidth / 2,
      cy: el.offsetTop + el.offsetHeight / 2,
    };
  }, []);

  const place = useCallback(
    (animated: boolean) => {
      const m = measureTab(value);
      if (!m) {
        animate(opacity, 0, { duration: 0.2 });
        prev.current = null;
        return;
      }
      top.set(m.T);
      bottom.set(m.B);

      const p = prev.current;
      prev.current = [m.L, m.R];
      if (!animated || reduce || !p) {
        left.set(m.L);
        right.set(m.R);
        animate(opacity, 1, { duration: p || !animated ? 0 : 0.22 });
        if (!prevHover.current) {
          hLeft.set(m.L);
          hRight.set(m.R);
          hTop.set(m.T);
          hBottom.set(m.B);
          trailX.set(m.cx - 12);
          trailY.set(m.cy - 12);
          prevHover.current = [m.L, m.R];
        }
        return;
      }
      animate(opacity, 1, { duration: 0.18 });
      const movingRight = m.L > p[0];
      animate(left, m.L, {
        duration: movingRight ? 0.52 : 0.32,
        ease: movingRight ? IN_OUT : SETTLE,
      });
      animate(right, m.R, {
        duration: movingRight ? 0.32 : 0.52,
        ease: movingRight ? SETTLE : IN_OUT,
      });
    },
    [
      value,
      reduce,
      measureTab,
      left,
      right,
      top,
      bottom,
      opacity,
      hLeft,
      hRight,
      hTop,
      hBottom,
      trailX,
      trailY,
    ]
  );

  // Liquid hover droplet gliding & metaball fusion toward hovered tab (or merging back to active)
  const placeHover = useCallback(
    (targetId: T | null, animated: boolean) => {
      const resolvedId = targetId ?? value;
      const m = measureTab(resolvedId);
      if (!m) return;
      hTop.set(m.T);
      hBottom.set(m.B);

      const p = prevHover.current;
      prevHover.current = [m.L, m.R];

      const isActiveHover = targetId !== null;
      if (!animated || reduce || !p) {
        hLeft.set(m.L);
        hRight.set(m.R);
        trailX.set(m.cx - 12);
        trailY.set(m.cy - 12);
        hOpacity.set(isActiveHover ? 1 : 0);
        trailOpacity.set(isActiveHover ? 0.95 : 0);
        return;
      }

      const movingRight = m.L > p[0];
      // Viscous asymmetric stretch: leading edge leads fast, trailing edge pulls a liquid neck
      animate(hLeft, m.L, {
        duration: movingRight ? 0.48 : 0.24,
        ease: movingRight ? IN_OUT : EXPO,
      });
      animate(hRight, m.R, {
        duration: movingRight ? 0.24 : 0.48,
        ease: movingRight ? EXPO : IN_OUT,
      });
      animate(hOpacity, isActiveHover ? 1 : 0, {
        duration: isActiveHover ? 0.2 : 0.32,
        ease: SETTLE,
      });
      animate(trailX, m.cx - 12, {
        type: "spring",
        stiffness: 170,
        damping: 20,
        mass: 0.9,
      });
      animate(trailY, m.cy - 12, {
        type: "spring",
        stiffness: 220,
        damping: 22,
      });
      animate(trailOpacity, isActiveHover ? 0.95 : 0, {
        duration: isActiveHover ? 0.18 : 0.3,
      });
    },
    [
      value,
      reduce,
      measureTab,
      hLeft,
      hRight,
      hTop,
      hBottom,
      hOpacity,
      trailX,
      trailY,
      trailOpacity,
    ]
  );

  useLayoutEffect(() => {
    place(true);
  }, [place]);

  useLayoutEffect(() => {
    placeHover(hoveredId, true);
  }, [hoveredId, placeHover]);

  useEffect(() => {
    const box = track.current;
    if (!box) return;
    const ro = new ResizeObserver(() => {
      place(false);
      placeHover(hoveredId, false);
    });
    ro.observe(box);
    return () => ro.disconnect();
  }, [place, placeHover, hoveredId]);

  const handleTrackPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const nav = navRef.current;
    const box = track.current ?? nav;
    if (!nav || !box) return;
    const rect = box.getBoundingClientRect();
    nav.style.setProperty("--lx", `${Math.round(e.clientX - rect.left)}px`);
    nav.style.setProperty("--ly", `${Math.round(e.clientY - rect.top)}px`);
  };

  const renderRow = (mode: "base" | "hoverOverlay" | "activeOverlay") =>
    items.map((it) => {
      const isOn = it.id === value;
      const isOverlay = mode !== "base";
      const cls =
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-[13.5px] font-semibold";
      const inner = (
        <>
          {it.label}
          {typeof it.count === "number" && it.count > 0 && (
            <span
              className={`jv-nav-badge min-w-5 rounded-full px-1.5 text-center text-[11px] font-bold leading-4 transition-transform ${
                isOverlay
                  ? "bg-white/24 [.jv[data-theme=dark]_&]:bg-black/22"
                  : "jv-well"
              }`}
            >
              {it.count}
            </span>
          )}
        </>
      );

      return isOverlay ? (
        <span key={it.id} className={cls}>
          {inner}
        </span>
      ) : (
        <button
          key={it.id}
          type="button"
          data-tab={it.id}
          aria-current={isOn ? "page" : undefined}
          onPointerEnter={() => setHoveredId(it.id)}
          onFocus={() => setHoveredId(it.id)}
          onClick={() => onSelect(it.id)}
          className={`jv-tabs-pill ${cls} relative z-[1] transition-colors ${
            isOn ? "" : "jv-muted hover:text-[var(--jv-text)]"
          }`}
        >
          {inner}
        </button>
      );
    });

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || window.innerWidth >= 1024) return;
    const activeEl = nav.querySelector<HTMLElement>(`[data-tab="${value}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [value, reduce]);

  return (
    <nav
      ref={navRef}
      aria-label={label}
      onPointerMove={handleTrackPointerMove}
      onPointerLeave={() => setHoveredId(null)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setHoveredId(null);
        }
      }}
      className="jv-tabs-track jv-noscroll relative min-w-0 max-w-full overflow-x-auto rounded-full bg-[var(--jv-glass)] shadow-[inset_0_0_0_1px_var(--jv-rim)] backdrop-blur-md"
    >
      {/* Hidden SVG Gooey Liquid Metaball Filter */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0"
        focusable="false"
      >
        <defs>
          <filter
            id={gooId}
            x="-35%"
            y="-60%"
            width="170%"
            height="220%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="6.5" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -8"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div ref={track} className="relative flex w-max gap-0.5 p-1">
        {/* Layer 0: Gooey Liquid Fusion Stage (Active Pill + Stretching Hover Droplet + Trailing Bead) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-full"
        >
          <div
            className="relative h-full w-full"
            style={{ filter: reduce ? undefined : `url(#${gooId})` }}
          >
            {/* Active anchor liquid pill */}
            <motion.span
              className="jv-tabs-liquid-active absolute rounded-full"
              style={{ left, right, top, bottom, opacity }}
            />
            {/* Stretching liquid hover droplet that merges & splits with active pill */}
            <motion.span
              className="jv-tabs-liquid-hover absolute rounded-full"
              style={{
                left: hLeft,
                right: hRight,
                top: hTop,
                bottom: hBottom,
                opacity: hOpacity,
              }}
            />
            {/* Trailing liquid micro-droplet for fluid splash momentum */}
            <motion.span
              className="jv-tabs-liquid-hover absolute h-6 w-6 rounded-full"
              style={{
                x: trailX,
                y: trailY,
                opacity: trailOpacity,
              }}
            />
          </div>
        </div>

        {/* Layer 1: Interactive Base Buttons */}
        {renderRow("base")}

        {/* Layer 2: Sharp Inverted Text Overlay for Liquid Hover Pill */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] flex gap-0.5 p-1 text-[var(--jv-on-pill)]"
          style={{ clipPath: hClip, opacity: hOpacity }}
        >
          {renderRow("hoverOverlay")}
        </motion.span>

        {/* Layer 3: Sharp Inverted Text Overlay for Active Pill (background drawn seamlessly in Layer 0) */}
        <motion.span
          aria-hidden="true"
          className="jv-tabs-active pointer-events-none absolute inset-0 z-[3] flex gap-0.5 p-1 text-[var(--jv-on-pill)]"
          style={{ clipPath: clip, opacity }}
        >
          {renderRow("activeOverlay")}
        </motion.span>

        {/* Layer 4: Live Pointer-Tracking Liquid Caustic Reflection on Top of Both Pills */}
        <motion.span
          aria-hidden="true"
          className="jv-tabs-liquid-caustic pointer-events-none absolute inset-0 z-[4] rounded-full"
          style={{ clipPath: hClip, opacity: hOpacity }}
        />
      </div>
    </nav>
  );
}

/* ── Liquid Gooey Floating Side Dock (Left Vertical / Mobile Bottom Pill) ─ */
interface DockBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function LiquidDock({
  activeKey,
  hoveredKey,
  onHoverLeave,
  ariaLabel,
  className,
  children,
}: {
  activeKey: string;
  hoveredKey: string | null;
  onHoverLeave: () => void;
  ariaLabel: string;
  className: string;
  children: ReactNode;
}) {
  const dockRef = useRef<HTMLElement>(null);
  const gooId = `jv-dock-goo-${useId().replace(/:/g, "")}`;
  const reduce = useReducedMotion();

  // MotionValues keep dock liquid physics 60fps with zero React state churn
  const activeX = useMotionValue(0);
  const activeY = useMotionValue(0);
  const activeW = useMotionValue(44);
  const activeH = useMotionValue(44);
  const activeOp = useMotionValue(0);

  const hoverX = useMotionValue(0);
  const hoverY = useMotionValue(0);
  const hoverW = useMotionValue(44);
  const hoverH = useMotionValue(44);
  const hoverOp = useMotionValue(0);
  const hoverScaleX = useMotionValue(1);
  const hoverScaleY = useMotionValue(1);

  const trailX = useMotionValue(0);
  const trailY = useMotionValue(0);
  const trailOp = useMotionValue(0);

  const glintOp = useMotionValue(0);
  const hasInit = useRef(false);

  const measureItem = useCallback((key: string): DockBox | null => {
    const dock = dockRef.current;
    if (!dock) return null;
    const el = dock.querySelector<HTMLElement>(`[data-dock-item="${key}"]`);
    if (!el || !el.offsetWidth || !el.offsetHeight) return null;
    let x = 0;
    let y = 0;
    let cur: HTMLElement | null = el;
    while (cur && cur !== dock) {
      x += cur.offsetLeft;
      y += cur.offsetTop;
      cur = cur.offsetParent as HTMLElement | null;
    }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  }, []);

  const syncDock = useCallback(
    (animated: boolean) => {
      const dock = dockRef.current;
      if (!dock) return;
      const vertical = dock.offsetHeight >= dock.offsetWidth;
      const a = measureItem(activeKey);
      const h = hoveredKey ? measureItem(hoveredKey) : null;
      const target = h ?? a;
      const isHovering = h !== null;

      if (!a || !target) return;

      const instant = !animated || reduce || !hasInit.current;
      hasInit.current = true;

      if (instant) {
        activeX.set(a.x + 1);
        activeY.set(a.y + 1);
        activeW.set(Math.max(0, a.w - 2));
        activeH.set(Math.max(0, a.h - 2));
        activeOp.set(1);

        hoverX.set(target.x);
        hoverY.set(target.y);
        hoverW.set(target.w);
        hoverH.set(target.h);
        hoverOp.set(isHovering ? 1 : 0);
        hoverScaleX.set(1);
        hoverScaleY.set(1);

        trailX.set(target.x + target.w / 2 - 10);
        trailY.set(target.y + target.h / 2 - 10);
        trailOp.set(isHovering ? 0.95 : 0);

        glintOp.set(isHovering ? 1 : 0.62);
        return;
      }

      const springMain = {
        type: "spring" as const,
        stiffness: 350,
        damping: 24,
        mass: 0.72,
      };
      const springTrail = {
        type: "spring" as const,
        stiffness: 175,
        damping: 19,
        mass: 0.95,
      };

      animate(activeX, a.x + 1, {
        type: "spring",
        stiffness: 320,
        damping: 26,
        mass: 0.8,
      });
      animate(activeY, a.y + 1, {
        type: "spring",
        stiffness: 320,
        damping: 26,
        mass: 0.8,
      });
      animate(activeW, Math.max(0, a.w - 2), { duration: 0.25, ease: EXPO });
      animate(activeH, Math.max(0, a.h - 2), { duration: 0.25, ease: EXPO });
      animate(activeOp, 1, { duration: 0.2 });

      animate(hoverX, target.x, springMain);
      animate(hoverY, target.y, springMain);
      animate(hoverW, target.w, { duration: 0.24, ease: EXPO });
      animate(hoverH, target.h, { duration: 0.24, ease: EXPO });
      animate(hoverOp, isHovering ? 1 : 0, {
        duration: isHovering ? 0.16 : 0.3,
        ease: SETTLE,
      });

      if (isHovering) {
        animate(
          hoverScaleX,
          vertical ? [1, 0.82, 1.08, 1] : [1, 1.32, 0.93, 1],
          { duration: 0.44, ease: EXPO }
        );
        animate(
          hoverScaleY,
          vertical ? [1, 1.32, 0.93, 1] : [1, 0.82, 1.08, 1],
          { duration: 0.44, ease: EXPO }
        );
      } else {
        animate(hoverScaleX, 0.82, { duration: 0.26, ease: SETTLE });
        animate(hoverScaleY, 0.82, { duration: 0.26, ease: SETTLE });
      }

      animate(trailX, target.x + target.w / 2 - 10, springTrail);
      animate(trailY, target.y + target.h / 2 - 10, springTrail);
      animate(trailOp, isHovering ? 0.95 : 0, {
        duration: isHovering ? 0.18 : 0.28,
      });
      animate(glintOp, isHovering ? 1 : 0.62, { duration: 0.22 });
    },
    [
      activeKey,
      hoveredKey,
      reduce,
      measureItem,
      activeX,
      activeY,
      activeW,
      activeH,
      activeOp,
      hoverX,
      hoverY,
      hoverW,
      hoverH,
      hoverOp,
      hoverScaleX,
      hoverScaleY,
      trailX,
      trailY,
      trailOp,
      glintOp,
    ]
  );

  useLayoutEffect(() => {
    syncDock(true);
  }, [syncDock]);

  useEffect(() => {
    const dock = dockRef.current;
    if (!dock) return;
    const ro = new ResizeObserver(() => syncDock(false));
    ro.observe(dock);
    return () => ro.disconnect();
  }, [syncDock]);

  return (
    <aside
      ref={dockRef}
      aria-label={ariaLabel}
      onPointerLeave={onHoverLeave}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          onHoverLeave();
        }
      }}
      className={className}
    >
      {/* Hidden SVG Metaball Gooey Filter */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0"
        focusable="false"
      >
        <defs>
          <filter
            id={gooId}
            x="-45%"
            y="-45%"
            width="190%"
            height="190%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -8"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Clipped Background Liquid Stage (keeps .jv-tipr & popovers 100% unclipped) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-full"
      >
        <div
          className="relative h-full w-full"
          style={{ filter: reduce ? undefined : `url(#${gooId})` }}
        >
          {/* Active anchor liquid orb */}
          <motion.span
            className="jv-dock-liquid-active absolute left-0 top-0 rounded-full"
            style={{
              x: activeX,
              y: activeY,
              width: activeW,
              height: activeH,
              opacity: activeOp,
            }}
          />

          {/* Gliding hover liquid orb that elongates & fuses with the active orb */}
          <motion.span
            className="jv-dock-liquid-hover absolute left-0 top-0 rounded-full"
            style={{
              x: hoverX,
              y: hoverY,
              width: hoverW,
              height: hoverH,
              opacity: hoverOp,
              scaleX: hoverScaleX,
              scaleY: hoverScaleY,
            }}
          />

          {/* Trailing viscous liquid droplet for physical momentum splash */}
          {!reduce && (
            <motion.span
              className="jv-dock-liquid-hover absolute left-0 top-0 h-5 w-5 rounded-full"
              style={{
                x: trailX,
                y: trailY,
                opacity: trailOp,
              }}
            />
          )}
        </div>

        {/* Crisp Glass Specular Glint Layer (outside gooey filter so edges stay sharp) */}
        <motion.span
          className="jv-dock-liquid-glint absolute left-0 top-0 z-[1] rounded-full"
          style={{
            x: hoverX,
            y: hoverY,
            width: hoverW,
            height: hoverH,
            opacity: glintOp,
          }}
        />
      </div>

      {children}
    </aside>
  );
}

/* ── Editorial Masked Title (3D Perspective Character Unfold) ────────────── */
export function RiseTitle({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  let charIdx = 0;

  return (
    <h1
      aria-label={text}
      style={{ perspective: "760px" }}
      className={`truncate pb-[0.12em] text-[28px] font-bold leading-[1.22] tracking-[-0.03em] sm:text-[34px] lg:text-[clamp(30px,2.6vw,38px)] ${className}`}
    >
      {words.map((word, wi) => (
        <span key={`${text}-${wi}`} aria-hidden="true">
          <span className="inline-block overflow-hidden pb-[0.18em] align-top -mb-[0.18em]">
            {[...word].map((ch, ci) => {
              const delay = charIdx++ * 0.015;
              return (
                <motion.span
                  key={ci}
                  className="inline-block"
                  style={{ transformOrigin: "50% 100%" }}
                  initial={
                    reduce
                      ? { opacity: 1, y: 0, rotateX: 0 }
                      : { opacity: 0, y: "105%", rotateX: 52 }
                  }
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ duration: 0.64, ease: EXPO, delay }}
                >
                  {ch}
                </motion.span>
              );
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  );
}

/* ── Staggered 3D Spatial Card Arrival (Outer Entrance / Inner 3D Surface) ─ */
export function Land({
  i = 0,
  className = "",
  wrapperClassName,
  spatialProfile,
  enterDir = 1,
  enterSweep = false,
  children,
  as = "section",
  label,
}: {
  i?: number;
  className?: string;
  wrapperClassName?: string;
  spatialProfile?: Spatial3DProfile;
  enterDir?: 1 | -1;
  enterSweep?: boolean;
  children: ReactNode;
  as?: "section" | "div";
  label?: string;
}) {
  const reduce = useReducedMotion();

  if (spatialProfile) {
    const InnerTag = as === "section" ? "section" : "div";
    const delay = 0.05 + i * 0.055;
    return (
      <motion.div
        className={wrapperClassName}
        style={{ transformPerspective: 1200, transformOrigin: "50% 85%" }}
        initial={
          reduce
            ? { opacity: 1 }
            : {
                opacity: 0,
                y: 26,
                rotateX: 9,
                rotateY: enterDir * -2.6,
                scale: 0.972,
              }
        }
        animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
        transition={{ duration: 0.68, ease: EXPO, delay }}
      >
        <InnerTag
          aria-label={label}
          data-jv-3d={spatialProfile}
          className={`h-full ${className}`}
        >
          {enterSweep && !reduce && (
            <span
              aria-hidden="true"
              className="jv-enter-sweep"
              style={
                { "--jv-enter-delay": `${(delay + 0.14).toFixed(2)}s` } as CSSProperties
              }
            />
          )}
          {children}
        </InnerTag>
      </motion.div>
    );
  }

  const Comp = as === "section" ? motion.section : motion.div;
  return (
    <Comp
      aria-label={label}
      data-jv-hover="true"
      className={className}
      initial={{ opacity: 0, y: 20, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.72, ease: EXPO, delay: 0.04 + i * 0.06 }}
    >
      {children}
    </Comp>
  );
}

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) {
        setSize({ w: entry.contentRect.width, h: entry.contentRect.height });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return [ref, size] as const;
}

/* ── Signature 4-Tone Tinted VisionOS Glass KPI Tile ────────────────────── */
export function KpiTile({
  i,
  tone,
  label,
  tip,
  value,
  format,
  subline,
  moreLabel,
  onMore,
  children,
}: {
  i: number;
  tone: "hero" | "mint" | "sand" | "amber";
  label: string;
  tip: string;
  value: number | null;
  format: (n: number) => string;
  subline: ReactNode;
  moreLabel: string;
  onMore: () => void;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  const toneClass =
    tone === "hero"
      ? "jv-tile-hero"
      : tone === "mint"
        ? "jv-tile-mint"
        : tone === "sand"
          ? "jv-tile-sand"
          : "jv-tile-amber";
  const delay = 0.08 + i * 0.065;

  return (
    <motion.div
      className="h-full min-w-0"
      style={{ transformPerspective: 1000, transformOrigin: "50% 90%" }}
      initial={
        reduce
          ? { opacity: 1 }
          : { opacity: 0, y: 24, rotateX: 14, scale: 0.955 }
      }
      animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      transition={{ duration: 0.62, ease: EXPO, delay }}
    >
      <article
        data-jv-3d="hero"
        className={`jv-tile ${toneClass} flex h-full min-w-0 flex-col gap-2.5 px-5 pb-4 pt-[18px] max-sm:gap-2 max-sm:p-3.5`}
      >
        {!reduce && (
          <span
            aria-hidden="true"
            className="jv-enter-sweep"
            style={
              { "--jv-enter-delay": `${(delay + 0.14).toFixed(2)}s` } as CSSProperties
            }
          />
        )}
        <h2
          title={tip}
          className="jv-muted jv-z2 jv-z2-title flex items-center gap-1.5 text-[14px] font-semibold max-sm:text-[12.5px]"
        >
          <span className="truncate">{label}</span>
        </h2>
        <div className="flex items-end justify-between gap-2.5">
          <p className="jv-kpi-val jv-z4 min-w-0 truncate whitespace-nowrap text-[28px] font-bold leading-[1.08] tracking-[-0.028em] sm:text-[32px] max-sm:text-[clamp(19px,5.6vw,25px)]">
            {value === null ? (
              "—"
            ) : (
              <SlotCount value={value} format={format} delay={0.18 + i * 0.07} />
            )}
          </p>
          <div
            className="jv-z3 jv-z3-glow flex h-[50px] w-[78px] flex-none items-end justify-end max-sm:hidden"
            aria-hidden="true"
          >
            {children}
          </div>
        </div>
        <div className="jv-faint jv-z3 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12.5px] leading-snug break-words [overflow-wrap:anywhere] max-sm:text-[11.5px]">
          {subline}
        </div>
        <button
          type="button"
          onClick={onMore}
          className="jv-muted jv-kpi-cta jv-z3 mt-auto inline-flex w-full items-center justify-between gap-1.5 border-t border-dashed border-[var(--jv-line-2)] pt-2.5 text-left text-[13.5px] font-semibold underline decoration-[var(--jv-line-2)] underline-offset-[3px] transition-colors hover:text-[var(--jv-text)] hover:decoration-current max-sm:min-h-[36px] max-sm:pt-2 max-sm:text-[12px]"
        >
          <span className="truncate">{moreLabel}</span>
          <ArrowRight
            size={13}
            aria-hidden="true"
            className="jv-kpi-cta-arrow shrink-0 opacity-70"
          />
        </button>
      </article>
    </motion.div>
  );
}

/* ── Mini Tile Visualizations (Crisp Boxy Kotak Geometry + Active Hover) ─── */
export function MiniBars({
  values,
  delay = 0.3,
}: {
  values: number[];
  delay?: number;
}) {
  const realValues = values.filter((v) => Number.isFinite(v) && v > 0);
  if (realValues.length === 0) {
    return (
      <span className="flex h-[40px] items-stretch gap-[5px]">
        {[0, 1, 2].map((idx) => (
          <span
            key={idx}
            className="jv-well relative w-[13px] overflow-hidden rounded-none"
          />
        ))}
      </span>
    );
  }
  const max = Math.max(...realValues, 1);

  return (
    <span className="flex h-[40px] items-stretch gap-[5px]">
      {realValues.map((v, idx) => (
        <span
          key={idx}
          className="jv-well relative w-[13px] overflow-hidden rounded-none"
        >
          <motion.span
            className="absolute inset-0 rounded-none"
            initial={{ y: "100%" }}
            animate={{ y: `${fillY(v * 0.94, max)}%` }}
            transition={{ duration: 0.95, ease: EXPO, delay: delay + idx * 0.08 }}
          >
            <span
              className="jv-mini-bar-fill block h-full w-full rounded-none"
              style={
                {
                  background:
                    idx === 0 ? "var(--jv-primary)" : "var(--jv-c2)",
                  "--jv-idx": idx,
                } as CSSProperties
              }
            />
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function MiniSpark({
  values,
  ratioPct,
  delay = 0.32,
}: {
  values: number[];
  ratioPct?: number | null;
  delay?: number;
}) {
  const id = useId().replace(/:/g, "");
  // Single-period grounded SVG retention meter with live pulsing beacon (zero invented history)
  if (values.length < 2) {
    const isNeg = ratioPct !== null && ratioPct !== undefined && ratioPct < 0;
    const share =
      ratioPct !== null && ratioPct !== undefined
        ? Math.max(8, Math.min(100, Math.abs(ratioPct)))
        : 24;
    const endX = round2(4 + (share / 100) * 68);
    const startY = isNeg ? 14 : 30;
    const endY = isNeg ? 30 : round2(30 - (share / 100) * 18);
    const strokeCol = isNeg ? "var(--jv-down)" : "var(--jv-c1)";
    const singlePath = `M4 ${startY} L${endX} ${endY}`;

    return (
      <svg viewBox="0 0 78 40" className="jv-mini-spark h-10 w-[78px] overflow-visible">
        <defs>
          <linearGradient id={`${id}spark1`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" style={{ stopColor: strokeCol, stopOpacity: 0.24 }} />
            <stop offset="1" style={{ stopColor: strokeCol, stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        <line
          x1={4}
          y1={34}
          x2={74}
          y2={34}
          stroke="var(--jv-well)"
          strokeWidth={2}
        />
        <motion.path
          d={`${singlePath} L${endX} 34 L4 34 Z`}
          fill={`url(#${id}spark1)`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.65, delay: delay + 0.35 }}
        />
        <motion.path
          d={singlePath}
          fill="none"
          stroke={strokeCol}
          strokeWidth={3.2}
          strokeLinecap="square"
          opacity={0.2}
          transform="translate(0, 4)"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.95, ease: IN_OUT, delay }}
        />
        <motion.path
          d={singlePath}
          fill="none"
          stroke={strokeCol}
          strokeWidth={2.2}
          strokeLinecap="square"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.95, ease: IN_OUT, delay }}
        />
        <path
          d={singlePath}
          pathLength={100}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={2.6}
          strokeLinecap="round"
          className="jv-mini-spark-comet"
          style={{ filter: `drop-shadow(0 0 4px ${strokeCol})` }}
        />
        <circle
          cx={endX}
          cy={endY}
          r={6}
          fill="none"
          stroke={strokeCol}
          strokeWidth={1.6}
          className="jv-mini-spark-pulse"
        />
        <motion.rect
          x={round2(endX - 3)}
          y={round2(endY - 3)}
          width={6}
          height={6}
          fill="var(--jv-surface)"
          stroke={strokeCol}
          strokeWidth={2}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.45, ease: SETTLE, delay: delay + 0.8 }}
        />
      </svg>
    );
  }

  const pts = values;
  const lo = Math.min(...pts) * 0.9;
  const hi = Math.max(...pts, lo + 1);
  const xy = pts.map(
    (v, i) =>
      [4 + i * (70 / Math.max(1, pts.length - 1)), 34 - ((v - lo) / (hi - lo)) * 26] as const
  );
  const line = xy
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  const end = xy[xy.length - 1] ?? [74, 18];

  return (
    <svg viewBox="0 0 78 40" className="jv-mini-spark h-10 w-[78px] overflow-visible">
      <defs>
        <linearGradient id={`${id}spark`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--jv-c1)", stopOpacity: 0.28 }} />
          <stop offset="1" style={{ stopColor: "var(--jv-c1)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <motion.path
        d={`${line} L${end[0].toFixed(1)} 40 L4 40 Z`}
        fill={`url(#${id}spark)`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, delay: delay + 0.45 }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke="var(--jv-c1)"
        strokeWidth={3.2}
        strokeLinecap="square"
        strokeLinejoin="miter"
        opacity={0.2}
        transform="translate(0, 4)"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.15, ease: IN_OUT, delay }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke="var(--jv-c1)"
        strokeWidth={2.2}
        strokeLinecap="square"
        strokeLinejoin="miter"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.15, ease: IN_OUT, delay }}
      />
      <path
        d={line}
        pathLength={100}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2.6}
        strokeLinecap="round"
        className="jv-mini-spark-comet"
        style={{ filter: "drop-shadow(0 0 4px var(--jv-c1))" }}
      />
      <circle
        cx={round2(end[0])}
        cy={round2(end[1])}
        r={6}
        fill="none"
        stroke="var(--jv-c1)"
        strokeWidth={1.6}
        className="jv-mini-spark-pulse"
      />
      <motion.rect
        x={round2(end[0] - 3)}
        y={round2(end[1] - 3)}
        width={6}
        height={6}
        fill="var(--jv-surface)"
        stroke="var(--jv-c1)"
        strokeWidth={2}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.45, ease: SETTLE, delay: delay + 1.0 }}
      />
    </svg>
  );
}

export function MiniRing({
  share,
  delay = 0.34,
}: {
  share: number;
  delay?: number;
}) {
  const clamped = Math.max(0, Math.min(1, share));
  const pct = Math.round(clamped * 100);
  return (
    <span className="jv-mini-ring-wrap relative inline-flex h-[50px] w-[50px] shrink-0 items-center justify-center">
      <svg viewBox="0 0 50 50" className="block h-full w-full overflow-visible">
        {/* Recessed 3D depth ring shadow */}
        <circle
          cx="25"
          cy="27"
          r="20.5"
          fill="none"
          strokeWidth={4.4}
          stroke="rgba(0,0,0,0.14)"
        />
        {/* Subtle frosted inner disc keeps percentage crisp & centered inside the ring */}
        <circle
          cx="25"
          cy="25"
          r="16.5"
          fill="var(--jv-surface)"
          fillOpacity="0.48"
        />
        <g className="-rotate-90 origin-center">
          <circle
            cx="25"
            cy="25"
            r="20.5"
            fill="none"
            strokeWidth={4}
            stroke="var(--jv-well)"
          />
          <motion.circle
            cx="25"
            cy="25"
            r="20.5"
            fill="none"
            strokeWidth={4}
            stroke="var(--jv-c1)"
            strokeLinecap="butt"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: clamped }}
            transition={{ duration: 1.25, ease: IN_OUT, delay }}
          />
        </g>
        {/* Ambient living luminous orbital glint along the 3D ring centerline */}
        <g className="jv-mini-ring-orbit">
          <circle
            cx="25"
            cy="4.5"
            r="2.4"
            fill="var(--jv-c1)"
            style={{ filter: "drop-shadow(0 0 4px var(--jv-c1))" }}
          />
          <circle cx="25" cy="4.5" r="1" fill="#FFFFFF" />
        </g>
      </svg>
      <b
        className={`pointer-events-none absolute inset-0 flex items-center justify-center font-mono font-bold leading-none tracking-[-0.04em] tabular-nums ${
          pct >= 100 ? "text-[9px]" : "text-[10px]"
        }`}
      >
        <Count
          value={pct}
          format={(n) => `${Math.round(n)}%`}
          duration={1.25}
          delay={delay}
        />
      </b>
    </span>
  );
}

export function Equaliser({
  score,
  checkpoints,
  delay = 0.36,
}: {
  score: number;
  checkpoints?: boolean[];
  delay?: number;
}) {
  const bars =
    checkpoints && checkpoints.length > 0
      ? checkpoints.map((done, i) =>
          done ? Math.min(1, 0.56 + (i / checkpoints.length) * 0.44) : 0.2
        )
      : (() => {
          const normalized = Math.max(0.15, Math.min(1, score / 100));
          return [0.42, 0.56, 0.48, 0.72, 0.64, 0.84, 0.78, 1].map((w) =>
            Math.min(1, w * normalized + 0.1)
          );
        })();

  return (
    <span className="flex h-[40px] items-stretch gap-[3.5px]">
      {bars.map((v, i) => {
        const isDone = checkpoints ? Boolean(checkpoints[i]) : i === bars.length - 1;
        return (
          <span
            key={i}
            className="jv-well relative w-[5.5px] overflow-hidden rounded-none"
          >
            <motion.span
              className="absolute inset-0 rounded-none"
              initial={{ y: "100%" }}
              animate={{ y: `${fillY(v, 1)}%` }}
              transition={{ duration: 0.85, ease: EXPO, delay: delay + i * 0.04 }}
            >
              <span
                className="jv-eq-fill block h-full w-full rounded-none"
                style={
                  {
                    background: isDone ? "var(--jv-c3)" : "var(--jv-c2)",
                    opacity: checkpoints ? (isDone ? 1 : 0.38) : 1,
                    "--jv-idx": i,
                  } as CSSProperties
                }
              />
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

/* ── 31-Tick Performance Gauge ───────────────────────────────────────────── */
const TICKS = 31;
const GAUGE_ARC = "M30 125 A90 90 0 0 1 210 125";
const TICK_LINES = Array.from({ length: TICKS }, (_, i) => {
  const angle = Math.PI - (i / (TICKS - 1)) * Math.PI;
  const r1 = 104;
  const r2 = i % 5 === 0 ? 113 : 109;
  return {
    x1: round2(120 + r1 * Math.cos(angle)),
    y1: round2(125 - r1 * Math.sin(angle)),
    x2: round2(120 + r2 * Math.cos(angle)),
    y2: round2(125 - r2 * Math.sin(angle)),
  };
});

export function PerformanceGauge({
  score,
  badgeText,
  positive = true,
}: {
  score: number;
  badgeText: string;
  positive?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const mv = useMotionValue(0);
  const firstRun = useRef(true);

  useEffect(() => {
    if (reduce) {
      mv.set(clamped);
      return;
    }
    const ctrl = animate(mv, clamped, {
      duration: 1.45,
      delay: firstRun.current ? 0.3 : 0,
      ease: IN_OUT,
    });
    firstRun.current = false;
    return () => ctrl.stop();
  }, [clamped, reduce, mv]);

  const pathLen = useTransform(mv, (x) => round2(x / 100));
  const knobX = useTransform(mv, (x) =>
    round2(120 + 90 * Math.cos(Math.PI - (x / 100) * Math.PI))
  );
  const knobY = useTransform(mv, (x) =>
    round2(125 - 90 * Math.sin(Math.PI - (x / 100) * Math.PI))
  );
  const displayScore = useTransform(mv, (x) => String(Math.round(x)));
  const [litIdx, setLitIdx] = useState(-1);

  useMotionValueEvent(mv, "change", (x) => {
    const idx = x > 0.5 ? Math.round((x / 100) * (TICKS - 1)) : -1;
    setLitIdx((prev) => (prev === idx ? prev : idx));
  });

  return (
    <div className="jv-gauge-wrap jv-z3 jv-z3-glow relative mx-auto mt-1 w-full max-w-[280px] max-sm:max-w-[248px]">
      <svg
        viewBox="0 0 240 136"
        className="block h-auto w-full overflow-visible"
        role="img"
        aria-label={`Business health score ${clamped} out of 100`}
      >
        <defs>
          <linearGradient id={`${id}gauge`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" style={{ stopColor: "var(--jv-c2)" }} />
            <stop offset="0.55" style={{ stopColor: "var(--jv-c1)" }} />
            <stop offset="1" style={{ stopColor: "var(--jv-c4)" }} />
          </linearGradient>
        </defs>
        <g>
          {TICK_LINES.map((t, i) => (
            <line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke="var(--jv-primary)"
              strokeWidth={2}
              strokeLinecap="round"
              data-lit={i <= litIdx ? "true" : "false"}
              className="jv-gauge-tick"
              style={
                {
                  opacity: i <= litIdx ? 0.88 : 0.16,
                  transition: "opacity .25s",
                  "--jv-tick-i": i,
                } as CSSProperties
              }
            />
          ))}
        </g>
        {/* Layered 3D Extruded Gauge Depth Wall */}
        <path
          d={GAUGE_ARC}
          fill="none"
          stroke="rgba(0,0,0,0.44)"
          strokeWidth={18}
          strokeLinecap="butt"
          transform="translate(0, 6.5)"
        />
        <path
          d={GAUGE_ARC}
          fill="none"
          stroke="var(--jv-well)"
          strokeWidth={16}
          strokeLinecap="butt"
        />
        <motion.path
          d={GAUGE_ARC}
          fill="none"
          stroke="rgba(0,0,0,0.38)"
          strokeWidth={16}
          strokeLinecap="butt"
          transform="translate(0, 3.2)"
          style={{ pathLength: pathLen }}
        />
        <motion.path
          d={GAUGE_ARC}
          fill="none"
          stroke={`url(#${id}gauge)`}
          strokeWidth={16}
          strokeLinecap="butt"
          className="jv-gauge-arc"
          style={{ pathLength: pathLen }}
        />
        {/* Specular 3D glass rim glint along the gauge arc */}
        <motion.path
          d={GAUGE_ARC}
          fill="none"
          stroke="rgba(255,255,255,0.44)"
          strokeWidth={2.2}
          strokeLinecap="butt"
          transform="translate(0, -6.5)"
          style={{ pathLength: pathLen }}
        />
        {/* Ambient breathing halo on 3D dial sphere */}
        <motion.circle
          r={15}
          cx={knobX}
          cy={knobY}
          fill="var(--jv-primary)"
          className="jv-gauge-knob-halo"
        />
        <motion.circle
          r={10.5}
          cx={knobX}
          cy={knobY}
          fill="var(--jv-surface)"
          stroke="var(--jv-primary)"
          strokeWidth={3}
        />
        <motion.circle r={4.2} cx={knobX} cy={knobY} fill="var(--jv-primary)" />
        <motion.circle
          r={2}
          cx={knobX}
          cy={knobY}
          fill="#FFFFFF"
          opacity={0.8}
          transform="translate(-2.4, -2.4)"
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 grid justify-items-center gap-0.5">
        <p className="flex items-center gap-2">
          <motion.b className="jv-gauge-score jv-z4 jv-z4-center text-[40px] font-bold leading-none tracking-[-0.035em] max-sm:text-[34px]">
            {displayScore}
          </motion.b>
          <span className={`jv-delta jv-z3 ${positive ? "" : "is-down"}`}>
            {badgeText}
          </span>
        </p>
        <small className="jv-faint jv-z1 text-[13px]">of 100 points</small>
      </div>
    </div>
  );
}

/* ── Grounded Real Financial Boxy Bar Chart (Cost Pillars & P&L Breakdown) ─ */
type PeriodMetricKey = "revenue" | "profit" | "expenses";
type ChartDatasetMode = "costs" | "core" | "periods" | "extracted";

interface NormalizedChartBar {
  id: string;
  label: string;
  shortLabel: string;
  value: number;
  revenueRef: number | null;
  expensesRef: number | null;
  profitRef: number | null;
  sharePct: number | null;
  source: string;
}

export function RealFinancialChart({
  costPillarBars = [],
  financialBars,
  periodSeries,
  extractedCurrencyBars,
  targetProfit,
  currency,
  defaultMode,
  showPeriodTab = false,
  onUploadClick,
}: {
  costPillarBars?: FinancialBarItem[];
  financialBars: FinancialBarItem[];
  periodSeries: FinancialPeriodPointDTO[];
  extractedCurrencyBars: FinancialBarItem[];
  targetProfit: number | null;
  currency: CurrencyCode;
  defaultMode?: ChartDatasetMode;
  showPeriodTab?: boolean;
  onUploadClick: () => void;
}) {
  const hasCosts = costPillarBars.length >= 2;
  const hasPeriods = showPeriodTab && periodSeries.length >= 2;
  const hasCore = financialBars.length > 0;
  const hasExtracted = extractedCurrencyBars.length >= 2;

  const availableModes: { id: ChartDatasetMode; label: string }[] = [];
  if (hasCosts) availableModes.push({ id: "costs", label: "Cost Pillars" });
  if (hasCore) availableModes.push({ id: "core", label: "P&L Summary" });
  if (hasPeriods) availableModes.push({ id: "periods", label: "By Period" });
  if (hasExtracted) availableModes.push({ id: "extracted", label: "Doc Figures" });

  const initialMode: ChartDatasetMode =
    defaultMode && availableModes.some((m) => m.id === defaultMode)
      ? defaultMode
      : hasCosts
        ? "costs"
        : hasCore
          ? "core"
          : hasPeriods
            ? "periods"
            : "extracted";

  const [mode, setMode] = useState<ChartDatasetMode>(initialMode);
  const [periodMetric, setPeriodMetric] = useState<PeriodMetricKey>("revenue");
  const [pinned, setPinned] = useState(0);
  const [shown, setShown] = useState(0);
  const [capKey, setCapKey] = useState(0);
  const [entered, setEntered] = useState(false);
  const [plotRef, plotSize] = useSize<HTMLDivElement>();
  const colsRef = useRef<HTMLDivElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    const timer = window.setTimeout(
      () => setEntered(true),
      reduce ? 0 : 950
    );
    return () => window.clearTimeout(timer);
  }, [reduce]);

  const activeMode: ChartDatasetMode = availableModes.some((m) => m.id === mode)
    ? mode
    : availableModes[0]?.id ?? "core";

  if (availableModes.length === 0) {
    return (
      <div className="jv-chart-wrap flex h-full min-h-[280px] flex-col justify-between">
        <header className="mb-3.5 flex min-h-8 items-center justify-between gap-2">
          <h2 className="text-[17px] font-bold">
            Revenue, Expenses &amp; Profit
          </h2>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--jv-line-2)] px-5 py-8 text-center">
          <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--jv-primary-soft)] text-[var(--jv-primary-ink)]">
            <Sparkles size={18} aria-hidden="true" />
          </span>
          <p className="text-[15.5px] font-semibold">No financial figures entered yet</p>
          <p className="jv-muted mt-1 max-w-sm text-[14px]">
            Enter your monthly revenue and expenses in workspace setup or upload a financial statement to render your real P&amp;L bars here.
          </p>
          <button
            type="button"
            onClick={onUploadClick}
            className="jv-btn jv-btn-ink mt-4"
          >
            Upload financial report
          </button>
        </div>
      </div>
    );
  }

  let bars: NormalizedChartBar[] = [];
  if (activeMode === "costs") {
    bars = costPillarBars.map((b) => ({
      id: b.id,
      label: b.label,
      shortLabel: b.shortLabel,
      value: b.value,
      revenueRef: null,
      expensesRef: null,
      profitRef: null,
      sharePct: b.shareOfRevenuePct,
      source: b.detail,
    }));
  } else if (activeMode === "periods") {
    bars = periodSeries.map((pt, idx) => {
      const val =
        periodMetric === "revenue"
          ? pt.revenue ?? 0
          : periodMetric === "expenses"
            ? pt.expenses ?? 0
            : pt.profit ?? 0;
      const margin =
        pt.revenue && pt.revenue > 0 && pt.profit !== null
          ? Math.round((pt.profit / pt.revenue) * 1000) / 10
          : null;
      return {
        id: `${pt.periodLabel}-${idx}`,
        label: pt.periodLabel,
        shortLabel: pt.periodLabel.length > 8 ? pt.periodLabel.slice(0, 8) : pt.periodLabel,
        value: val,
        revenueRef: pt.revenue,
        expensesRef: pt.expenses,
        profitRef: pt.profit,
        sharePct: margin,
        source: pt.sourceReference,
      };
    });
  } else if (activeMode === "extracted") {
    bars = extractedCurrencyBars.map((b) => ({
      id: b.id,
      label: b.label,
      shortLabel: b.shortLabel,
      value: b.value,
      revenueRef: null,
      expensesRef: null,
      profitRef: null,
      sharePct: b.shareOfRevenuePct,
      source: b.detail,
    }));
  } else {
    bars = financialBars.map((b) => ({
      id: b.id,
      label: b.label,
      shortLabel: b.shortLabel,
      value: b.value,
      revenueRef: null,
      expensesRef: null,
      profitRef: null,
      sharePct: b.shareOfRevenuePct,
      source: b.detail,
    }));
  }

  const safeShown = Math.min(shown, Math.max(0, bars.length - 1));
  const safePinned = Math.min(pinned, Math.max(0, bars.length - 1));
  const magnitudes = bars.map((b) => Math.abs(b.value));
  const rawMax = Math.max(...magnitudes, targetProfit ?? 0, 1);
  const axisTop = rawMax * 1.15;

  const activeBar = bars[safeShown] ?? bars[0];
  const activeMagnitude = Math.abs(activeBar.value);
  const H = plotSize.h || 234;
  const barTop = (H * fillY(activeMagnitude, axisTop)) / 100;
  const tipY = Math.max(-12, barTop - 104);

  const avgPeriodVal =
    activeMode === "periods" && bars.length > 0
      ? bars.reduce((sum, b) => sum + Math.max(0, b.value), 0) / bars.length
      : null;

  const refLineVal =
    activeMode === "periods"
      ? avgPeriodVal
      : activeMode === "core" && targetProfit !== null && targetProfit > 0
        ? targetProfit
        : null;
  const refLineLabel =
    activeMode === "periods" && avgPeriodVal !== null
      ? `avg ${formatMoneyShort(avgPeriodVal, currency)}`
      : targetProfit !== null
        ? `target ${formatMoneyShort(targetProfit, currency)}`
        : null;

  const nearest = (clientX: number) => {
    const rect = colsRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return safeShown;
    return Math.max(
      0,
      Math.min(
        bars.length - 1,
        Math.floor(((clientX - rect.left) / rect.width) * bars.length)
      )
    );
  };

  const onKey = (idx: number) => (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const next =
      e.key === "ArrowRight"
        ? idx + 1
        : e.key === "ArrowLeft"
          ? idx - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? bars.length - 1
              : -1;
    if (next < 0 || next >= bars.length) return;
    e.preventDefault();
    setPinned(next);
    setShown(next);
    btns.current[next]?.focus();
  };

  const glide = entered
    ? { duration: 0.45, ease: EXPO }
    : { duration: 0.6, ease: EXPO, delay: 0.7 };

  const titleText =
    activeMode === "costs"
      ? "Operating Cost & Profit Pillars"
      : activeMode === "periods"
        ? `${periodMetric === "revenue" ? "Revenue" : periodMetric === "profit" ? "Profit" : "Expenses"} by period`
        : activeMode === "extracted"
          ? "Extracted document figures"
          : "Revenue, Expenses & Profit";

  const subtitleText =
    activeMode === "costs"
      ? `${bars.length} real cost & profit pillars from your breakdown`
      : activeMode === "periods"
        ? `${bars.length} real periods from your reports`
        : activeMode === "extracted"
          ? `${bars.length} currency items verified from your files`
          : "Your actual onboarding & report figures";

  const barMaxWidthClass =
    bars.length <= 4
      ? "w-[min(56px,66%)]"
      : bars.length <= 8
        ? "w-[min(38px,66%)]"
        : "w-[min(28px,66%)]";

  return (
    <div className="jv-chart-wrap">
      <header className="mb-4 flex min-h-8 flex-wrap items-center gap-x-2.5 gap-y-2">
        <div className="min-w-0">
          <h2 className="jv-z2 jv-z2-title text-[17px] font-bold">
            {titleText}
          </h2>
          <p className="jv-faint jv-z1 text-[13.5px]">{subtitleText}</p>
        </div>

        <div className="jv-z3 ml-auto flex flex-wrap items-center gap-2 max-sm:ml-0 max-sm:w-full max-sm:[&>div]:w-full">
          {activeMode === "periods" && (
            <Segmented
              small
              label="Period metric"
              items={[
                { id: "revenue", label: "Revenue" },
                { id: "profit", label: "Profit" },
                { id: "expenses", label: "Expenses" },
              ]}
              value={periodMetric}
              onChange={(m) => setPeriodMetric(m as PeriodMetricKey)}
            />
          )}
          {availableModes.length > 1 && (
            <Segmented
              small
              label="Chart dataset"
              items={availableModes}
              value={activeMode}
              onChange={(m) => {
                setMode(m as ChartDatasetMode);
                setPinned(0);
                setShown(0);
              }}
            />
          )}
        </div>
      </header>

      <div className="relative pb-7">
        <div ref={plotRef} className="relative h-[234px] max-sm:h-[205px]">
          {/* Y-axis ticks */}
          <div
            className="absolute inset-0 flex flex-col justify-between"
            aria-hidden="true"
          >
            {Array.from({ length: 5 }, (_, i) => {
              const tickVal = axisTop * (1 - i / 4);
              return (
                <div key={i} className="relative h-0 pl-[58px] max-sm:pl-[46px]">
                  <motion.i
                    className="block origin-left border-t border-dashed border-[var(--jv-line-2)]"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{
                      duration: 0.85,
                      ease: EXPO,
                      delay: 0.25 + i * 0.04,
                    }}
                  />
                  <span className="jv-faint absolute left-0 -top-2 w-[54px] truncate text-right text-[12px] max-sm:w-[42px] max-sm:text-[10.5px]">
                    {tickVal < 1 ? "0" : formatMoneyShort(tickVal, currency)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Reference benchmark line (real average across periods OR user's exact target profit) */}
          {refLineVal !== null && refLineLabel && (
            <motion.div
              className="pointer-events-none absolute left-[58px] right-0 top-0 z-[2] h-0 border-t-[1.5px] border-dashed border-[var(--jv-c3)] max-sm:left-[46px]"
              initial={{ opacity: 0, y: H }}
              animate={{ opacity: 1, y: H * (1 - refLineVal / axisTop) }}
              transition={{
                duration: 0.85,
                ease: EXPO,
                delay: entered ? 0.1 : 0.75,
              }}
              aria-hidden="true"
            >
              <span className="absolute -top-[21px] right-0 rounded-[2px] bg-[var(--jv-warn-soft)] px-2 py-px text-[11px] font-semibold text-[var(--jv-warn)]">
                {refLineLabel}
              </span>
            </motion.div>
          )}

          {/* Boxy (Kotak) 3D Glass Prism Bars + gliding solid square lens */}
          <div
            ref={colsRef}
            data-jv-3d-damp="plot"
            role="group"
            aria-label={`${titleText}. Tap or use arrow keys to inspect each figure.`}
            className="jv-chart-plot-box absolute inset-y-0 left-[58px] right-0 grid max-sm:left-[46px]"
            style={{
              gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))`,
            }}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse") {
                const i = nearest(e.clientX);
                if (i !== safeShown) setShown(i);
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") setShown(safePinned);
            }}
            onClick={(e) => {
              const i = nearest(e.clientX);
              setPinned(i);
              setShown(i);
              setCapKey((k) => k + 1);
            }}
          >
            {/* Gliding active 3D extruded glass prism bar */}
            <motion.div
              className="pointer-events-none absolute inset-y-0 left-0 z-[2] flex justify-center"
              style={{ width: `calc(100% / ${bars.length})` }}
              initial={{ x: "0%", opacity: 0 }}
              animate={{ x: `${safeShown * 100}%`, opacity: 1 }}
              transition={{
                x: glide,
                opacity: { duration: 0.25, delay: entered ? 0 : 0.7 },
              }}
              aria-hidden="true"
            >
              <span className={`relative h-full ${barMaxWidthClass} overflow-visible rounded-none`}>
                <motion.span
                  className="jv-lens jv-box-lens absolute inset-x-0 bottom-0 overflow-visible rounded-none"
                  initial={{ height: "0%" }}
                  animate={{ height: `${round2(100 - fillY(activeMagnitude, axisTop))}%` }}
                  transition={
                    entered
                      ? { duration: 0.45, ease: EXPO }
                      : { duration: 0.7, ease: EXPO, delay: 0.75 }
                  }
                >
                  <span aria-hidden="true" className="jv-box-lens-scan-clip" />
                  {activeMagnitude > 0 && (
                    <>
                      <span aria-hidden="true" className="jv-bar-3d-roof" />
                      <span aria-hidden="true" className="jv-bar-3d-side" />
                    </>
                  )}
                  <motion.span
                    key={capKey}
                    className="absolute inset-x-[12%] top-[4px] h-[4px] rounded-none bg-white shadow-[0_0_12px_rgba(255,255,255,.9)]"
                    initial={{ scaleX: capKey ? 1.3 : 1 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.4, ease: SETTLE }}
                  />
                </motion.span>
              </span>
            </motion.div>

            {/* Hatched real-figure 3D extruded glass prism bars */}
            {bars.map((bar, i) => {
              const barHeightPct = round2(100 - fillY(Math.abs(bar.value), axisTop));
              return (
                <button
                  key={bar.id}
                  ref={(el) => {
                    btns.current[i] = el;
                  }}
                  type="button"
                  tabIndex={i === safePinned ? 0 : -1}
                  data-active={i === safeShown ? "true" : "false"}
                  aria-label={`${bar.label}: ${formatMoneyFull(bar.value, currency)}`}
                  onFocus={() => setShown(i)}
                  onBlur={() => setShown(safePinned)}
                  onKeyDown={onKey(i)}
                  className="jv-chart-col-btn group relative flex h-full justify-center rounded-none focus-visible:outline-offset-[-2px]"
                >
                  <span
                    className={`relative h-full ${barMaxWidthClass} overflow-visible rounded-none`}
                  >
                    <motion.span
                      className="jv-hatch jv-box-bar absolute inset-x-0 bottom-0 overflow-visible rounded-none"
                      initial={{ height: "0%" }}
                      animate={{ height: `${barHeightPct}%` }}
                      transition={{
                        duration: entered ? 0.55 : 0.85,
                        ease: EXPO,
                        delay: (entered ? 0.03 : 0.3) + i * 0.04,
                      }}
                    >
                      {barHeightPct > 2 && (
                        <>
                          <span aria-hidden="true" className="jv-bar-3d-roof jv-bar-3d-roof-hatch" />
                          <span aria-hidden="true" className="jv-bar-3d-side jv-bar-3d-side-hatch" />
                        </>
                      )}
                    </motion.span>
                  </span>
                  <span
                    className={`absolute -bottom-[26px] max-w-full truncate px-1 text-[12.5px] transition-all duration-200 max-sm:-bottom-[24px] max-sm:px-0.5 max-sm:text-[11px] ${
                      i === safeShown
                        ? "scale-105 font-bold text-[var(--jv-primary-ink)]"
                        : "jv-faint group-hover:text-[var(--jv-text)]"
                    }`}
                  >
                    {bar.shortLabel}
                  </span>
                </button>
              );
            })}

            {/* Riding boxy tooltip */}
            <motion.div
              className="pointer-events-none absolute left-0 top-0 z-[3]"
              style={{ width: `calc(100% / ${bars.length})` }}
              initial={{ x: "0%", y: tipY, opacity: 0, scale: 0.94 }}
              animate={{
                x: `${safeShown * 100}%`,
                y: tipY,
                opacity: 1,
                scale: 1,
              }}
              transition={{
                x: glide,
                y: glide,
                opacity: { duration: 0.3, delay: entered ? 0 : 0.9 },
                scale: { duration: 0.35, ease: SETTLE, delay: entered ? 0 : 0.9 },
              }}
              aria-hidden="true"
            >
              <motion.div
                className="jv-tip jv-chart-tip-box jv-z4-hud absolute left-1/2 top-0 min-w-[196px] max-w-[244px] rounded-[4px] px-3.5 py-2.5 text-[13.5px] max-sm:min-w-[156px] max-sm:max-w-[196px] max-sm:px-2.5 max-sm:py-2 max-sm:text-[12px]"
                initial={false}
                animate={{
                  x: `-${15 + (safeShown / Math.max(1, bars.length - 1)) * 70}%`,
                }}
                transition={glide}
              >
                <p className="mb-1.5 truncate font-semibold">{activeBar.label}</p>
                <dl className="m-0 grid gap-1">
                  {activeMode === "periods" ? (
                    <>
                      {activeBar.revenueRef !== null && (
                        <div className="flex justify-between gap-4">
                          <dt className="opacity-70">Revenue</dt>
                          <dd className="m-0 font-semibold">
                            {formatMoneyShort(activeBar.revenueRef, currency)}
                          </dd>
                        </div>
                      )}
                      {activeBar.expensesRef !== null && (
                        <div className="flex justify-between gap-4">
                          <dt className="opacity-70">Expenses</dt>
                          <dd className="m-0 font-semibold">
                            {formatMoneyShort(activeBar.expensesRef, currency)}
                          </dd>
                        </div>
                      )}
                      {activeBar.profitRef !== null && (
                        <div className="flex justify-between gap-4">
                          <dt className="opacity-70">Profit</dt>
                          <dd
                            className={`m-0 font-semibold ${
                              activeBar.profitRef >= 0 ? "is-up" : "is-down"
                            }`}
                          >
                            {formatMoneyShort(activeBar.profitRef, currency)}
                          </dd>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between gap-4">
                        <dt className="opacity-70">Amount</dt>
                        <dd
                          className={`m-0 font-semibold ${
                            activeBar.value < 0 ? "is-down" : ""
                          }`}
                        >
                          {formatMoneyFull(activeBar.value, currency)}
                        </dd>
                      </div>
                      {activeBar.sharePct !== null && (
                        <div className="flex justify-between gap-4">
                          <dt className="opacity-70">Share of rev.</dt>
                          <dd
                            className={`m-0 font-semibold ${
                              activeBar.sharePct < 0 ? "is-down" : "is-up"
                            }`}
                          >
                            {activeBar.sharePct.toFixed(1)}%
                          </dd>
                        </div>
                      )}
                      <div className="truncate pt-0.5 text-[10.5px] opacity-65">
                        {activeBar.source}
                      </div>
                    </>
                  )}
                </dl>
              </motion.div>
            </motion.div>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {activeBar.label}: {formatMoneyFull(activeBar.value, currency)}.
        </p>
      </div>
    </div>
  );
}

/* ── Segmented Allocation Donut ──────────────────────────────────────────── */
const DONUT_GAP = 1.6;

export function AllocationDonut({
  title,
  total,
  segments,
  currency,
}: {
  title: string;
  total: number;
  segments: AllocationSegment[];
  currency: CurrencyCode;
}) {
  const [focus, setFocus] = useState(-1);
  const [entered, setEntered] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const timer = window.setTimeout(
      () => setEntered(true),
      reduce ? 0 : 1050
    );
    return () => window.clearTimeout(timer);
  }, [reduce]);

  if (segments.length === 0 || total <= 0) {
    return (
      <div className="jv-donut-wrap flex h-full flex-col justify-between">
        <header className="mb-3.5 flex min-h-8 items-center">
          <h2 className="text-[17px] font-bold">
            {title}
          </h2>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--jv-line-2)] px-4 py-8 text-center">
          <p className="text-[15.5px] font-semibold">Cost structure awaiting baseline</p>
          <p className="jv-muted mt-1 max-w-xs text-[13.5px]">
            Add monthly revenue and expenses or upload a P&amp;L report to visualize your cost-to-profit split.
          </p>
        </div>
      </div>
    );
  }

  const arcs = segments.map((seg, idx) => {
    const start = segments
      .slice(0, idx)
      .reduce((sum, prev) => sum + (prev.value / total) * 100, 0);
    const len = (seg.value / total) * 100;
    return { start, len };
  });

  const largestIdx = segments.reduce(
    (best, seg, idx) => (seg.value > (segments[best]?.value ?? 0) ? idx : best),
    0
  );
  const activeIdx = focus < 0 ? largestIdx : focus;
  const activeSeg = segments[activeIdx];
  const colorVars = [
    "var(--jv-c1)",
    "var(--jv-c3)",
    "var(--jv-c2)",
    "var(--jv-c4)",
    "var(--jv-c5)",
  ];

  return (
    <div className="jv-donut-wrap">
      <header className="mb-3.5 flex min-h-8 items-center justify-between gap-2">
        <h2 className="jv-z2 jv-z2-title text-[17px] font-bold">
          {title}
        </h2>
      </header>
      <div className="grid grid-cols-[minmax(0,1fr)_168px] items-center gap-4 max-sm:grid-cols-1 max-sm:gap-5">
        <div className="min-w-0">
          <div className="max-sm:text-center">
            <p className="jv-z4 truncate text-[28px] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[32px] max-sm:text-[26px]">
              <Count
                value={total}
                format={(n) => formatMoneyShort(n, currency)}
                duration={1.15}
                delay={0.3}
              />
            </p>
            <p className="jv-faint jv-z1 mt-1 text-[13.5px]">Total tracked</p>
          </div>

          <ul className="jv-z3 m-0 mt-3.5 grid list-none gap-1 p-0 max-sm:gap-1.5">
            {segments.map((seg, idx) => {
              const pctShare = Math.round((seg.value / total) * 100);
              return (
                <li key={seg.label}>
                  <button
                    type="button"
                    aria-pressed={focus === idx}
                    aria-label={`${seg.label}: ${formatMoneyFull(seg.value, currency)} (${pctShare}%)`}
                    onPointerEnter={() => setFocus(idx)}
                    onPointerLeave={() => setFocus(-1)}
                    onFocus={() => setFocus(idx)}
                    onBlur={() => setFocus(-1)}
                    onClick={() => setFocus((f) => (f === idx ? -1 : idx))}
                    className={`jv-donut-row -ml-2 flex w-full items-center gap-2.5 rounded-[6px] px-2 py-1.5 text-left max-sm:ml-0 max-sm:min-h-[42px] max-sm:rounded-xl max-sm:px-2.5 max-sm:py-2 ${
                      focus >= 0 && focus !== idx ? "opacity-40" : ""
                    }`}
                  >
                    <i
                      className="jv-donut-swatch h-2.5 w-2.5 flex-none rounded-none"
                      style={{ background: colorVars[idx % colorVars.length] }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="jv-muted block truncate text-[14px] font-semibold">
                        {seg.label}
                      </span>
                    </span>
                    <b className="shrink-0 text-[14px] font-bold">
                      {formatMoneyShort(seg.value, currency)}
                    </b>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="jv-z3 jv-donut-3d-stage relative aspect-square w-[164px] max-sm:row-start-1 max-sm:w-[156px] max-sm:justify-self-center">
          <svg
            viewBox="0 0 160 168"
            className="jv-donut-svg block h-full w-full overflow-visible"
            role="img"
            aria-label={`${title} breakdown`}
          >
            {/* 3D Extruded Cylinder Base Shadow & Depth Walls */}
            <circle
              cx="80"
              cy="90"
              r="62"
              fill="none"
              stroke="rgba(0,0,0,0.18)"
              strokeWidth={22}
            />
            <circle
              cx="80"
              cy="84"
              r="62"
              fill="none"
              stroke="var(--jv-well)"
              strokeWidth={20}
            />
            {[7.5, 5, 2.5].map((dy, layerIdx) => (
              <g key={`wall-${dy}`} transform={`translate(0, ${dy})`} aria-hidden="true">
                {arcs.map((arc, idx) => (
                  <motion.circle
                    key={`w-${layerIdx}-${idx}`}
                    cx="80"
                    cy="80"
                    r="62"
                    fill="none"
                    strokeWidth={focus === idx ? 23 : 20}
                    stroke={colorVars[idx % colorVars.length]}
                    initial={{ pathLength: 0, rotate: -90 }}
                    animate={{
                      pathLength: Math.max(0, arc.len - DONUT_GAP) / 100,
                      rotate: -90 + (arc.start + DONUT_GAP / 2) * 3.6,
                      opacity:
                        (focus < 0 || focus === idx ? 1 : 0.16) *
                        (layerIdx === 0 ? 0.24 : layerIdx === 1 ? 0.36 : 0.52),
                      scale: focus === idx ? 1.07 : 1,
                    }}
                    transition={{
                      pathLength: {
                        duration: entered ? 0.75 : 1.05,
                        ease: IN_OUT,
                        delay: entered ? 0.05 : 0.55 + idx * 0.14,
                      },
                      rotate: {
                        duration: entered ? 0.75 : 1.05,
                        ease: IN_OUT,
                        delay: entered ? 0.05 : 0.55 + idx * 0.14,
                      },
                      default: { duration: 0.3, ease: EXPO },
                    }}
                    style={{
                      originX: "50%",
                      originY: "50%",
                      filter: "brightness(0.55)",
                    }}
                  />
                ))}
              </g>
            ))}

            {/* Top Glossy Interactive 3D Donut Ring */}
            <circle
              cx="80"
              cy="80"
              r="62"
              fill="none"
              stroke="var(--jv-well)"
              strokeWidth={20}
            />
            {arcs.map((arc, idx) => (
              <motion.circle
                key={idx}
                cx="80"
                cy="80"
                r="62"
                fill="none"
                strokeWidth={focus === idx ? 23 : 20}
                stroke={colorVars[idx % colorVars.length]}
                className="cursor-pointer"
                onPointerEnter={() => setFocus(idx)}
                onPointerLeave={() => setFocus(-1)}
                initial={{ pathLength: 0, rotate: -90 }}
                animate={{
                  pathLength: Math.max(0, arc.len - DONUT_GAP) / 100,
                  rotate: -90 + (arc.start + DONUT_GAP / 2) * 3.6,
                  opacity: focus < 0 || focus === idx ? 1 : 0.28,
                  scale: focus === idx ? 1.075 : 1,
                  y: focus === idx ? -5 : 0,
                }}
                transition={{
                  pathLength: {
                    duration: entered ? 0.75 : 1.05,
                    ease: IN_OUT,
                    delay: entered ? 0.05 : 0.55 + idx * 0.14,
                  },
                  rotate: {
                    duration: entered ? 0.75 : 1.05,
                    ease: IN_OUT,
                    delay: entered ? 0.05 : 0.55 + idx * 0.14,
                  },
                  default: { duration: 0.3, ease: EXPO },
                }}
                style={{
                  originX: "50%",
                  originY: "50%",
                  filter:
                    focus === idx
                      ? "drop-shadow(0 6px 12px color-mix(in srgb, var(--jv-primary) 58%, transparent))"
                      : undefined,
                }}
              />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-content-center px-5 pb-2 text-center">
            <b className="jv-z4 jv-z4-center text-[28px] font-bold leading-[1.1] tracking-[-0.03em]">
              <Count
                value={activeSeg ? (activeSeg.value / total) * 100 : 0}
                format={(n) => `${Math.round(n)}%`}
                duration={0.55}
              />
            </b>
            <small className="jv-faint jv-z1 mt-0.5 line-clamp-2 text-[12.5px] leading-tight">
              {activeSeg?.label}
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Floating Slide-Over Sheet (Desktop Drawer / Mobile Bottom Sheet) ───── */
function subscribeMobileViewport(cb: () => void) {
  const mql = window.matchMedia("(max-width: 639.98px)");
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}
function getIsMobileViewport() {
  return window.matchMedia("(max-width: 639.98px)").matches;
}
function getServerMobileViewport() {
  return false;
}

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const isMobileSheet = useSyncExternalStore(
    subscribeMobileViewport,
    getIsMobileViewport,
    getServerMobileViewport
  );

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prevFocus?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end max-sm:items-end max-sm:justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            className="jv-sheet-backdrop fixed inset-0 bg-[rgba(12,20,17,.42)] backdrop-blur-[4px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            className="jv-float jv-sheet-panel relative z-10 m-2.5 flex h-[calc(100%-20px)] w-[min(520px,calc(100vw-20px))] flex-col overflow-hidden rounded-[26px] max-sm:m-0 max-sm:h-auto max-sm:max-h-[90dvh] max-sm:w-full max-sm:rounded-b-none max-sm:rounded-t-[26px]"
            style={{ transformPerspective: 1400, transformOrigin: "right center" }}
            initial={isMobileSheet ? { y: "100%" } : { x: "106%", rotateY: -6 }}
            animate={{ x: 0, y: 0, rotateY: 0 }}
            exit={isMobileSheet ? { y: "100%" } : { x: "106%", rotateY: -4 }}
            transition={{ duration: 0.45, ease: EXPO }}
          >
            <div
              aria-hidden="true"
              className="mx-auto mb-0.5 mt-2.5 hidden h-1.5 w-10 shrink-0 rounded-full bg-[var(--jv-line-2)] max-sm:block"
            />
            <header className="flex items-start justify-between gap-3 border-b border-[var(--jv-line)] px-5 pb-4 pt-5 sm:px-6 max-sm:px-4 max-sm:pb-3.5 max-sm:pt-3">
              <div className="min-w-0">
                <h2 className="truncate text-[18px] font-bold tracking-[-0.02em] max-sm:text-[17px]">
                  {title}
                </h2>
                {subtitle && (
                  <p className="jv-faint mt-0.5 text-[12.5px]">{subtitle}</p>
                )}
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="jv-well jv-sheet-close grid h-10 w-10 flex-none place-items-center rounded-full max-sm:h-11 max-sm:w-11"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            <div className="jv-scroll flex-1 overflow-y-auto px-5 py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 max-sm:px-4 max-sm:py-4 max-sm:pb-[max(1.75rem,env(safe-area-inset-bottom))]">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ── Palette Picker (Settings) ───────────────────────────────────────────── */
export type JovixPalette = "jovix" | "frost" | "violet" | "obsidian";
export type JovixTheme = "light" | "dark";

const PALETTE_SWATCHES: {
  id: JovixPalette;
  name: string;
  desc: string;
  swatches: [string, string, string];
}[] = [
  {
    id: "jovix",
    name: "Jovix Editorial",
    desc: "Alabaster, Forest Teal & Amber",
    swatches: ["#134E4A", "#EFECE6", "#D97706"],
  },
  {
    id: "frost",
    name: "Frost Ice",
    desc: "Glacial snow, polar sky & frost cyan",
    swatches: ["#0369A1", "#BAE6FD", "#38BDF8"],
  },
  {
    id: "violet",
    name: "Royal Violet",
    desc: "Imperial purple, amethyst & crown gold",
    swatches: ["#5B21B6", "#D6C2FA", "#F5C451"],
  },
  {
    id: "obsidian",
    name: "Obsidian Pro",
    desc: "Volcanic obsidian rock & mineral toska",
    swatches: ["#0E1316", "#0B8A7E", "#2DD4BF"],
  },
];

export function PalettePicker({
  value,
  onChange,
}: {
  value: JovixPalette;
  onChange: (p: JovixPalette) => void;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {PALETTE_SWATCHES.map((p, idx) => {
        const active = p.id === value;
        return (
          <motion.div
            key={p.id}
            className="h-full min-w-0"
            style={{ transformPerspective: 900, transformOrigin: "50% 88%" }}
            initial={
              reduce
                ? { opacity: 1 }
                : { opacity: 0, y: 16, rotateX: 14, scale: 0.95 }
            }
            animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            transition={{ duration: 0.48, delay: 0.16 + idx * 0.065, ease: EXPO }}
          >
            <button
              type="button"
              aria-pressed={active}
              onClick={() => onChange(p.id)}
              data-jv-3d="sub"
              style={
                {
                  borderColor: active ? "var(--jv-primary)" : "var(--jv-line)",
                } as CSSProperties
              }
              className={`jv-picker-card flex h-full w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left max-sm:min-h-[64px] max-sm:px-4 max-sm:py-3.5 ${
                active
                  ? "is-active bg-[var(--jv-primary-soft)] shadow-xs"
                  : "bg-[var(--jv-glass-2)] hover:bg-[var(--jv-glass-3)]"
              }`}
            >
              <span aria-hidden="true" className="jv-fx-layer jv-picker-rail" />
              <div className="min-w-0">
                <p className="jv-picker-name jv-z4 max-w-full truncate text-[15px] font-bold">
                  {p.name}
                </p>
                <p className="jv-faint jv-z1 mt-0.5 text-[13px]">{p.desc}</p>
              </div>
              <span
                className="jv-palette-dots jv-z3 flex shrink-0 items-center -space-x-1.5"
                aria-hidden="true"
              >
                {p.swatches.map((hex, sIdx) => (
                  <i
                    key={hex}
                    className="jv-palette-dot jv-palette-dot-3d h-6 w-6 rounded-full border-2 border-white/90"
                    style={
                      { background: hex, "--jv-idx": sIdx } as CSSProperties
                    }
                  />
                ))}
              </span>
            </button>
          </motion.div>
        );
      })}
    </div>
  );
}

export function formatCountSimple(n: number): string {
  return formatIntDeterministic(n);
}

/* ── Monotone Cubic Spline Path Helper (Zero Overshoot / Clean Curves) ──── */
interface SvgPt {
  x: number;
  y: number;
}

function buildMonotoneSplinePath(points: SvgPt[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) {
    return `M${round2(points[0].x)} ${round2(points[0].y)}`;
  }
  if (points.length === 2) {
    const [p0, p1] = points;
    const cx = round2((p0.x + p1.x) / 2);
    return `M${round2(p0.x)} ${round2(p0.y)} C${cx} ${round2(p0.y)} ${cx} ${round2(p1.y)} ${round2(p1.x)} ${round2(p1.y)}`;
  }

  const n = points.length;
  const dx: number[] = [];
  const dy: number[] = [];
  const slopes: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    const dxi = Math.max(1, points[i + 1].x - points[i].x);
    const dyi = points[i + 1].y - points[i].y;
    dx.push(dxi);
    dy.push(dyi);
    slopes.push(dyi / dxi);
  }

  const tangents: number[] = new Array(n).fill(0);
  tangents[0] = slopes[0];
  tangents[n - 1] = slopes[n - 2];

  for (let i = 1; i < n - 1; i++) {
    const sPrev = slopes[i - 1];
    const sNext = slopes[i];
    if (sPrev * sNext <= 0) {
      tangents[i] = 0;
    } else {
      const w1 = 2 * dx[i] + dx[i - 1];
      const w2 = dx[i] + 2 * dx[i - 1];
      tangents[i] = (w1 + w2) / (w1 / sPrev + w2 / sNext);
    }
  }

  let d = `M${round2(points[0].x)} ${round2(points[0].y)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const step = dx[i] / 3;
    const cp1x = round2(p0.x + step);
    const cp1y = round2(p0.y + tangents[i] * step);
    const cp2x = round2(p1.x - step);
    const cp2y = round2(p1.y - tangents[i + 1] * step);
    d += ` C${cp1x} ${cp1y} ${cp2x} ${cp2y} ${round2(p1.x)} ${round2(p1.y)}`;
  }
  return d;
}

/* ── Modern Interactive Line Chart (100% Grounded Real User Data) ───────── */
type LineChartMode = "periods" | "extracted";
type PeriodLineFocus = "all" | "revenue" | "profit" | "expenses";

interface LinePointItem {
  id: string;
  label: string;
  shortLabel: string;
  primaryValue: number;
  revenue: number | null;
  expenses: number | null;
  profit: number | null;
  sharePct: number | null;
  source: string;
}

export function RealFinancialLineChart({
  periodSeries,
  periodSeriesSource = "none",
  extractedCurrencyBars,
  currency,
  onUploadClick,
}: {
  periodSeries: FinancialPeriodPointDTO[];
  periodSeriesSource?: "documents" | "onboarding" | "none";
  extractedCurrencyBars: FinancialBarItem[];
  currency: CurrencyCode;
  onUploadClick: () => void;
}) {
  const uid = useId().replace(/:/g, "");
  const reduce = useReducedMotion();

  const hasPeriods = periodSeries.length >= 2;
  const hasExtracted = extractedCurrencyBars.length >= 2;

  const availableModes: { id: LineChartMode; label: string }[] = [];
  if (hasPeriods) availableModes.push({ id: "periods", label: "Period Trend" });
  if (hasExtracted) availableModes.push({ id: "extracted", label: "Doc Figures" });

  const [mode, setMode] = useState<LineChartMode>(
    hasPeriods ? "periods" : "extracted"
  );
  const [seriesFocus, setSeriesFocus] = useState<PeriodLineFocus>("all");
  const [hoveredSeries, setHoveredSeries] = useState<
    "revenue" | "expenses" | "profit" | null
  >(null);
  const [pinned, setPinned] = useState(0);
  const [shown, setShown] = useState(0);
  const [isChartHovered, setIsChartHovered] = useState(false);
  const [plotRef, plotSize] = useSize<HTMLDivElement>();

  const activeMode: LineChartMode = availableModes.some((m) => m.id === mode)
    ? mode
    : availableModes[0]?.id ?? "periods";

  if (availableModes.length === 0) {
    return (
      <div className="jv-line-wrap flex h-full min-h-[280px] flex-col justify-between">
        <header className="mb-3.5 flex min-h-8 items-center justify-between gap-2">
          <h2 className="text-[17px] font-bold">
            Multi-Period Trend Line
          </h2>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--jv-line-2)] px-5 py-7 text-center">
          <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--jv-primary-soft)] text-[var(--jv-primary-ink)]">
            <TrendingUp size={18} aria-hidden="true" />
          </span>
          <p className="text-[15.5px] font-semibold">
            Add 2+ recent months to unlock your trend line
          </p>
          <p className="jv-muted mt-1 max-w-sm text-[13.5px] leading-relaxed">
            Jovix never fabricates historical curves. Enter your last 2–6 months in onboarding setup or attach a multi-period report to plot real trajectories here.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link href="/onboarding" className="jv-btn jv-btn-sm jv-btn-ink">
              <PencilLine size={13} className="jv-ic-pencil" aria-hidden="true" />
              Add period history
            </Link>
            <button
              type="button"
              onClick={onUploadClick}
              className="jv-btn jv-btn-sm"
            >
              Upload report
            </button>
          </div>
        </div>
      </div>
    );
  }

  let pointsData: LinePointItem[] = [];
  if (activeMode === "periods") {
    pointsData = periodSeries.map((pt, idx) => {
      const rev = pt.revenue ?? 0;
      const exp = pt.expenses ?? 0;
      const prof = pt.profit ?? 0;
      const margin =
        pt.revenue && pt.revenue > 0 && pt.profit !== null
          ? Math.round((pt.profit / pt.revenue) * 1000) / 10
          : null;
      const primaryValue =
        seriesFocus === "expenses"
          ? exp
          : seriesFocus === "profit"
            ? prof
            : rev;
      return {
        id: `${pt.periodLabel}-${idx}`,
        label: pt.periodLabel,
        shortLabel:
          pt.periodLabel.length > 8 ? pt.periodLabel.slice(0, 8) : pt.periodLabel,
        primaryValue,
        revenue: pt.revenue,
        expenses: pt.expenses,
        profit: pt.profit,
        sharePct: margin,
        source: pt.sourceReference,
      };
    });
  } else {
    pointsData = extractedCurrencyBars.map((b) => ({
      id: b.id,
      label: b.label,
      shortLabel: b.shortLabel,
      primaryValue: b.value,
      revenue: null,
      expenses: null,
      profit: null,
      sharePct: b.shareOfRevenuePct,
      source: b.detail,
    }));
  }

  const count = pointsData.length;
  const safeShown = Math.min(shown, Math.max(0, count - 1));
  const safePinned = Math.min(pinned, Math.max(0, count - 1));
  const activeItem = pointsData[safeShown] ?? pointsData[0];

  // Gather all visible numeric values so Y scale never clips negative profits or multi-lines
  const visibleVals: number[] = [];
  for (const pt of pointsData) {
    if (activeMode === "periods" && seriesFocus === "all") {
      if (pt.revenue !== null) visibleVals.push(pt.revenue);
      if (pt.expenses !== null) visibleVals.push(pt.expenses);
      if (pt.profit !== null) visibleVals.push(pt.profit);
    } else {
      visibleVals.push(pt.primaryValue);
    }
  }

  const rawMin = Math.min(0, ...visibleVals);
  const rawMax = Math.max(1, ...visibleVals);
  const padTop = (rawMax - rawMin) * 0.14;
  const padBot = rawMin < 0 ? (rawMax - rawMin) * 0.1 : 0;
  const domainMin = rawMin - padBot;
  const domainMax = rawMax + padTop;
  const domainSpan = Math.max(1, domainMax - domainMin);

  const svgW = Math.max(240, plotSize.w || 520);
  const svgH = Math.max(180, plotSize.h || 216);
  const padX = Math.min(26, svgW * 0.06);
  const padYTop = 16;
  const padYBot = 14;
  const innerW = Math.max(10, svgW - padX * 2);
  const innerH = Math.max(10, svgH - padYTop - padYBot);

  const xAt = (idx: number) =>
    count <= 1 ? svgW / 2 : padX + (idx / (count - 1)) * innerW;
  const yAt = (val: number) =>
    padYTop + (1 - (val - domainMin) / domainSpan) * innerH;
  const zeroY = yAt(0);

  // Build series definitions
  interface LineSeriesDef {
    key: "revenue" | "expenses" | "profit" | "primary";
    label: string;
    color: string;
    pts: SvgPt[];
    values: number[];
    dashed?: boolean;
  }

  const seriesList: LineSeriesDef[] = [];
  if (activeMode === "periods" && seriesFocus === "all") {
    const hasRev = pointsData.some((p) => p.revenue !== null);
    const hasExp = pointsData.some((p) => p.expenses !== null);
    const hasProf = pointsData.some((p) => p.profit !== null);

    if (hasRev) {
      seriesList.push({
        key: "revenue",
        label: "Revenue",
        color: "var(--jv-c1)",
        pts: pointsData.map((p, i) => ({ x: xAt(i), y: yAt(p.revenue ?? 0) })),
        values: pointsData.map((p) => p.revenue ?? 0),
      });
    }
    if (hasExp) {
      seriesList.push({
        key: "expenses",
        label: "Expenses",
        color: "var(--jv-c3)",
        pts: pointsData.map((p, i) => ({ x: xAt(i), y: yAt(p.expenses ?? 0) })),
        values: pointsData.map((p) => p.expenses ?? 0),
        dashed: true,
      });
    }
    if (hasProf) {
      seriesList.push({
        key: "profit",
        label: "Profit",
        color: "var(--jv-c2)",
        pts: pointsData.map((p, i) => ({ x: xAt(i), y: yAt(p.profit ?? 0) })),
        values: pointsData.map((p) => p.profit ?? 0),
      });
    }
  } else {
    const singleColor =
      activeMode === "periods" && seriesFocus === "expenses"
        ? "var(--jv-c3)"
        : activeMode === "periods" && seriesFocus === "profit"
          ? "var(--jv-c2)"
          : "var(--jv-c1)";
    seriesList.push({
      key:
        activeMode === "periods" && seriesFocus !== "all"
          ? seriesFocus
          : "primary",
      label:
        activeMode === "periods"
          ? seriesFocus === "expenses"
            ? "Expenses"
            : seriesFocus === "profit"
              ? "Profit"
              : "Revenue"
          : activeMode === "extracted"
            ? "Extracted Value"
            : "P&L Amount",
      color: singleColor,
      pts: pointsData.map((p, i) => ({ x: xAt(i), y: yAt(p.primaryValue) })),
      values: pointsData.map((p) => p.primaryValue),
    });
  }

  const primarySeries =
    (hoveredSeries
      ? seriesList.find((s) => s.key === hoveredSeries)
      : null) ?? seriesList[0];
  const activePt = primarySeries?.pts[safeShown] ?? { x: padX, y: svgH / 2 };
  const activeValue = primarySeries?.values[safeShown] ?? activeItem.primaryValue;
  const prevValue =
    safeShown > 0 && primarySeries ? primarySeries.values[safeShown - 1] : null;
  const stepDeltaPct =
    prevValue !== null && Math.abs(prevValue) > 0
      ? ((activeValue - prevValue) / Math.abs(prevValue)) * 100
      : null;

  const nearestIdx = (clientX: number) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || count <= 1) return 0;
    const relX = clientX - rect.left;
    const ratio = (relX - padX) / innerW;
    return Math.max(0, Math.min(count - 1, Math.round(ratio * (count - 1))));
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const next =
      e.key === "ArrowRight"
        ? safeShown + 1
        : e.key === "ArrowLeft"
          ? safeShown - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? count - 1
              : -1;
    if (next < 0 || next >= count) return;
    e.preventDefault();
    setPinned(next);
    setShown(next);
  };

  // Edge-clamped smart above/below tooltip placement so it never hides the active node or clips on 360px mobile
  const normX = count <= 1 ? 0.5 : safeShown / (count - 1);
  const tipTranslateX = -(8 + normX * 84);
  const tipY =
    activePt.y < 108
      ? Math.min(svgH - 84, activePt.y + 18)
      : Math.max(4, activePt.y - 98);

  const titleText =
    activeMode === "periods"
      ? "Multi-Period Trend Line"
      : "Document Metrics Curve";

  const subtitleText =
    activeMode === "periods"
      ? `${count} real periods · ${
          periodSeriesSource === "documents"
            ? "extracted from uploaded statements"
            : "from your onboarding history"
        }`
      : `${count} verified currency metrics from your files`;

  return (
    <div
      className="jv-line-wrap flex h-full flex-col justify-between"
      onPointerEnter={() => setIsChartHovered(true)}
      onPointerLeave={() => {
        setIsChartHovered(false);
        setHoveredSeries(null);
      }}
    >
      <header className="mb-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-2">
        <div className="min-w-0">
          <h2 className="jv-z2 jv-z2-title text-[17px] font-bold">
            {titleText}
          </h2>
          <p className="jv-faint jv-z1 text-[13.5px]">{subtitleText}</p>
        </div>

        <div className="jv-z3 ml-auto flex flex-wrap items-center gap-2 max-sm:ml-0 max-sm:w-full max-sm:[&>div]:w-full">
          {activeMode === "periods" && (
            <Segmented
              small
              label="Line metric"
              items={[
                { id: "all", label: "All" },
                { id: "revenue", label: "Rev" },
                { id: "profit", label: "Profit" },
                { id: "expenses", label: "Exp" },
              ]}
              value={seriesFocus}
              onChange={(v) => setSeriesFocus(v as PeriodLineFocus)}
            />
          )}
          {availableModes.length > 1 && (
            <Segmented
              small
              label="Line dataset"
              items={availableModes}
              value={activeMode}
              onChange={(m) => {
                setMode(m as LineChartMode);
                setPinned(0);
                setShown(0);
              }}
            />
          )}
        </div>
      </header>

      {/* Interactive Series Legend Strip (when multi-line Compare All is active) */}
      {seriesList.length > 1 && (
        <div className="jv-z3 mb-2.5 flex flex-wrap items-center gap-1.5 max-sm:gap-2">
          {seriesList.map((s) => {
            const focused = hoveredSeries === s.key;
            const dimmed = hoveredSeries !== null && !focused;
            return (
              <button
                key={s.key}
                type="button"
                onPointerEnter={() =>
                  setHoveredSeries(s.key as "revenue" | "expenses" | "profit")
                }
                onPointerLeave={() => setHoveredSeries(null)}
                onClick={() =>
                  setSeriesFocus(
                    s.key as "revenue" | "expenses" | "profit"
                  )
                }
                className={`jv-line-legend-btn inline-flex items-center gap-1.5 rounded-full border border-[var(--jv-line)] bg-[var(--jv-surface-2)] px-3 py-1 text-[13px] font-semibold max-sm:min-h-[34px] max-sm:px-2.5 max-sm:text-[12px] ${
                  dimmed ? "opacity-45" : ""
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-none"
                  style={{
                    background: s.color,
                    boxShadow: focused ? `0 0 8px ${s.color}` : undefined,
                  }}
                />
                <span>{s.label}</span>
                <span className="jv-faint font-mono text-[12.5px] max-sm:text-[11.5px]">
                  {formatMoneyShort(s.values[safeShown] ?? 0, currency)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Plot Canvas */}
      <div className="relative pb-7">
        <div className="relative flex h-[222px] max-sm:h-[196px]">
          {/* Y-Axis Labels */}
          <div
            className="relative flex w-[58px] shrink-0 flex-col justify-between py-2 pr-2 text-right max-sm:w-[44px] max-sm:pr-1.5"
            aria-hidden="true"
          >
            {Array.from({ length: 5 }, (_, i) => {
              const tickVal = domainMax - (domainSpan * i) / 4;
              return (
                <span
                  key={i}
                  className="jv-faint block truncate text-[12px] leading-none max-sm:text-[10.5px]"
                >
                  {Math.abs(tickVal) < 1
                    ? "0"
                    : formatMoneyShort(tickVal, currency)}
                </span>
              );
            })}
          </div>

          {/* Interactive SVG Spline Surface */}
          <div
            ref={plotRef}
            data-jv-3d-damp="plot"
            role="slider"
            tabIndex={0}
            aria-label={`${titleText}. Hover, tap, or use arrow keys to inspect data points.`}
            aria-valuemin={1}
            aria-valuemax={count}
            aria-valuenow={safeShown + 1}
            aria-valuetext={`${activeItem.label}: ${formatMoneyFull(activeValue, currency)}`}
            onKeyDown={onKeyDown}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse" || e.pointerType === "pen") {
                const idx = nearestIdx(e.clientX);
                if (idx !== safeShown) setShown(idx);
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") setShown(safePinned);
            }}
            onPointerDown={(e) => {
              const idx = nearestIdx(e.clientX);
              setPinned(idx);
              setShown(idx);
            }}
            className="jv-line-plot relative min-w-0 flex-1 cursor-crosshair touch-pan-y select-none focus-visible:outline-2 focus-visible:outline-[var(--jv-primary)]"
          >
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="block h-full w-full overflow-visible"
              aria-hidden="true"
            >
              <defs>
                {seriesList.map((s) => (
                  <linearGradient
                    key={s.key}
                    id={`${uid}-area-${s.key}`}
                    x1="0"
                    x2="0"
                    y1="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      style={{ stopColor: s.color, stopOpacity: 0.28 }}
                    />
                    <stop
                      offset="85%"
                      style={{ stopColor: s.color, stopOpacity: 0.03 }}
                    />
                    <stop
                      offset="100%"
                      style={{ stopColor: s.color, stopOpacity: 0 }}
                    />
                  </linearGradient>
                ))}
                <linearGradient
                  id={`${uid}-crosshair`}
                  x1="0"
                  x2="0"
                  y1="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    style={{ stopColor: "var(--jv-primary)", stopOpacity: 0.08 }}
                  />
                  <stop
                    offset="50%"
                    style={{ stopColor: "var(--jv-primary)", stopOpacity: 0.72 }}
                  />
                  <stop
                    offset="100%"
                    style={{ stopColor: "var(--jv-c3)", stopOpacity: 0.2 }}
                  />
                </linearGradient>
              </defs>

              {/* Horizontal Dashed Gridlines */}
              {Array.from({ length: 5 }, (_, i) => {
                const gy = padYTop + (innerH * i) / 4;
                return (
                  <line
                    key={i}
                    x1={0}
                    x2={svgW}
                    y1={round2(gy)}
                    y2={round2(gy)}
                    stroke="var(--jv-line-2)"
                    strokeWidth={1}
                    strokeDasharray="3 4"
                    opacity={0.75}
                  />
                );
              })}

              {/* Zero baseline if negative profit exists */}
              {rawMin < 0 && (
                <line
                  x1={0}
                  x2={svgW}
                  y1={round2(zeroY)}
                  y2={round2(zeroY)}
                  stroke="var(--jv-down)"
                  strokeWidth={1.2}
                  strokeDasharray="4 4"
                  opacity={0.6}
                />
              )}

              {/* Area fills & Spline Curves */}
              {seriesList.map((s, sIdx) => {
                const linePath = buildMonotoneSplinePath(s.pts);
                const first = s.pts[0];
                const last = s.pts[s.pts.length - 1];
                const baselineY = Math.min(svgH - padYBot, Math.max(padYTop, zeroY));
                const areaPath =
                  first && last
                    ? `${linePath} L${round2(last.x)} ${round2(baselineY)} L${round2(first.x)} ${round2(baselineY)} Z`
                    : "";
                const isFocused =
                  hoveredSeries === null
                    ? sIdx === 0
                    : hoveredSeries === s.key;
                const isDimmed =
                  hoveredSeries !== null && hoveredSeries !== s.key;

                return (
                  <g key={s.key} style={{ opacity: isDimmed ? 0.25 : 1 }}>
                    {(seriesList.length === 1 || isFocused) && areaPath && (
                      <motion.path
                        d={areaPath}
                        fill={`url(#${uid}-area-${s.key})`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: isChartHovered ? 1 : 0.82 }}
                        transition={{ duration: 0.45 }}
                      />
                    )}
                    {/* Layered 3D Extruded Ribbon Depth + Floating Ground Shadow under primary spline */}
                    {isFocused && (
                      <>
                        <motion.path
                          d={linePath}
                          fill="none"
                          stroke={s.color}
                          strokeWidth={5.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity={isChartHovered ? 0.22 : 0.14}
                          transform="translate(0, 9.5)"
                          initial={{ pathLength: reduce ? 1 : 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{
                            duration: 0.95,
                            ease: EXPO,
                            delay: sIdx * 0.1,
                          }}
                        />
                        <motion.path
                          d={linePath}
                          fill="none"
                          stroke={s.color}
                          strokeWidth={3.4}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity={isChartHovered ? 0.42 : 0.30}
                          transform="translate(0, 3.6)"
                          initial={{ pathLength: reduce ? 1 : 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{
                            duration: 0.95,
                            ease: EXPO,
                            delay: sIdx * 0.1,
                          }}
                        />
                      </>
                    )}
                    <motion.path
                      d={linePath}
                      fill="none"
                      stroke={s.color}
                      strokeWidth={isFocused ? 2.8 : 2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={s.dashed ? "5 4" : undefined}
                      className={`jv-line-path ${isFocused ? "jv-line-path-main" : ""}`}
                      initial={{ pathLength: reduce ? 1 : 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{
                        duration: 0.95,
                        ease: EXPO,
                        delay: sIdx * 0.1,
                      }}
                    />
                    {/* Traveling Luminous Comet Impulse along primary hovered spline */}
                    {isFocused && !reduce && (
                      <path
                        d={linePath}
                        pathLength={100}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth={3.2}
                        strokeLinecap="round"
                        className="jv-line-comet"
                        style={{
                          filter: `drop-shadow(0 0 6px ${s.color})`,
                        }}
                      />
                    )}
                  </g>
                );
              })}

              {/* Magnetic Gliding Vertical & Horizontal Crosshair Beams */}
              <motion.line
                y1={padYTop}
                y2={svgH - padYBot}
                stroke={`url(#${uid}-crosshair)`}
                strokeWidth={1.8}
                initial={false}
                animate={{ x1: activePt.x, x2: activePt.x }}
                transition={{ duration: 0.26, ease: EXPO }}
              />
              <motion.line
                x1={0}
                x2={svgW}
                stroke="var(--jv-primary)"
                strokeWidth={1}
                strokeDasharray="3 4"
                opacity={isChartHovered ? 0.55 : 0.28}
                initial={false}
                animate={{ y1: activePt.y, y2: activePt.y }}
                transition={{ duration: 0.26, ease: EXPO }}
              />

              {/* Data Point Nodes */}
              {seriesList.map((s) => {
                const isDimmed =
                  hoveredSeries !== null && hoveredSeries !== s.key;
                return (
                  <g key={`nodes-${s.key}`} style={{ opacity: isDimmed ? 0.22 : 1 }}>
                    {s.pts.map((pt, idx) => {
                      const isActive = idx === safeShown;
                      return (
                        <g key={idx}>
                          {isActive && (
                            <circle
                              cx={round2(pt.x)}
                              cy={round2(pt.y)}
                              r={10.5}
                              fill={s.color}
                              className="jv-line-orb-halo"
                            />
                          )}
                          <motion.circle
                            cx={round2(pt.x)}
                            cy={round2(pt.y)}
                            r={isActive ? 5.8 : 3.5}
                            fill={isActive ? "var(--jv-surface)" : s.color}
                            stroke={s.color}
                            strokeWidth={isActive ? 2.8 : 1.5}
                            initial={false}
                            animate={{ scale: isActive ? 1.15 : 1 }}
                            transition={{ duration: 0.24, ease: EXPO }}
                            style={{
                              transformBox: "fill-box",
                              transformOrigin: "center",
                              filter: isActive
                                ? `drop-shadow(0 0 8px ${s.color})`
                                : undefined,
                            }}
                          />
                          {isActive && (
                            <circle
                              cx={round2(pt.x - 1.4)}
                              cy={round2(pt.y - 1.4)}
                              r={1.6}
                              fill="#FFFFFF"
                              opacity={0.85}
                            />
                          )}
                        </g>
                      );
                    })}
                  </g>
                );
              })}
            </svg>

            {/* Riding Edge-Clamped Floating Glass Tooltip */}
            <motion.div
              className="pointer-events-none absolute left-0 top-0 z-[4]"
              initial={false}
              animate={{ x: activePt.x, y: tipY }}
              transition={{ duration: 0.28, ease: EXPO }}
              aria-hidden="true"
            >
              <motion.div
                className="jv-tip jv-line-tip jv-z4-hud min-w-[186px] max-w-[238px] px-3.5 py-2.5 text-[13.5px] max-sm:min-w-[160px] max-sm:max-w-[205px] max-sm:px-2.5 max-sm:py-2 max-sm:text-[12px]"
                initial={false}
                animate={{ x: `${tipTranslateX}%` }}
                transition={{ duration: 0.28, ease: EXPO }}
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <p className="truncate font-bold">{activeItem.label}</p>
                  {stepDeltaPct !== null && (
                    <span
                      className={`shrink-0 font-mono text-[12px] font-bold ${
                        stepDeltaPct >= 0 ? "is-up" : "is-down"
                      }`}
                    >
                      {stepDeltaPct >= 0 ? "+" : ""}
                      {stepDeltaPct.toFixed(1)}%
                    </span>
                  )}
                </div>

                <dl className="m-0 grid gap-0.5">
                  {activeMode === "periods" && seriesFocus === "all" ? (
                    <>
                      {activeItem.revenue !== null && (
                        <div className="flex justify-between gap-3">
                          <dt className="opacity-70">Revenue</dt>
                          <dd className="m-0 font-mono font-semibold">
                            {formatMoneyShort(activeItem.revenue, currency)}
                          </dd>
                        </div>
                      )}
                      {activeItem.expenses !== null && (
                        <div className="flex justify-between gap-3">
                          <dt className="opacity-70">Expenses</dt>
                          <dd className="m-0 font-mono font-semibold">
                            {formatMoneyShort(activeItem.expenses, currency)}
                          </dd>
                        </div>
                      )}
                      {activeItem.profit !== null && (
                        <div className="flex justify-between gap-3">
                          <dt className="opacity-70">Profit</dt>
                          <dd
                            className={`m-0 font-mono font-semibold ${
                              activeItem.profit >= 0 ? "is-up" : "is-down"
                            }`}
                          >
                            {formatMoneyShort(activeItem.profit, currency)}
                          </dd>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between gap-3">
                        <dt className="opacity-70">Value</dt>
                        <dd
                          className={`m-0 font-mono font-semibold ${
                            activeValue < 0 ? "is-down" : ""
                          }`}
                        >
                          {formatMoneyFull(activeValue, currency)}
                        </dd>
                      </div>
                      {activeItem.sharePct !== null && (
                        <div className="flex justify-between gap-3">
                          <dt className="opacity-70">Share</dt>
                          <dd
                            className={`m-0 font-mono font-semibold ${
                              activeItem.sharePct < 0 ? "is-down" : "is-up"
                            }`}
                          >
                            {activeItem.sharePct.toFixed(1)}%
                          </dd>
                        </div>
                      )}
                    </>
                  )}
                  <div className="truncate pt-0.5 text-[10px] opacity-65">
                    {activeItem.source}
                  </div>
                </dl>
              </motion.div>
            </motion.div>

            {/* X-Axis Labels aligned strictly to exact node X coordinates */}
            <div
              className="pointer-events-none absolute inset-x-0 -bottom-[24px] h-5"
              aria-hidden="true"
            >
              {pointsData.map((pt, idx) => {
                // On dense mobile series, show evenly spaced ticks + always show active label
                const compactSkip =
                  svgW < 340 &&
                  count > 5 &&
                  idx !== safeShown &&
                  idx !== 0 &&
                  idx !== count - 1 &&
                  idx % 2 === 1;
                if (compactSkip) return null;
                const isActive = idx === safeShown;
                const alignCls =
                  idx === 0
                    ? "-translate-x-[12%]"
                    : idx === count - 1
                      ? "-translate-x-[88%]"
                      : "-translate-x-1/2";
                return (
                  <span
                    key={pt.id}
                    className={`absolute top-0 max-w-[78px] ${alignCls} truncate text-[12px] transition-all duration-200 max-sm:max-w-[62px] max-sm:text-[11px] ${
                      isActive
                        ? "scale-105 font-bold text-[var(--jv-primary-ink)]"
                        : "jv-faint"
                    }`}
                    style={{ left: `${round2(xAt(idx))}px` }}
                  >
                    {pt.shortLabel}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {activeItem.label}: {formatMoneyFull(activeValue, currency)}.
        </p>
      </div>
    </div>
  );
}

/* ── Neural Impulse Beam Hub Card (100% Real User Data -> 1 Focal Core) ─── */
interface NeuralBeamGeom {
  id: string;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export function NeuralDataFlowCard({
  businessName,
  detectedBusinessType,
  currency,
  healthScore,
  readinessScore,
  monthlyRevenue,
  monthlyProfit,
  netMarginPct,
  salesChannelStreams,
  salesChannelTotal,
  topProductName,
  documentCount,
  latestFileName,
  extractedMetricCount,
  insightCount,
  kpiCount,
  cashOnHand,
  onNavigate,
}: {
  businessName: string;
  detectedBusinessType: string;
  currency: CurrencyCode;
  healthScore: number;
  readinessScore: number;
  monthlyRevenue: number | null;
  monthlyProfit: number | null;
  netMarginPct: number | null;
  salesChannelStreams: SalesChannelStream[];
  salesChannelTotal: number;
  topProductName: string | null;
  documentCount: number;
  latestFileName: string | null;
  extractedMetricCount: number;
  insightCount: number;
  kpiCount: number;
  cashOnHand: number | null;
  onNavigate: (target: "financials" | "insights" | "sources") => void;
}) {
  const uid = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [coreSurge, setCoreSurge] = useState(false);
  const [paused, setPaused] = useState(false);
  const [stageDims, setStageDims] = useState({ w: 0, h: 0 });
  const [beams, setBeams] = useState<NeuralBeamGeom[]>([]);

  const hasChannels = salesChannelStreams.length > 0;
  const channelPalette = [
    "var(--jv-oc-1)",
    "var(--jv-oc-2)",
    "var(--jv-oc-3)",
    "var(--jv-primary-2)",
  ];

  // Primary mode: 100% real user Sales Channels converging into Total Revenue Core
  // Fallback mode (if no channels entered yet): distinct workspace context streams (zero duplicate P&L)
  const nodes = hasChannels
    ? salesChannelStreams.slice(0, 6).map((ch, idx) => ({
        id: ch.id,
        label: ch.name,
        value: formatMoneyShort(ch.value, currency),
        fullValue: formatMoneyFull(ch.value, currency),
        meta: `${ch.sharePct.toFixed(1)}% of channel sales · ${ch.source}`,
        color: channelPalette[idx % channelPalette.length],
        target: "financials" as const,
        icon: idx % 2 === 0 ? TrendingUp : Sparkles,
        delay: `${(idx * 0.65).toFixed(2)}s`,
      }))
    : [
        {
          id: "documents",
          label: "Documents",
          value: `${documentCount} ${documentCount === 1 ? "file" : "files"}`,
          fullValue:
            documentCount > 0
              ? `${documentCount} private ${documentCount === 1 ? "file" : "files"}`
              : "Guided setup",
          meta: latestFileName || "Onboarding profile",
          color: "var(--jv-oc-1)",
          target: "sources" as const,
          icon: FileText,
          delay: "0s",
        },
        {
          id: "signals",
          label: extractedMetricCount > 0 ? "AI Metrics" : "KPI Dictionary",
          value:
            extractedMetricCount > 0
              ? `${extractedMetricCount} metrics`
              : `${kpiCount} KPIs`,
          fullValue:
            extractedMetricCount > 0
              ? `${extractedMetricCount} verified citations`
              : `${kpiCount} tailored KPIs`,
          meta:
            insightCount > 0
              ? `${insightCount} AI insights active`
              : detectedBusinessType,
          color: "var(--jv-oc-2)",
          target: "insights" as const,
          icon: Sparkles,
          delay: "0.7s",
        },
        {
          id: "reserve",
          label: "Cash Balance",
          value:
            cashOnHand !== null
              ? formatMoneyShort(cashOnHand, currency)
              : "Not set",
          fullValue:
            cashOnHand !== null
              ? formatMoneyFull(cashOnHand, currency)
              : "Add cash balance in setup",
          meta: cashOnHand !== null ? "Onboarding liquidity" : "Optional liquidity input",
          color: "var(--jv-oc-3)",
          target: "financials" as const,
          icon: Wallet,
          delay: "1.4s",
        },
        {
          id: "readiness",
          label: "Profile Sync",
          value: `${readinessScore}/100`,
          fullValue: `${readinessScore}% complete`,
          meta: `${detectedBusinessType} workspace`,
          color: "var(--jv-primary-2)",
          target: "insights" as const,
          icon: BarChart3,
          delay: "2.1s",
        },
      ];

  const nodeIdsKey = nodes.map((n) => n.id).join("|");

  // Measure real DOM anchor coordinates dynamically for ANY number of user nodes (2–6)
  const recomputeBeams = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const stageRect = stage.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;

    const coreEl = stage.querySelector<HTMLElement>("[data-neural-core]");
    const nodeEls = Array.from(
      stage.querySelectorAll<HTMLElement>("[data-neural-node]")
    );
    if (!coreEl || nodeEls.length === 0) return;

    const coreRect = coreEl.getBoundingClientRect();
    const firstRect = nodeEls[0].getBoundingClientRect();
    const horizontal = coreRect.left >= firstRect.right - 8;

    const targetX = horizontal
      ? coreRect.left - stageRect.left + 6
      : coreRect.left - stageRect.left + coreRect.width / 2;
    const targetY = horizontal
      ? coreRect.top - stageRect.top + coreRect.height / 2
      : coreRect.top - stageRect.top + 6;

    const computed: NeuralBeamGeom[] = [];
    const totalNodes = nodeEls.length;

    nodeEls.forEach((nodeEl, idx) => {
      const id = nodeEl.dataset.neuralNode || `node-${idx}`;
      const nr = nodeEl.getBoundingClientRect();

      if (horizontal) {
        const x1 = nr.right - stageRect.left - 2;
        const y1 = nr.top - stageRect.top + nr.height / 2;
        const midX = x1 + (targetX - x1) * 0.54;
        const d = `M${round2(x1)} ${round2(y1)} C${round2(midX)} ${round2(y1)} ${round2(midX)} ${round2(targetY)} ${round2(targetX)} ${round2(targetY)}`;
        computed.push({ id, d, x1, y1, x2: targetX, y2: targetY });
      } else {
        const isLastRow = idx >= totalNodes - (totalNodes % 2 === 0 ? 2 : 1);
        const isLeftCol = idx % 2 === 0;
        if (!isLastRow) {
          const x1 = isLeftCol
            ? nr.right - stageRect.left - 6
            : nr.left - stageRect.left + 6;
          const y1 = nr.bottom - stageRect.top - 2;
          const channelX = stageRect.width / 2 + (isLeftCol ? -5 : 5);
          const midY = y1 + (targetY - y1) * 0.52;
          const d = `M${round2(x1)} ${round2(y1)} C${round2(channelX)} ${round2(y1 + 16)} ${round2(channelX)} ${round2(midY)} ${round2(targetX)} ${round2(targetY)}`;
          computed.push({ id, d, x1, y1, x2: targetX, y2: targetY });
        } else {
          const x1 = nr.left - stageRect.left + nr.width / 2;
          const y1 = nr.bottom - stageRect.top - 2;
          const midY = y1 + (targetY - y1) * 0.56;
          const d = `M${round2(x1)} ${round2(y1)} C${round2(x1)} ${round2(midY)} ${round2(targetX)} ${round2(midY)} ${round2(targetX)} ${round2(targetY)}`;
          computed.push({ id, d, x1, y1, x2: targetX, y2: targetY });
        }
      }
    });

    setStageDims({
      w: Math.round(stageRect.width),
      h: Math.round(stageRect.height),
    });
    setBeams(computed);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const rafId = window.requestAnimationFrame(recomputeBeams);
    const ro = new ResizeObserver(() => recomputeBeams());
    ro.observe(stage);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [recomputeBeams, nodeIdsKey]);

  const focusedNode = nodes.find((n) => n.id === focusedId) ?? null;
  const isPaused = paused || Boolean(reduce);
  const coreRevenueDisplay =
    salesChannelTotal > 0
      ? formatMoneyShort(salesChannelTotal, currency)
      : monthlyRevenue !== null
        ? formatMoneyShort(monthlyRevenue, currency)
        : null;

  return (
    <div
      className={`flex h-full flex-col justify-between gap-4 ${
        isPaused ? "jv-neural-paused" : ""
      }`}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="jv-faint jv-z1 text-[12px] font-bold uppercase tracking-[0.14em]">
            {hasChannels ? "Revenue Channel Convergence" : "Workspace Signal Hub"}
          </p>
          <h2 className="jv-z2 jv-z2-title mt-0.5 text-[17px] font-bold">
            {hasChannels ? "Sales Channels Neural Pulse" : "Workspace Neural Pulse"}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={
            paused ? "Resume neural impulse animation" : "Pause neural impulse animation"
          }
          title={paused ? "Resume pulse" : "Pause pulse"}
          className="jv-neural-pause-btn jv-z3 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 bg-white/8 text-[var(--jv-text)] max-sm:h-10 max-sm:w-10"
        >
          {paused ? (
            <Play size={13} aria-hidden="true" />
          ) : (
            <Pause size={13} aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Neural Stage: Horizontal Convergence when card >= 500px, Vertical Convergence on mobile/narrow */}
      <div className="@container">
        <div
          ref={stageRef}
          data-jv-3d-damp="plot"
          className="jv-neural-grid relative grid grid-cols-1 items-center gap-y-11 rounded-2xl border border-white/10 bg-black/20 p-3.5 @[500px]:grid-cols-[minmax(0,214px)_1fr_minmax(0,188px)] @[500px]:gap-x-3 @[500px]:gap-y-0 @[500px]:p-4"
        >
          {/* Pixel-Exact SVG Synaptic Beam Overlay */}
          {stageDims.w > 0 && stageDims.h > 0 && (
            <svg
              viewBox={`0 0 ${stageDims.w} ${stageDims.h}`}
              width={stageDims.w}
              height={stageDims.h}
              className="pointer-events-none absolute inset-0 z-[1] overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <filter
                  id={`${uid}-glow`}
                  x="-30%"
                  y="-30%"
                  width="160%"
                  height="160%"
                >
                  <feGaussianBlur stdDeviation="2.8" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {beams.map((beam) => {
                const nodeMeta = nodes.find((n) => n.id === beam.id);
                const color = nodeMeta?.color ?? "var(--jv-oc-1)";
                const isFocus = coreSurge || focusedId === beam.id;
                const isDim = focusedId !== null && !isFocus;

                return (
                  <g key={beam.id} style={{ opacity: isDim ? 0.24 : 1 }}>
                    <path
                      d={beam.d}
                      fill="none"
                      stroke={isFocus ? color : "rgba(255,255,255,0.22)"}
                      strokeWidth={isFocus ? 2.2 : 1.35}
                      strokeOpacity={isFocus ? 0.85 : 0.45}
                      className="jv-neural-wire"
                    />
                    <path
                      d={beam.d}
                      pathLength={100}
                      fill="none"
                      stroke={color}
                      strokeWidth={isFocus ? 3.4 : 2.5}
                      strokeLinecap="round"
                      filter={`url(#${uid}-glow)`}
                      className="jv-neural-beam"
                      style={
                        {
                          "--jv-beam-dur": isFocus ? "1.25s" : "2.8s",
                          "--jv-beam-delay": coreSurge
                            ? "0s"
                            : nodeMeta?.delay ?? "0s",
                        } as CSSProperties
                      }
                    />
                    <path
                      d={beam.d}
                      pathLength={100}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth={isFocus ? 3.8 : 3}
                      strokeLinecap="round"
                      filter={`url(#${uid}-glow)`}
                      className="jv-neural-head"
                      style={
                        {
                          "--jv-beam-dur": isFocus ? "1.25s" : "2.8s",
                          "--jv-beam-delay": coreSurge
                            ? "0s"
                            : nodeMeta?.delay ?? "0s",
                        } as CSSProperties
                      }
                    />
                    <circle
                      cx={round2(beam.x1)}
                      cy={round2(beam.y1)}
                      r={isFocus ? 4 : 2.8}
                      fill={color}
                      filter={`url(#${uid}-glow)`}
                    />
                  </g>
                );
              })}

              {beams[0] && (
                <circle
                  cx={round2(beams[0].x2)}
                  cy={round2(beams[0].y2)}
                  r={coreSurge || focusedId ? 5.5 : 4}
                  fill="#FFFFFF"
                  stroke="var(--jv-oc-1)"
                  strokeWidth={2}
                  filter={`url(#${uid}-glow)`}
                />
              )}
            </svg>
          )}

          {/* Real User Input Neuron Nodes */}
          <div className="relative z-[2] grid grid-cols-2 gap-3 max-sm:gap-2 @[500px]:grid-cols-1 @[500px]:gap-2.5">
            {nodes.map((node) => {
              const Icon = node.icon;
              const isFocused = focusedId === node.id;
              const isDim = focusedId !== null && !isFocused;
              return (
                <button
                  key={node.id}
                  type="button"
                  data-neural-node={node.id}
                  data-focused={isFocused ? "true" : "false"}
                  onPointerEnter={() => setFocusedId(node.id)}
                  onPointerLeave={() => setFocusedId(null)}
                  onFocus={() => setFocusedId(node.id)}
                  onBlur={() => setFocusedId(null)}
                  onClick={() => onNavigate(node.target)}
                  style={{ "--jv-node-color": node.color } as CSSProperties}
                  className={`jv-neural-node flex min-h-[58px] w-full items-center gap-2.5 rounded-xl border border-white/14 bg-white/[0.06] px-2.5 py-2 text-left backdrop-blur-sm max-sm:min-h-[56px] max-sm:gap-2 max-sm:px-2 max-sm:py-2 @[500px]:min-h-[54px] @[500px]:px-3 ${
                    isDim ? "opacity-55" : ""
                  }`}
                >
                  <span
                    className="jv-neural-node-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-black/25 max-sm:h-7 max-sm:w-7"
                    style={{ color: node.color }}
                  >
                    <Icon size={15} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="jv-faint block truncate text-[11.5px] font-semibold uppercase tracking-wider max-sm:text-[10px]">
                      {node.label}
                    </span>
                    <span className="block truncate text-[15px] font-bold leading-tight text-[var(--jv-text)] max-sm:text-[13.5px]">
                      {node.value}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden @[500px]:block" aria-hidden="true" />

          {/* Single Central Converging Core */}
          <div className="jv-z4-hud relative z-[2] flex items-center justify-center">
            <div className="relative flex w-full items-center justify-center">
              <button
                type="button"
                data-neural-core="true"
                data-surge={coreSurge ? "true" : "false"}
                onPointerEnter={() => setCoreSurge(true)}
                onPointerLeave={() => setCoreSurge(false)}
                onFocus={() => setCoreSurge(true)}
                onBlur={() => setCoreSurge(false)}
                onClick={() => onNavigate(hasChannels ? "financials" : "insights")}
                className="jv-neural-core relative flex min-h-[152px] w-[192px] flex-col items-center justify-center rounded-2xl border border-white/22 px-3.5 py-3.5 text-center sm:min-h-[176px] sm:w-[198px] max-sm:min-h-[138px] max-sm:w-full max-sm:max-w-[260px]"
              >
                <span className="mb-1.5 inline-flex items-center rounded-md bg-white/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-widest text-[var(--jv-oc-1)]">
                  {focusedNode
                    ? focusedNode.label
                    : hasChannels
                      ? "Channel Total"
                      : "Jovix Core"}
                </span>

                <AnimatePresence mode="wait">
                  {focusedNode ? (
                    <motion.div
                      key={focusedNode.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      transition={{ duration: 0.2, ease: EXPO }}
                      className="w-full"
                    >
                      <p className="jv-z4 jv-z4-center truncate font-mono text-[18px] font-bold leading-snug text-white">
                        {focusedNode.fullValue}
                      </p>
                      <p className="jv-muted mt-1 line-clamp-2 text-[12.5px] leading-snug">
                        {focusedNode.meta}
                      </p>
                    </motion.div>
                  ) : hasChannels && coreRevenueDisplay ? (
                    <motion.div
                      key="core-channels"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      transition={{ duration: 0.2, ease: EXPO }}
                      className="w-full"
                    >
                      <p className="jv-z4 jv-z4-center truncate font-mono text-[26px] font-bold leading-none tracking-[-0.03em] text-white">
                        {coreRevenueDisplay}
                      </p>
                      <p className="mt-2 truncate text-[13px] font-semibold text-white/90">
                        {salesChannelStreams.length} active channels
                      </p>
                      <p className="jv-faint mt-0.5 truncate text-[12px]">
                        {topProductName ? `Top: ${topProductName}` : businessName}
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="core-summary"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      transition={{ duration: 0.2, ease: EXPO }}
                      className="w-full"
                    >
                      <p className="jv-z4 jv-z4-center font-mono text-[30px] font-bold leading-none tracking-[-0.03em] text-white">
                        {healthScore}
                        <span className="text-sm font-semibold opacity-65">
                          /100
                        </span>
                      </p>
                      <p className="mt-1.5 truncate text-[13px] font-semibold text-white/90">
                        {businessName}
                      </p>
                      <p className="jv-faint mt-0.5 truncate text-[12px]">
                        {monthlyProfit !== null
                          ? `Profit ${formatMoneyShort(monthlyProfit, currency)}`
                          : `Readiness ${readinessScore}/100`}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <span className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--jv-oc-2)]">
                  {netMarginPct !== null
                    ? `${netMarginPct.toFixed(1)}% net margin`
                    : `${documentCount} ${documentCount === 1 ? "source" : "sources"} synced`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Grounded Footer Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[13.5px]">
        <span className="jv-faint">
          {hasChannels
            ? "Hover any channel to trace exact revenue share"
            : "Add sales channels in setup to stream revenue by channel"}
        </span>
        <Link
          href="/onboarding"
          className="jv-link-action inline-flex items-center gap-1 font-semibold text-[var(--jv-oc-1)] hover:underline"
        >
          {hasChannels ? "Edit channels" : "Add channels"}
          <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

/* ── Customer & Unit Economics Card (100% Real Onboarding Customer Metrics) ─ */
export function CustomerEconomicsCard({
  economics,
  currency,
}: {
  economics: CustomerUnitEconomics;
  currency: CurrencyCode;
}) {
  if (!economics.hasAnyData) {
    return (
      <div className="flex h-full flex-col justify-between gap-4">
        <header className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-[17px] font-bold">
            <Users size={16} className="text-[var(--jv-primary-ink)]" aria-hidden="true" />
            Customer &amp; Unit Economics
          </h2>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--jv-line-2)] px-5 py-7 text-center">
          <p className="text-[15.5px] font-semibold">
            Customer &amp; order metrics not entered yet
          </p>
          <p className="jv-muted mt-1 max-w-xs text-[13.5px] leading-relaxed">
            Add active customers, monthly orders, and repeat rate in setup to unlock real AOV, ARPU, retention, and CAC diagnostics.
          </p>
          <Link href="/onboarding" className="jv-btn jv-btn-sm jv-btn-ink mt-4">
            <PencilLine size={13} className="jv-ic-pencil" aria-hidden="true" />
            Add customer metrics
          </Link>
        </div>
      </div>
    );
  }

  const repeatPct =
    economics.repeatCustomerPct !== null
      ? Math.max(0, Math.min(100, economics.repeatCustomerPct))
      : null;

  const tiles: {
    id: string;
    label: string;
    value: string;
    hint: string;
  }[] = [
    {
      id: "active",
      label: "Active Customers",
      value:
        economics.activeCustomers !== null
          ? formatIntDeterministic(economics.activeCustomers)
          : "—",
      hint:
        economics.newCustomersMonthly !== null
          ? `+${formatIntDeterministic(economics.newCustomersMonthly)} new / mo`
          : "Monthly active base",
    },
    {
      id: "orders",
      label: "Monthly Orders",
      value:
        economics.monthlyOrders !== null
          ? formatIntDeterministic(economics.monthlyOrders)
          : "—",
      hint:
        economics.ordersPerCustomer !== null
          ? `${economics.ordersPerCustomer} orders / customer`
          : "Recorded volume",
    },
    {
      id: "aov",
      label: "Avg. Order Value",
      value:
        economics.avgOrderValue !== null
          ? formatMoneyShort(economics.avgOrderValue, currency)
          : "—",
      hint: economics.aovSource || "Add orders or AOV",
    },
    {
      id: "arpu",
      label: "Revenue / Customer",
      value:
        economics.revenuePerCustomer !== null
          ? formatMoneyShort(economics.revenuePerCustomer, currency)
          : "—",
      hint: "Monthly rev ÷ active",
    },
    {
      id: "cac",
      label: "Acquisition Cost (CAC)",
      value:
        economics.estimatedCac !== null
          ? formatMoneyShort(economics.estimatedCac, currency)
          : "—",
      hint:
        economics.estimatedCac !== null
          ? "Marketing ÷ new cust."
          : "Needs ads + new cust.",
    },
    {
      id: "new-share",
      label: "New Acquisition / Mo",
      value:
        economics.newCustomersMonthly !== null
          ? formatIntDeterministic(economics.newCustomersMonthly)
          : "—",
      hint:
        economics.activeCustomers && economics.newCustomersMonthly
          ? `${Math.round(
              (economics.newCustomersMonthly / economics.activeCustomers) * 100
            )}% of active base`
          : "Monthly inflow",
    },
  ];

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="jv-z2 jv-z2-title text-[17px] font-bold">
            Customer &amp; Unit Economics
          </h2>
          <p className="jv-faint jv-z1 text-[13.5px]">
            Retention split, order value &amp; customer acquisition efficiency
          </p>
        </div>
        <Link
          href="/onboarding"
          className="jv-muted jv-link-action jv-z3 text-[13.5px] font-semibold underline underline-offset-2 hover:text-[var(--jv-text)]"
        >
          Update inputs
        </Link>
      </header>

      {/* Repeat vs First-Time Loyalty Bar (strictly when repeatCustomerPct was entered) */}
      {repeatPct !== null && (
        <div
          data-jv-3d="sub"
          className="jv-surface-card jv-econ-loyalty-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-4"
        >
          <div className="mb-2 flex items-center justify-between gap-2 text-[13.5px]">
            <span className="jv-z2 font-semibold">Repeat Customer Retention</span>
            <b className="jv-econ-pct jv-z4 font-mono text-[17px] text-[var(--jv-primary-ink)]">
              {repeatPct.toFixed(1)}% repeat
            </b>
          </div>
          <div className="jv-econ-track jv-z3 flex h-3 w-full overflow-hidden rounded-none bg-[var(--jv-well)]">
            <motion.div
              className="jv-meter-bar jv-econ-bar-fill relative h-full overflow-hidden bg-[var(--jv-primary)]"
              initial={{ width: 0 }}
              animate={{ width: `${repeatPct}%` }}
              transition={{ duration: 0.75, ease: EXPO }}
            />
            <div
              className="jv-econ-bar-rest h-full bg-[var(--jv-c3)]/45"
              style={{ width: `${Math.max(0, 100 - repeatPct)}%` }}
            />
          </div>
          <div className="jv-faint jv-z1 mt-1.5 flex items-center justify-between text-[12.5px]">
            <span>Returning buyers ({repeatPct.toFixed(0)}%)</span>
            <span>First-time buyers ({Math.max(0, 100 - repeatPct).toFixed(0)}%)</span>
          </div>
        </div>
      )}

      {/* 2x3 Interactive Unit Economics Matrix */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 max-sm:gap-2">
        {tiles.map((t) => (
          <div
            key={t.id}
            data-jv-3d="sub"
            className="jv-surface-card jv-unit-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-3.5 max-sm:p-3"
          >
            <p className="jv-faint jv-z2 truncate text-[12.5px] font-semibold max-sm:text-[11.5px]">
              {t.label}
            </p>
            <p className="jv-unit-val jv-z4 mt-1.5 truncate font-mono text-[21px] font-bold leading-tight sm:text-[23px] max-sm:text-[clamp(17px,4.8vw,21px)]">
              {t.value}
            </p>
            <p className="jv-faint jv-unit-hint jv-z1 mt-1 truncate text-[12px] max-sm:text-[11px]">{t.hint}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Cash Reserve, Revenue Target & Flagship Offer Card ─────────────────── */
export function CashRunwayTargetCard({
  summary,
  monthlyRevenue,
  currency,
}: {
  summary: CashAndTargetSummary;
  monthlyRevenue: number | null;
  currency: CurrencyCode;
}) {
  if (!summary.hasAnyData) {
    return (
      <div className="flex h-full flex-col justify-between gap-4">
        <header className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-[17px] font-bold">
            <Wallet size={16} className="text-[var(--jv-primary-ink)]" aria-hidden="true" />
            Cash Reserve &amp; Revenue Goal
          </h2>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--jv-line-2)] px-5 py-7 text-center">
          <p className="text-[15.5px] font-semibold">
            Cash balance &amp; revenue target not recorded yet
          </p>
          <p className="jv-muted mt-1 max-w-xs text-[13.5px] leading-relaxed">
            Add your current cash balance, monthly revenue goal, and flagship product in setup to track operating reserve and goal progress here.
          </p>
          <Link href="/onboarding" className="jv-btn jv-btn-sm jv-btn-ink mt-4">
            <PencilLine size={13} className="jv-ic-pencil" aria-hidden="true" />
            Add cash &amp; targets
          </Link>
        </div>
      </div>
    );
  }

  const litBlocks =
    summary.runwayMonths !== null
      ? Math.max(0, Math.min(12, Math.round(summary.runwayMonths)))
      : 0;
  const targetPctClamped =
    summary.revenueTargetPct !== null
      ? Math.max(0, Math.min(100, summary.revenueTargetPct))
      : 0;

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="jv-z2 jv-z2-title text-[17px] font-bold">
            Cash Reserve &amp; Revenue Target
          </h2>
          <p className="jv-faint jv-z1 text-[13.5px]">
            Liquidity runway, monthly revenue milestone &amp; star product
          </p>
        </div>
        <Link
          href="/onboarding"
          className="jv-muted jv-link-action jv-z3 text-[13.5px] font-semibold underline underline-offset-2 hover:text-[var(--jv-text)]"
        >
          Edit targets
        </Link>
      </header>

      <div className="space-y-3">
        {/* 1. Segmented 12-Month Cash Reserve / Runway Block Meter */}
        <div
          data-jv-3d="sub"
          className="jv-surface-card jv-cash-reserve-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="jv-faint jv-z2 flex items-center gap-1.5 text-[13px] font-semibold">
                <Wallet size={14} className="jv-card-badge jv-wallet-ic" aria-hidden="true" />
                {summary.isDeficitBurn ? "Cash Runway (Deficit Burn)" : "Cash Reserve Cushion"}
              </p>
              <p className="jv-cash-amount jv-z4 mt-1.5 font-mono text-[25px] font-bold leading-tight sm:text-[28px] max-sm:text-[clamp(20px,5.8vw,24px)] max-sm:break-words">
                {summary.cashOnHand !== null
                  ? formatMoneyFull(summary.cashOnHand, currency)
                  : "—"}
              </p>
            </div>
            {summary.runwayMonths !== null && (
              <span
                className={`jv-delta jv-cash-pill jv-z3 ${
                  summary.runwayMonths < 3 ? "is-down" : ""
                }`}
              >
                {summary.runwayMonths} mo{" "}
                {summary.isDeficitBurn ? "runway" : "reserve"}
              </span>
            )}
          </div>

          <div
            className="jv-runway-strip jv-z3 mt-3 grid grid-cols-12 gap-1"
            aria-label={
              summary.runwayMonths !== null
                ? `${summary.runwayMonths} months of cash coverage`
                : "Cash coverage blocks"
            }
          >
            {Array.from({ length: 12 }, (_, idx) => {
              const isLit = idx < litBlocks;
              return (
                <span
                  key={idx}
                  data-lit={isLit ? "true" : "false"}
                  className="jv-runway-block h-3.5 rounded-none"
                  style={
                    {
                      background: isLit
                        ? summary.runwayMonths !== null && summary.runwayMonths < 3
                          ? "var(--jv-down)"
                          : idx >= 6
                            ? "var(--jv-primary)"
                            : "var(--jv-c2)"
                        : "var(--jv-well)",
                      "--jv-idx": idx,
                    } as CSSProperties
                  }
                />
              );
            })}
          </div>
          <div className="jv-faint jv-z1 mt-1.5 flex items-center justify-between gap-2 text-[12px] max-sm:flex-wrap max-sm:text-[11.5px]">
            <span>0 mo</span>
            <span className="max-sm:order-3 max-sm:w-full max-sm:text-center">
              {summary.runwayMonths !== null
                ? `Covers ${summary.runwayMonths} months of current ${summary.isDeficitBurn ? "net burn" : "operating costs"}`
                : "Add cash balance & expenses to compute months"}
            </span>
            <span>12+ mo</span>
          </div>
        </div>

        {/* 2. Monthly Revenue Target Attainment */}
        {summary.monthlyRevenueTarget !== null && (
          <div
            data-jv-3d="sub"
            className="jv-surface-card jv-cash-goal-card rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] p-4"
          >
            <div className="flex items-center justify-between gap-2 text-[13.5px]">
              <span className="jv-faint jv-z2 flex items-center gap-1.5 font-semibold">
                <Target size={14} className="jv-card-badge jv-target-ic" aria-hidden="true" />
                Monthly Revenue Goal
              </span>
              <b className="jv-goal-pct jv-z4 font-mono text-[18px] text-[var(--jv-primary-ink)]">
                {summary.revenueTargetPct !== null
                  ? `${summary.revenueTargetPct.toFixed(1)}%`
                  : "—"}
              </b>
            </div>
            <div className="jv-goal-track jv-z3 mt-2.5 h-3 w-full overflow-hidden rounded-none bg-[var(--jv-well)]">
              <motion.div
                className="jv-meter-bar jv-goal-fill relative h-full overflow-hidden rounded-none bg-[var(--jv-primary)]"
                initial={{ width: 0 }}
                animate={{ width: `${targetPctClamped}%` }}
                transition={{ duration: 0.78, ease: EXPO }}
              />
            </div>
            <div className="jv-z1 mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <span className="jv-muted">
                Actual{" "}
                <strong className="font-mono text-[var(--jv-text)]">
                  {monthlyRevenue !== null
                    ? formatMoneyShort(monthlyRevenue, currency)
                    : "—"}
                </strong>{" "}
                / Goal{" "}
                <strong className="font-mono text-[var(--jv-text)]">
                  {formatMoneyShort(summary.monthlyRevenueTarget, currency)}
                </strong>
              </span>
              {summary.revenueGapToTarget !== null && (
                <span
                  className={`font-mono text-[12.5px] font-bold ${
                    summary.revenueGapToTarget >= 0
                      ? "text-[var(--jv-up)]"
                      : "text-[var(--jv-warn)]"
                  }`}
                >
                  {summary.revenueGapToTarget >= 0
                    ? `+${formatMoneyShort(summary.revenueGapToTarget, currency)} ahead`
                    : `${formatMoneyShort(Math.abs(summary.revenueGapToTarget), currency)} to goal`}
                </span>
              )}
            </div>
          </div>
        )}

        {/* 3. Flagship / Top Product Callout */}
        {(summary.topProductName || summary.topProductRevenue !== null) && (
          <div
            data-jv-3d="sub"
            className="jv-surface-card jv-cash-flagship-card flex items-center justify-between gap-3 rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface-2)] px-4 py-3.5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="jv-card-badge jv-trophy-badge jv-z3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--jv-warn-soft)] text-[var(--jv-warn)]">
                <Award size={18} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="jv-faint jv-z1 text-[12.5px] font-semibold">
                  Top Product / Flagship Offer
                </p>
                <p className="jv-flagship-name jv-z2 truncate text-[15.5px] font-bold">
                  {summary.topProductName || "Flagship product"}
                </p>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <p className="jv-flagship-rev jv-z4 font-mono text-[17px] font-bold text-[var(--jv-primary-ink)]">
                {summary.topProductRevenue !== null
                  ? formatMoneyShort(summary.topProductRevenue, currency)
                  : "—"}
              </p>
              {summary.topProductSharePct !== null && (
                <p className="jv-faint jv-z1 text-[12.5px]">
                  {summary.topProductSharePct.toFixed(1)}% of rev.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
