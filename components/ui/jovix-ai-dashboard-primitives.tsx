"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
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
import { ArrowUp, Check, Info, Sparkles, X } from "lucide-react";
import {
  formatIntDeterministic,
  formatMoneyFull,
  formatMoneyShort,
  type AllocationSegment,
  type FinancialBarItem,
} from "@/lib/dashboard/derive-dashboard";
import type { FinancialPeriodPointDTO } from "@/lib/onboarding/ai-types";
import type { CurrencyCode } from "@/lib/onboarding/schema";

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
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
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

/* ── Accessible Tooltip Icon ─────────────────────────────────────────────── */
export function InfoDot({ text }: { text: string }) {
  return (
    <span
      className="jv-faint inline-grid place-items-center rounded-full"
      tabIndex={0}
      role="note"
      aria-label={text}
      title={text}
    >
      <Info size={14} aria-hidden="true" />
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
            className={`relative z-[1] inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-semibold transition-colors ${
              small ? "h-8 px-3 text-xs" : "h-9 px-3.5 text-[12.5px]"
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

/* ── Corbel Dual-Edge Sliding Pill Tabs ──────────────────────────────────── */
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
  const track = useRef<HTMLDivElement>(null);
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
  const reduce = useReducedMotion();

  const place = useCallback(
    (animated: boolean) => {
      const box = track.current;
      if (!box) return;
      const el = box.querySelector<HTMLElement>(`[data-tab="${value}"]`);
      if (!el || !el.offsetWidth) {
        animate(opacity, 0, { duration: 0.2 });
        prev.current = null;
        return;
      }
      const W = box.scrollWidth;
      const H = box.offsetHeight;
      const L0 = el.offsetLeft;
      const R0 = W - (el.offsetLeft + el.offsetWidth);
      top.set(el.offsetTop);
      bottom.set(H - (el.offsetTop + el.offsetHeight));

      const p = prev.current;
      prev.current = [L0, R0];
      if (!animated || reduce || !p) {
        left.set(L0);
        right.set(R0);
        animate(opacity, 1, { duration: p || !animated ? 0 : 0.22 });
        return;
      }
      animate(opacity, 1, { duration: 0.18 });
      const movingRight = L0 > p[0];
      animate(left, L0, {
        duration: movingRight ? 0.52 : 0.34,
        ease: movingRight ? IN_OUT : SETTLE,
      });
      animate(right, R0, {
        duration: movingRight ? 0.34 : 0.52,
        ease: movingRight ? SETTLE : IN_OUT,
      });
    },
    [value, reduce, left, right, top, bottom, opacity]
  );

  useLayoutEffect(() => {
    place(true);
  }, [place]);

  useEffect(() => {
    const box = track.current;
    if (!box) return;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(box);
    return () => ro.disconnect();
  }, [place]);

  const renderRow = (isOverlay: boolean) =>
    items.map((it) => {
      const isOn = it.id === value;
      const cls =
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-[13.5px] font-semibold";
      const inner = (
        <>
          {it.label}
          {typeof it.count === "number" && it.count > 0 && (
            <span
              className={`jv-nav-badge min-w-5 rounded-full px-1.5 text-center text-[11px] font-bold leading-4 ${
                isOverlay
                  ? "bg-white/20 [.jv[data-theme=dark]_&]:bg-black/20"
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
          onClick={() => onSelect(it.id)}
          className={`jv-tabs-pill ${cls} relative z-[1] transition-colors ${
            isOn ? "" : "jv-muted hover:text-[var(--jv-text)]"
          }`}
        >
          {inner}
        </button>
      );
    });

  return (
    <nav
      aria-label={label}
      className="jv-tabs-track jv-noscroll min-w-0 max-w-full overflow-x-auto rounded-full bg-[var(--jv-glass)] shadow-[inset_0_0_0_1px_var(--jv-rim)] backdrop-blur-md"
    >
      <div ref={track} className="relative flex w-max gap-0.5 p-1">
        {renderRow(false)}
        <motion.span
          aria-hidden="true"
          className="jv-tabs-active pointer-events-none absolute inset-0 z-[2] flex gap-0.5 bg-[var(--jv-pill)] p-1 text-[var(--jv-on-pill)]"
          style={{ clipPath: clip, opacity }}
        >
          {renderRow(true)}
        </motion.span>
      </div>
    </nav>
  );
}

/* ── Editorial Masked Title ──────────────────────────────────────────────── */
export function RiseTitle({ text }: { text: string }) {
  const words = text.split(" ");
  let charIdx = 0;

  return (
    <h1
      aria-label={text}
      className="truncate text-[26px] font-bold leading-[1.08] tracking-[-0.03em] sm:text-[32px] lg:text-[clamp(28px,2.4vw,36px)]"
    >
      {words.map((word, wi) => (
        <span key={`${text}-${wi}`} aria-hidden="true">
          <span className="inline-block overflow-hidden pb-[0.06em] align-top -mb-[0.06em]">
            {[...word].map((ch, ci) => {
              const delay = charIdx++ * 0.016;
              return (
                <motion.span
                  key={ci}
                  className="inline-block"
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.65, ease: EXPO, delay }}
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

/* ── Staggered Card Arrival ──────────────────────────────────────────────── */
export function Land({
  i = 0,
  className = "",
  children,
  as = "section",
  label,
}: {
  i?: number;
  className?: string;
  children: ReactNode;
  as?: "section" | "div";
  label?: string;
}) {
  const Comp = as === "section" ? motion.section : motion.div;
  return (
    <Comp
      aria-label={label}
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

/* ── Signature Solid KPI Tile ────────────────────────────────────────────── */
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
  const toneClass =
    tone === "hero"
      ? "jv-tile-hero"
      : tone === "mint"
        ? "jv-tile-mint"
        : tone === "sand"
          ? "jv-tile-sand"
          : "jv-tile-amber";

  return (
    <motion.article
      className={`jv-tile ${toneClass} grid min-w-0 gap-3 px-5 pb-4 pt-[18px] max-sm:gap-2 max-sm:p-3.5`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: SETTLE, delay: 0.16 + i * 0.07 }}
      whileHover={{ y: -3, transition: { duration: 0.35, ease: SETTLE } }}
    >
      <h2 className="jv-muted flex items-center gap-1.5 text-[12.5px] font-semibold">
        <span className="truncate">{label}</span>
        <InfoDot text={tip} />
      </h2>
      <div className="flex items-end justify-between gap-2.5">
        <div className="grid min-w-0 gap-1.5">
          <p className="truncate whitespace-nowrap text-[24px] font-bold leading-[1.1] tracking-[-0.028em] sm:text-[26px]">
            {value === null ? (
              "—"
            ) : (
              <SlotCount value={value} format={format} delay={0.22 + i * 0.07} />
            )}
          </p>
          <div className="jv-faint flex flex-wrap items-center gap-1.5 text-[12px]">
            {subline}
          </div>
        </div>
        <div
          className="flex h-11 w-[78px] flex-none items-end justify-end max-sm:hidden"
          aria-hidden="true"
        >
          {children}
        </div>
      </div>
      <button
        type="button"
        onClick={onMore}
        className="jv-muted inline-flex w-full items-center gap-1.5 border-t border-dashed border-[var(--jv-line-2)] pt-2.5 text-left text-[12.5px] font-semibold underline decoration-[var(--jv-line-2)] underline-offset-[3px] transition-colors hover:text-[var(--jv-text)] hover:decoration-current max-sm:text-xs"
      >
        {moreLabel}
      </button>
    </motion.article>
  );
}

/* ── Mini Tile Visualizations ────────────────────────────────────────────── */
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
            className="jv-well relative w-[13px] overflow-hidden rounded-[5px]"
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
          className="jv-well relative w-[13px] overflow-hidden rounded-[5px]"
        >
          <motion.span
            className="absolute inset-0 rounded-[5px]"
            style={{
              background:
                idx === 0 ? "var(--jv-primary)" : "var(--jv-c2)",
            }}
            initial={{ y: "100%" }}
            animate={{ y: `${fillY(v * 0.94, max)}%` }}
            transition={{ duration: 0.95, ease: EXPO, delay: delay + idx * 0.08 }}
          />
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
  // Only draw a multi-point sparkline when 2+ real historical periods exist
  if (values.length < 2) {
    const share =
      ratioPct !== null && ratioPct !== undefined
        ? Math.max(0, Math.min(100, Math.abs(ratioPct)))
        : 0;
    return (
      <span className="flex h-[40px] w-[74px] flex-col justify-end gap-1.5">
        <span className="jv-well relative h-2.5 w-full overflow-hidden rounded-full">
          <motion.span
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              background:
                ratioPct !== null && ratioPct !== undefined && ratioPct < 0
                  ? "var(--jv-down)"
                  : "var(--jv-c1)",
            }}
            initial={{ width: "0%" }}
            animate={{ width: `${share}%` }}
            transition={{ duration: 0.9, ease: EXPO, delay }}
          />
        </span>
      </span>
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
    <svg viewBox="0 0 78 40" className="h-10 w-[78px] overflow-visible">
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
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.15, ease: IN_OUT, delay }}
      />
      <motion.circle
        cx={round2(end[0])}
        cy={round2(end[1])}
        r={3.1}
        fill="var(--jv-surface)"
        stroke="var(--jv-c1)"
        strokeWidth={2.2}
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
  return (
    <span className="relative h-[46px] w-[46px]">
      <svg viewBox="0 0 44 44" className="h-full w-full -rotate-90">
        <circle
          cx="22"
          cy="22"
          r="17"
          fill="none"
          strokeWidth={5}
          stroke="var(--jv-well)"
        />
        <motion.circle
          cx="22"
          cy="22"
          r="17"
          fill="none"
          strokeWidth={5}
          stroke="var(--jv-c1)"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: clamped }}
          transition={{ duration: 1.25, ease: IN_OUT, delay }}
        />
      </svg>
      <b className="absolute inset-0 grid place-items-center text-[11px] font-bold">
        <Count
          value={clamped * 100}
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
  delay = 0.36,
}: {
  score: number;
  delay?: number;
}) {
  const normalized = Math.max(0.15, Math.min(1, score / 100));
  const bars = [0.42, 0.56, 0.48, 0.72, 0.64, 0.84, 0.78, 1].map((w) =>
    Math.min(1, w * normalized + 0.1)
  );

  return (
    <span className="flex h-[40px] items-stretch gap-[3.5px]">
      {bars.map((v, i) => (
        <span
          key={i}
          className="jv-well relative w-[5.5px] overflow-hidden rounded-[3px]"
        >
          <motion.span
            className="absolute inset-0 rounded-[3px]"
            style={{
              background:
                i === bars.length - 1 ? "var(--jv-c3)" : "var(--jv-c2)",
            }}
            initial={{ y: "100%" }}
            animate={{ y: `${fillY(v, 1)}%` }}
            transition={{ duration: 0.85, ease: EXPO, delay: delay + i * 0.04 }}
          />
        </span>
      ))}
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
    <div className="jv-gauge-wrap relative mx-auto mt-1 w-full max-w-[280px]">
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
              style={{
                opacity: i <= litIdx ? 0.88 : 0.16,
                transition: "opacity .25s",
              }}
            />
          ))}
        </g>
        <path
          d={GAUGE_ARC}
          fill="none"
          stroke="var(--jv-well)"
          strokeWidth={16}
          strokeLinecap="round"
        />
        <motion.path
          d={GAUGE_ARC}
          fill="none"
          stroke={`url(#${id}gauge)`}
          strokeWidth={16}
          strokeLinecap="round"
          style={{ pathLength: pathLen }}
        />
        <motion.circle
          r={10}
          cx={knobX}
          cy={knobY}
          fill="var(--jv-surface)"
          stroke="var(--jv-primary)"
          strokeWidth={3}
        />
        <motion.circle r={4} cx={knobX} cy={knobY} fill="var(--jv-primary)" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 grid justify-items-center gap-0.5">
        <p className="flex items-center gap-1.5">
          <motion.b className="text-[34px] font-bold leading-none tracking-[-0.035em]">
            {displayScore}
          </motion.b>
          <span className={`jv-delta ${positive ? "" : "is-down"}`}>
            {badgeText}
          </span>
        </p>
        <small className="jv-faint text-xs">of 100 points</small>
      </div>
    </div>
  );
}

/* ── Grounded Real Financial Bar Chart (Zero Synthetic Months) ──────────── */
type PeriodMetricKey = "revenue" | "profit" | "expenses";
type ChartDatasetMode = "core" | "periods" | "extracted";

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
  financialBars,
  periodSeries,
  extractedCurrencyBars,
  targetProfit,
  currency,
  defaultMode,
  onUploadClick,
}: {
  financialBars: FinancialBarItem[];
  periodSeries: FinancialPeriodPointDTO[];
  extractedCurrencyBars: FinancialBarItem[];
  targetProfit: number | null;
  currency: CurrencyCode;
  defaultMode?: ChartDatasetMode;
  onUploadClick: () => void;
}) {
  const hasPeriods = periodSeries.length >= 2;
  const hasCore = financialBars.length > 0;
  const hasExtracted = extractedCurrencyBars.length >= 2;

  const availableModes: { id: ChartDatasetMode; label: string }[] = [];
  if (hasCore) availableModes.push({ id: "core", label: "P&L Summary" });
  if (hasPeriods) availableModes.push({ id: "periods", label: "By Period" });
  if (hasExtracted) availableModes.push({ id: "extracted", label: "Doc Figures" });

  const initialMode: ChartDatasetMode =
    defaultMode && availableModes.some((m) => m.id === defaultMode)
      ? defaultMode
      : hasPeriods
        ? "periods"
        : hasCore
          ? "core"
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
          <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
            Revenue, Expenses &amp; Profit
            <InfoDot text="Built strictly from your onboarding baseline or figures extracted from uploaded PDF, CSV, or Excel reports." />
          </h2>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--jv-line-2)] px-5 py-8 text-center">
          <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--jv-primary-soft)] text-[var(--jv-primary-ink)]">
            <Sparkles size={18} aria-hidden="true" />
          </span>
          <p className="text-sm font-semibold">No financial figures entered yet</p>
          <p className="jv-muted mt-1 max-w-sm text-[13px]">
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
  if (activeMode === "periods") {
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
    activeMode === "periods"
      ? `${periodMetric === "revenue" ? "Revenue" : periodMetric === "profit" ? "Profit" : "Expenses"} by period`
      : activeMode === "extracted"
        ? "Extracted document figures"
        : "Revenue, Expenses & Profit";

  const subtitleText =
    activeMode === "periods"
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
          <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
            {titleText}
            <InfoDot text="Displays strictly verified numbers entered during onboarding or extracted from your uploaded business documents." />
          </h2>
          <p className="jv-faint text-[12px]">{subtitleText}</p>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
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
                  <span className="jv-faint absolute left-0 -top-2 w-[52px] truncate text-right text-[11px] max-sm:w-[40px]">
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
              <span className="absolute -top-[21px] right-0 rounded-md bg-[var(--jv-warn-soft)] px-2 py-px text-[11px] font-semibold text-[var(--jv-warn)]">
                {refLineLabel}
              </span>
            </motion.div>
          )}

          {/* Bars + gliding solid lens */}
          <div
            ref={colsRef}
            role="group"
            aria-label={`${titleText}. Tap or use arrow keys to inspect each figure.`}
            className="absolute inset-y-0 left-[58px] right-0 grid max-sm:left-[46px]"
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
            {/* Gliding active lens bar */}
            <motion.div
              className="pointer-events-none absolute inset-y-0 left-0 z-[1] flex justify-center"
              style={{ width: `calc(100% / ${bars.length})` }}
              initial={{ x: "0%", opacity: 0 }}
              animate={{ x: `${safeShown * 100}%`, opacity: 1 }}
              transition={{
                x: glide,
                opacity: { duration: 0.25, delay: entered ? 0 : 0.7 },
              }}
              aria-hidden="true"
            >
              <span
                className={`relative h-full ${barMaxWidthClass} overflow-hidden rounded-full`}
              >
                <motion.span
                  className="jv-lens absolute inset-0 rounded-full"
                  initial={{ y: "100%" }}
                  animate={{ y: `${fillY(activeMagnitude, axisTop)}%` }}
                  transition={
                    entered
                      ? { duration: 0.45, ease: EXPO }
                      : { duration: 0.7, ease: EXPO, delay: 0.75 }
                  }
                >
                  <motion.span
                    key={capKey}
                    className="absolute left-1/2 top-[7px] -ml-[4.5px] h-[9px] w-[9px] rounded-full bg-white shadow-[0_0_0_4px_rgba(255,255,255,.32)]"
                    initial={{ scale: capKey ? 1.7 : 1 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.45, ease: SETTLE }}
                  />
                </motion.span>
              </span>
            </motion.div>

            {/* Hatched real-figure bars */}
            {bars.map((bar, i) => (
              <button
                key={bar.id}
                ref={(el) => {
                  btns.current[i] = el;
                }}
                type="button"
                tabIndex={i === safePinned ? 0 : -1}
                aria-label={`${bar.label}: ${formatMoneyFull(bar.value, currency)}`}
                onFocus={() => setShown(i)}
                onBlur={() => setShown(safePinned)}
                onKeyDown={onKey(i)}
                className="group relative flex h-full justify-center rounded-[10px] focus-visible:outline-offset-[-2px]"
              >
                <span
                  className={`relative h-full ${barMaxWidthClass} overflow-hidden rounded-full`}
                >
                  <motion.span
                    className="jv-hatch absolute inset-0 rounded-full"
                    initial={{ y: "100%" }}
                    animate={{ y: `${fillY(Math.abs(bar.value), axisTop)}%` }}
                    transition={{
                      duration: entered ? 0.55 : 0.85,
                      ease: EXPO,
                      delay: (entered ? 0.03 : 0.3) + i * 0.04,
                    }}
                  />
                </span>
                <span
                  className={`absolute -bottom-[24px] max-w-full truncate px-1 text-[11px] transition-colors ${
                    i === safeShown
                      ? "font-bold text-[var(--jv-text)]"
                      : "jv-faint"
                  }`}
                >
                  {bar.shortLabel}
                </span>
              </button>
            ))}

            {/* Riding tooltip */}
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
                className="jv-tip absolute left-1/2 top-0 min-w-[186px] max-w-[230px] rounded-xl px-3 py-2.5 text-xs"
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
          <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
            {title}
            <InfoDot text="Distribution of direct costs, operating overhead, and net profit." />
          </h2>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--jv-line-2)] px-4 py-8 text-center">
          <p className="text-sm font-semibold">Cost structure awaiting baseline</p>
          <p className="jv-muted mt-1 max-w-xs text-[12.5px]">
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
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
          {title}
          <InfoDot text="Exact proportional breakdown from your onboarding baseline or itemized costs read from your uploaded reports." />
        </h2>
      </header>
      <div className="grid grid-cols-[minmax(0,1fr)_164px] items-center gap-4 max-sm:grid-cols-1">
        <div className="min-w-0">
          <p className="truncate text-[24px] font-bold leading-[1.1] tracking-[-0.025em] sm:text-[26px]">
            <Count
              value={total}
              format={(n) => formatMoneyShort(n, currency)}
              duration={1.15}
              delay={0.3}
            />
          </p>
          <p className="jv-faint mt-1 text-[12.5px]">Total tracked</p>

          <ul className="m-0 mt-3.5 grid list-none gap-1 p-0">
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
                    className={`-ml-2 flex w-full items-center gap-2.5 rounded-[10px] px-2 py-1.5 text-left transition-[background-color,opacity] duration-200 hover:bg-[var(--jv-well)] ${
                      focus >= 0 && focus !== idx ? "opacity-40" : ""
                    }`}
                  >
                    <i
                      className="h-2.5 w-2.5 flex-none rounded-[3px]"
                      style={{ background: colorVars[idx % colorVars.length] }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="jv-muted block truncate text-[12.5px] font-semibold">
                        {seg.label}
                      </span>
                    </span>
                    <b className="shrink-0 text-[12.5px] font-bold">
                      {formatMoneyShort(seg.value, currency)}
                    </b>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative aspect-square w-[164px] max-sm:row-start-1 max-sm:w-[156px] max-sm:justify-self-center">
          <svg
            viewBox="0 0 160 160"
            className="block h-full w-full overflow-visible"
            role="img"
            aria-label={`${title} breakdown`}
          >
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
                strokeWidth={20}
                stroke={colorVars[idx % colorVars.length]}
                className="cursor-pointer"
                onPointerEnter={() => setFocus(idx)}
                onPointerLeave={() => setFocus(-1)}
                initial={{ pathLength: 0, rotate: -90 }}
                animate={{
                  pathLength: Math.max(0, arc.len - DONUT_GAP) / 100,
                  rotate: -90 + (arc.start + DONUT_GAP / 2) * 3.6,
                  opacity: focus < 0 || focus === idx ? 1 : 0.3,
                  scale: focus === idx ? 1.05 : 1,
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
                  default: { duration: 0.35, ease: SETTLE },
                }}
                style={{ originX: "50%", originY: "50%" }}
              />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-content-center px-5 text-center">
            <b className="text-[24px] font-bold leading-[1.1] tracking-[-0.03em]">
              <Count
                value={activeSeg ? (activeSeg.value / total) * 100 : 0}
                format={(n) => `${Math.round(n)}%`}
                duration={0.55}
              />
            </b>
            <small className="jv-faint mt-0.5 line-clamp-2 text-[11px] leading-tight">
              {activeSeg?.label}
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Floating Slide-Over Sheet ───────────────────────────────────────────── */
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
          className="fixed inset-0 z-50 flex justify-end"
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
            className="jv-float jv-sheet-panel relative z-10 m-2.5 flex h-[calc(100%-20px)] w-[min(520px,calc(100vw-20px))] flex-col overflow-hidden rounded-[26px]"
            initial={{ x: "106%" }}
            animate={{ x: 0 }}
            exit={{ x: "106%" }}
            transition={{ duration: 0.5, ease: EXPO }}
          >
            <header className="flex items-start justify-between gap-3 border-b border-[var(--jv-line)] px-5 pb-4 pt-5 sm:px-6">
              <div className="min-w-0">
                <h2 className="truncate text-[18px] font-bold tracking-[-0.02em]">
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
                className="jv-well grid h-10 w-10 flex-none place-items-center rounded-full transition-colors hover:bg-[var(--jv-line-2)]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            <div className="jv-scroll flex-1 overflow-y-auto px-5 py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ── Palette & Surface Style Pickers (Settings) ──────────────────────────── */
export type JovixPalette = "jovix" | "mono" | "ocean" | "sage";
export type JovixTheme = "light" | "dark";
export type JovixSurface = "classic" | "glass";

const SURFACE_OPTIONS: {
  id: JovixSurface;
  name: string;
  desc: string;
}[] = [
  {
    id: "classic",
    name: "Classic Editorial",
    desc: "Solid signature tiles & crisp matte surfaces",
  },
  {
    id: "glass",
    name: "Frosted Glass",
    desc: "Layered frosted translucency & specular edge sheen",
  },
];

export function SurfacePicker({
  value,
  onChange,
}: {
  value: JovixSurface;
  onChange: (s: JovixSurface) => void;
}) {
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (
      e.key !== "ArrowRight" &&
      e.key !== "ArrowLeft" &&
      e.key !== "ArrowDown" &&
      e.key !== "ArrowUp"
    ) {
      return;
    }
    e.preventDefault();
    const curIdx = Math.max(
      0,
      SURFACE_OPTIONS.findIndex((o) => o.id === value)
    );
    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const nextIdx =
      (curIdx + delta + SURFACE_OPTIONS.length) % SURFACE_OPTIONS.length;
    const next = SURFACE_OPTIONS[nextIdx];
    if (!next) return;
    onChange(next.id);
    const buttons =
      e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    buttons[nextIdx]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label="Dashboard visual style"
      onKeyDown={onKeyDown}
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      {SURFACE_OPTIONS.map((opt) => {
        const active = opt.id === value;
        const isGlass = opt.id === "glass";
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(opt.id)}
            className={`group flex min-h-[44px] w-full min-w-0 flex-col gap-3 rounded-2xl border p-3.5 text-left transition-all ${
              active
                ? "border-[var(--jv-primary)] bg-[var(--jv-primary-soft)] shadow-[0_0_0_1px_var(--jv-primary)]"
                : "jv-surface-card border-[var(--jv-line)] bg-[var(--jv-glass-2)] hover:bg-[var(--jv-glass-3)]"
            }`}
          >
            {/* Tactile Mini-Dashboard Preview */}
            <div
              aria-hidden="true"
              className="relative h-[82px] w-full overflow-hidden rounded-xl border border-[var(--jv-line)] p-2"
              style={{ background: "var(--jv-bg)" }}
            >
              {isGlass ? (
                <>
                  <span
                    className="pointer-events-none absolute -left-3 -top-4 h-16 w-20 rounded-full blur-md"
                    style={{
                      background:
                        "radial-gradient(circle, var(--jv-primary) 0%, transparent 72%)",
                      opacity: 0.42,
                    }}
                  />
                  <span
                    className="pointer-events-none absolute -bottom-5 right-1 h-16 w-24 rounded-full blur-md"
                    style={{
                      background:
                        "radial-gradient(circle, var(--jv-c3) 0%, transparent 72%)",
                      opacity: 0.36,
                    }}
                  />
                  <span
                    className="pointer-events-none absolute right-6 top-0 h-12 w-16 rounded-full blur-md"
                    style={{
                      background:
                        "radial-gradient(circle, var(--jv-c2) 0%, transparent 72%)",
                      opacity: 0.34,
                    }}
                  />
                  <div className="relative z-[1] flex h-full gap-1.5">
                    <span
                      className="flex h-full w-2.5 shrink-0 flex-col items-center justify-between rounded-full border border-white/30 py-1.5 backdrop-blur-sm"
                      style={{
                        background:
                          "color-mix(in srgb, var(--jv-dock) 64%, transparent)",
                        boxShadow: "inset 0 1px 0 rgba(255,255,255,.28)",
                      }}
                    >
                      <i className="h-1 w-1 rounded-full bg-white/80" />
                      <i className="h-1 w-1 rounded-full bg-[#F59E0B]" />
                      <i className="h-1 w-1 rounded-full bg-white/45" />
                    </span>

                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="grid h-6 grid-cols-3 gap-1">
                        <span
                          className="flex items-end rounded-md border border-white/30 px-1 pb-1 backdrop-blur-sm"
                          style={{
                            background:
                              "color-mix(in srgb, var(--jv-tile-hero) 74%, transparent)",
                            boxShadow: "inset 0 1px 0 rgba(255,255,255,.35)",
                          }}
                        >
                          <i className="h-1 w-3/4 rounded-full bg-white/80" />
                        </span>
                        <span
                          className="flex items-end rounded-md border border-white/55 bg-white/62 px-1 pb-1 backdrop-blur-sm [.jv[data-theme=dark]_&]:border-white/20 [.jv[data-theme=dark]_&]:bg-white/14"
                          style={{
                            boxShadow: "inset 0 1px 0 rgba(255,255,255,.72)",
                          }}
                        >
                          <i
                            className="h-1 w-2/3 rounded-full opacity-75"
                            style={{ background: "var(--jv-c1)" }}
                          />
                        </span>
                        <span
                          className="flex items-end rounded-md border border-white/50 bg-white/55 px-1 pb-1 backdrop-blur-sm [.jv[data-theme=dark]_&]:border-white/18 [.jv[data-theme=dark]_&]:bg-white/12"
                          style={{
                            boxShadow: "inset 0 1px 0 rgba(255,255,255,.68)",
                          }}
                        >
                          <i
                            className="h-1 w-1/2 rounded-full opacity-80"
                            style={{ background: "var(--jv-c3)" }}
                          />
                        </span>
                      </div>
                      <div
                        className="flex flex-1 items-end gap-1 rounded-lg border border-white/55 bg-white/64 px-1.5 pb-1.5 pt-1 backdrop-blur-sm [.jv[data-theme=dark]_&]:border-white/18 [.jv[data-theme=dark]_&]:bg-white/12"
                        style={{
                          boxShadow:
                            "inset 0 1px 0 rgba(255,255,255,.78), 0 4px 12px -4px rgba(15,23,20,.14)",
                        }}
                      >
                        {[38, 62, 50, 88, 66].map((h, idx) => (
                          <span
                            key={idx}
                            className="flex-1 rounded-full"
                            style={{
                              height: `${h}%`,
                              background:
                                idx === 3
                                  ? "linear-gradient(180deg, var(--jv-primary-2), var(--jv-primary))"
                                  : "color-mix(in srgb, var(--jv-primary) 22%, transparent)",
                              boxShadow:
                                idx === 3
                                  ? "inset 0 1px 0 rgba(255,255,255,.45)"
                                  : undefined,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex h-full gap-1.5">
                  <span
                    className="flex h-full w-2.5 shrink-0 flex-col items-center justify-between rounded-full py-1.5"
                    style={{ background: "var(--jv-dock)" }}
                  >
                    <i className="h-1 w-1 rounded-full bg-white/75" />
                    <i className="h-1 w-1 rounded-full bg-[#F59E0B]" />
                    <i className="h-1 w-1 rounded-full bg-white/40" />
                  </span>

                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="grid h-6 grid-cols-3 gap-1">
                      <span
                        className="flex items-end rounded-md px-1 pb-1"
                        style={{ background: "var(--jv-tile-hero)" }}
                      >
                        <i className="h-1 w-3/4 rounded-full bg-white/80" />
                      </span>
                      <span
                        className="flex items-end rounded-md px-1 pb-1"
                        style={{ background: "var(--jv-tile-mint)" }}
                      >
                        <i
                          className="h-1 w-2/3 rounded-full opacity-70"
                          style={{ background: "var(--jv-c1)" }}
                        />
                      </span>
                      <span
                        className="flex items-end rounded-md px-1 pb-1"
                        style={{ background: "var(--jv-tile-amber)" }}
                      >
                        <i
                          className="h-1 w-1/2 rounded-full opacity-75"
                          style={{ background: "var(--jv-c3)" }}
                        />
                      </span>
                    </div>
                    <div
                      className="flex flex-1 items-end gap-1 rounded-lg border border-[var(--jv-line)] px-1.5 pb-1.5 pt-1"
                      style={{ background: "var(--jv-surface)" }}
                    >
                      {[38, 62, 50, 88, 66].map((h, idx) => (
                        <span
                          key={idx}
                          className="flex-1 rounded-full"
                          style={{
                            height: `${h}%`,
                            background:
                              idx === 3 ? "var(--jv-primary)" : "var(--jv-well)",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex min-w-0 items-start justify-between gap-2.5">
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-bold leading-snug">
                  {opt.name}
                </p>
                <p className="jv-faint mt-0.5 text-[12px] leading-snug">
                  {opt.desc}
                </p>
              </div>
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                  active
                    ? "bg-[var(--jv-pill)] text-[var(--jv-on-pill)]"
                    : "border border-[var(--jv-line-2)]"
                }`}
              >
                {active && <Check size={12} strokeWidth={3} />}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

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
    id: "mono",
    name: "Swiss Mono",
    desc: "Crisp neutral charcoal & bone",
    swatches: ["#141414", "#EFEFED", "#7A7A76"],
  },
  {
    id: "ocean",
    name: "Deep Ocean",
    desc: "Harbor slate & sea glass",
    swatches: ["#174B6E", "#D6EBF5", "#0F766E"],
  },
  {
    id: "sage",
    name: "Botanical Sage",
    desc: "Soft pine & warm parchment",
    swatches: ["#265B43", "#DCECE3", "#B45309"],
  },
];

export function PalettePicker({
  value,
  onChange,
}: {
  value: JovixPalette;
  onChange: (p: JovixPalette) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {PALETTE_SWATCHES.map((p) => {
        const active = p.id === value;
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(p.id)}
            style={
              {
                borderColor: active ? "var(--jv-primary)" : "var(--jv-line)",
              } as CSSProperties
            }
            className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
              active
                ? "bg-[var(--jv-primary-soft)] shadow-xs"
                : "bg-[var(--jv-glass-2)] hover:bg-[var(--jv-glass-3)]"
            }`}
          >
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold">{p.name}</p>
              <p className="jv-faint mt-0.5 text-[12px]">{p.desc}</p>
            </div>
            <span className="flex shrink-0 items-center -space-x-1.5" aria-hidden="true">
              {p.swatches.map((hex) => (
                <i
                  key={hex}
                  className="h-6 w-6 rounded-full border-2 border-white shadow-xs"
                  style={{ background: hex }}
                />
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function formatCountSimple(n: number): string {
  return formatIntDeterministic(n);
}
