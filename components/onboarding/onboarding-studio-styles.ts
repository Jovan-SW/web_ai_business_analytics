/**
 * Scoped CSS typography, pointer spotlight, and active hover choreography
 * exclusively for the Jovix Onboarding experience (`/onboarding`).
 *
 * Uses CSS individual transform properties (`translate`, `scale`) so Framer Motion
 * animations never conflict with hover states.
 * Authentic to Jovix's Swiss editorial palette (Alabaster, Forest Teal, Sand, Amber, Charcoal).
 */

export const ONBOARDING_STUDIO_CSS = `
/* ── Canvas & Legible Editorial Font System ── */
.onb-canvas {
  position: relative;
  isolation: isolate;
  font-family: var(--font-onboarding-sans), "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: #141D1A;
  -webkit-font-smoothing: antialiased;
  background:
    radial-gradient(960px 440px at 6% -6%, rgba(19, 78, 74, 0.075), transparent 62%),
    radial-gradient(820px 400px at 94% 8%, rgba(217, 119, 6, 0.06), transparent 60%),
    #F7F5F0;
}

.onb-num {
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1, "cv02" 1;
}

/* ── Active Architectural Section Panel with 60fps Pointer Spotlight & Rim Gleam ── */
.onb-panel {
  position: relative;
  overflow: hidden;
  background: #FFFFFF;
  border: 1px solid rgba(20, 29, 26, 0.11);
  box-shadow:
    0 2px 4px rgba(20, 29, 26, 0.035),
    0 14px 32px -20px rgba(20, 29, 26, 0.14);
  transition:
    border-color 240ms cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 280ms cubic-bezier(0.16, 1, 0.3, 1),
    translate 260ms cubic-bezier(0.16, 1, 0.3, 1);
}

.onb-panel::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  opacity: 0;
  background: radial-gradient(
    520px circle at var(--ox, 50%) var(--oy, 20%),
    rgba(19, 78, 74, 0.085),
    rgba(217, 119, 6, 0.035) 45%,
    transparent 74%
  );
  transition: opacity 300ms cubic-bezier(0.16, 1, 0.3, 1);
}

.onb-panel::after {
  content: "";
  position: absolute;
  left: 20px;
  right: 20px;
  top: 0;
  height: 2.5px;
  border-radius: 999px;
  pointer-events: none;
  z-index: 2;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(19, 78, 74, 0.72) 30%,
    rgba(217, 119, 6, 0.62) 70%,
    transparent
  );
  transform: scaleX(0);
  transform-origin: center;
  opacity: 0;
  transition:
    transform 420ms cubic-bezier(0.16, 1, 0.3, 1),
    opacity 260ms ease;
}

.onb-panel:hover {
  border-color: rgba(19, 78, 74, 0.34);
  box-shadow:
    0 4px 10px rgba(19, 78, 74, 0.07),
    0 24px 44px -24px rgba(19, 78, 74, 0.24);
  translate: 0 -2px;
}

.onb-panel:hover::before,
.onb-panel:focus-within::before {
  opacity: 1;
}

.onb-panel:hover::after,
.onb-panel:focus-within::after {
  transform: scaleX(1);
  opacity: 1;
}

.onb-panel > * {
  position: relative;
  z-index: 1;
}

/* ── Kinetic Icon Badges inside Panels & Cards ── */
.onb-icon-box {
  position: relative;
  transition:
    transform 300ms cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 260ms ease,
    background-color 220ms ease,
    color 220ms ease;
}

.onb-panel:hover .onb-icon-box,
.onb-mode-card:hover .onb-icon-box,
.onb-tile:hover .onb-icon-box,
.onb-chapter-btn:hover .onb-icon-box {
  transform: scale(1.09) rotate(-3deg);
  box-shadow: 0 10px 20px -8px rgba(19, 78, 74, 0.38);
}

/* ── Interactive Mode Selector Cards ── */
.onb-mode-card {
  position: relative;
  overflow: hidden;
  transition:
    border-color 220ms cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 260ms cubic-bezier(0.16, 1, 0.3, 1),
    background-color 220ms ease,
    translate 240ms cubic-bezier(0.16, 1, 0.3, 1),
    scale 160ms ease;
}

.onb-mode-card::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    360px circle at var(--ox, 50%) var(--oy, 50%),
    rgba(19, 78, 74, 0.13),
    rgba(217, 119, 6, 0.045) 48%,
    transparent 74%
  );
  transition: opacity 260ms ease;
}

.onb-mode-card::after {
  content: "";
  position: absolute;
  top: -120%;
  left: -60%;
  width: 55%;
  height: 320%;
  pointer-events: none;
  background: linear-gradient(
    105deg,
    transparent 20%,
    rgba(255, 255, 255, 0.62) 50%,
    transparent 80%
  );
  transform: translateX(-140%) rotate(18deg);
  transition: transform 680ms cubic-bezier(0.16, 1, 0.3, 1);
}

.onb-mode-card:hover {
  translate: 0 -3px;
  border-color: rgba(19, 78, 74, 0.56);
  box-shadow:
    0 14px 30px -16px rgba(19, 78, 74, 0.32),
    0 0 0 1px rgba(19, 78, 74, 0.18);
}

.onb-mode-card:hover::before {
  opacity: 1;
}

.onb-mode-card:hover::after {
  transform: translateX(460%) rotate(18deg);
}

.onb-mode-card:active {
  scale: 0.986;
}

.onb-mode-card[data-active="true"] {
  border-color: #134E4A;
  background: linear-gradient(155deg, #FFFFFF 0%, #F1F8F6 100%);
  box-shadow:
    0 0 0 1.5px #134E4A,
    0 16px 32px -18px rgba(19, 78, 74, 0.36);
}

/* ── Chapter Navigator Interactive Cards ── */
.onb-chapter-btn {
  position: relative;
  overflow: hidden;
  transition:
    color 200ms ease,
    border-color 220ms ease,
    background-color 220ms ease,
    translate 220ms cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 240ms ease,
    scale 150ms ease;
}

.onb-chapter-btn::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    200px circle at var(--ox, 50%) var(--oy, 50%),
    rgba(19, 78, 74, 0.12),
    transparent 74%
  );
  transition: opacity 240ms ease;
}

.onb-chapter-btn:hover {
  translate: 0 -2.5px;
  border-color: rgba(19, 78, 74, 0.48);
  box-shadow: 0 12px 22px -14px rgba(19, 78, 74, 0.32);
}

.onb-chapter-btn:hover::before {
  opacity: 1;
}

.onb-chapter-btn:active {
  scale: 0.98;
}

/* ── Industry & Visual Option Tiles ── */
.onb-tile {
  position: relative;
  overflow: hidden;
  transition:
    border-color 220ms cubic-bezier(0.16, 1, 0.3, 1),
    background-color 220ms ease,
    color 200ms ease,
    box-shadow 260ms cubic-bezier(0.16, 1, 0.3, 1),
    translate 220ms cubic-bezier(0.16, 1, 0.3, 1),
    scale 150ms ease;
}

.onb-tile::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    200px circle at var(--ox, 50%) var(--oy, 50%),
    rgba(19, 78, 74, 0.12),
    transparent 72%
  );
  transition: opacity 240ms ease;
}

.onb-tile:hover {
  translate: 0 -2.5px;
  border-color: rgba(19, 78, 74, 0.54);
  box-shadow: 0 12px 24px -14px rgba(19, 78, 74, 0.32);
}

.onb-tile:hover::before {
  opacity: 1;
}

.onb-tile:active {
  scale: 0.98;
}

.onb-tile[data-selected="true"] {
  border-color: #134E4A;
  background: linear-gradient(145deg, #134E4A 0%, #0D3A37 100%);
  color: #FFFFFF;
  box-shadow:
    0 12px 24px -12px rgba(19, 78, 74, 0.54),
    inset 0 1px 0 rgba(255, 255, 255, 0.16);
}

.onb-tile[data-selected="true"]:hover {
  border-color: #0D3A37;
  box-shadow:
    0 16px 28px -12px rgba(19, 78, 74, 0.62),
    inset 0 1px 0 rgba(255, 255, 255, 0.22);
}

/* ── Tactile Option Chips & Segmented Controls ── */
.onb-chip {
  position: relative;
  overflow: hidden;
  transition:
    border-color 200ms ease,
    background-color 200ms ease,
    color 200ms ease,
    box-shadow 240ms cubic-bezier(0.16, 1, 0.3, 1),
    translate 200ms cubic-bezier(0.16, 1, 0.3, 1),
    scale 150ms ease;
}

.onb-chip:hover {
  translate: 0 -2px;
  border-color: rgba(19, 78, 74, 0.52);
  box-shadow: 0 8px 18px -10px rgba(19, 78, 74, 0.32);
}

.onb-chip:active {
  scale: 0.975;
}

.onb-chip[data-selected="true"] {
  border-color: #134E4A;
  background: linear-gradient(145deg, #134E4A 0%, #0F3F3C 100%);
  color: #FFFFFF;
  box-shadow: 0 8px 18px -10px rgba(19, 78, 74, 0.52);
}

/* ── Active Interactive Field Group (Label + Elevated Input Shell) ── */
.onb-field-group .onb-label {
  transition: color 200ms ease, transform 200ms ease;
}

.onb-field-group:hover .onb-label,
.onb-field-group:focus-within .onb-label {
  color: #134E4A;
}

.onb-field-box {
  position: relative;
  border-radius: 14px;
  background: #FFFFFF;
  border: 1.5px solid rgba(20, 29, 26, 0.16);
  transition:
    border-color 220ms ease,
    box-shadow 260ms cubic-bezier(0.16, 1, 0.3, 1),
    background-color 220ms ease,
    translate 200ms cubic-bezier(0.16, 1, 0.3, 1);
}

.onb-field-box::after {
  content: "";
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: -1.5px;
  height: 2.5px;
  border-radius: 999px;
  background: linear-gradient(90deg, #134E4A, #D97706);
  transform: scaleX(0);
  transform-origin: center;
  opacity: 0;
  pointer-events: none;
  transition:
    transform 300ms cubic-bezier(0.16, 1, 0.3, 1),
    opacity 220ms ease;
}

.onb-field-box[data-filled="true"] {
  border-color: rgba(19, 78, 74, 0.36);
  background: #FBFDFC;
}

.onb-field-box:hover {
  translate: 0 -1.5px;
  border-color: rgba(19, 78, 74, 0.54);
  background: #FFFFFF;
  box-shadow: 0 10px 22px -14px rgba(19, 78, 74, 0.32);
}

.onb-field-box:focus-within {
  translate: 0 -1.5px;
  border-color: #134E4A;
  background: #FFFFFF;
  box-shadow:
    0 0 0 4px rgba(19, 78, 74, 0.12),
    0 14px 28px -16px rgba(19, 78, 74, 0.32);
}

.onb-field-box:focus-within::after {
  transform: scaleX(1);
  opacity: 1;
}

.onb-field-box[data-invalid="true"] {
  border-color: #C2410C;
  background: rgba(194, 65, 12, 0.025);
}

.onb-field-box[data-invalid="true"]:focus-within {
  border-color: #C2410C;
  box-shadow: 0 0 0 4px rgba(194, 65, 12, 0.14);
}

.onb-field-box[data-invalid="true"]::after {
  background: #C2410C;
}

.onb-field-box:hover .onb-unit-tag,
.onb-field-box:focus-within .onb-unit-tag {
  color: #134E4A;
  background-color: rgba(19, 78, 74, 0.12);
}

/* ── Dynamic Interactive Row Cards (Periods & Sales Channels) ── */
.onb-row-card {
  position: relative;
  overflow: hidden;
  border: 1.5px solid rgba(20, 29, 26, 0.11);
  background: #FAF8F4;
  transition:
    border-color 220ms ease,
    background-color 220ms ease,
    box-shadow 260ms cubic-bezier(0.16, 1, 0.3, 1),
    translate 220ms cubic-bezier(0.16, 1, 0.3, 1);
}

.onb-row-card::before {
  content: "";
  position: absolute;
  left: 0;
  top: 10px;
  bottom: 10px;
  width: 3.5px;
  border-radius: 0 999px 999px 0;
  background: rgba(20, 29, 26, 0.16);
  transition:
    background-color 240ms ease,
    top 240ms cubic-bezier(0.16, 1, 0.3, 1),
    bottom 240ms cubic-bezier(0.16, 1, 0.3, 1);
}

.onb-row-card[data-filled="true"] {
  border-color: rgba(19, 78, 74, 0.28);
  background: #FFFFFF;
}

.onb-row-card[data-filled="true"]::before {
  background: #134E4A;
}

.onb-row-card:hover,
.onb-row-card:focus-within {
  translate: 0 -2px;
  background: #FFFFFF;
  border-color: rgba(19, 78, 74, 0.44);
  box-shadow: 0 14px 28px -18px rgba(19, 78, 74, 0.30);
}

.onb-row-card:hover::before,
.onb-row-card:focus-within::before {
  top: 6px;
  bottom: 6px;
  background: linear-gradient(180deg, #134E4A, #D97706);
}

/* ── Live Summary Strip & Metric Readout ── */
.onb-telemetry {
  transition:
    border-color 240ms ease,
    box-shadow 260ms ease,
    translate 220ms cubic-bezier(0.16, 1, 0.3, 1);
}

.onb-telemetry:hover {
  translate: 0 -2px;
  border-color: rgba(19, 78, 74, 0.40);
  box-shadow: 0 14px 26px -18px rgba(19, 78, 74, 0.28);
}

/* ── Primary & Secondary Action Buttons with Crystal Sheen ── */
.onb-btn-primary {
  position: relative;
  overflow: hidden;
  transition:
    background-color 200ms ease,
    box-shadow 260ms cubic-bezier(0.16, 1, 0.3, 1),
    translate 200ms cubic-bezier(0.16, 1, 0.3, 1),
    scale 150ms ease;
}

.onb-btn-primary::after {
  content: "";
  position: absolute;
  top: -80%;
  left: -45%;
  width: 42%;
  height: 260%;
  pointer-events: none;
  background: linear-gradient(
    105deg,
    transparent 15%,
    rgba(255, 255, 255, 0.34) 50%,
    transparent 85%
  );
  transform: translateX(-160%) rotate(18deg);
  transition: transform 640ms cubic-bezier(0.16, 1, 0.3, 1);
}

.onb-btn-primary:hover:not(:disabled) {
  translate: 0 -2.5px;
  box-shadow: 0 16px 30px -12px rgba(19, 78, 74, 0.58);
}

.onb-btn-primary:hover:not(:disabled)::after {
  transform: translateX(460%) rotate(18deg);
}

.onb-btn-primary:hover:not(:disabled) .onb-btn-arrow {
  transform: translateX(4px);
}

.onb-btn-primary:active:not(:disabled) {
  scale: 0.985;
}

.onb-btn-arrow {
  transition: transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
}

.onb-btn-ghost {
  transition:
    border-color 200ms ease,
    background-color 200ms ease,
    color 200ms ease,
    box-shadow 240ms ease,
    translate 200ms cubic-bezier(0.16, 1, 0.3, 1),
    scale 150ms ease;
}

.onb-btn-ghost:hover:not(:disabled) {
  translate: 0 -2px;
  border-color: rgba(19, 78, 74, 0.52);
  box-shadow: 0 10px 20px -14px rgba(19, 78, 74, 0.30);
}

.onb-btn-ghost:active:not(:disabled) {
  scale: 0.985;
}

/* ── Live Blueprint Preview Interactive Hover Tiles ── */
.onb-preview-tile {
  transition:
    translate 220ms cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 260ms cubic-bezier(0.16, 1, 0.3, 1),
    border-color 220ms ease;
}

.onb-preview-tile:hover {
  translate: 0 -2.5px;
  box-shadow: 0 14px 26px -14px rgba(19, 78, 74, 0.36);
}

/* ── Summary Stat Cards (Completed View) ── */
.onb-stat-card {
  transition:
    border-color 220ms ease,
    background-color 220ms ease,
    box-shadow 260ms ease,
    translate 220ms cubic-bezier(0.16, 1, 0.3, 1);
}

.onb-stat-card:hover {
  translate: 0 -2.5px;
  border-color: rgba(19, 78, 74, 0.38);
  background-color: #FFFFFF;
  box-shadow: 0 14px 26px -18px rgba(19, 78, 74, 0.30);
}

/* ── Touch & Coarse Pointer Safeguard (No Sticky Hover on Mobile) ── */
@media (hover: none), (pointer: coarse) {
  .onb-panel:hover,
  .onb-mode-card:hover,
  .onb-chapter-btn:hover,
  .onb-tile:hover,
  .onb-chip:hover,
  .onb-field-box:hover,
  .onb-row-card:hover,
  .onb-telemetry:hover,
  .onb-btn-primary:hover:not(:disabled),
  .onb-btn-ghost:hover:not(:disabled),
  .onb-preview-tile:hover,
  .onb-stat-card:hover {
    translate: 0 0;
  }

  .onb-panel:hover::before,
  .onb-mode-card:hover::before,
  .onb-chapter-btn:hover::before,
  .onb-tile:hover::before {
    opacity: 0;
  }

  .onb-panel:hover .onb-icon-box,
  .onb-mode-card:hover .onb-icon-box,
  .onb-tile:hover .onb-icon-box,
  .onb-chapter-btn:hover .onb-icon-box {
    transform: none;
  }
}

/* ── Reduced Motion Accessibility ── */
@media (prefers-reduced-motion: reduce) {
  .onb-panel,
  .onb-panel::before,
  .onb-panel::after,
  .onb-icon-box,
  .onb-mode-card,
  .onb-mode-card::before,
  .onb-mode-card::after,
  .onb-chapter-btn,
  .onb-chapter-btn::before,
  .onb-tile,
  .onb-tile::before,
  .onb-chip,
  .onb-field-group .onb-label,
  .onb-field-box,
  .onb-field-box::after,
  .onb-row-card,
  .onb-row-card::before,
  .onb-telemetry,
  .onb-btn-primary,
  .onb-btn-primary::after,
  .onb-btn-arrow,
  .onb-btn-ghost,
  .onb-preview-tile,
  .onb-stat-card {
    transition: none !important;
    animation: none !important;
  }
}
`;
