/**
 * Scoped design-system CSS for Jovix AI Dashboard (`.jv` root scope).
 * Adapts Corbel's refined glass-pane, floating dock, gliding lens, and solid-tile
 * architecture to Jovix's official Alabaster / Forest Teal / Sand / Amber palette
 * (default `jovix`), plus `mono`, `ocean`, and `sage` themes in light & dark modes.
 */
export const JOVIX_DASHBOARD_STYLE = `
.jv{
  --jv-bg:#F7F5F0;--jv-mesh-a:rgba(19,78,74,.14);--jv-mesh-b:rgba(217,119,6,.12);--jv-mesh-c:rgba(239,236,230,.95);
  --jv-glass:rgba(255,255,255,.72);--jv-glass-2:rgba(255,255,255,.84);--jv-glass-3:#FFFFFF;--jv-rim:rgba(24,34,30,.085);
  --jv-float:#FFFFFF;--jv-surface:#FFFFFF;--jv-surface-2:rgba(239,236,230,.58);
  --jv-well:rgba(24,34,30,.055);--jv-line:rgba(24,34,30,.09);--jv-line-2:rgba(24,34,30,.16);
  --jv-shadow:0 1px 0 rgba(255,255,255,.85) inset,0 22px 46px -28px rgba(24,34,30,.18);
  --jv-shadow-pop:0 24px 60px -18px rgba(24,34,30,.28),0 2px 6px rgba(24,34,30,.06);
  --jv-text:#18221E;--jv-muted:#4B5953;--jv-faint:#66756F;
  --jv-primary:#134E4A;--jv-primary-2:#2C7A74;--jv-primary-ink:#0F3F3C;--jv-primary-soft:#E6F0EE;
  --jv-pill:#134E4A;--jv-on-pill:#FFFFFF;--jv-dock:#141E1A;--jv-on-dock:#F7F5F0;
  --jv-tile-hero:#134E4A;--jv-tile-mint:#E6F0EE;--jv-tile-sand:#EFECE6;--jv-tile-amber:#FEF3C7;
  --jv-forest:#111B18;--jv-oc-1:#34D399;--jv-oc-2:#F59E0B;--jv-oc-3:#A7F3D0;--jv-sat:1;
  --jv-c1:#134E4A;--jv-c2:#5FA49E;--jv-c3:#D97706;--jv-c4:#C2410C;--jv-c5:#0F766E;
  --jv-hatch:rgba(19,78,74,.20);--jv-hatch-bg:rgba(19,78,74,.045);
  --jv-up:#134E4A;--jv-up-soft:#D7ECE7;--jv-down:#C2410C;--jv-down-soft:#FCE7DC;
  --jv-warn:#92400E;--jv-warn-soft:#FEF3C7;--jv-sea:#0F766E;--jv-sea-soft:#E6F0EE;
  color-scheme:light;color:var(--jv-text);background:var(--jv-bg);
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  font-size:14px;font-weight:500;line-height:1.45;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;
}
.jv[data-theme="dark"]{
  --jv-bg:#0B110F;--jv-mesh-a:rgba(19,78,74,.40);--jv-mesh-b:rgba(217,119,6,.16);--jv-mesh-c:rgba(20,56,48,.28);
  --jv-glass:rgba(255,255,255,.045);--jv-glass-2:rgba(255,255,255,.08);--jv-glass-3:#19231F;--jv-rim:rgba(255,255,255,.085);
  --jv-float:#141E1B;--jv-surface:#131C19;--jv-surface-2:rgba(255,255,255,.05);
  --jv-well:rgba(255,255,255,.07);--jv-line:rgba(255,255,255,.09);--jv-line-2:rgba(255,255,255,.17);
  --jv-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 24px 48px -30px rgba(0,0,0,.75);
  --jv-shadow-pop:0 24px 60px -18px rgba(0,0,0,.75),0 0 0 1px rgba(255,255,255,.09);
  --jv-text:#EEF2F0;--jv-muted:#A8B5AF;--jv-faint:#879690;
  --jv-primary:#5EEAD4;--jv-primary-2:#99F6E4;--jv-primary-ink:#99F6E4;--jv-primary-soft:rgba(94,234,212,.14);
  --jv-pill:#EEF2F0;--jv-on-pill:#0B110F;--jv-dock:rgba(255,255,255,.08);--jv-on-dock:#EEF2F0;
  --jv-tile-hero:#134E4A;--jv-tile-mint:#162925;--jv-tile-sand:#1D2421;--jv-tile-amber:#2A2215;
  --jv-forest:#0F1A17;--jv-oc-1:#5EEAD4;--jv-oc-2:#F59E0B;--jv-oc-3:#99F6E4;
  --jv-c1:#5EEAD4;--jv-c2:#2DD4BF;--jv-c3:#F59E0B;--jv-c4:#FB923C;--jv-c5:#34D399;
  --jv-hatch:rgba(94,234,212,.24);--jv-hatch-bg:rgba(94,234,212,.05);
  --jv-up:#5EEAD4;--jv-up-soft:rgba(94,234,212,.14);--jv-down:#FB923C;--jv-down-soft:rgba(251,146,60,.14);
  --jv-warn:#FBBF24;--jv-warn-soft:rgba(251,191,36,.14);--jv-sea:#5EEAD4;--jv-sea-soft:rgba(94,234,212,.14);
  color-scheme:dark;
}
.jv[data-palette="mono"]{
  --jv-bg:#EFEFED;--jv-mesh-a:#DFDFDC;--jv-mesh-b:#F7F7F5;--jv-mesh-c:#E6E6E3;
  --jv-primary:#141414;--jv-primary-2:#7A7A76;--jv-primary-ink:#141414;--jv-primary-soft:#E4E4E0;
  --jv-pill:#141414;--jv-on-pill:#F7F7F5;--jv-dock:#141414;--jv-on-dock:#F7F7F5;
  --jv-tile-hero:#141414;--jv-tile-mint:#FFFFFF;--jv-tile-sand:#E5E5E2;--jv-tile-amber:#D8D8D4;
  --jv-forest:#141414;--jv-oc-1:#FFFFFF;--jv-oc-2:#A3A39E;--jv-oc-3:#D4D4D0;
  --jv-c1:#141414;--jv-c2:#7A7A76;--jv-c3:#4A4A46;--jv-c4:#9E9E99;--jv-sat:0;
  --jv-hatch:rgba(20,20,20,.16);--jv-hatch-bg:rgba(20,20,20,.035);
}
.jv[data-palette="mono"][data-theme="dark"]{
  --jv-bg:#0B0B0B;--jv-mesh-a:rgba(255,255,255,.05);--jv-mesh-b:rgba(255,255,255,.025);--jv-mesh-c:rgba(255,255,255,.035);
  --jv-primary:#EDEDEB;--jv-primary-2:#8A8A86;--jv-primary-ink:#FFFFFF;--jv-primary-soft:rgba(255,255,255,.1);
  --jv-pill:#EDEDEB;--jv-on-pill:#111111;--jv-dock:rgba(255,255,255,.08);--jv-on-dock:#EDEDEB;
  --jv-tile-hero:#222222;--jv-tile-mint:#1B1B1B;--jv-tile-sand:#171717;--jv-tile-amber:#242422;
  --jv-forest:#171717;--jv-c1:#EDEDEB;--jv-c2:#8A8A86;--jv-c3:#B4B4AF;--jv-c4:#6C6C68;
  --jv-hatch:rgba(255,255,255,.20);--jv-hatch-bg:rgba(255,255,255,.04);
}
.jv[data-palette="ocean"]{
  --jv-bg:#E8EFF4;--jv-mesh-a:#B8D7F0;--jv-mesh-b:#BDE3E6;--jv-mesh-c:#D5E3F3;
  --jv-primary:#174B6E;--jv-primary-2:#4B8DB8;--jv-primary-ink:#133D5A;--jv-primary-soft:#D6E8F5;
  --jv-pill:#174B6E;--jv-on-pill:#FFFFFF;--jv-dock:#102534;--jv-on-dock:#F0F6FA;
  --jv-tile-hero:#174B6E;--jv-tile-mint:#D6EBF5;--jv-tile-sand:#E2ECF2;--jv-tile-amber:#FEF3C7;
  --jv-forest:#102D42;--jv-oc-1:#9FCBEF;--jv-oc-2:#5EEAD4;--jv-oc-3:#FBBF24;
  --jv-c1:#174B6E;--jv-c2:#5A9BC8;--jv-c3:#0F766E;--jv-c4:#D97706;
  --jv-hatch:rgba(23,75,110,.22);--jv-hatch-bg:rgba(23,75,110,.05);
}
.jv[data-palette="ocean"][data-theme="dark"]{
  --jv-bg:#0A1219;--jv-mesh-a:rgba(46,120,180,.32);--jv-mesh-b:rgba(40,160,170,.22);--jv-mesh-c:rgba(30,75,110,.25);
  --jv-primary:#7CC0EC;--jv-primary-2:#B2D9F5;--jv-primary-ink:#B2D9F5;--jv-primary-soft:rgba(124,192,236,.15);
  --jv-tile-hero:#164261;--jv-tile-mint:#132635;--jv-tile-sand:#16202A;--jv-tile-amber:#272216;
  --jv-forest:#0E2334;--jv-c1:#7CC0EC;--jv-c2:#5EEAD4;--jv-c3:#FBBF24;--jv-c4:#FB923C;
  --jv-hatch:rgba(124,192,236,.24);--jv-hatch-bg:rgba(124,192,236,.05);
}
.jv[data-palette="sage"]{
  --jv-bg:#ECF0E9;--jv-mesh-a:#CBE0C5;--jv-mesh-b:#E8E3C8;--jv-mesh-c:#C8E1D6;
  --jv-primary:#265B43;--jv-primary-2:#6CA489;--jv-primary-ink:#1E4A36;--jv-primary-soft:#DCECE3;
  --jv-pill:#265B43;--jv-on-pill:#FFFFFF;--jv-dock:#15221B;--jv-on-dock:#F1F5F0;
  --jv-tile-hero:#265B43;--jv-tile-mint:#DCECE3;--jv-tile-sand:#EAE7D6;--jv-tile-amber:#F7E9C4;
  --jv-forest:#163427;--jv-oc-1:#A7E1C4;--jv-oc-2:#F1DF94;--jv-oc-3:#FFFFFF;
  --jv-c1:#265B43;--jv-c2:#6CA489;--jv-c3:#B45309;--jv-c4:#C2410C;
  --jv-hatch:rgba(38,91,67,.22);--jv-hatch-bg:rgba(38,91,67,.05);
}
.jv[data-palette="sage"][data-theme="dark"]{
  --jv-bg:#0C130F;--jv-mesh-a:rgba(70,145,105,.28);--jv-mesh-b:rgba(195,175,85,.14);--jv-mesh-c:rgba(50,120,90,.2);
  --jv-primary:#8FD1AD;--jv-primary-2:#B9E3C8;--jv-primary-ink:#B9E3C8;--jv-primary-soft:rgba(143,209,173,.15);
  --jv-tile-hero:#1F4C37;--jv-tile-mint:#15271F;--jv-tile-sand:#1A231E;--jv-tile-amber:#272215;
  --jv-forest:#12291E;--jv-c1:#8FD1AD;--jv-c2:#6EE7B7;--jv-c3:#FBBF24;--jv-c4:#FB923C;
  --jv-hatch:rgba(143,209,173,.24);--jv-hatch-bg:rgba(143,209,173,.05);
}

@layer components{
.jv *,.jv *::before,.jv *::after{box-sizing:border-box}
.jv button{cursor:pointer}
.jv :focus-visible{outline:2px solid var(--jv-primary);outline-offset:2px}
.jv-muted{color:var(--jv-muted)}
.jv-faint{color:var(--jv-faint)}
.jv-pane{position:relative;min-width:0;border-radius:22px;background:var(--jv-glass);box-shadow:inset 0 0 0 1px var(--jv-rim),var(--jv-shadow);backdrop-filter:blur(12px)}
.jv-float{background:var(--jv-float);box-shadow:var(--jv-shadow-pop),inset 0 0 0 1px var(--jv-line)}
.jv-well{background:var(--jv-well)}
.jv-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:42px;padding:0 16px;border-radius:999px;background:var(--jv-glass-2);box-shadow:inset 0 0 0 1px var(--jv-line-2);font-weight:600;font-size:13.5px;white-space:nowrap;transition:background-color .2s,color .2s,transform .15s}
.jv-btn:hover{background:var(--jv-glass-3)}
.jv-btn:active{transform:scale(.98)}
.jv-btn-ink{background:var(--jv-pill);color:var(--jv-on-pill);box-shadow:none}
.jv-btn-ink:hover{background:color-mix(in srgb,var(--jv-pill) 86%,black)}
.jv-btn-ghost{background:transparent;box-shadow:none;color:var(--jv-muted)}
.jv-btn-ghost:hover{background:var(--jv-well);color:var(--jv-text)}
.jv-btn-sm{min-height:36px;padding:0 13px;font-size:12.5px}
.jv-input{width:100%;min-height:42px;padding:0 14px;border:0;border-radius:14px;background:var(--jv-glass-2);box-shadow:inset 0 0 0 1px var(--jv-line-2);color:var(--jv-text);font:inherit;transition:box-shadow .2s}
.jv-input::placeholder{color:var(--jv-faint)}
.jv-input:focus{outline:none;box-shadow:inset 0 0 0 1.5px var(--jv-primary)}
.jv-delta{display:inline-flex;align-items:center;gap:2px;height:21px;padding:0 8px 0 6px;border-radius:999px;background:var(--jv-up-soft);color:var(--jv-up);font-size:11px;font-weight:700}
.jv-delta.is-down{background:var(--jv-down-soft);color:var(--jv-down)}
.jv-delta.is-down svg{transform:rotate(180deg)}

/* Solid KPI tiles (Hero forest tile uses crisp white ink; light tiles use Charcoal ink; dark mode adapts automatically) */
.jv-tile{border-radius:22px;box-shadow:inset 0 0 0 1px var(--jv-line);color:var(--jv-text)}
.jv-tile-hero{
  background:var(--jv-tile-hero);
  --jv-text:#F7F5F0;--jv-muted:rgba(247,245,240,.80);--jv-faint:rgba(247,245,240,.68);
  --jv-well:rgba(255,255,255,.14);--jv-line:rgba(255,255,255,.14);--jv-line-2:rgba(255,255,255,.26);
  --jv-surface:var(--jv-tile-hero);--jv-up:#A7F3D0;--jv-up-soft:rgba(167,243,208,.18);
  --jv-down:#FDBA74;--jv-down-soft:rgba(253,186,116,.20);
  --jv-primary:#F7F5F0;--jv-primary-ink:#F7F5F0;--jv-c1:#F7F5F0;--jv-c2:rgba(247,245,240,.42);--jv-c3:#A7F3D0;
  color:var(--jv-text);
}
.jv-tile-mint{background:var(--jv-tile-mint)}
.jv-tile-sand{background:var(--jv-tile-sand)}
.jv-tile-amber{background:var(--jv-tile-amber)}
.jv:not([data-theme="dark"]) .jv-tile-mint,
.jv:not([data-theme="dark"]) .jv-tile-sand,
.jv:not([data-theme="dark"]) .jv-tile-amber{
  --jv-text:#18221E;--jv-muted:rgba(24,34,30,.74);--jv-faint:rgba(24,34,30,.64);
  --jv-well:rgba(24,34,30,.08);--jv-line:rgba(24,34,30,.10);--jv-line-2:rgba(24,34,30,.18);
  --jv-surface:rgba(255,255,255,.78);--jv-up:#134E4A;--jv-up-soft:rgba(255,255,255,.70);
  --jv-down:#C2410C;--jv-down-soft:rgba(255,255,255,.72);
  --jv-c1:#134E4A;--jv-c2:rgba(24,34,30,.28);--jv-c3:#134E4A;
}

.jv-forest{
  background:radial-gradient(120% 120% at 100% 0%,rgba(19,78,74,.55),transparent 58%),linear-gradient(155deg,var(--jv-forest),#0D1613);
  border-radius:22px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.10),var(--jv-shadow);
  --jv-text:#F7F5F0;--jv-muted:rgba(247,245,240,.78);--jv-faint:rgba(247,245,240,.62);
  --jv-well:rgba(255,255,255,.12);--jv-line:rgba(255,255,255,.12);--jv-line-2:rgba(255,255,255,.24);
  --jv-surface:#13201C;--jv-up:#6EE7B7;--jv-up-soft:rgba(110,231,183,.16);--jv-down:#FDBA74;--jv-down-soft:rgba(253,186,116,.16);
  --jv-primary:#5EEAD4;--jv-primary-ink:#5EEAD4;--jv-c1:var(--jv-oc-1);--jv-c2:var(--jv-oc-2);--jv-c4:var(--jv-oc-3);
  color:var(--jv-text);
}

.jv-hatch{background:repeating-linear-gradient(-45deg,var(--jv-hatch) 0 2px,transparent 2px 7px),var(--jv-hatch-bg)}
.jv-hatch-fc{border:1.5px dashed color-mix(in srgb,var(--jv-primary) 50%,transparent);background:repeating-linear-gradient(-45deg,color-mix(in srgb,var(--jv-hatch) 55%,transparent) 0 2px,transparent 2px 7px)}
.jv-lens{background:linear-gradient(180deg,var(--jv-primary-2),var(--jv-primary) 42%,var(--jv-primary-ink));box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
.jv-lens.is-fc{background:repeating-linear-gradient(-45deg,rgba(255,255,255,.28) 0 2px,transparent 2px 7px),linear-gradient(180deg,var(--jv-primary-2),var(--jv-primary))}
.jv-tip{background:var(--jv-dock);color:var(--jv-on-dock);box-shadow:var(--jv-shadow-pop)}
.jv[data-theme="dark"] .jv-tip{background:#EEF2F0;color:#0B110F}
.jv-tip .is-up{color:#6EE7B7}.jv-tip .is-down{color:#FDBA74}
.jv[data-theme="dark"] .jv-tip .is-up{color:#134E4A}.jv[data-theme="dark"] .jv-tip .is-down{color:#C2410C}

.jv-mesh i{position:absolute;border-radius:50%;filter:blur(72px);opacity:.9}
.jv-mesh i:nth-child(1){width:58vmax;height:58vmax;left:-18vmax;top:-22vmax;background:radial-gradient(closest-side,var(--jv-mesh-a),transparent);animation:jv-drift-a 26s ease-in-out infinite alternate}
.jv-mesh i:nth-child(2){width:64vmax;height:64vmax;right:-20vmax;bottom:-26vmax;background:radial-gradient(closest-side,var(--jv-mesh-b),transparent);animation:jv-drift-b 32s ease-in-out infinite alternate}
.jv-mesh i:nth-child(3){width:46vmax;height:46vmax;right:10vmax;top:-14vmax;background:radial-gradient(closest-side,var(--jv-mesh-c),transparent);animation:jv-drift-c 22s ease-in-out infinite alternate}
@keyframes jv-drift-a{to{transform:translate3d(6vmax,5vmax,0) scale(1.06)}}
@keyframes jv-drift-b{to{transform:translate3d(-6vmax,-4vmax,0) scale(1.08)}}
@keyframes jv-drift-c{to{transform:translate3d(-4vmax,6vmax,0) scale(.94)}}
.jv-ping::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:1.5px solid currentColor;opacity:0;animation:jv-ping 2.2s cubic-bezier(.2,.6,.3,1) infinite}
@keyframes jv-ping{0%{transform:scale(.4);opacity:.9}80%,100%{transform:scale(1.5);opacity:0}}

.jv-dock-btn{position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;opacity:.76;transition:opacity .2s,background-color .2s}
.jv-dock-btn:hover,.jv-dock-btn:focus-visible,.jv-dock-btn[aria-current="page"],.jv-dock-btn[aria-expanded="true"]{opacity:1;background:rgba(255,255,255,.14)}
.jv-dock-btn:focus-visible{outline-color:var(--jv-on-dock)}
.jv-dock-btn[aria-current="page"]::after{content:'';position:absolute;right:3px;top:50%;width:5px;height:5px;margin-top:-2.5px;border-radius:50%;background:#F59E0B}
.jv-tipr{position:absolute;left:calc(100% + 14px);top:50%;translate:0 -50%;padding:6px 10px;border-radius:10px;background:var(--jv-float);color:var(--jv-text);box-shadow:var(--jv-shadow-pop);font-size:12.5px;font-weight:600;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .18s}
.jv-dock-btn:hover .jv-tipr,.jv-dock-btn:focus-visible .jv-tipr{opacity:1}
@media (max-width:1023.98px){
  .jv-dock-btn[aria-current="page"]::after{right:auto;left:50%;top:auto;bottom:3px;margin:0 0 0 -2.5px}
  .jv-tipr{display:none}
}
.jv-scroll{scrollbar-width:thin;scrollbar-color:var(--jv-line-2) transparent}
.jv-noscroll{scrollbar-width:none}.jv-noscroll::-webkit-scrollbar{display:none}
.jv-row{transition:background-color .15s}
.jv-row:hover{background:var(--jv-surface-2)}
@media (prefers-reduced-motion:reduce){.jv-mesh i,.jv-ping::after{animation:none}}
}
::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}

/* ═══════════════════════════════════════════════════════════════════════════
   FROSTED GLASS SURFACE DESIGN SYSTEM (.jv[data-surface="glass"])
   Strictly scoped to [data-surface="glass"] — ZERO impact on Classic mode.
   Placed unlayered so Glass rules cleanly override Tailwind @layer utilities
   without !important hacks, preserving all classic utility spacing & sizing.
   ═══════════════════════════════════════════════════════════════════════════ */

/* ── 1. Light Default Palette (jovix — Alabaster / Forest Teal / Amber) ─── */
.jv[data-surface="glass"]{
  --jv-bg:#F4F1EA;
  --jv-mesh-a:rgba(19,78,74,.25);
  --jv-mesh-b:rgba(217,119,6,.21);
  --jv-mesh-c:rgba(44,122,116,.19);
  --jv-glass:rgba(255,255,255,.70);
  --jv-glass-2:rgba(255,255,255,.74);
  --jv-glass-3:rgba(255,255,255,.90);
  --jv-surface-2:rgba(255,255,255,.54);
  --jv-float:rgba(252,251,248,.84);
  --jv-rim:rgba(255,255,255,.74);
  --jv-line:rgba(19,44,38,.10);
  --jv-line-2:rgba(19,44,38,.17);
  --jv-well:rgba(19,54,48,.085);
  --jv-g-canvas:linear-gradient(145deg,#F8F6F1 0%,#EDE9E0 52%,#F3EFE7 100%);
  --jv-g-aura:radial-gradient(60% 48% at 18% 12%,rgba(19,78,74,.11),transparent 65%),radial-gradient(55% 45% at 86% 82%,rgba(217,119,6,.10),transparent 65%);
  --jv-g-pane-bg:linear-gradient(155deg,rgba(255,255,255,.78) 0%,rgba(255,255,255,.64) 54%,rgba(248,246,241,.72) 100%);
  --jv-g-topbar-bg:linear-gradient(180deg,rgba(255,255,255,.80) 0%,rgba(255,255,255,.66) 100%);
  --jv-g-card-bg:linear-gradient(155deg,rgba(255,255,255,.64) 0%,rgba(247,245,240,.48) 100%);
  --jv-g-float-bg:linear-gradient(160deg,rgba(255,255,255,.88) 0%,rgba(249,247,242,.80) 100%);
  --jv-g-sheen:rgba(255,255,255,.95);
  --jv-g-rim-in:rgba(255,255,255,.68);
  --jv-g-rim-out:rgba(19,44,38,.095);
  --jv-g-shadow:0 18px 40px -18px rgba(18,34,29,.17),0 4px 12px -4px rgba(18,34,29,.06);
  --jv-g-shadow-hover:0 24px 48px -16px rgba(18,34,29,.22),0 6px 16px -4px rgba(18,34,29,.08);
  --jv-g-shadow-pop:0 28px 64px -18px rgba(16,30,26,.28),0 6px 18px -4px rgba(16,30,26,.10);
  --jv-g-dock-bg:linear-gradient(160deg,rgba(25,52,45,.78) 0%,rgba(14,27,23,.74) 100%);
  --jv-g-dock-rim:rgba(255,255,255,.20);
  --jv-g-dock-sheen:rgba(255,255,255,.32);
  --jv-g-hero-bg:linear-gradient(148deg,rgba(23,94,88,.80) 0%,rgba(16,66,62,.74) 56%,rgba(12,52,49,.82) 100%);
  --jv-g-hero-rim:rgba(167,243,208,.34);
  --jv-g-hero-shadow:0 20px 42px -18px rgba(12,52,48,.42),0 6px 14px -4px rgba(12,52,48,.16);
  --jv-g-mint-bg:linear-gradient(150deg,rgba(232,245,242,.80) 0%,rgba(214,236,231,.68) 100%);
  --jv-g-sand-bg:linear-gradient(150deg,rgba(246,243,237,.82) 0%,rgba(235,230,220,.70) 100%);
  --jv-g-amber-bg:linear-gradient(150deg,rgba(254,246,215,.80) 0%,rgba(252,236,186,.68) 100%);
  --jv-g-forest-bg:radial-gradient(115% 110% at 100% 0%,rgba(34,128,118,.42),transparent 58%),linear-gradient(155deg,rgba(19,35,31,.80) 0%,rgba(11,21,18,.76) 100%);
  --jv-g-btn-bg:linear-gradient(180deg,rgba(255,255,255,.84) 0%,rgba(255,255,255,.64) 100%);
  --jv-g-btn-hover:linear-gradient(180deg,rgba(255,255,255,.95) 0%,rgba(250,248,244,.82) 100%);
  --jv-g-ink-bg:linear-gradient(180deg,rgba(26,98,92,.90) 0%,rgba(16,70,66,.86) 100%);
  --jv-g-ink-hover:linear-gradient(180deg,rgba(21,85,80,.96) 0%,rgba(12,57,53,.94) 100%);
  --jv-g-ink-shadow:inset 0 1px 0 rgba(255,255,255,.34),inset 0 0 0 1px rgba(255,255,255,.18),0 10px 24px -10px color-mix(in srgb,var(--jv-pill) 52%,transparent);
  --jv-g-ink-shadow-hover:inset 0 1px 0 rgba(255,255,255,.42),inset 0 0 0 1px rgba(255,255,255,.24),0 14px 28px -10px color-mix(in srgb,var(--jv-pill) 62%,transparent);
  --jv-g-input-bg:rgba(255,255,255,.60);
  --jv-g-input-focus:rgba(255,255,255,.86);
  --jv-g-input-shadow:inset 0 1px 2px rgba(18,34,29,.07),inset 0 0 0 1px rgba(19,44,38,.13),0 1px 0 rgba(255,255,255,.82);
  --jv-g-seg-track:rgba(255,255,255,.48);
  --jv-g-seg-shadow:inset 0 1px 2px rgba(18,34,29,.07),inset 0 0 0 1px rgba(19,44,38,.10),0 1px 0 rgba(255,255,255,.78);
  --jv-g-seg-thumb:linear-gradient(180deg,rgba(255,255,255,.94) 0%,rgba(249,248,245,.78) 100%);
  --jv-g-tabs-track:linear-gradient(180deg,rgba(255,255,255,.74) 0%,rgba(255,255,255,.58) 100%);
  --jv-g-tabs-active:linear-gradient(180deg,rgba(28,102,96,.92) 0%,rgba(15,67,63,.88) 100%);
  --jv-g-tab-badge-on:rgba(255,255,255,.24);
  --jv-g-tip-bg:linear-gradient(160deg,rgba(22,42,37,.84) 0%,rgba(13,25,21,.82) 100%);
  --jv-g-tip-rim:rgba(255,255,255,.18);
  --jv-g-tip-sheen:rgba(255,255,255,.26);
  --jv-g-row-hover:rgba(255,255,255,.56);
  --jv-g-well-shadow:inset 0 1px 2px rgba(18,34,29,.08),inset 0 0 0 1px rgba(255,255,255,.36);
  --jv-g-hatch-top:rgba(255,255,255,.36);
  --jv-g-gridline:rgba(19,44,38,.13);
  --jv-g-donut-core:linear-gradient(160deg,rgba(255,255,255,.82) 0%,rgba(248,246,241,.64) 100%);
  --jv-g-donut-drop:drop-shadow(0 8px 18px rgba(16,32,28,.14));
  --jv-g-backdrop:rgba(12,22,19,.34);
  background:var(--jv-g-canvas);
}

/* ── 2. Dark Default Palette (jovix — Smoked Emerald Obsidian Crystal) ──── */
.jv[data-surface="glass"][data-theme="dark"]{
  --jv-bg:#080E0C;
  --jv-mesh-a:rgba(24,118,108,.48);
  --jv-mesh-b:rgba(217,119,6,.23);
  --jv-mesh-c:rgba(16,88,80,.36);
  --jv-glass:rgba(20,32,28,.66);
  --jv-glass-2:rgba(28,44,39,.64);
  --jv-glass-3:rgba(40,60,54,.78);
  --jv-surface-2:rgba(255,255,255,.06);
  --jv-float:rgba(18,30,26,.84);
  --jv-rim:rgba(255,255,255,.14);
  --jv-line:rgba(255,255,255,.11);
  --jv-line-2:rgba(255,255,255,.20);
  --jv-well:rgba(255,255,255,.09);
  --jv-g-canvas:linear-gradient(145deg,#070D0B 0%,#0C1613 52%,#09110F 100%);
  --jv-g-aura:radial-gradient(60% 48% at 18% 12%,rgba(24,122,110,.20),transparent 65%),radial-gradient(55% 45% at 86% 82%,rgba(217,119,6,.12),transparent 65%);
  --jv-g-pane-bg:linear-gradient(155deg,rgba(28,44,39,.72) 0%,rgba(17,28,24,.64) 58%,rgba(20,33,29,.70) 100%);
  --jv-g-topbar-bg:linear-gradient(180deg,rgba(28,44,39,.76) 0%,rgba(18,29,26,.66) 100%);
  --jv-g-card-bg:linear-gradient(155deg,rgba(255,255,255,.085) 0%,rgba(255,255,255,.038) 100%);
  --jv-g-float-bg:linear-gradient(160deg,rgba(26,42,37,.86) 0%,rgba(16,27,23,.80) 100%);
  --jv-g-sheen:rgba(255,255,255,.22);
  --jv-g-rim-in:rgba(255,255,255,.12);
  --jv-g-rim-out:rgba(0,0,0,.44);
  --jv-g-shadow:0 22px 48px -20px rgba(0,0,0,.72),0 6px 16px -6px rgba(0,0,0,.36);
  --jv-g-shadow-hover:0 26px 56px -18px rgba(0,0,0,.78),0 8px 20px -6px rgba(0,0,0,.44);
  --jv-g-shadow-pop:0 30px 70px -18px rgba(0,0,0,.84),0 0 0 1px rgba(255,255,255,.14);
  --jv-g-dock-bg:linear-gradient(160deg,rgba(30,50,44,.72) 0%,rgba(14,24,21,.76) 100%);
  --jv-g-dock-rim:rgba(255,255,255,.16);
  --jv-g-dock-sheen:rgba(255,255,255,.26);
  --jv-g-hero-bg:linear-gradient(148deg,rgba(26,102,95,.74) 0%,rgba(16,66,62,.68) 60%,rgba(12,48,45,.76) 100%);
  --jv-g-hero-rim:rgba(94,234,212,.34);
  --jv-g-hero-shadow:0 24px 50px -18px rgba(0,0,0,.74),0 6px 16px -4px rgba(10,48,44,.34);
  --jv-g-mint-bg:linear-gradient(150deg,rgba(26,56,49,.72) 0%,rgba(18,39,34,.64) 100%);
  --jv-g-sand-bg:linear-gradient(150deg,rgba(36,46,42,.72) 0%,rgba(25,33,30,.64) 100%);
  --jv-g-amber-bg:linear-gradient(150deg,rgba(56,44,23,.74) 0%,rgba(39,31,17,.66) 100%);
  --jv-g-forest-bg:radial-gradient(115% 110% at 100% 0%,rgba(45,160,146,.28),transparent 58%),linear-gradient(155deg,rgba(20,36,31,.76) 0%,rgba(11,20,17,.74) 100%);
  --jv-g-btn-bg:linear-gradient(180deg,rgba(255,255,255,.14) 0%,rgba(255,255,255,.07) 100%);
  --jv-g-btn-hover:linear-gradient(180deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.12) 100%);
  --jv-g-ink-bg:linear-gradient(180deg,rgba(244,248,246,.92) 0%,rgba(220,232,227,.86) 100%);
  --jv-g-ink-hover:linear-gradient(180deg,rgba(255,255,255,.98) 0%,rgba(234,243,239,.92) 100%);
  --jv-g-ink-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 0 0 1px rgba(255,255,255,.65),0 10px 26px -10px rgba(0,0,0,.62);
  --jv-g-ink-shadow-hover:inset 0 1px 0 rgba(255,255,255,1),inset 0 0 0 1px rgba(255,255,255,.80),0 14px 30px -10px rgba(0,0,0,.72);
  --jv-g-input-bg:rgba(255,255,255,.065);
  --jv-g-input-focus:rgba(255,255,255,.115);
  --jv-g-input-shadow:inset 0 1px 2px rgba(0,0,0,.32),inset 0 0 0 1px rgba(255,255,255,.14),0 1px 0 rgba(255,255,255,.06);
  --jv-g-seg-track:rgba(255,255,255,.075);
  --jv-g-seg-shadow:inset 0 1px 2px rgba(0,0,0,.34),inset 0 0 0 1px rgba(255,255,255,.10),0 1px 0 rgba(255,255,255,.06);
  --jv-g-seg-thumb:linear-gradient(180deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.12) 100%);
  --jv-g-tabs-track:linear-gradient(180deg,rgba(28,44,39,.70) 0%,rgba(18,29,26,.60) 100%);
  --jv-g-tabs-active:linear-gradient(180deg,rgba(244,248,246,.94) 0%,rgba(222,233,228,.88) 100%);
  --jv-g-tab-badge-on:rgba(11,17,15,.16);
  --jv-g-tip-bg:linear-gradient(160deg,rgba(242,247,245,.92) 0%,rgba(225,235,231,.86) 100%);
  --jv-g-tip-rim:rgba(255,255,255,.72);
  --jv-g-tip-sheen:rgba(255,255,255,.95);
  --jv-g-row-hover:rgba(255,255,255,.075);
  --jv-g-well-shadow:inset 0 1px 2px rgba(0,0,0,.30),inset 0 0 0 1px rgba(255,255,255,.08);
  --jv-g-hatch-top:rgba(255,255,255,.11);
  --jv-g-gridline:rgba(255,255,255,.14);
  --jv-g-donut-core:linear-gradient(160deg,rgba(32,50,44,.78) 0%,rgba(18,30,26,.68) 100%);
  --jv-g-donut-drop:drop-shadow(0 8px 20px rgba(0,0,0,.46));
  --jv-g-backdrop:rgba(4,9,8,.56);
}

/* ── 3. Palette: Swiss Mono (Light & Dark) ──────────────────────────────── */
.jv[data-surface="glass"][data-palette="mono"]:not([data-theme="dark"]){
  --jv-bg:#ECECE9;
  --jv-mesh-a:rgba(110,110,105,.24);
  --jv-mesh-b:rgba(168,168,162,.26);
  --jv-mesh-c:rgba(135,135,130,.20);
  --jv-g-canvas:linear-gradient(145deg,#F3F3F1 0%,#E6E6E3 52%,#ECECE9 100%);
  --jv-g-aura:radial-gradient(60% 48% at 18% 12%,rgba(40,40,38,.08),transparent 65%),radial-gradient(55% 45% at 86% 82%,rgba(120,120,115,.09),transparent 65%);
  --jv-g-pane-bg:linear-gradient(155deg,rgba(255,255,255,.80) 0%,rgba(249,249,247,.66) 56%,rgba(244,244,241,.74) 100%);
  --jv-g-topbar-bg:linear-gradient(180deg,rgba(255,255,255,.82) 0%,rgba(248,248,246,.68) 100%);
  --jv-g-card-bg:linear-gradient(155deg,rgba(255,255,255,.64) 0%,rgba(242,242,239,.48) 100%);
  --jv-g-float-bg:linear-gradient(160deg,rgba(255,255,255,.88) 0%,rgba(246,246,244,.80) 100%);
  --jv-g-dock-bg:linear-gradient(160deg,rgba(32,32,32,.78) 0%,rgba(16,16,16,.76) 100%);
  --jv-g-hero-bg:linear-gradient(148deg,rgba(34,34,34,.82) 0%,rgba(20,20,20,.76) 58%,rgba(14,14,14,.84) 100%);
  --jv-g-hero-rim:rgba(255,255,255,.28);
  --jv-g-hero-shadow:0 20px 42px -18px rgba(0,0,0,.38),0 6px 14px -4px rgba(0,0,0,.16);
  --jv-g-mint-bg:linear-gradient(150deg,rgba(255,255,255,.84) 0%,rgba(244,244,242,.72) 100%);
  --jv-g-sand-bg:linear-gradient(150deg,rgba(237,237,234,.80) 0%,rgba(224,224,220,.68) 100%);
  --jv-g-amber-bg:linear-gradient(150deg,rgba(228,228,223,.80) 0%,rgba(213,213,207,.68) 100%);
  --jv-g-forest-bg:radial-gradient(115% 110% at 100% 0%,rgba(255,255,255,.14),transparent 58%),linear-gradient(155deg,rgba(28,28,28,.82) 0%,rgba(14,14,14,.78) 100%);
  --jv-g-ink-bg:linear-gradient(180deg,rgba(42,42,42,.92) 0%,rgba(18,18,18,.88) 100%);
  --jv-g-ink-hover:linear-gradient(180deg,rgba(28,28,28,.96) 0%,rgba(10,10,10,.94) 100%);
  --jv-g-tabs-active:linear-gradient(180deg,rgba(42,42,42,.92) 0%,rgba(18,18,18,.88) 100%);
  --jv-g-tip-bg:linear-gradient(160deg,rgba(32,32,32,.86) 0%,rgba(16,16,16,.84) 100%);
  --jv-g-donut-core:linear-gradient(160deg,rgba(255,255,255,.84) 0%,rgba(244,244,241,.66) 100%);
}
.jv[data-surface="glass"][data-palette="mono"][data-theme="dark"]{
  --jv-bg:#080808;
  --jv-mesh-a:rgba(255,255,255,.10);
  --jv-mesh-b:rgba(180,180,175,.075);
  --jv-mesh-c:rgba(255,255,255,.065);
  --jv-glass:rgba(24,24,24,.66);
  --jv-glass-2:rgba(34,34,34,.64);
  --jv-glass-3:rgba(46,46,46,.78);
  --jv-g-canvas:linear-gradient(145deg,#070707 0%,#111111 54%,#0A0A0A 100%);
  --jv-g-aura:radial-gradient(60% 48% at 18% 12%,rgba(255,255,255,.06),transparent 65%),radial-gradient(55% 45% at 86% 82%,rgba(190,190,185,.05),transparent 65%);
  --jv-g-pane-bg:linear-gradient(155deg,rgba(34,34,34,.72) 0%,rgba(20,20,20,.64) 58%,rgba(25,25,25,.70) 100%);
  --jv-g-topbar-bg:linear-gradient(180deg,rgba(34,34,34,.76) 0%,rgba(20,20,20,.66) 100%);
  --jv-g-float-bg:linear-gradient(160deg,rgba(32,32,32,.86) 0%,rgba(18,18,18,.80) 100%);
  --jv-g-dock-bg:linear-gradient(160deg,rgba(38,38,38,.74) 0%,rgba(18,18,18,.78) 100%);
  --jv-g-hero-bg:linear-gradient(148deg,rgba(54,54,54,.78) 0%,rgba(32,32,32,.72) 60%,rgba(22,22,22,.80) 100%);
  --jv-g-hero-rim:rgba(255,255,255,.26);
  --jv-g-mint-bg:linear-gradient(150deg,rgba(38,38,38,.72) 0%,rgba(26,26,26,.64) 100%);
  --jv-g-sand-bg:linear-gradient(150deg,rgba(31,31,31,.72) 0%,rgba(21,21,21,.64) 100%);
  --jv-g-amber-bg:linear-gradient(150deg,rgba(44,44,41,.74) 0%,rgba(31,31,29,.66) 100%);
  --jv-g-forest-bg:radial-gradient(115% 110% at 100% 0%,rgba(255,255,255,.11),transparent 58%),linear-gradient(155deg,rgba(28,28,28,.78) 0%,rgba(14,14,14,.74) 100%);
  --jv-g-tabs-track:linear-gradient(180deg,rgba(34,34,34,.70) 0%,rgba(20,20,20,.60) 100%);
  --jv-g-tabs-active:linear-gradient(180deg,rgba(246,246,244,.94) 0%,rgba(226,226,222,.88) 100%);
  --jv-g-ink-bg:linear-gradient(180deg,rgba(246,246,244,.94) 0%,rgba(226,226,222,.88) 100%);
  --jv-g-ink-hover:linear-gradient(180deg,rgba(255,255,255,.98) 0%,rgba(238,238,235,.94) 100%);
  --jv-g-tab-badge-on:rgba(17,17,17,.16);
  --jv-g-tip-bg:linear-gradient(160deg,rgba(246,246,244,.92) 0%,rgba(230,230,226,.86) 100%);
  --jv-g-donut-core:linear-gradient(160deg,rgba(38,38,38,.78) 0%,rgba(22,22,22,.68) 100%);
}

/* ── 4. Palette: Deep Ocean (Light & Dark) ──────────────────────────────── */
.jv[data-surface="glass"][data-palette="ocean"]:not([data-theme="dark"]){
  --jv-bg:#E5EEF4;
  --jv-mesh-a:rgba(68,152,214,.30);
  --jv-mesh-b:rgba(48,182,188,.24);
  --jv-mesh-c:rgba(120,176,224,.26);
  --jv-line:rgba(20,54,82,.10);
  --jv-line-2:rgba(20,54,82,.17);
  --jv-well:rgba(23,75,110,.085);
  --jv-g-canvas:linear-gradient(145deg,#ECF2F7 0%,#DFECF5 52%,#E6EFF6 100%);
  --jv-g-aura:radial-gradient(60% 48% at 18% 12%,rgba(23,75,110,.12),transparent 65%),radial-gradient(55% 45% at 86% 82%,rgba(15,118,110,.10),transparent 65%);
  --jv-g-pane-bg:linear-gradient(155deg,rgba(255,255,255,.78) 0%,rgba(246,251,255,.64) 55%,rgba(240,247,252,.72) 100%);
  --jv-g-topbar-bg:linear-gradient(180deg,rgba(255,255,255,.80) 0%,rgba(244,250,254,.66) 100%);
  --jv-g-card-bg:linear-gradient(155deg,rgba(255,255,255,.64) 0%,rgba(238,246,252,.48) 100%);
  --jv-g-float-bg:linear-gradient(160deg,rgba(255,255,255,.88) 0%,rgba(242,248,253,.80) 100%);
  --jv-g-rim-out:rgba(20,54,82,.10);
  --jv-g-dock-bg:linear-gradient(160deg,rgba(22,54,78,.78) 0%,rgba(13,33,49,.76) 100%);
  --jv-g-hero-bg:linear-gradient(148deg,rgba(28,92,134,.80) 0%,rgba(19,64,96,.75) 58%,rgba(15,51,78,.82) 100%);
  --jv-g-hero-rim:rgba(159,203,239,.36);
  --jv-g-hero-shadow:0 20px 42px -18px rgba(16,52,78,.42),0 6px 14px -4px rgba(16,52,78,.16);
  --jv-g-mint-bg:linear-gradient(150deg,rgba(222,241,250,.80) 0%,rgba(202,230,244,.68) 100%);
  --jv-g-sand-bg:linear-gradient(150deg,rgba(235,243,248,.82) 0%,rgba(220,232,240,.70) 100%);
  --jv-g-amber-bg:linear-gradient(150deg,rgba(254,246,215,.80) 0%,rgba(252,236,186,.68) 100%);
  --jv-g-forest-bg:radial-gradient(115% 110% at 100% 0%,rgba(56,148,204,.36),transparent 58%),linear-gradient(155deg,rgba(16,46,68,.82) 0%,rgba(10,29,44,.78) 100%);
  --jv-g-ink-bg:linear-gradient(180deg,rgba(32,98,142,.92) 0%,rgba(20,68,102,.88) 100%);
  --jv-g-ink-hover:linear-gradient(180deg,rgba(25,84,124,.96) 0%,rgba(15,54,84,.94) 100%);
  --jv-g-tabs-active:linear-gradient(180deg,rgba(32,98,142,.92) 0%,rgba(20,68,102,.88) 100%);
  --jv-g-tip-bg:linear-gradient(160deg,rgba(20,48,70,.85) 0%,rgba(12,30,44,.83) 100%);
  --jv-g-donut-core:linear-gradient(160deg,rgba(255,255,255,.84) 0%,rgba(240,247,252,.66) 100%);
}
.jv[data-surface="glass"][data-palette="ocean"][data-theme="dark"]{
  --jv-bg:#070E14;
  --jv-mesh-a:rgba(46,132,204,.44);
  --jv-mesh-b:rgba(38,174,186,.28);
  --jv-mesh-c:rgba(30,88,136,.34);
  --jv-glass:rgba(16,32,46,.66);
  --jv-glass-2:rgba(22,42,58,.64);
  --jv-glass-3:rgba(32,56,76,.78);
  --jv-g-canvas:linear-gradient(145deg,#070E14 0%,#0B1620 52%,#081119 100%);
  --jv-g-aura:radial-gradient(60% 48% at 18% 12%,rgba(46,132,204,.20),transparent 65%),radial-gradient(55% 45% at 86% 82%,rgba(38,174,186,.14),transparent 65%);
  --jv-g-pane-bg:linear-gradient(155deg,rgba(22,42,58,.72) 0%,rgba(13,26,38,.64) 58%,rgba(17,32,46,.70) 100%);
  --jv-g-topbar-bg:linear-gradient(180deg,rgba(22,42,58,.76) 0%,rgba(14,27,39,.66) 100%);
  --jv-g-float-bg:linear-gradient(160deg,rgba(20,40,56,.86) 0%,rgba(12,25,36,.80) 100%);
  --jv-g-dock-bg:linear-gradient(160deg,rgba(24,48,68,.74) 0%,rgba(12,24,36,.78) 100%);
  --jv-g-hero-bg:linear-gradient(148deg,rgba(28,86,126,.76) 0%,rgba(18,58,88,.70) 60%,rgba(14,44,68,.78) 100%);
  --jv-g-hero-rim:rgba(124,192,236,.36);
  --jv-g-mint-bg:linear-gradient(150deg,rgba(21,44,62,.72) 0%,rgba(15,32,46,.64) 100%);
  --jv-g-sand-bg:linear-gradient(150deg,rgba(24,38,50,.72) 0%,rgba(17,28,38,.64) 100%);
  --jv-g-amber-bg:linear-gradient(150deg,rgba(48,42,24,.74) 0%,rgba(34,30,17,.66) 100%);
  --jv-g-forest-bg:radial-gradient(115% 110% at 100% 0%,rgba(68,158,220,.28),transparent 58%),linear-gradient(155deg,rgba(16,39,58,.78) 0%,rgba(9,23,35,.76) 100%);
  --jv-g-tabs-track:linear-gradient(180deg,rgba(22,42,58,.70) 0%,rgba(14,27,39,.60) 100%);
  /* Ocean dark inherits --jv-on-pill:#FFFFFF, so keep active pill & CTA deep luminous sapphire glass */
  --jv-g-ink-bg:linear-gradient(180deg,rgba(34,106,154,.90) 0%,rgba(22,74,110,.88) 100%);
  --jv-g-ink-hover:linear-gradient(180deg,rgba(44,122,174,.96) 0%,rgba(28,86,126,.94) 100%);
  --jv-g-ink-shadow:inset 0 1px 0 rgba(255,255,255,.34),inset 0 0 0 1px rgba(159,203,239,.28),0 10px 26px -10px rgba(0,0,0,.64);
  --jv-g-ink-shadow-hover:inset 0 1px 0 rgba(255,255,255,.44),inset 0 0 0 1px rgba(159,203,239,.38),0 14px 30px -10px rgba(0,0,0,.74);
  --jv-g-tabs-active:linear-gradient(180deg,rgba(34,106,154,.92) 0%,rgba(22,74,110,.88) 100%);
  --jv-g-tab-badge-on:rgba(255,255,255,.22);
  --jv-g-donut-core:linear-gradient(160deg,rgba(24,46,64,.78) 0%,rgba(14,28,40,.68) 100%);
}

/* ── 5. Palette: Botanical Sage (Light & Dark) ──────────────────────────── */
.jv[data-surface="glass"][data-palette="sage"]:not([data-theme="dark"]){
  --jv-bg:#E9EEE6;
  --jv-mesh-a:rgba(112,168,126,.30);
  --jv-mesh-b:rgba(202,184,114,.24);
  --jv-mesh-c:rgba(116,178,154,.24);
  --jv-line:rgba(28,58,42,.10);
  --jv-line-2:rgba(28,58,42,.17);
  --jv-well:rgba(38,91,67,.085);
  --jv-g-canvas:linear-gradient(145deg,#EEF2EB 0%,#E4ECE0 52%,#ECF0E7 100%);
  --jv-g-aura:radial-gradient(60% 48% at 18% 12%,rgba(38,91,67,.11),transparent 65%),radial-gradient(55% 45% at 86% 82%,rgba(180,83,9,.08),transparent 65%);
  --jv-g-pane-bg:linear-gradient(155deg,rgba(255,255,255,.78) 0%,rgba(249,252,248,.64) 55%,rgba(244,248,242,.72) 100%);
  --jv-g-topbar-bg:linear-gradient(180deg,rgba(255,255,255,.80) 0%,rgba(247,250,245,.66) 100%);
  --jv-g-card-bg:linear-gradient(155deg,rgba(255,255,255,.64) 0%,rgba(242,247,240,.48) 100%);
  --jv-g-float-bg:linear-gradient(160deg,rgba(255,255,255,.88) 0%,rgba(246,249,244,.80) 100%);
  --jv-g-rim-out:rgba(28,58,42,.10);
  --jv-g-dock-bg:linear-gradient(160deg,rgba(27,48,36,.78) 0%,rgba(16,29,22,.76) 100%);
  --jv-g-hero-bg:linear-gradient(148deg,rgba(46,108,79,.80) 0%,rgba(34,82,60,.75) 58%,rgba(26,65,48,.82) 100%);
  --jv-g-hero-rim:rgba(167,225,196,.36);
  --jv-g-hero-shadow:0 20px 42px -18px rgba(24,62,45,.42),0 6px 14px -4px rgba(24,62,45,.16);
  --jv-g-mint-bg:linear-gradient(150deg,rgba(228,242,234,.80) 0%,rgba(210,232,220,.68) 100%);
  --jv-g-sand-bg:linear-gradient(150deg,rgba(240,238,223,.82) 0%,rgba(228,224,205,.70) 100%);
  --jv-g-amber-bg:linear-gradient(150deg,rgba(250,238,204,.80) 0%,rgba(242,225,178,.68) 100%);
  --jv-g-forest-bg:radial-gradient(115% 110% at 100% 0%,rgba(76,154,114,.36),transparent 58%),linear-gradient(155deg,rgba(24,54,40,.82) 0%,rgba(14,34,25,.78) 100%);
  --jv-g-ink-bg:linear-gradient(180deg,rgba(48,112,82,.92) 0%,rgba(34,84,62,.88) 100%);
  --jv-g-ink-hover:linear-gradient(180deg,rgba(40,98,71,.96) 0%,rgba(26,70,50,.94) 100%);
  --jv-g-tabs-active:linear-gradient(180deg,rgba(48,112,82,.92) 0%,rgba(34,84,62,.88) 100%);
  --jv-g-tip-bg:linear-gradient(160deg,rgba(26,48,36,.85) 0%,rgba(15,29,21,.83) 100%);
  --jv-g-donut-core:linear-gradient(160deg,rgba(255,255,255,.84) 0%,rgba(244,248,242,.66) 100%);
}
.jv[data-surface="glass"][data-palette="sage"][data-theme="dark"]{
  --jv-bg:#080E0B;
  --jv-mesh-a:rgba(74,162,116,.38);
  --jv-mesh-b:rgba(198,178,86,.20);
  --jv-mesh-c:rgba(54,134,98,.28);
  --jv-glass:rgba(18,32,25,.66);
  --jv-glass-2:rgba(24,42,32,.64);
  --jv-glass-3:rgba(34,56,44,.78);
  --jv-g-canvas:linear-gradient(145deg,#080E0B 0%,#0E1812 52%,#0A120E 100%);
  --jv-g-aura:radial-gradient(60% 48% at 18% 12%,rgba(74,162,116,.18),transparent 65%),radial-gradient(55% 45% at 86% 82%,rgba(198,178,86,.10),transparent 65%);
  --jv-g-pane-bg:linear-gradient(155deg,rgba(24,42,32,.72) 0%,rgba(15,27,21,.64) 58%,rgba(19,34,26,.70) 100%);
  --jv-g-topbar-bg:linear-gradient(180deg,rgba(24,42,32,.76) 0%,rgba(16,28,22,.66) 100%);
  --jv-g-float-bg:linear-gradient(160deg,rgba(22,40,30,.86) 0%,rgba(14,26,20,.80) 100%);
  --jv-g-dock-bg:linear-gradient(160deg,rgba(28,48,37,.74) 0%,rgba(14,26,20,.78) 100%);
  --jv-g-hero-bg:linear-gradient(148deg,rgba(38,92,67,.76) 0%,rgba(27,68,49,.70) 60%,rgba(20,52,38,.78) 100%);
  --jv-g-hero-rim:rgba(143,209,173,.36);
  --jv-g-mint-bg:linear-gradient(150deg,rgba(24,45,35,.72) 0%,rgba(17,33,25,.64) 100%);
  --jv-g-sand-bg:linear-gradient(150deg,rgba(30,41,35,.72) 0%,rgba(21,30,25,.64) 100%);
  --jv-g-amber-bg:linear-gradient(150deg,rgba(48,42,23,.74) 0%,rgba(34,30,17,.66) 100%);
  --jv-g-forest-bg:radial-gradient(115% 110% at 100% 0%,rgba(86,170,126,.26),transparent 58%),linear-gradient(155deg,rgba(20,44,33,.78) 0%,rgba(11,26,19,.76) 100%);
  --jv-g-tabs-track:linear-gradient(180deg,rgba(24,42,32,.70) 0%,rgba(16,28,22,.60) 100%);
  /* Sage dark inherits --jv-on-pill:#FFFFFF, so keep active pill & CTA deep luminous pine glass */
  --jv-g-ink-bg:linear-gradient(180deg,rgba(46,108,79,.90) 0%,rgba(32,80,58,.88) 100%);
  --jv-g-ink-hover:linear-gradient(180deg,rgba(54,124,91,.96) 0%,rgba(38,92,67,.94) 100%);
  --jv-g-ink-shadow:inset 0 1px 0 rgba(255,255,255,.34),inset 0 0 0 1px rgba(167,225,196,.28),0 10px 26px -10px rgba(0,0,0,.64);
  --jv-g-ink-shadow-hover:inset 0 1px 0 rgba(255,255,255,.44),inset 0 0 0 1px rgba(167,225,196,.38),0 14px 30px -10px rgba(0,0,0,.74);
  --jv-g-tabs-active:linear-gradient(180deg,rgba(46,108,79,.92) 0%,rgba(32,80,58,.88) 100%);
  --jv-g-tab-badge-on:rgba(255,255,255,.22);
  --jv-g-donut-core:linear-gradient(160deg,rgba(26,46,36,.78) 0%,rgba(15,28,21,.68) 100%);
}

/* ── 6. Ambient Backdrop Mesh Refraction ────────────────────────────────── */
.jv[data-surface="glass"] .jv-mesh::before{
  content:'';
  position:absolute;
  inset:0;
  background:var(--jv-g-aura);
  pointer-events:none;
}
.jv[data-surface="glass"] .jv-mesh i{
  filter:blur(80px);
  opacity:1;
}

/* ── 7. Navigation: Smoked Crystal Dock, Frosted Topbar, Tabs & Segmented ─ */
.jv[data-surface="glass"] .jv-dock-shell{
  background:var(--jv-g-dock-bg);
  -webkit-backdrop-filter:blur(24px) saturate(185%);
  backdrop-filter:blur(24px) saturate(185%);
  box-shadow:inset 0 1px 0 var(--jv-g-dock-sheen),inset 0 0 0 1px var(--jv-g-dock-rim),var(--jv-g-shadow-pop);
}
.jv[data-surface="glass"] .jv-dock-shell a[aria-label="Jovix AI home"]{
  background:rgba(255,255,255,.12);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 0 1px rgba(255,255,255,.14);
}
.jv[data-surface="glass"] .jv-dock-btn{
  transition:opacity .2s,background-color .2s,box-shadow .2s;
}
.jv[data-surface="glass"] .jv-dock-btn:hover,
.jv[data-surface="glass"] .jv-dock-btn:focus-visible,
.jv[data-surface="glass"] .jv-dock-btn[aria-current="page"],
.jv[data-surface="glass"] .jv-dock-btn[aria-expanded="true"]{
  opacity:1;
  background:rgba(255,255,255,.16);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 0 1px rgba(255,255,255,.15);
}
.jv[data-surface="glass"] .jv-dock-btn[aria-current="page"]::after{
  box-shadow:0 0 8px rgba(245,158,11,.75);
}
.jv[data-surface="glass"] .jv-dock-shell .jv-nav-badge{
  background:linear-gradient(180deg,rgba(245,158,11,.96) 0%,rgba(217,119,6,.92) 100%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.48),0 2px 8px rgba(217,119,6,.42);
}
.jv[data-surface="glass"] .jv-tipr{
  background:var(--jv-g-float-bg);
  color:var(--jv-text);
  -webkit-backdrop-filter:blur(20px) saturate(185%);
  backdrop-filter:blur(20px) saturate(185%);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),0 0 0 1px var(--jv-g-rim-out),var(--jv-g-shadow-pop);
}

.jv[data-surface="glass"] .jv-topbar{
  border-radius:22px;
  padding:12px 18px;
  background:var(--jv-g-topbar-bg);
  -webkit-backdrop-filter:blur(22px) saturate(180%);
  backdrop-filter:blur(22px) saturate(180%);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),0 0 0 1px var(--jv-g-rim-out),var(--jv-g-shadow);
}
@media (max-width:639.98px){
  .jv[data-surface="glass"] .jv-topbar{
    border-radius:18px;
    padding:10px 14px;
  }
}
.jv[data-surface="glass"] .jv-topbar a[aria-label="Jovix AI home"]{
  background:var(--jv-g-dock-bg);
  -webkit-backdrop-filter:blur(16px) saturate(180%);
  backdrop-filter:blur(16px) saturate(180%);
  box-shadow:inset 0 1px 0 var(--jv-g-dock-sheen),inset 0 0 0 1px var(--jv-g-dock-rim),0 8px 18px -8px rgba(14,28,24,.35);
}
.jv[data-surface="glass"] .jv-topbar button[aria-label="Open workspace settings"]{
  background:var(--jv-g-btn-bg);
  -webkit-backdrop-filter:blur(14px) saturate(170%);
  backdrop-filter:blur(14px) saturate(170%);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),0 0 0 1px var(--jv-g-rim-out),0 6px 16px -8px rgba(18,34,29,.18);
  transition:background .2s,box-shadow .2s,transform .15s;
}
.jv[data-surface="glass"] .jv-topbar button[aria-label="Open workspace settings"]:hover{
  background:var(--jv-g-btn-hover);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),0 0 0 1px var(--jv-g-rim-out),0 10px 22px -10px rgba(18,34,29,.24);
}
.jv[data-surface="glass"] .jv-topbar button[aria-label="Open workspace settings"]:active{
  transform:scale(.98);
}

.jv[data-surface="glass"] .jv-tabs-track{
  background:var(--jv-g-tabs-track);
  -webkit-backdrop-filter:blur(20px) saturate(175%);
  backdrop-filter:blur(20px) saturate(175%);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),0 0 0 1px var(--jv-g-rim-out),0 8px 22px -12px rgba(18,34,29,.16);
}
.jv[data-surface="glass"] .jv-tabs-pill{
  transition:color .2s,background-color .2s;
}
.jv[data-surface="glass"] .jv-tabs-pill:not([aria-current="page"]):hover{
  background:var(--jv-g-row-hover);
}
.jv[data-surface="glass"] .jv-tabs-active{
  background:var(--jv-g-tabs-active);
}
.jv[data-surface="glass"] .jv-tabs-track .jv-nav-badge,
.jv[data-surface="glass"] .jv-seg-track .jv-nav-badge{
  -webkit-backdrop-filter:blur(8px);
  backdrop-filter:blur(8px);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 0 1px var(--jv-line);
}
.jv[data-surface="glass"] .jv-tabs-active .jv-nav-badge{
  background:var(--jv-g-tab-badge-on);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.22);
}

.jv[data-surface="glass"] .jv-seg-track{
  background:var(--jv-g-seg-track);
  -webkit-backdrop-filter:blur(14px) saturate(160%);
  backdrop-filter:blur(14px) saturate(160%);
  box-shadow:var(--jv-g-seg-shadow);
}
.jv[data-surface="glass"] .jv-seg-thumb{
  background:var(--jv-g-seg-thumb);
  -webkit-backdrop-filter:blur(12px) saturate(170%);
  backdrop-filter:blur(12px) saturate(170%);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),0 4px 12px -4px rgba(18,34,29,.20);
}

/* ── 8. Cards, Panes, KPI Tiles, Forest Card, Nested Cards & Sheets ─────── */
.jv[data-surface="glass"] .jv-pane{
  background:var(--jv-g-pane-bg);
  -webkit-backdrop-filter:blur(22px) saturate(180%);
  backdrop-filter:blur(22px) saturate(180%);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),0 0 0 1px var(--jv-g-rim-out),var(--jv-g-shadow);
  transition:box-shadow .28s ease;
}

.jv[data-surface="glass"] .jv-tile{
  -webkit-backdrop-filter:blur(22px) saturate(185%);
  backdrop-filter:blur(22px) saturate(185%);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),0 0 0 1px var(--jv-g-rim-out),var(--jv-g-shadow);
  transition:box-shadow .28s ease;
}
.jv[data-surface="glass"] .jv-tile:hover{
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),0 0 0 1px var(--jv-g-rim-out),var(--jv-g-shadow-hover);
}
.jv[data-surface="glass"] .jv-tile-hero{
  background:var(--jv-g-hero-bg);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.38),inset 0 0 0 1px var(--jv-g-hero-rim),var(--jv-g-hero-shadow);
}
.jv[data-surface="glass"] .jv-tile-hero:hover{
  box-shadow:inset 0 1px 0 rgba(255,255,255,.48),inset 0 0 0 1px color-mix(in srgb,var(--jv-g-hero-rim) 72%,white),var(--jv-g-hero-shadow),var(--jv-g-shadow-hover);
}
.jv[data-surface="glass"] .jv-tile-mint{background:var(--jv-g-mint-bg)}
.jv[data-surface="glass"] .jv-tile-sand{background:var(--jv-g-sand-bg)}
.jv[data-surface="glass"] .jv-tile-amber{background:var(--jv-g-amber-bg)}
.jv[data-surface="glass"]:not([data-theme="dark"]) .jv-tile-mint,
.jv[data-surface="glass"]:not([data-theme="dark"]) .jv-tile-sand,
.jv[data-surface="glass"]:not([data-theme="dark"]) .jv-tile-amber{
  --jv-up-soft:rgba(255,255,255,.68);
  --jv-down-soft:rgba(255,255,255,.72);
  --jv-well:rgba(24,34,30,.095);
}

.jv[data-surface="glass"] .jv-forest{
  background:var(--jv-g-forest-bg);
  -webkit-backdrop-filter:blur(26px) saturate(185%);
  backdrop-filter:blur(26px) saturate(185%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.24),inset 0 0 0 1px rgba(255,255,255,.13),0 24px 52px -20px rgba(0,0,0,.56);
  --jv-surface:rgba(19,35,31,.88);
  --jv-well:rgba(255,255,255,.15);
}
.jv[data-surface="glass"][data-palette="mono"] .jv-forest{
  --jv-surface:rgba(24,24,24,.90);
}
.jv[data-surface="glass"][data-palette="ocean"] .jv-forest{
  --jv-surface:rgba(15,38,56,.90);
}
.jv[data-surface="glass"][data-palette="sage"] .jv-forest{
  --jv-surface:rgba(18,40,30,.90);
}

.jv[data-surface="glass"] .jv-surface-card{
  background:var(--jv-g-card-bg);
  -webkit-backdrop-filter:blur(12px) saturate(155%);
  backdrop-filter:blur(12px) saturate(155%);
  border-color:var(--jv-g-rim-out);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in);
}
/* Dark-glass interior sub-cards inside always-dark containers (.jv-forest / .jv-tile-hero) */
.jv[data-surface="glass"] .jv-forest .jv-surface-card,
.jv[data-surface="glass"] .jv-tile-hero .jv-surface-card{
  background:linear-gradient(155deg,rgba(255,255,255,.10) 0%,rgba(255,255,255,.045) 100%);
  border-color:rgba(255,255,255,.16);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.18),inset 0 0 0 1px rgba(255,255,255,.08);
}

/* Floating popovers & drawers stay higher-opacity than nested .jv-surface-card */
.jv[data-surface="glass"] .jv-float,
.jv[data-surface="glass"] .jv-float.jv-surface-card{
  background:var(--jv-g-float-bg);
  -webkit-backdrop-filter:blur(28px) saturate(190%);
  backdrop-filter:blur(28px) saturate(190%);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),var(--jv-g-shadow-pop);
}
.jv[data-surface="glass"] .jv-sheet-backdrop{
  background:var(--jv-g-backdrop);
  -webkit-backdrop-filter:blur(10px) saturate(140%);
  backdrop-filter:blur(10px) saturate(140%);
}
.jv[data-surface="glass"] .jv-sheet-panel{
  background:var(--jv-g-float-bg);
  -webkit-backdrop-filter:blur(30px) saturate(190%);
  backdrop-filter:blur(30px) saturate(190%);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 1px 0 0 var(--jv-g-rim-in),inset 0 0 0 1px var(--jv-g-rim-in),var(--jv-g-shadow-pop);
}

.jv[data-surface="glass"] .jv-row{
  transition:background-color .16s ease,box-shadow .16s ease;
}
.jv[data-surface="glass"] .jv-row:hover{
  background:var(--jv-g-row-hover);
}

/* ── 9. Buttons, Inputs, Pills & Settings Pickers ───────────────────────── */
.jv[data-surface="glass"] .jv-btn{
  background:var(--jv-g-btn-bg);
  -webkit-backdrop-filter:blur(14px) saturate(170%);
  backdrop-filter:blur(14px) saturate(170%);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),0 0 0 1px var(--jv-g-rim-out),0 6px 16px -8px rgba(18,34,29,.20);
  transition:background .2s,color .2s,box-shadow .2s,transform .15s;
}
.jv[data-surface="glass"] .jv-btn:hover{
  background:var(--jv-g-btn-hover);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),0 0 0 1px var(--jv-g-rim-out),0 10px 22px -10px rgba(18,34,29,.26);
}
.jv[data-surface="glass"] .jv-btn:active{
  transform:scale(.98);
}

.jv[data-surface="glass"] .jv-btn-ink{
  background:var(--jv-g-ink-bg);
  color:var(--jv-on-pill);
  -webkit-backdrop-filter:blur(14px) saturate(180%);
  backdrop-filter:blur(14px) saturate(180%);
  box-shadow:var(--jv-g-ink-shadow);
}
.jv[data-surface="glass"] .jv-btn-ink:hover{
  background:var(--jv-g-ink-hover);
  box-shadow:var(--jv-g-ink-shadow-hover);
}

.jv[data-surface="glass"] .jv-btn-ghost{
  background:transparent;
  -webkit-backdrop-filter:none;
  backdrop-filter:none;
  box-shadow:none;
  color:var(--jv-muted);
}
.jv[data-surface="glass"] .jv-btn-ghost:hover{
  background:var(--jv-g-row-hover);
  -webkit-backdrop-filter:blur(10px) saturate(160%);
  backdrop-filter:blur(10px) saturate(160%);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in);
  color:var(--jv-text);
}

.jv[data-surface="glass"] .jv-input{
  background:var(--jv-g-input-bg);
  -webkit-backdrop-filter:blur(12px) saturate(155%);
  backdrop-filter:blur(12px) saturate(155%);
  box-shadow:var(--jv-g-input-shadow);
  transition:background-color .2s,box-shadow .2s;
}
.jv[data-surface="glass"] .jv-input:focus{
  outline:none;
  background:var(--jv-g-input-focus);
  box-shadow:inset 0 0 0 1.5px var(--jv-primary),0 0 0 4px color-mix(in srgb,var(--jv-primary) 16%,transparent);
}

.jv[data-surface="glass"] .jv-delta{
  -webkit-backdrop-filter:blur(10px) saturate(160%);
  backdrop-filter:blur(10px) saturate(160%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.46),inset 0 0 0 1px color-mix(in srgb,currentColor 22%,transparent);
}
.jv[data-surface="glass"][data-theme="dark"] .jv-delta,
.jv[data-surface="glass"] .jv-forest .jv-delta,
.jv[data-surface="glass"] .jv-tile-hero .jv-delta{
  box-shadow:inset 0 1px 0 rgba(255,255,255,.20),inset 0 0 0 1px color-mix(in srgb,currentColor 26%,transparent);
}

/* Settings SurfacePicker radio cards */
.jv[data-surface="glass"] [role="radiogroup"] [role="radio"]{
  -webkit-backdrop-filter:blur(14px) saturate(165%);
  backdrop-filter:blur(14px) saturate(165%);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),0 6px 16px -10px rgba(18,34,29,.18);
}
.jv[data-surface="glass"] [role="radiogroup"] [role="radio"]:not([aria-checked="true"]):hover{
  background:var(--jv-g-btn-hover);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),0 10px 22px -10px rgba(18,34,29,.22);
}
.jv[data-surface="glass"] [role="radiogroup"] [role="radio"][aria-checked="true"]{
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),0 0 0 1px var(--jv-primary),0 12px 24px -12px color-mix(in srgb,var(--jv-primary) 34%,transparent);
}

/* ── 10. Charts & Data Visualizations ───────────────────────────────────── */
/* Mini-chart tracks & recessed glass wells (seg-track overrides after) */
.jv[data-surface="glass"] .jv-well:not(.jv-seg-track){
  box-shadow:var(--jv-g-well-shadow);
}
.jv[data-surface="glass"] .jv-tile-hero .jv-well,
.jv[data-surface="glass"] .jv-forest .jv-well{
  box-shadow:inset 0 1px 2px rgba(0,0,0,.24),inset 0 0 0 1px rgba(255,255,255,.16);
}

/* RealFinancialChart */
.jv[data-surface="glass"] .jv-chart-wrap .jv-hatch{
  background:repeating-linear-gradient(-45deg,var(--jv-hatch) 0 2px,transparent 2px 7px),linear-gradient(180deg,var(--jv-g-hatch-top),var(--jv-hatch-bg));
  -webkit-backdrop-filter:blur(6px) saturate(140%);
  backdrop-filter:blur(6px) saturate(140%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.46),inset 0 0 0 1px color-mix(in srgb,var(--jv-primary) 20%,rgba(255,255,255,.28));
}
.jv[data-surface="glass"][data-theme="dark"] .jv-chart-wrap .jv-hatch{
  box-shadow:inset 0 1px 0 rgba(255,255,255,.18),inset 0 0 0 1px color-mix(in srgb,var(--jv-primary) 24%,rgba(255,255,255,.10));
}
.jv[data-surface="glass"] .jv-chart-wrap .jv-hatch-fc{
  -webkit-backdrop-filter:blur(6px);
  backdrop-filter:blur(6px);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.32);
}
.jv[data-surface="glass"] .jv-chart-wrap .jv-lens{
  background:linear-gradient(180deg,color-mix(in srgb,var(--jv-primary-2) 84%,white) 0%,color-mix(in srgb,var(--jv-primary) 88%,transparent) 44%,color-mix(in srgb,var(--jv-primary-ink) 92%,transparent) 100%);
  -webkit-backdrop-filter:blur(8px) saturate(165%);
  backdrop-filter:blur(8px) saturate(165%);
  box-shadow:inset 0 1.5px 0 rgba(255,255,255,.62),inset 1px 0 0 rgba(255,255,255,.24),inset -1px 0 0 rgba(255,255,255,.12),0 10px 26px -8px color-mix(in srgb,var(--jv-primary) 48%,transparent);
}
.jv[data-surface="glass"][data-theme="dark"] .jv-chart-wrap .jv-lens{
  background:linear-gradient(180deg,color-mix(in srgb,var(--jv-primary) 88%,transparent) 0%,color-mix(in srgb,var(--jv-primary) 72%,rgba(12,24,20,.9)) 52%,color-mix(in srgb,var(--jv-primary-ink) 64%,rgba(8,16,14,.92)) 100%);
  box-shadow:inset 0 1.5px 0 rgba(255,255,255,.46),inset 1px 0 0 rgba(255,255,255,.20),inset -1px 0 0 rgba(255,255,255,.10),0 12px 28px -8px color-mix(in srgb,var(--jv-primary) 42%,transparent);
}
.jv[data-surface="glass"] .jv-chart-wrap .jv-lens.is-fc{
  background:repeating-linear-gradient(-45deg,rgba(255,255,255,.30) 0 2px,transparent 2px 7px),linear-gradient(180deg,color-mix(in srgb,var(--jv-primary-2) 84%,white),color-mix(in srgb,var(--jv-primary) 88%,transparent));
}
.jv[data-surface="glass"] .jv-chart-wrap i.border-t{
  border-color:var(--jv-g-gridline);
}
.jv[data-surface="glass"] .jv-chart-wrap [class*="border-dashed"]>span[class*="jv-warn"]{
  -webkit-backdrop-filter:blur(10px) saturate(160%);
  backdrop-filter:blur(10px) saturate(160%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.42),inset 0 0 0 1px color-mix(in srgb,var(--jv-warn) 26%,transparent);
}

/* Frosted Chart Riding Tooltip & Live Toast */
.jv[data-surface="glass"] .jv-tip{
  background:var(--jv-g-tip-bg);
  -webkit-backdrop-filter:blur(22px) saturate(185%);
  backdrop-filter:blur(22px) saturate(185%);
  box-shadow:inset 0 1px 0 var(--jv-g-tip-sheen),inset 0 0 0 1px var(--jv-g-tip-rim),var(--jv-g-shadow-pop);
}

/* PerformanceGauge */
.jv[data-surface="glass"] .jv-gauge-wrap svg[role="img"] path:first-of-type{
  stroke:var(--jv-well);
}
.jv[data-surface="glass"] .jv-gauge-wrap svg[role="img"] path:nth-of-type(2){
  filter:drop-shadow(0 0 10px color-mix(in srgb,var(--jv-primary) 45%,transparent));
}
.jv[data-surface="glass"] .jv-gauge-wrap svg[role="img"] circle{
  filter:drop-shadow(0 3px 8px rgba(0,0,0,.46));
}
.jv[data-surface="glass"] .jv-gauge-wrap svg[role="img"] g{
  filter:drop-shadow(0 0 3px color-mix(in srgb,var(--jv-primary) 36%,transparent));
}

/* AllocationDonut */
.jv[data-surface="glass"] .jv-donut-wrap svg[role="img"]{
  filter:var(--jv-g-donut-drop);
}
.jv[data-surface="glass"] .jv-donut-wrap svg[role="img"]+div{
  isolation:isolate;
}
.jv[data-surface="glass"] .jv-donut-wrap svg[role="img"]+div::before{
  content:'';
  position:absolute;
  inset:20%;
  border-radius:999px;
  background:var(--jv-g-donut-core);
  -webkit-backdrop-filter:blur(14px) saturate(170%);
  backdrop-filter:blur(14px) saturate(170%);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in),0 6px 16px -8px rgba(18,34,29,.16);
  z-index:-1;
}
.jv[data-surface="glass"] .jv-donut-wrap ul button:hover{
  background:var(--jv-g-row-hover);
  box-shadow:inset 0 1px 0 var(--jv-g-sheen),inset 0 0 0 1px var(--jv-g-rim-in);
}

/* ── 11. Reduced Motion Respect ─────────────────────────────────────────── */
@media (prefers-reduced-motion:reduce){
  .jv[data-surface="glass"] .jv-pane,
  .jv[data-surface="glass"] .jv-tile,
  .jv[data-surface="glass"] .jv-btn,
  .jv[data-surface="glass"] .jv-input,
  .jv[data-surface="glass"] .jv-dock-btn,
  .jv[data-surface="glass"] .jv-tabs-pill,
  .jv[data-surface="glass"] .jv-row,
  .jv[data-surface="glass"] .jv-topbar button[aria-label="Open workspace settings"]{
    transition-duration:.01ms;
  }
}
`;
