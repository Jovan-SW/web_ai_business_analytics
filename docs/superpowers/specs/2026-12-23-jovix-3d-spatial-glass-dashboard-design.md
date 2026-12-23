# Jovix AI Dashboard — 3D Spatial Layered Glass Design Spec

**Date:** 2026-12-23  
**Role:** Principal Systems Architect (`agents/architect.md`)  
**Status:** Ready for User Approval (Builder Check Completed & Resolved)  
**Verified Baseline Files:**
- `components/ui/jovix-ai-dashboard.tsx` (3,830 lines — 5 tabs, live state/polling/export/overrides, root `.jv` canvas)
- `components/ui/jovix-ai-dashboard-primitives.tsx` (4,381 lines — `LiquidDock`, `PillTabs`, `Segmented`, `RiseTitle`, `Land`, `KpiTile`, `SlotCount`, `Count`, `DeltaPill`, `MiniBars`, `MiniSpark`, `MiniRing`, `Equaliser`, `PerformanceGauge`, `RealFinancialChart`, `AllocationDonut`, `RealFinancialLineChart`, `NeuralDataFlowCard`, `CustomerEconomicsCard`, `CashRunwayTargetCard`, `PalettePicker`, `Sheet`)
- `components/ui/jovix-ai-dashboard-styles.ts` (2,549 lines — `.jv`-scoped CSS tokens & hover/entrance system across 4 palettes × 2 themes + mobile/touch + reduced motion)
- `components/dashboard/AdaptiveDashboardBlocks.tsx` (978 lines — `InvalidDocumentDiagnosticCard`, `VerificationWarningBanner`, `VerifiedHighlightsCard`, `DocumentSummaryModeView`, `LockedMetricsQuickActionPanel`, `MetricProvenanceDetails`, `SourceBadge`)
- `package.json` (`next@16.4.6`, `react@19.3.0`, `framer-motion@14.14.0`, `lucide-react@1.77.0`, `tailwindcss@4.3.3`)

---

## 1. Intent & The Why

The user wants the Jovix AI Dashboard to stand apart from generic developer dashboards ("anti-slop") with an unmistakable, genuinely **alive 3D Spatial Layered Glass (VisionOS-inspired)** presence across the entire dashboard experience—navigation, every card and sub-card across all 5 tabs, every chart and mini-visual, every tab switch entrance, and interactive 3D depth on hover that extends down to individual numbers, text, badges, icons, and chart elements—while remaining **lightweight and smooth on all devices** (including mid-range laptops and mobile phones).

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
1. **VisionOS Spatial Layered Glass Material:** Transform all dashboard surfaces (outer glass panes, dark smoked-glass executive cards, KPI tiles, navigation rails, drawers, adaptive blocks) into cohesive layered translucent glass with crisp double refraction rims, specular top bevels, dynamic pointer-reactive caustic light, and multi-tier floating shadows across all **8 theme variants** (`jovix`, `frost`, `violet`, `obsidian` × `light`, `dark`).
2. **Super-Alive Multi-Layer 3D Hover Everywhere:** Every card, sub-card, row, chart, and navigation item across all 5 tabs (`Overview`, `Financials`, `AI Insights`, `Data Sources`, `Settings`) responds in 3D on hover—tilting smoothly toward the pointer while its interior elements (numbers, titles, badges, icons, chart bars/arcs/splines/nodes, tooltips) visibly separate across **4 depth tiers** with lively, tailored micro-animations.
3. **3D Spatial Entrance for Every Tab:** All 5 tabs—including `Data Sources` and `Settings`, which currently lack rich entrance choreography—enter through a unified 3D perspective stage (`perspective: 1400px`) with directional depth arrival, staggered card unfold, and crisp glass specular sweeps.
4. **Universal Smooth Performance (60fps Budget):** Zero new heavy dependencies (no WebGL/Three.js), zero React re-renders during pointer movement, zero idle animation CPU when cursor is resting, strict `backdrop-filter` blur budgeting, touch-safe mobile behavior, and complete `prefers-reduced-motion` compliance.

### Explicit Non-Goals (Hard Constraints)
- **Zero Backend / Logic Changes:** Do NOT touch `app/api/**`, `lib/**` (`derive-dashboard.ts`, `accounting-engine.ts`, `neon/**`, `onboarding/**`), `app/dashboard/dashboard-gate.tsx`, `app/dashboard/page.tsx`, polling intervals, CSV export logic, auth flows, or metric override payloads.
- **Zero Removed Cards, Charts, or Color Palettes:** Every existing KPI tile, chart, adaptive diagnostic/summary/locked block, drawer, popover, metadata row, and all **4 color palettes** (`jovix`, `frost`, `violet`, `obsidian`) × **2 modes** (`light`, `dark`) + `PalettePicker` in Settings must remain 100% intact and functional.
- **Zero Layout Changes:** Preserve the exact 12-column responsive grid, breakpoints (`@container`, `@[700px]`, `@[780px]`, `@[1100px]`, `lg:`), card sizing/spans, navigation placement (left desktop `LiquidDock`, top `PillTabs`, mobile bottom dock), and component order. Only visual surfaces, 3D geometry, hover effects, and animations change.
- **Zero Global Leakage:** All new CSS rules remain strictly scoped inside `.jv` (`jovix-ai-dashboard-styles.ts`), never affecting landing page, auth, or onboarding styles.

### Anti-Goals (What Would Make This a Failure)
- **Blurry or dizzying 3D:** Fuzzy rasterized text on hover (a known Chrome bug with nested `translateZ()`), nauseating double-tilting when hovering a sub-card inside a parent card, or aggressive tilting on dense clickable tables/inputs.
- **Laggy stacked blur:** Applying `backdrop-filter: blur(...)` to inner sub-cards or animating non-composited layout properties (`width`, `height`, `top`, `left`, `box-shadow` continuously per mousemove frame) causing jank on mid-range laptops or phones.
- **Washed-out Light Mode glass:** Pale invisible glass panels on the default `jovix` Alabaster `#F7F5F0` background.
- **Framer Motion vs CSS hover deadlock:** Inline `style="transform: none"` from Framer Motion blocking CSS 3D hover rotations.

---

## 3. Architectural Critique & Approaches Evaluated

*(Three.js / WebGL was eliminated upfront: large bundle cost, DOM/SVG text & chart synchronization friction, and poor mobile battery/GPU efficiency.)*

| Approach | How It Works | Trade-offs | Decision |
| --- | --- | --- | --- |
| **1. Coupled Spatial Parallax Engine + Lazy rAF Spring** | Single root pointer listener (`0` React re-renders) + lazy `requestAnimationFrame` spring-lerp active *only* on the 1–2 currently hovered targets, writing `--jx`, `--jy`, `--jnx`, `--jny`, `--jhover`. Outer card tilts in real 3D; interior content separates cleanly across 4 semantic depth tiers via GPU-composited coupled parallax + directional depth shadows. Entrance (`framer-motion`) and hover (`CSS 3D`) live on separate DOM shells. | Rock-solid 60fps across devices; crisp subpixel text; completely immune to browser `overflow: hidden` + `backdrop-filter` flattening of `preserve-3d`; works cleanly across all 8 theme variants. Requires disciplined outer-entrance / inner-3D shell separation. | **SELECTED** (Chosen by user + Architect pick) |
| **2. Dual-Layer Native `preserve-3d` DOM Split** | Refactor ~40+ cards into detached `position: absolute` glass backplate sibling + `transform-style: preserve-3d` stage using native `translateZ()`. | True browser Z-matrix foreshortening, but high DOM blast radius, fuzzy text rasterization in Chrome/Safari, SVG charts flatten internally anyway, higher GPU VRAM usage. | Rejected |
| **3. Per-Card Framer Motion `useSpring` Wrappers** | Wrap every card & sub-card with independent React `useMotionValue` + `useSpring` components. | Organic spring feel, but dozens of simultaneous JS spring hooks per tab increase CPU/memory pressure and bloat the React tree. | Rejected |

---

## 4. Technical Architecture & Contracts (Approach 1)

### 4.1 System Boundaries & File Ownership (0% Overlap)

- **Active Role:** `web-frontend` *(Skip: `backend` — zero API/DB/logic changes; `mobile-app` — no mobile codebase in repo)*
- **File Ownership Map:**
  1. `components/ui/jovix-spatial-engine.ts` (**CREATE** — `"use client"`): Self-contained, zero-dependency, zero-React-re-render spatial pointer & lazy rAF spring controller (`createJovixSpatialController` / `useJovixSpatialEngine` hook).
  2. `components/ui/jovix-ai-dashboard-styles.ts` (**MODIFY**): VisionOS Spatial Layered Glass token matrix for all 4 palettes × 2 themes (`--jv-glass-*`, `--jv-3d-*`, `--jv-num-shadow`), 3D tilt profiles (`data-jv-3d`), 4-tier depth classes (`jv-z1`..`jv-z4`), super-alive hover choreography for all 5 tabs & all charts, 3D navigation styles, mobile/touch & `prefers-reduced-motion` rules.
  3. `components/ui/jovix-ai-dashboard-primitives.tsx` (**MODIFY**): Separate outer Framer Motion 3D entrance shell from inner 3D glass surface on `Land` and `KpiTile`; add `SpatialStage` / `SpatialCard` entrance primitives; upgrade `RiseTitle`, `LiquidDock`, `PillTabs`, `Segmented`, `MiniBars`, `MiniSpark`, `MiniRing`, `Equaliser`, `PerformanceGauge`, `RealFinancialChart`, `AllocationDonut`, `RealFinancialLineChart`, `NeuralDataFlowCard`, `CustomerEconomicsCard`, `CashRunwayTargetCard`, `PalettePicker`, and `Sheet` with depth-tier tags (`jv-z1`..`jv-z4`) and 3D glass geometry.
  4. `components/ui/jovix-ai-dashboard.tsx` (**MODIFY**): Wire `useJovixSpatialEngine` at `.jv` root (replacing old `handleDashboardPointerMove`), wrap tab views with directional 3D stage (`tabDir`), separate outer 3D entrance wrappers from inner `[data-jv-3d]` glass surfaces on all 5 tabs (`Overview`, `Financials`, `AI Insights`, `Data Sources`, `Settings`), and apply depth-tier classes to every card's numbers, headings, badges, rows, and sub-cards. No state/fetch/derive logic modified.
  5. `components/dashboard/AdaptiveDashboardBlocks.tsx` (**MODIFY**): Add `[data-jv-3d]` attributes and depth-tier classes (`jv-z1`..`jv-z4`) to `InvalidDocumentDiagnosticCard`, `VerificationWarningBanner`, `VerifiedHighlightsCard`, `DocumentSummaryModeView`, `LockedMetricsQuickActionPanel`, and `MetricProvenanceDetails` so conditional/adaptive cards match the full 3D VisionOS glass system seamlessly.
  6. `components/dashboard/DashboardSkeleton.tsx` (**UNTOUCHED** — out of scope unless trivial glass tint desired; builder leaves untouched to minimize blast radius).

### 4.2 Spatial Pointer Engine Contract (`components/ui/jovix-spatial-engine.ts`)

```ts
export type Spatial3DProfile = "hero" | "card" | "sub" | "wide" | "nav";

export interface SpatialControllerOptions {
  /** Root `.jv` container ref; listens via delegated pointermove / pointerleave */
  rootRef: React.RefObject<HTMLElement | null>;
}
```

**Runtime Behavior & Performance Invariants:**
1. **Capability Gate:** Runs ONLY when `window.matchMedia("(hover: hover) and (pointer: fine)").matches` AND `!window.matchMedia("(prefers-reduced-motion: reduce)").matches`. On touch devices or reduced-motion mode, attaches no continuous rAF loop and writes no tilt vars.
2. **Target Resolution, Width Normalization & Plot-Zone Damping:** On `pointermove` (mouse/pen only), locates up to **2 nested `[data-jv-3d]` elements** under `e.target`:
   - `depth 0` (innermost hovered target, e.g., a `sub` card or a standalone `card`/`hero`/`nav`): receives `damp = 1.0`.
   - `depth 1` (enclosing parent `[data-jv-3d]` pane, if present): receives **`damp = 0.35`** so hovering an inner sub-card smoothly calms the outer pane instead of causing double-tilt wobble.
   - **Width-Adaptive Normalization *(Architect Call)*:** For `hero` and `card` elements wider than `480px` (notably Overview cards that dynamically expand to `@[1100px]:col-span-12` ≈ 1,320px when their paired card has no data), `jovix-spatial-engine.ts` multiplies target tilt amplitude by `widthScale = clamp(480 / rect.width, 0.35, 1.0)`. This guarantees wide cards never swing aggressively in Z-space while normal cards keep full tactile tilt.
   - **Interactive Chart & Neural Plot Damping *(Architect Call)*:** When `e.target` is inside an interactive scrubbing/hit-test zone marked `data-jv-3d-damp="plot"` (`.jv-chart-plot-box` in `RealFinancialChart`, `.jv-line-plot` in `RealFinancialLineChart`, and the synaptic stage in `NeuralDataFlowCard`), the enclosing card's tilt dampens to **`0.25x`**. This preserves pixel-accurate `getBoundingClientRect()` / `nearestIdx` scrubbing with zero chart-math rewrites while keeping live caustic light and Tier 3–4 chart/tooltip depth pop fully active.
   - Also updates `--jx` and `--jy` (in `px`) on matched targets so pointer-reactive optical caustic reflections continue working seamlessly.
3. **Lazy rAF Critically-Damped Lerp (Zero-Idle):**
   - Maintains a `Map<HTMLElement, { nx, ny, h, tnx, tny, th }>` of active targets.
   - Any previously tracked element no longer in the current `[depth0, depth1]` chain has its targets set to `tnx = 0, tny = 0, th = 0` so it **smoothly springs back to rest** rather than snapping.
   - Inside a single `requestAnimationFrame` tick (alpha ≈ `0.16` normalized to 60Hz via `dt` clamp `min(dt, 32ms)`):
     - Writes `--jnx` (`-1..1`, 4 decimal places), `--jny` (`-1..1`), `--jhover` (`0..1`) directly to `el.style`.
     - When `|nx| < 0.002 && |ny| < 0.002 && |h| < 0.002` and targets are `0`, resets vars to `0`, removes element from the `Map`.
   - When `activeMap.size === 0`, cancels rAF completely (`rafId = null`). **Idle CPU = 0%.**
4. **Pointer Leave / Blur / Unmount:** Listening on `pointerleave` on `.jv` root + `window` `blur` sets all active targets to `0` so no card can ever stay stuck tilted when the mouse leaves the window. Cleanup cancels rAF on unmount.
5. **Input/Scroll Protection:** When `document.activeElement` is an `<input>`, `<textarea>`, or `<select>` inside any `[data-jv-3d]` card (e.g., search bars in `Financials` / `Data Sources` or inline micro-inputs in `AdaptiveDashboardBlocks`), dampen that card's tilt targets to `0` so typing stays rock-steady.

### 4.3 Tilt Profiles & Outer/Inner Wrapper Contract (Zero Framer-Motion Clash)

| `data-jv-3d` Profile | Applied To | Base Max Tilt (`rotateX/Y`)* | Hover Lift (`translateY`) | Hover Scale | Internal Parallax Span (`Tier 4`) |
| --- | --- | --- | --- | --- | --- |
| `hero` | 4 KPI Tiles (`KpiTile`), Health Score (`jv-forest`), Executive Brief (`jv-forest`), Neural Hub (`jv-forest`) | `±6.5deg` | `-6px` | `1.016` | `±9px` |
| `card` | Bar/Line/Donut charts, Cash Reserve, Customer Economics, Grounded Signals, P&L Statement, Margin Diagnostics, Key Signals, Data Gaps, KPI Dictionary, Docs Read | `±4.8deg` | `-5px` | `1.010` | `±7.5px` |
| `sub` | Nested interactive sub-cards: `.jv-surface-card` inside cards, `.jv-stat-box`, `.jv-unit-card`, `.jv-picker-card`, `.jv-src-stat`, `.jv-cash-*`, `.jv-econ-loyalty-card`, `.jv-ins-kpi-card`, `.jv-ins-doc-card`, `.jv-fin-net-card`, `.jv-fin-takeaway`, and inner metric cards inside `AdaptiveDashboardBlocks` | `±5.5deg` | `-4px` | `1.022` | `±5px` |
| `wide` | Dense full-width tables, banners, and form containers: Financials Verified Figures Table card, Data Sources File List card, Settings Appearance & Workspace cards, and all top-level `AdaptiveDashboardBlocks` (`InvalidDocumentDiagnosticCard`, `VerificationWarningBanner`, `DocumentSummaryModeView`, `LockedMetricsQuickActionPanel`) | `±2.0deg` | `-3px` | `1.004` | `±4px` *(rows/inner sub-cards/numbers pop strongly)* |
| `nav` | `LiquidDock` shell, `PillTabs` rail | `±3.5deg` | `-2px` | `1.008` | `±4px` |

*\*Note: `hero` and `card` base angles are automatically width-normalized by `jovix-spatial-engine.ts` (`clamp(480 / rect.width, 0.35, 1.0)`) whenever a card spans wide columns (`col-span-8`/`col-span-12`), and dampened to `0.25x` inside `data-jv-3d-damp="plot"` zones.*

**Mandatory Entrance vs. Hover DOM Separation Rule:**
- Framer Motion entrance animations (`initial` / `animate` using `rotateX`, `rotateY`, `y`, `scale`, `opacity`) MUST ALWAYS live on an **outer layout wrapper** (e.g., `<SpatialCard>` or outer `<motion.div className="col-span-12 @[1100px]:col-span-8">`).
- The **inner surface element** (`<section data-jv-3d="..." className="jv-pane h-full ...">`) MUST NEVER be a `<motion.*>` element with `animate` transforms. It exclusively owns the CSS 3D hover transform:
  ```css
  transform: perspective(1080px)
    rotateX(calc(var(--jny, 0) * var(--jv-tilt-x) * -1))
    rotateY(calc(var(--jnx, 0) * var(--jv-tilt-y)))
    translate3d(0, calc(var(--jhover, 0) * var(--jv-lift)), 0)
    scale(calc(1 + var(--jhover, 0) * var(--jv-scale-delta)));
  ```
- **Builder Detail for `Land` & `KpiTile`:**
  - `Land` is updated to support clean separation via `wrapperClassName` (grid placement, e.g. `col-span-12 @[1100px]:col-span-8`) and `className` (surface styling, e.g. `jv-pane p-5 ...`) + `spatialProfile?: Spatial3DProfile` (default `"card"`), OR a new `SpatialEntrance` wrapper component is used directly on Financials/Insights/Sources/Settings cards. Outer wrapper always gets `perspective: 1400px` from the parent stage; inner `<section>` gets `h-full` so grid row stretching stays 100% identical!
  - `KpiTile` removes Framer Motion `whileHover`/`whileTap` from `<article>` and wraps `<article data-jv-3d="hero" className="jv-tile h-full ...">` inside an outer `<motion.div className="h-full">` that handles only the 3D entrance.

### 4.4 VisionOS Pure Optical Glass Material System (4 Palettes × 2 Themes — All Preserved)

All **8 theme combinations** (`jovix`, `frost`, `violet`, `obsidian` × `light`, `dark`) are **100% preserved** (zero palettes removed) and define consistent VisionOS optical glass custom properties on `.jv`:
- `--jv-glass-hi` / `--jv-glass-lo`: Directional glass face sheen gradient (top-left brighter translucent layer -> bottom-right deeper tint) so panels read clearly as physical floating glass even on Light Mode Alabaster (`#F7F5F0`).
- `--jv-glass-rim-outer`: Crisp outer hairline refraction border.
- `--jv-glass-bevel-top` & `--jv-glass-bevel-side`: Bright top/left specular glass edge highlight (`inset 0 1.5px 0 ...`, `inset 1px 0 0 ...`).
- `--jv-glass-bevel-bottom`: Subtle recessed underside thickness shadow (`inset 0 -1.5px 0 ...`) giving physical 3D glass edge depth.
- `--jv-glass-caustic`: Pure optical specular caustic highlight that intensifies and glides dynamically along `--jx`/`--jy` on hover.
- `--jv-glass-shadow-rest` & `--jv-glass-shadow-hover`: Multi-tier floating shadows (near contact shadow + soft distant ambient shadow + palette-tinted optical glow on hover).
- `--jv-num-shadow`: Directional depth shadow color cast behind Tier-4 floating numbers and hero text when tilted.

**Pure VisionOS Optical Chrome Policy *(User Decision: 1A)*:**
- **Replace legacy loud hover chrome globally:** Remove old neon animated gradient top-laser bars (`.jv-pane::after` `border-flow`, `.jv-top-laser` DOM spans), 3px left vertical accent bars (`.jv-surface-card::after`), and harsh diagonal hover sweep overlays (`.jv-hover-sheen` DOM spans, `.jv-tile::after` / `.jv-forest::after` hover sweeps).
- **Use `::before` and `::after` strictly for pure VisionOS optical glass:**
  - `::before`: Soft pointer-tracking optical caustic light glow driven by `--jx`, `--jy`, and `--jhover`.
  - `::after`: Crisp angled prismatic glass rim refraction glint shifting subtly with `--jnx`/`--jny` (plus clean one-shot entrance glass light flash `.jv-enter-sweep` strictly during tab entrance, never clashing with hover).
- **Where "HIDUP / Alive" Energy Comes From:** Instead of loud neon lines, every card feels unmistakably alive through synchronized **3D spring tilt**, **moving optical caustic refraction**, **4-tier Z-parallax separation of numbers/titles/badges/icons**, and **rich semantic micro-animations inside every card & chart** (floating glowing numbers, animated chart prisms/splines/arcs/nodes, pulsing badges, tilting/orbiting icons, waving runway blocks, luminous meters, and sliding data rows).

**4-Tone Tinted Glass KPI Tiles *(User Decision: 2A)*:**
- All 4 Overview KPI tiles preserve their distinct 4-hue identity across all 8 theme variants, upgraded from flat solid fills into **translucent tinted VisionOS glass**:
  - `.jv-tile-hero`: Rich tinted **smoked dark glass** (brand hero anchor with bright specular rim, subtle mesh bleed-through on desktop, high-contrast crisp ink).
  - `.jv-tile-mint`, `.jv-tile-sand`, `.jv-tile-amber`: Distinct **color-tinted frosted glass** (translucent hue washes ~74%–84% opacity with specular top bevel + double refraction rim + WCAG AA ink contrast in both light and dark modes across all 4 palettes).

**Strict GPU Blur Budget *(Architect Call)*:**
- **Tier A1 (Primary Translucent Glass — All Viewports):** Outer `.jv-pane` cards, `LiquidDock`, `PillTabs` rail, `Sheet` panels, Signals popover.
  - Desktop (`>= 1024px`): `backdrop-filter: blur(14px) saturate(145%)`
  - Tablet/Mobile (`< 1024px`): `backdrop-filter: blur(8px) saturate(125%)`
- **Tier A2 (Tinted KPI Tiles & Smoked Forest Cards — Desktop-Only Blur):** `.jv-tile-*` and `.jv-forest` cards.
  - Desktop (`>= 1024px`): `backdrop-filter: blur(10px) saturate(135%)` over translucent tinted/smoked fills (~76%–86% opacity) so the animated `.jv-mesh` softly refracts through them as genuine VisionOS glass.
  - Tablet/Mobile (`< 1024px`): `backdrop-filter: none` with rich multi-stop translucent glass gradients + double specular bevels, protecting mobile GPU fill-rate above the fold.
- **Tier B (Zero Nested Blur Everywhere):** All inner `.jv-surface-card`, `.jv-stat-box`, `.jv-unit-card`, `.jv-picker-card`, `.jv-fin-net-card`, `.jv-fin-takeaway`, and table rows use **frosted translucent gradient fills + specular top bevel + layered border** with `backdrop-filter: none`. Zero nested-blur GPU stalls.

### 4.5 4-Tier Semantic Depth & Alive Interior Hover Matrix

Inside every `[data-jv-3d]` surface, interior elements carry semantic depth classes driven exclusively by GPU `transform` + `opacity` + subtle directional `text-shadow`/`drop-shadow` (coupled to parent `--jnx`, `--jny`, `--jhover` via CSS inheritance):

| Depth Tier | CSS Class | Target Elements | Hover Parallax & Alive Reaction |
| --- | --- | --- | --- |
| **Tier 1 (Context)** | `.jv-z1` | Subtitles, `.jv-faint` labels, axis ticks, helper text, subtle gridlines | Gentle depth anchor (`±1.5px`), clean contrast lift on hover. |
| **Tier 2 (Structure)** | `.jv-z2` | Card titles (`h2`/`h3`), section headers, sub-card containers, progress tracks | Smooth mid-plane float (`±3.5px`), subtle title glide + palette accenting, glass edge highlight. |
| **Tier 3 (Interactive)** | `.jv-z3` | Icons, badges (`SourceBadge`, `DeltaPill`), buttons, CTA links/arrows, chart bars/arcs/nodes, runway blocks, swatch dots | High elevation (`±6px`), dynamic directional `drop-shadow` opposite tilt, **alive micro-animations**: badges pulse specular rings, icons tilt/orbit/bounce semantically (bell swings, sparkle pops, trophy lifts, wallet/target/pencil react), CTA arrows glide & illuminate. |
| **Tier 4 (Hero Data)** | `.jv-z4` | **ALL primary numbers & focal readouts:** `SlotCount`, `Count`, `.jv-kpi-val`, `.jv-gauge-score`, `.jv-fin-num`, `.jv-stat-num`, `.jv-src-stat-val`, `.jv-cash-amount`, `.jv-unit-val`, `.jv-goal-pct`, `.jv-econ-pct`, donut center total, active chart tooltips | Highest floating layer (`±8.5px` on `hero`/`card`, `±5px` on `sub`), crisp scale pop (`1.04–1.08`), **dynamic 3D directional text-shadow** (`calc(var(--jnx)*-4px) calc(var(--jny)*-4px + 4px) 10px var(--jv-num-shadow)`), plus subtle specular shimmer/glow sheen across the digits on card hover so every figure visibly floats and breathes. |

*(Note: Individual numbers and text stay crisp vector text—NO `translateZ()` bitmap blurring and NO layout reflow.)*

### 4.6 Per-Component 3D & Alive Hover Choreography

1. **Navigation (`LiquidDock`, `PillTabs`, `Segmented`):**
   - `LiquidDock`: Floating VisionOS smoked-glass 3D capsule (`data-jv-3d="nav"`) with crisp double glass bevel + specular top sheen. Active & hovered liquid orbs gain 3D glossy glass lens depth (convex specular highlight + inner rim + ambient glow). Hovered icons pop forward in Z (`scale(1.18)` + directional glow); `.jv-tipr` tooltip unfolds in 3D (`perspective(600px) rotateY(-14deg) translateX(-8px) -> rotateY(0deg)`).
   - `PillTabs`: Translucent spatial glass rail (`data-jv-3d="nav"`) with recessed inner glass groove, elevated 3D active/hover liquid glass capsule with live caustic sheen, active & hovered tab labels pop cleanly on Tier 3.
   - `Segmented`: Recessed glass well with elevated floating 3D thumb pill (`inset 0 1px 0` specular highlight + floating shadow) and tactile hover elevation on buttons.

2. **Charts & Data Visualizations (All Preserved, All Elevated to Spatial 3D):**
   - **`KpiTile` + Mini Visuals (`MiniBars`, `MiniSpark`, `MiniRing`, `Equaliser`):**
     - Tile uses `hero` tilt; title (`jv-z2`), `SlotCount` number (`jv-z4`), `DeltaPill` & subline (`jv-z3`), CTA (`jv-z3`), mini-visual (`jv-z3`).
     - `MiniBars` & `Equaliser`: Crisp 3D glass prism columns (top specular highlight edge + subtle side shading + base glow) with energetic staggered wave bounce on tile hover.
     - `MiniSpark`: Floating glowing polyline + translucent shadow echo offset below it + animated pulse halo orb at active endpoint.
     - `MiniRing`: Recessed glass track + raised luminous arc + central parallax float & subtle rotational gleam on hover.
   - **`PerformanceGauge` (Business Health Score):**
     - 31 radial ticks ignite in a luminous wave on card hover; arc gains layered glass bevel depth + floating ambient drop-shadow; dial knob renders as a glossy 3D glass sphere; score number (`jv-gauge-score`) & badge float on `jv-z4`.
   - **`RealFinancialChart` (Boxy Bar Chart):**
     - Preserves architectural boxy geometry while elevating every column into a **3D spatial glass prism** (bright specular top cap, subtle side depth lip, ambient ground reflection under the baseline). Hovering any column lifts and illuminates the gliding glass lens bar + casts vibrant vertical glass refraction + floats the riding tooltip (`.jv-chart-tip-box`) as a Tier-4 frosted glass HUD with dynamic parallax shift and crisp popping numbers.
   - **`RealFinancialLineChart` (Interactive Spline Chart):**
     - Layered SVG spatial planes: recessed dashed grid -> soft translucent ground-shadow ribbon offset beneath the spline -> glowing foreground spline with traveling light comet -> glossy 3D orb points with expanding pulse rings -> Tier-4 floating spatial glass tooltip + 3D-lifting interactive legend chips whose values pop on hover.
   - **`AllocationDonut`:**
     - Recessed glass ring well + elevated beveled donut segments with drop-shadow; hovering a segment or legend row physically pops the arc radially outward with luminous rim; total readout floats on `jv-z4` with dynamic parallax & depth shadow; legend rows glide with 3D glowing color cubes & popping amounts.
   - **`NeuralDataFlowCard`:**
     - Spatial glass command matrix: each source channel node is an elevated 3D glass mini-tile (`jv-z3`) with glowing border rim, icon orbit/pop, and popping metric readout; hovering any node surges its synaptic beam speed & brightness; central core orb levitates on `jv-z4` with breathing multi-ring glass halo and parallax drift.
   - **`CashRunwayTargetCard` & `CustomerEconomicsCard`:**
     - Each sub-card (`jv-cash-reserve-card`, `jv-cash-goal-card`, `jv-cash-flagship-card`, `jv-econ-loyalty-card`, all 6 `jv-unit-card` tiles) is an active `[data-jv-3d="sub"]` glass card!
     - 12 runway blocks gain specular 3D top caps and ripple-lift sequentially on hover; progress & retention meters gain 3D glass track depth + traveling luminous shimmer beam; Wallet/Target/Trophy icons animate vividly; all numbers (`jv-cash-amount`, `jv-goal-pct`, `jv-econ-pct`, `jv-unit-val`) float on `jv-z4`.

3. **Complete 5-Tab Alive Hover Coverage Checklist (Zero Cards Missed):**
   - **Tab 1 — Overview:** Toolbar buttons, `VerificationWarningBanner`, `InvalidDocumentDiagnosticCard` / `DocumentSummaryModeView`, 4 `KpiTile`s, `PerformanceGauge` card, `RealFinancialChart` card, `RealFinancialLineChart` card, `AllocationDonut` card, `NeuralDataFlowCard`, `Grounded Business Signals` card (+ Goal, Challenge, Signal sub-cards), `CashRunwayTargetCard` (+ 3 sub-cards), `CustomerEconomicsCard` (+ Loyalty bar + 6 unit cards), `LockedMetricsQuickActionPanel` (+ each locked item sub-card).
   - **Tab 2 — Financials:** Toolbar buttons, `Income & Expense Statement` card (+ Revenue row, Expenses row, itemized breakdown sub-rows, Net Operating Profit spotlight card, Target Profit row — every `.jv-fin-num` on `jv-z4`!), `Margin Diagnostics` dark smoked-glass card (+ 3 animated 3D meter rows + Takeaway glass card), Bar Chart card, Line Chart card, `Verified Figures & Citations` card (`wide` tilt profile + search bar focus glow + every clickable citation row sliding/elevating with popping value & glowing badge).
   - **Tab 3 — AI Insights:** Toolbar buttons, `Executive Brief` dark smoked-glass card (+ Priority & Challenges glass sub-cards + 3 `jv-stat-box` sub-cards with `jv-z4` counts), `Key Business Signals` card (+ numbered sonar badge glass rows), `Data Gaps` card (+ alert-wiggle rows / healthy glass card + upload CTA), `Recommended KPI Dictionary` card (+ every KPI tile popping with pure VisionOS glass caustic rim & Tier 2–3 depth separation), `Documents Read by AI` card (+ every document glass card with optical refraction edge, period pill glow, and highlight bullets).
   - **Tab 4 — Data Sources:** All 4 stat glass cards (`Attached files`, `PDF reports`, `Spreadsheets`, `Update cadence` with `hero`/`sub` tilt + `jv-z4` big numbers), Segmented filter & Search bar, `Data Sources` list card (`wide` tilt profile) + `Guided Business Profile` glass banner + every uploaded file row (3D icon pop, type pill glow, title glide, arrow glide) + empty state card.
   - **Tab 5 — Settings:** `Appearance & Theme` card (`wide` tilt profile + Light/Dark 3D Segmented control + all 4 `PalettePicker` `[data-jv-3d="sub"]` glass cards with 3D bouncing/orbiting color orbs & popping title), `Workspace & Account` card (`wide` tilt profile + every metadata row `Business`, `Industry`, `Currency & Cadence`, `Account Owner` with horizontal parallax separation between label & value + 3D tactile action buttons).
   - **Overlays (`Sheet` Drawers & Signals Popover & Toast):** VisionOS frosted glass panels with double specular bevel; desktop `Sheet` slides in with subtle 3D perspective unfold (`rotateY(-5deg) x: "104%" -> rotateY(0deg) x: 0`); inner provenance/detail sub-cards carry `[data-jv-3d="sub"]` and `jv-z4` figures.

### 4.7 Unified 3D Tab Entrance Choreography (All 5 Tabs)

- **Tab Direction State (UI-only):** Track previous tab index (`overview: 0, financials: 1, insights: 2, sources: 3, settings: 4`) in a `ref` (or lightweight derived direction `dir: 1 | -1`) inside `JovixAiDashboard` so tab entrances sweep subtly from the direction the user navigated without delaying mount (no blocking `AnimatePresence mode="wait"` lag—switching feels instant and crisp!).
- **Perspective Stage:** Main content canvas inside `.jv` establishes `perspective: 1400px` on the active tab container.
- **Title (`RiseTitle`):** Characters unfold in 3D (`initial={{ y: "105%", rotateX: 52, opacity: 0 }}` -> `animate={{ y: 0, rotateX: 0, opacity: 1 }}`) with crisp `EXPO` easing.
- **Per-Tab Signature 3D Choreography (~0.52s–0.72s total, fast & snappy):**
  1. **Overview:** 4 KPI tiles cascade upward with 3D pitch unfold (`rotateX: 14, y: 24, scale: 0.96 -> 0, 0, 1`) + diagonal glass refraction sweep; charts & gauge unfold smoothly from `rotateX: 9, rotateY: dir * -3, y: 26` with staggered `0.055s` rhythm.
  2. **Financials:** Top specular refraction beam sweeps across; P&L Statement glass card counter-rotates smoothly from left depth (`rotateY: 7, rotateX: 5, x: -18 -> 0`), Margin Diagnostics smoked-glass card swings from right depth (`rotateY: -7, rotateX: 5, x: 18 -> 0`), followed by paired charts & Verified Figures table rising from `rotateX: 8`.
  3. **AI Insights:** Neural ignition beam sweeps; Executive Brief smoked-glass hub emerges forward from Z-depth (`scale: 0.94, rotateX: 9, y: 22 -> 1, 0, 0`); Signals & Gaps glide from angled side perspective (`rotateY: ±6`); KPI Dictionary tiles ripple in a 3D matrix wave (`rotateX: 12` per tile); Doc Summaries settle smoothly.
  4. **Data Sources:** 4 stat glass cards cascade with crisp 3D tile flip-settle (`rotateX: 16, y: 20, scale: 0.94 -> 0, 0, 1`); filter/search glass toolbar glides in; Sources list glass deck unfolds from `rotateX: 7, y: 22` with staggered file rows.
  5. **Settings:** Appearance & Workspace glass panes swing in smoothly from symmetric opposite depth angles (`rotateY: +6` left pane, `rotateY: -6` right pane, `rotateX: 5`); the 4 `PalettePicker` swatch glass cards ripple-settle in staggered 3D cascade (`rotateX: 12`).

---

## 5. Decisions Made & What Is Left to the Builder

### Decided by User
- Visual direction: **Pure VisionOS Optical Spatial Layered Glass (`1A`)** — replaces legacy neon top-laser bars, left accent stripes, and harsh diagonal hover sweeps with optical caustic refraction, double specular glass bevels, 4-tier 3D parallax (numbers/text/icons/charts), and rich tailored semantic micro-animations across **every card in all 5 tabs**.
- KPI Tile identity: **4-Tone Tinted Glass (`2A`)** — preserves Hero smoked glass + Mint/Sand/Amber tinted translucent glass identity across all themes.
- Color palettes: **All 4 palettes (`jovix`, `frost`, `violet`, `obsidian`) × Light/Dark preserved 100%** (zero removed palettes).
- Technical approach: **Option 1 (Coupled Spatial Parallax Engine + Lazy rAF Spring)**.
- Strict constraints: **0 backend/logic changes**, **0 removed cards/charts**, **0 layout changes**, lightweight across all devices.

### Architect Calls (Confirmed Default Proposals + Builder-Check Resolutions — Reviewable by User)
1. **Light Mode Glass Clarity:** Double refraction rim + tinted specular face gradient + layered shadows so VisionOS glass stays crisp on Alabaster (`jovix` light) as well as `frost`, `violet`, `obsidian`, and dark mode.
2. **Tiered `backdrop-filter` Budget:** Primary `.jv-pane`/nav/sheets use `14px` desktop / `8px` mobile blur; tinted `.jv-tile-*` & smoked `.jv-forest` cards use `10px` desktop-only blur (zero-blur frosted gradient fallback on mobile `< 1024px`); nested inner sub-cards use `backdrop-filter: none` everywhere.
3. **Nested Card & Chart-Plot Damping:** Outer pane dampens to `0.35x` when hovering an inner `sub` card, and to `0.25x` when scrubbing inside `data-jv-3d-damp="plot"` zones (`RealFinancialChart`, `RealFinancialLineChart`, `NeuralDataFlowCard`) so chart hit-testing stays pixel-accurate without double-tilt wobble.
4. **Width-Adaptive Tilt Normalization & `AdaptiveDashboardBlocks` Alignment:** `jovix-spatial-engine.ts` automatically scales tilt amplitude by element width (`clamp(480 / rect.width, 0.35, 1.0)`) so dynamically expanded `col-span-12` cards stay comfortable; all top-level `AdaptiveDashboardBlocks` (`InvalidDocumentDiagnosticCard`, `VerificationWarningBanner`, `DocumentSummaryModeView`, `LockedMetricsQuickActionPanel`) use the `wide` profile (gentle shell tilt + active input-focus tilt pause + lively inner `sub` cards & numbers).
5. **Touch / Mobile & Reduced Motion:** `@media (hover: none), (pointer: coarse)` disables hover tilt and delivers full VisionOS glass visuals + 3D tab entrances + crisp 3D press-in tactile feedback (`scale(0.975)` + inset bevel shift). `@media (prefers-reduced-motion: reduce)` preserves static 3D VisionOS glass beauty while disabling continuous motion, sweeps, and 3D tilt/entrance rotations.

### Left to the Builder
- Exact CSS hex/alpha calibration of `--jv-glass-*` and `--jv-num-shadow` tokens per palette/theme (must maintain WCAG AA text legibility across all 8 combinations).
- Exact easing numbers, stagger millisecond tuning (within the 0.52s–0.72s snappy target), and fine-tuning CSS `will-change` hints (apply `will-change: transform` ONLY on `:hover` / active animation, never permanently on 40+ idle cards, to protect VRAM!).
- Refactoring helper naming inside `jovix-spatial-engine.ts` and `jovix-ai-dashboard-primitives.tsx`.

---

## 6. Critical Risks, Failure Modes & Proportional Verification

### Critical Risks & Mandatory Mitigations
1. **Framer Motion `transform` Override Bug:** *Mitigation:* Enforce strict outer-entrance / inner-3D-hover DOM separation on every `Land`, `KpiTile`, and tab section; verify zero `[data-jv-3d]` node also receives Framer Motion `animate` transforms.
2. **GPU/VRAM Bloat on Low-End Laptops & Mobile:** *Mitigation:* Never apply permanent `will-change: transform` to idle cards; enforce Tier-B zero-blur rule on nested sub-cards; ensure rAF loop halts completely (`rafId = null`) when cursor leaves or rests.
3. **Scroll / Sticky-Tilt / Tooltip Clipping Glitches:** *Mitigation:* Clamp `--jnx`/`--jny` strictly to `[-1, 1]`; reset all active targets on root `pointerleave` & `window.blur`; ensure elevated tooltips inside `RealFinancialChart` and `RealFinancialLineChart` are not clipped when parent panes tilt (`overflow` carefully managed on `.jv-fx-clip` inner layer if needed, or generous chart plot padding).
4. **Hydration Mismatch (Next.js 16 SSR):** *Mitigation:* `useJovixSpatialEngine` attaches listeners strictly inside `useEffect` (never reads `window` or `matchMedia` during render).

### Proportional Verification Checklist (For Engineer & QA)
- **During implementation (1x fast check):** `npx tsc --noEmit` + `npx eslint components/ui/jovix-spatial-engine.ts components/ui/jovix-ai-dashboard-styles.ts components/ui/jovix-ai-dashboard-primitives.tsx components/ui/jovix-ai-dashboard.tsx components/dashboard/AdaptiveDashboardBlocks.tsx`
- **Final verification (1x build + visual/functional check):** `npm run build` (1x final) + interactive verification across all 5 tabs (`Overview`, `Financials`, `AI Insights`, `Data Sources`, `Settings`), all 4 palettes × light/dark, hover tilt & number/text/chart reactions, mobile viewport (`375px`), and `prefers-reduced-motion`.
