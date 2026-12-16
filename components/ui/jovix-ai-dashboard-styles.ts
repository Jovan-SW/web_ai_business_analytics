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
`;
