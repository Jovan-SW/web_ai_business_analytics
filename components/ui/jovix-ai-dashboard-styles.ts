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
  --jv-spot-a:rgba(19,78,74,.165);--jv-spot-b:rgba(217,119,6,.125);--jv-rim-glow:rgba(19,78,74,.52);
  --jv-hover-shadow:0 22px 46px -16px rgba(19,78,74,.28),0 6px 18px -6px rgba(217,119,6,.16);
  --jv-liquid-tab-hover:#1E6F68;--jv-liquid-tab-sheen:rgba(167,243,208,.50);
  --jv-liquid-dock-active:#1E6F68;--jv-liquid-dock-hover:#2FA093;--jv-liquid-dock-glow:rgba(52,211,153,.52);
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
  --jv-spot-a:rgba(94,234,212,.185);--jv-spot-b:rgba(245,158,11,.135);--jv-rim-glow:rgba(94,234,212,.58);
  --jv-hover-shadow:0 26px 54px -18px rgba(0,0,0,.85),0 0 28px -8px rgba(94,234,212,.30);
  --jv-liquid-tab-hover:#B8F7E8;--jv-liquid-tab-sheen:rgba(255,255,255,.72);
  --jv-liquid-dock-active:#1B7A72;--jv-liquid-dock-hover:#34D399;--jv-liquid-dock-glow:rgba(94,234,212,.55);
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
  --jv-spot-a:rgba(20,20,20,.115);--jv-spot-b:rgba(122,122,118,.13);--jv-rim-glow:rgba(20,20,20,.46);
  --jv-hover-shadow:0 22px 46px -16px rgba(20,20,20,.26),0 6px 16px -6px rgba(20,20,20,.14);
  --jv-liquid-tab-hover:#333330;--jv-liquid-tab-sheen:rgba(255,255,255,.42);
  --jv-liquid-dock-active:#3B3B38;--jv-liquid-dock-hover:#62625D;--jv-liquid-dock-glow:rgba(255,255,255,.38);
}
.jv[data-palette="mono"][data-theme="dark"]{
  --jv-bg:#0B0B0B;--jv-mesh-a:rgba(255,255,255,.05);--jv-mesh-b:rgba(255,255,255,.025);--jv-mesh-c:rgba(255,255,255,.035);
  --jv-primary:#EDEDEB;--jv-primary-2:#8A8A86;--jv-primary-ink:#FFFFFF;--jv-primary-soft:rgba(255,255,255,.1);
  --jv-pill:#EDEDEB;--jv-on-pill:#111111;--jv-dock:rgba(255,255,255,.08);--jv-on-dock:#EDEDEB;
  --jv-tile-hero:#222222;--jv-tile-mint:#1B1B1B;--jv-tile-sand:#171717;--jv-tile-amber:#242422;
  --jv-forest:#171717;--jv-c1:#EDEDEB;--jv-c2:#8A8A86;--jv-c3:#B4B4AF;--jv-c4:#6C6C68;
  --jv-hatch:rgba(255,255,255,.20);--jv-hatch-bg:rgba(255,255,255,.04);
  --jv-spot-a:rgba(255,255,255,.14);--jv-spot-b:rgba(180,180,175,.11);--jv-rim-glow:rgba(255,255,255,.46);
  --jv-hover-shadow:0 26px 52px -18px rgba(0,0,0,.86),0 0 26px -8px rgba(255,255,255,.24);
  --jv-liquid-tab-hover:#D4D4CE;--jv-liquid-tab-sheen:rgba(255,255,255,.78);
  --jv-liquid-dock-active:#4A4A46;--jv-liquid-dock-hover:#7A7A74;--jv-liquid-dock-glow:rgba(255,255,255,.40);
}
.jv[data-palette="ocean"]{
  --jv-bg:#E8EFF4;--jv-mesh-a:#B8D7F0;--jv-mesh-b:#BDE3E6;--jv-mesh-c:#D5E3F3;
  --jv-primary:#174B6E;--jv-primary-2:#4B8DB8;--jv-primary-ink:#133D5A;--jv-primary-soft:#D6E8F5;
  --jv-pill:#174B6E;--jv-on-pill:#FFFFFF;--jv-dock:#102534;--jv-on-dock:#F0F6FA;
  --jv-tile-hero:#174B6E;--jv-tile-mint:#D6EBF5;--jv-tile-sand:#E2ECF2;--jv-tile-amber:#FEF3C7;
  --jv-forest:#102D42;--jv-oc-1:#9FCBEF;--jv-oc-2:#5EEAD4;--jv-oc-3:#FBBF24;
  --jv-c1:#174B6E;--jv-c2:#5A9BC8;--jv-c3:#0F766E;--jv-c4:#D97706;
  --jv-hatch:rgba(23,75,110,.22);--jv-hatch-bg:rgba(23,75,110,.05);
  --jv-spot-a:rgba(23,75,110,.165);--jv-spot-b:rgba(15,118,110,.125);--jv-rim-glow:rgba(23,75,110,.55);
  --jv-hover-shadow:0 22px 46px -16px rgba(23,75,110,.30),0 6px 18px -6px rgba(75,141,184,.22);
  --jv-liquid-tab-hover:#246B9A;--jv-liquid-tab-sheen:rgba(178,217,245,.55);
  --jv-liquid-dock-active:#1F618D;--jv-liquid-dock-hover:#3B98D4;--jv-liquid-dock-glow:rgba(124,192,236,.55);
}
.jv[data-palette="ocean"][data-theme="dark"]{
  --jv-bg:#0A1219;--jv-mesh-a:rgba(46,120,180,.32);--jv-mesh-b:rgba(40,160,170,.22);--jv-mesh-c:rgba(30,75,110,.25);
  --jv-primary:#7CC0EC;--jv-primary-2:#B2D9F5;--jv-primary-ink:#B2D9F5;--jv-primary-soft:rgba(124,192,236,.15);
  --jv-tile-hero:#164261;--jv-tile-mint:#132635;--jv-tile-sand:#16202A;--jv-tile-amber:#272216;
  --jv-forest:#0E2334;--jv-c1:#7CC0EC;--jv-c2:#5EEAD4;--jv-c3:#FBBF24;--jv-c4:#FB923C;
  --jv-hatch:rgba(124,192,236,.24);--jv-hatch-bg:rgba(124,192,236,.05);
  --jv-spot-a:rgba(124,192,236,.185);--jv-spot-b:rgba(94,234,212,.135);--jv-rim-glow:rgba(124,192,236,.56);
  --jv-hover-shadow:0 26px 54px -18px rgba(0,0,0,.85),0 0 28px -8px rgba(124,192,236,.32);
  --jv-liquid-tab-hover:#2977AB;--jv-liquid-tab-sheen:rgba(178,217,245,.56);
  --jv-liquid-dock-active:#1E5B85;--jv-liquid-dock-hover:#4BA6E3;--jv-liquid-dock-glow:rgba(124,192,236,.58);
}
.jv[data-palette="sage"]{
  --jv-bg:#ECF0E9;--jv-mesh-a:#CBE0C5;--jv-mesh-b:#E8E3C8;--jv-mesh-c:#C8E1D6;
  --jv-primary:#265B43;--jv-primary-2:#6CA489;--jv-primary-ink:#1E4A36;--jv-primary-soft:#DCECE3;
  --jv-pill:#265B43;--jv-on-pill:#FFFFFF;--jv-dock:#15221B;--jv-on-dock:#F1F5F0;
  --jv-tile-hero:#265B43;--jv-tile-mint:#DCECE3;--jv-tile-sand:#EAE7D6;--jv-tile-amber:#F7E9C4;
  --jv-forest:#163427;--jv-oc-1:#A7E1C4;--jv-oc-2:#F1DF94;--jv-oc-3:#FFFFFF;
  --jv-c1:#265B43;--jv-c2:#6CA489;--jv-c3:#B45309;--jv-c4:#C2410C;
  --jv-hatch:rgba(38,91,67,.22);--jv-hatch-bg:rgba(38,91,67,.05);
  --jv-spot-a:rgba(38,91,67,.165);--jv-spot-b:rgba(180,83,9,.12);--jv-rim-glow:rgba(38,91,67,.52);
  --jv-hover-shadow:0 22px 46px -16px rgba(38,91,67,.28),0 6px 18px -6px rgba(108,164,137,.22);
  --jv-liquid-tab-hover:#347D5C;--jv-liquid-tab-sheen:rgba(185,227,200,.54);
  --jv-liquid-dock-active:#2E6E51;--jv-liquid-dock-hover:#4DA67E;--jv-liquid-dock-glow:rgba(143,209,173,.54);
}
.jv[data-palette="sage"][data-theme="dark"]{
  --jv-bg:#0C130F;--jv-mesh-a:rgba(70,145,105,.28);--jv-mesh-b:rgba(195,175,85,.14);--jv-mesh-c:rgba(50,120,90,.2);
  --jv-primary:#8FD1AD;--jv-primary-2:#B9E3C8;--jv-primary-ink:#B9E3C8;--jv-primary-soft:rgba(143,209,173,.15);
  --jv-tile-hero:#1F4C37;--jv-tile-mint:#15271F;--jv-tile-sand:#1A231E;--jv-tile-amber:#272215;
  --jv-forest:#12291E;--jv-c1:#8FD1AD;--jv-c2:#6EE7B7;--jv-c3:#FBBF24;--jv-c4:#FB923C;
  --jv-hatch:rgba(143,209,173,.24);--jv-hatch-bg:rgba(143,209,173,.05);
  --jv-spot-a:rgba(143,209,173,.185);--jv-spot-b:rgba(251,191,36,.13);--jv-rim-glow:rgba(143,209,173,.56);
  --jv-hover-shadow:0 26px 54px -18px rgba(0,0,0,.85),0 0 28px -8px rgba(143,209,173,.30);
  --jv-liquid-tab-hover:#388563;--jv-liquid-tab-sheen:rgba(185,227,200,.54);
  --jv-liquid-dock-active:#2C694D;--jv-liquid-dock-hover:#59B88B;--jv-liquid-dock-glow:rgba(143,209,173,.56);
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
   SUPER-ACTIVE KINETIC HOVER, BOXY CHART & LIQUID NAVIGATION SYSTEM
   Strictly scoped inside .jv (Jovix Dashboard only).
   Works seamlessly across light + dark, 4 palettes.
   ═══════════════════════════════════════════════════════════════════════════ */

@keyframes jv-sheen-sweep{
  0%{transform:translateX(-135%) skewX(-22deg);opacity:0}
  20%{opacity:1}
  100%{transform:translateX(235%) skewX(-22deg);opacity:0}
}
@keyframes jv-eq-dance{
  0%,100%{transform:scaleY(1)}
  35%{transform:scaleY(1.26)}
  68%{transform:scaleY(.76)}
}
@keyframes jv-bar-bounce{
  0%,100%{transform:scaleY(1)}
  42%{transform:scaleY(1.16)}
  74%{transform:scaleY(.93)}
}
@keyframes jv-ring-pulse{
  0%,100%{transform:scale(1);opacity:.85}
  50%{transform:scale(1.22);opacity:.25}
}
@keyframes jv-border-flow{
  0%{background-position:0% 50%}
  100%{background-position:200% 50%}
}
@keyframes jv-sparkle-pop{
  0%{transform:scale(1) rotate(0deg)}
  40%{transform:scale(1.26) rotate(16deg)}
  75%{transform:scale(.96) rotate(-8deg)}
  100%{transform:scale(1.12) rotate(6deg)}
}
@keyframes jv-bell-swing{
  0%,100%{transform:rotate(0deg)}
  20%{transform:rotate(15deg)}
  45%{transform:rotate(-13deg)}
  68%{transform:rotate(8deg)}
  85%{transform:rotate(-5deg)}
}
@keyframes jv-pencil-wiggle{
  0%,100%{transform:rotate(0deg) translate(0,0)}
  30%{transform:rotate(-14deg) translate(-1px,-1px)}
  65%{transform:rotate(10deg) translate(1px,0)}
}
@keyframes jv-meter-shimmer{
  0%{transform:translateX(-110%)}
  100%{transform:translateX(220%)}
}
@keyframes jv-liquid-breathe{
  0%,100%{transform:scale(1)}
  50%{transform:scale(1.06)}
}
@keyframes jv-chart-scan{
  0%{transform:translateY(110%);opacity:0}
  30%{opacity:.75}
  100%{transform:translateY(-110%);opacity:0}
}

@property --jx{syntax:'<length-percentage>';inherits:true;initial-value:50%}
@property --jy{syntax:'<length-percentage>';inherits:true;initial-value:50%}

/* ── A. Interactive Spotlight + Kinetic Lift for Panes, Tiles & Dark Cards ─ */
.jv .jv-pane,
.jv .jv-forest,
.jv .jv-tile,
.jv .jv-surface-card:not(.jv-float){
  --jx:50%;
  --jy:50%;
  isolation:isolate;
  transition:--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}

/* Main glass/editorial panes */
.jv .jv-pane{
  overflow:hidden;
  transition:transform .34s cubic-bezier(.16,1,.3,1),box-shadow .34s cubic-bezier(.16,1,.3,1),border-color .28s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-pane::before{
  content:'';
  position:absolute;
  inset:0;
  border-radius:inherit;
  background:radial-gradient(310px circle at var(--jx) var(--jy),var(--jv-spot-a) 0%,var(--jv-spot-b) 38%,color-mix(in srgb,var(--jv-spot-b) 34%,transparent) 60%,transparent 78%);
  filter:blur(6px);
  opacity:0;
  pointer-events:none;
  transition:opacity .48s cubic-bezier(.22,1,.36,1);
  z-index:0;
}
.jv .jv-pane::after{
  content:'';
  position:absolute;
  top:0;
  left:10%;
  right:10%;
  height:2.5px;
  border-radius:999px;
  background:linear-gradient(90deg,transparent,var(--jv-primary),var(--jv-c3),var(--jv-primary-2),transparent);
  background-size:200% 100%;
  transform:scaleX(0);
  opacity:0;
  pointer-events:none;
  transition:transform .42s cubic-bezier(.16,1,.3,1),opacity .28s ease;
  z-index:2;
}
.jv .jv-pane > *:not(.jv-enter-sweep){position:relative;z-index:1}
.jv .jv-pane:hover{
  transform:translateY(-4px);
  box-shadow:inset 0 0 0 1.5px var(--jv-rim-glow),var(--jv-hover-shadow);
}
.jv .jv-pane:hover::before{opacity:1}
.jv .jv-pane:hover::after{
  transform:scaleX(1);
  opacity:1;
  animation:jv-border-flow 2.2s linear infinite;
}
.jv .jv-pane:hover > header h2,
.jv .jv-pane:hover > div > header h2{
  color:var(--jv-primary-ink);
  transition:color .22s ease;
}

/* Dark Forest Executive Cards (Health Score, Margin Diagnostics, Executive Brief) */
.jv .jv-forest{
  position:relative;
  overflow:hidden;
  transition:transform .36s cubic-bezier(.16,1,.3,1),box-shadow .36s cubic-bezier(.16,1,.3,1),--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-forest::before{
  content:'';
  position:absolute;
  inset:0;
  border-radius:inherit;
  background:radial-gradient(285px circle at var(--jx) var(--jy),color-mix(in srgb,var(--jv-oc-1) 22%,transparent) 0%,color-mix(in srgb,var(--jv-oc-2) 13%,transparent) 38%,color-mix(in srgb,var(--jv-oc-1) 4.5%,transparent) 60%,transparent 78%);
  filter:blur(6px);
  opacity:0;
  pointer-events:none;
  transition:opacity .48s cubic-bezier(.22,1,.36,1);
  z-index:0;
}
.jv .jv-forest::after{
  content:'';
  position:absolute;
  inset:-1px;
  width:46%;
  background:linear-gradient(112deg,transparent 15%,rgba(255,255,255,.16) 48%,color-mix(in srgb,var(--jv-oc-1) 24%,transparent) 55%,transparent 82%);
  transform:translateX(-140%) skewX(-22deg);
  pointer-events:none;
  z-index:2;
}
.jv .jv-forest > *:not(.jv-enter-sweep){position:relative;z-index:1}
.jv .jv-forest:hover{
  transform:translateY(-5px) scale(1.008);
  box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--jv-oc-1) 62%,transparent),0 28px 60px -18px rgba(0,0,0,.62),0 0 36px -10px color-mix(in srgb,var(--jv-oc-1) 42%,transparent);
}
.jv .jv-forest:hover::before{opacity:1}
.jv .jv-forest:hover::after{animation:jv-sheen-sweep .92s cubic-bezier(.16,1,.3,1) forwards}

/* Signature KPI Tiles — Ultra-Reactive Hover Choreography */
.jv .jv-tile{
  position:relative;
  overflow:hidden;
  transition:transform .32s cubic-bezier(.16,1,.3,1),box-shadow .32s cubic-bezier(.16,1,.3,1),filter .28s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-tile::before{
  content:'';
  position:absolute;
  inset:0;
  border-radius:inherit;
  background:radial-gradient(225px circle at var(--jx) var(--jy),rgba(255,255,255,.35) 0%,color-mix(in srgb,var(--jv-primary) 15%,transparent) 38%,color-mix(in srgb,var(--jv-primary) 5%,transparent) 60%,transparent 78%);
  filter:blur(5px);
  opacity:0;
  pointer-events:none;
  transition:opacity .46s cubic-bezier(.22,1,.36,1);
  z-index:0;
}
.jv .jv-tile-hero::before{
  background:radial-gradient(225px circle at var(--jx) var(--jy),rgba(167,243,208,.28) 0%,rgba(245,158,11,.15) 38%,rgba(167,243,208,.05) 60%,transparent 78%);
}
.jv[data-theme="dark"] .jv-tile:not(.jv-tile-hero)::before{
  background:radial-gradient(225px circle at var(--jx) var(--jy),color-mix(in srgb,var(--jv-primary) 21%,transparent) 0%,color-mix(in srgb,var(--jv-c3) 12%,transparent) 38%,color-mix(in srgb,var(--jv-primary) 4.5%,transparent) 60%,transparent 78%);
}
.jv .jv-tile::after{
  content:'';
  position:absolute;
  inset:0;
  width:52%;
  background:linear-gradient(112deg,transparent 15%,rgba(255,255,255,.44) 48%,rgba(255,255,255,.18) 58%,transparent 85%);
  transform:translateX(-145%) skewX(-22deg);
  pointer-events:none;
  z-index:2;
}
.jv[data-theme="dark"] .jv-tile::after,
.jv .jv-tile-hero::after{
  background:linear-gradient(112deg,transparent 15%,rgba(255,255,255,.22) 48%,rgba(167,243,208,.18) 56%,transparent 85%);
}
.jv .jv-tile > *{position:relative;z-index:1}
.jv .jv-tile:hover{
  box-shadow:inset 0 0 0 1.5px var(--jv-rim-glow),0 24px 44px -14px rgba(19,78,74,.30),0 8px 20px -8px rgba(217,119,6,.20);
}
.jv .jv-tile-hero:hover{
  box-shadow:inset 0 0 0 1.5px rgba(167,243,208,.65),0 26px 50px -14px rgba(12,52,48,.58),0 0 30px -6px rgba(52,211,153,.38);
}
.jv .jv-tile-amber:hover{
  box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--jv-c3) 65%,transparent),0 24px 44px -14px rgba(217,119,6,.32),0 6px 18px -6px rgba(217,119,6,.18);
}
.jv .jv-tile:hover::before{opacity:1}
.jv .jv-tile:hover::after{animation:jv-sheen-sweep .86s cubic-bezier(.16,1,.3,1) forwards}

/* KPI Tile interior animated reactions on hover */
.jv .jv-tile .jv-kpi-val{
  display:inline-block;
  transform-origin:left center;
  transition:transform .32s cubic-bezier(.16,1,.3,1),filter .28s ease;
}
.jv .jv-tile:hover .jv-kpi-val{
  transform:translateX(3px) scale(1.045);
}
.jv .jv-tile .jv-kpi-cta{
  transition:color .22s ease,transform .28s cubic-bezier(.16,1,.3,1),border-color .22s ease;
}
.jv .jv-tile:hover .jv-kpi-cta{
  color:var(--jv-text);
  border-color:currentColor;
  transform:translateX(3px);
}
.jv .jv-tile .jv-kpi-cta-arrow{
  transition:transform .28s cubic-bezier(.16,1,.3,1),opacity .22s ease;
}
.jv .jv-tile:hover .jv-kpi-cta-arrow{
  transform:translateX(4px);
  opacity:1;
}

/* Mini-visual active reactions inside hovered KPI tiles */
.jv .jv-tile:hover .jv-mini-bar-fill{
  transform-origin:bottom center;
  animation:jv-bar-bounce .78s cubic-bezier(.22,1,.36,1) infinite;
  animation-delay:calc(var(--jv-idx,0) * 110ms);
  filter:brightness(1.14) drop-shadow(0 0 6px color-mix(in srgb,var(--jv-primary) 50%,transparent));
}
.jv .jv-tile:hover .jv-eq-fill{
  transform-origin:bottom center;
  animation:jv-eq-dance .72s cubic-bezier(.34,1.3,.64,1) infinite;
  animation-delay:calc(var(--jv-idx,0) * 65ms);
  filter:brightness(1.16);
}
.jv .jv-tile:hover .jv-mini-spark{
  transform:translateY(-2px) scale(1.06);
  filter:drop-shadow(0 4px 10px color-mix(in srgb,var(--jv-c1) 46%,transparent));
}
.jv .jv-mini-spark{
  transition:transform .32s cubic-bezier(.16,1,.3,1),filter .32s ease;
}
.jv .jv-tile:hover .jv-mini-spark-pulse{
  animation:jv-ring-pulse 1.1s ease-in-out infinite;
  transform-box:fill-box;
  transform-origin:center;
}
.jv .jv-mini-ring-wrap{
  transition:transform .36s cubic-bezier(.16,1,.3,1),filter .32s ease;
}
.jv .jv-tile:hover .jv-mini-ring-wrap{
  transform:scale(1.13) rotate(-6deg);
  filter:drop-shadow(0 0 10px color-mix(in srgb,var(--jv-c1) 50%,transparent));
}

/* Nested Surface Cards (Goals, Signals, Gaps, KPI Dict, Summaries, Sheet cards) */
.jv .jv-surface-card:not(.jv-float){
  position:relative;
  overflow:hidden;
  transition:transform .28s cubic-bezier(.16,1,.3,1),box-shadow .28s cubic-bezier(.16,1,.3,1),border-color .24s ease,background-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-surface-card:not(.jv-float)::before{
  content:'';
  position:absolute;
  inset:0;
  border-radius:inherit;
  background:radial-gradient(195px circle at var(--jx) var(--jy),var(--jv-spot-a) 0%,var(--jv-spot-b) 40%,color-mix(in srgb,var(--jv-spot-b) 30%,transparent) 62%,transparent 78%);
  filter:blur(5px);
  opacity:0;
  pointer-events:none;
  transition:opacity .46s cubic-bezier(.22,1,.36,1);
  z-index:0;
}
.jv .jv-surface-card:not(.jv-float)::after{
  content:'';
  position:absolute;
  left:0;
  top:14%;
  bottom:14%;
  width:3px;
  border-radius:999px;
  background:linear-gradient(180deg,var(--jv-primary),var(--jv-c3));
  transform:scaleY(0);
  opacity:0;
  pointer-events:none;
  transition:transform .3s cubic-bezier(.16,1,.3,1),opacity .22s ease;
  z-index:2;
}
.jv .jv-surface-card:not(.jv-float) > *:not(.jv-enter-sweep){position:relative;z-index:1}
.jv .jv-surface-card:not(.jv-float):hover{
  transform:translateY(-3.5px) scale(1.012);
  border-color:var(--jv-rim-glow);
  box-shadow:0 16px 32px -14px rgba(19,78,74,.24),0 0 0 1px color-mix(in srgb,var(--jv-primary) 28%,transparent);
}
.jv .jv-surface-card:not(.jv-float):hover::before{opacity:1}
.jv .jv-surface-card:not(.jv-float):hover::after{transform:scaleY(1);opacity:1}
.jv .jv-surface-card:not(.jv-float):hover .jv-card-badge{
  transform:scale(1.18) rotate(-8deg);
  box-shadow:0 6px 14px -4px color-mix(in srgb,var(--jv-primary) 55%,transparent);
}
.jv .jv-card-badge{
  transition:transform .3s cubic-bezier(.16,1,.3,1),box-shadow .28s ease;
}
.jv .jv-forest .jv-surface-card:not(.jv-float):hover{
  border-color:color-mix(in srgb,var(--jv-oc-1) 58%,transparent);
  box-shadow:0 16px 32px -14px rgba(0,0,0,.55),0 0 22px -6px color-mix(in srgb,var(--jv-oc-1) 34%,transparent);
}
.jv .jv-forest .jv-surface-card:not(.jv-float)::after{
  background:linear-gradient(180deg,var(--jv-oc-1),var(--jv-oc-2));
}

/* Interactive Stat Blocks & P&L Line Rows & Meters */
.jv .jv-stat-box{
  position:relative;
  overflow:hidden;
  border-radius:14px;
  padding:8px 10px;
  margin:-8px -10px;
  transition:transform .26s cubic-bezier(.16,1,.3,1),background-color .22s ease,box-shadow .26s ease;
}
.jv .jv-stat-box:hover{
  transform:translateY(-3px) scale(1.03);
  background:rgba(255,255,255,.10);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.20),0 12px 24px -10px rgba(0,0,0,.45);
}
.jv .jv-stat-box:hover .jv-stat-num{
  color:var(--jv-oc-1);
  transform:scale(1.06);
}
.jv .jv-pane:hover .jv-stat-num{
  color:var(--jv-primary-ink);
  transform:translateX(3px) scale(1.08);
}
.jv .jv-stat-num{
  display:inline-block;
  transform-origin:left center;
  transition:transform .26s cubic-bezier(.16,1,.3,1),color .22s ease;
}

.jv .jv-meter-row{
  border-radius:12px;
  padding:8px 10px;
  margin:0 -10px;
  transition:background-color .22s ease,transform .26s cubic-bezier(.16,1,.3,1);
}
.jv .jv-meter-row:hover{
  background:rgba(255,255,255,.08);
  transform:translateX(4px);
}
.jv .jv-meter-bar{position:relative;overflow:hidden}
.jv .jv-meter-bar::after{
  content:'';
  position:absolute;
  inset:0;
  width:45%;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);
  transform:translateX(-120%);
  pointer-events:none;
}
.jv .jv-meter-row:hover .jv-meter-bar::after{
  animation:jv-meter-shimmer .85s cubic-bezier(.16,1,.3,1) infinite;
}
.jv .jv-meter-row:hover b{
  color:var(--jv-oc-1);
  transform:scale(1.1);
}
.jv .jv-meter-row b{
  display:inline-block;
  transition:transform .24s cubic-bezier(.16,1,.3,1),color .22s ease;
}

/* Interactive Data Rows (Tables, Data Sources, P&L Statement, Settings dl) */
.jv .jv-row,
.jv .jv-interactive-line{
  position:relative;
  transition:background-color .22s ease,transform .24s cubic-bezier(.16,1,.3,1),box-shadow .24s ease;
}
.jv .jv-row:hover{
  background:linear-gradient(90deg,color-mix(in srgb,var(--jv-primary) 13%,transparent),color-mix(in srgb,var(--jv-c3) 7%,transparent) 55%,transparent);
  box-shadow:inset 3.5px 0 0 var(--jv-primary);
}
.jv .jv-row:hover .jv-row-icon{
  transform:scale(1.15) rotate(-6deg);
  box-shadow:0 8px 18px -6px color-mix(in srgb,var(--jv-primary) 42%,transparent);
}
.jv .jv-row-icon{
  transition:transform .28s cubic-bezier(.16,1,.3,1),box-shadow .28s ease;
}
.jv .jv-row:hover .jv-row-arrow{
  transform:translateX(5px);
  color:var(--jv-primary-ink);
}
.jv .jv-row-arrow{
  transition:transform .26s cubic-bezier(.16,1,.3,1),color .22s ease;
}
.jv tr.jv-row:hover td:first-child{
  color:var(--jv-primary-ink);
  transform:translateX(4px);
}
.jv tr.jv-row:hover td:last-child{
  color:var(--jv-primary-ink);
  transform:scale(1.04);
}
.jv tr.jv-row td{
  transition:transform .24s cubic-bezier(.16,1,.3,1),color .2s ease;
}
.jv .jv-interactive-line{
  border-radius:12px;
  padding-left:10px;
  padding-right:10px;
  margin-left:-10px;
  margin-right:-10px;
}
.jv .jv-interactive-line:hover{
  background:linear-gradient(90deg,color-mix(in srgb,var(--jv-primary) 10%,transparent),transparent 85%);
  box-shadow:inset 3px 0 0 var(--jv-primary);
  transform:translateX(3px);
}
.jv .jv-interactive-line:hover b,
.jv .jv-interactive-line:hover dd{
  color:var(--jv-primary-ink);
}

/* ── B. Super-Active Buttons, Inputs, Delta Pills, InfoDot & Links ──────── */
.jv .jv-btn{
  position:relative;
  overflow:hidden;
  transition:background-color .22s ease,color .22s ease,transform .24s cubic-bezier(.16,1,.3,1),box-shadow .26s cubic-bezier(.16,1,.3,1);
}
.jv .jv-btn::after{
  content:'';
  position:absolute;
  inset:0;
  width:52%;
  background:linear-gradient(112deg,transparent 15%,rgba(255,255,255,.50) 48%,rgba(255,255,255,.15) 60%,transparent 85%);
  transform:translateX(-150%) skewX(-22deg);
  pointer-events:none;
}
.jv .jv-btn:hover{
  transform:translateY(-2.5px) scale(1.025);
  box-shadow:inset 0 0 0 1.5px var(--jv-rim-glow),0 14px 28px -10px color-mix(in srgb,var(--jv-primary) 36%,transparent);
}
.jv .jv-btn:hover::after{
  animation:jv-sheen-sweep .72s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-btn:active{
  transform:translateY(0) scale(.97);
}
.jv .jv-btn-ink:hover{
  box-shadow:0 16px 32px -10px color-mix(in srgb,var(--jv-pill) 65%,transparent),0 0 0 2px color-mix(in srgb,var(--jv-primary-2) 45%,transparent);
}
.jv .jv-btn svg{
  transition:transform .28s cubic-bezier(.16,1,.3,1);
}
.jv .jv-btn:hover .jv-ic-up{transform:translateY(-3px) scale(1.12)}
.jv .jv-btn:hover .jv-ic-down{transform:translateY(2.5px) scale(1.12)}
.jv .jv-btn:hover .jv-ic-right{transform:translateX(4px) scale(1.08)}
.jv .jv-btn:hover .jv-ic-spin{transform:rotate(180deg)}
.jv .jv-btn:hover .jv-ic-sparkle{animation:jv-sparkle-pop .65s cubic-bezier(.16,1,.3,1)}
.jv .jv-btn:hover .jv-ic-pencil{animation:jv-pencil-wiggle .55s ease-in-out}

.jv .jv-owner-btn{
  position:relative;
  overflow:hidden;
  transition:transform .26s cubic-bezier(.16,1,.3,1),box-shadow .26s ease,background-color .22s ease;
}
.jv .jv-owner-btn::after{
  content:'';
  position:absolute;
  inset:0;
  width:50%;
  background:linear-gradient(112deg,transparent 15%,rgba(255,255,255,.45) 50%,transparent 85%);
  transform:translateX(-150%) skewX(-22deg);
  pointer-events:none;
}
.jv .jv-owner-btn:hover{
  transform:translateY(-2px) scale(1.03);
  box-shadow:inset 0 0 0 1.5px var(--jv-rim-glow),0 14px 28px -10px color-mix(in srgb,var(--jv-primary) 34%,transparent);
}
.jv .jv-owner-btn:hover::after{animation:jv-sheen-sweep .75s cubic-bezier(.16,1,.3,1) forwards}
.jv .jv-owner-btn:hover .jv-owner-avatar{
  transform:scale(1.14) rotate(8deg);
  box-shadow:0 0 0 3px color-mix(in srgb,var(--jv-primary) 34%,transparent);
}
.jv .jv-owner-avatar{
  transition:transform .3s cubic-bezier(.16,1,.3,1),box-shadow .28s ease;
}

.jv .jv-input{
  transition:box-shadow .24s ease,transform .22s cubic-bezier(.16,1,.3,1),background-color .22s ease;
}
.jv .jv-input:hover{
  box-shadow:inset 0 0 0 1.5px var(--jv-rim-glow),0 10px 22px -12px color-mix(in srgb,var(--jv-primary) 28%,transparent);
  transform:translateY(-1px);
}

.jv .jv-delta{
  transition:transform .26s cubic-bezier(.16,1,.3,1),box-shadow .24s ease,filter .22s ease;
}
.jv .jv-tile:hover .jv-delta,
.jv .jv-forest:hover .jv-delta,
.jv .jv-delta:hover{
  transform:scale(1.08) translateY(-1px);
  box-shadow:0 6px 14px -4px color-mix(in srgb,currentColor 38%,transparent);
}

.jv .jv-info-dot{
  transition:transform .26s cubic-bezier(.16,1,.3,1),color .2s ease,background-color .2s ease,box-shadow .24s ease;
  padding:2px;
}
.jv .jv-info-dot:hover,
.jv .jv-info-dot:focus-visible{
  transform:scale(1.26) rotate(12deg);
  color:var(--jv-primary-ink);
  background:var(--jv-primary-soft);
  box-shadow:0 0 0 4px color-mix(in srgb,var(--jv-primary) 18%,transparent);
}

.jv .jv-logo-mark rect,
.jv .jv-logo-mark path{
  transform-box:fill-box;
  transform-origin:center;
  transition:transform .34s cubic-bezier(.16,1,.3,1),filter .28s ease;
}
.jv a[aria-label="Jovix AI home"]:hover .jv-logo-mark rect:nth-child(1){transform:translate(-1.2px,-1.2px) scale(1.08)}
.jv a[aria-label="Jovix AI home"]:hover .jv-logo-mark rect:nth-child(2){transform:translate(1.4px,-1.4px) rotate(18deg) scale(1.16);filter:drop-shadow(0 0 6px rgba(245,158,11,.85))}
.jv a[aria-label="Jovix AI home"]:hover .jv-logo-mark rect:nth-child(3){transform:translate(-1.2px,1.2px) scale(1.08)}
.jv a[aria-label="Jovix AI home"]:hover .jv-logo-mark path{transform:translate(1.2px,1.2px) scale(1.08)}

.jv .jv-link-action{
  transition:color .22s ease,transform .26s cubic-bezier(.16,1,.3,1);
}
.jv .jv-link-action:hover{
  transform:translateX(3px);
}
.jv .jv-link-action svg{
  transition:transform .26s cubic-bezier(.16,1,.3,1);
}
.jv .jv-link-action:hover svg{
  transform:translateX(5px);
}

/* Segmented controls active hover feedback */
.jv .jv-seg-btn{
  transition:color .2s ease,transform .22s cubic-bezier(.16,1,.3,1),background-color .22s ease;
}
.jv .jv-seg-btn:hover{
  transform:translateY(-1px) scale(1.03);
}
.jv .jv-seg-btn[aria-pressed="false"]:hover,
.jv .jv-seg-btn[aria-selected="false"]:hover{
  background:color-mix(in srgb,var(--jv-primary) 12%,transparent);
}

/* Gauge interactive hover energy */
.jv .jv-gauge-wrap{
  transition:transform .36s cubic-bezier(.16,1,.3,1);
}
.jv .jv-forest:hover .jv-gauge-wrap,
.jv .jv-gauge-wrap:hover{
  transform:scale(1.035);
}
.jv .jv-forest:hover .jv-gauge-arc,
.jv .jv-gauge-wrap:hover .jv-gauge-arc{
  filter:drop-shadow(0 0 14px color-mix(in srgb,var(--jv-oc-1) 70%,transparent));
}
.jv .jv-gauge-arc{
  transition:filter .32s ease;
}
.jv .jv-forest:hover .jv-gauge-halo,
.jv .jv-gauge-wrap:hover .jv-gauge-halo{
  animation:jv-ring-pulse 1.25s ease-in-out infinite;
  transform-box:fill-box;
  transform-origin:center;
}
.jv .jv-forest:hover .jv-gauge-score{
  transform:scale(1.08);
  color:var(--jv-oc-1);
}
.jv .jv-gauge-score{
  display:inline-block;
  transition:transform .32s cubic-bezier(.16,1,.3,1),color .28s ease;
}

/* Donut chart lively hover */
.jv .jv-donut-row{
  position:relative;
  transition:background-color .22s ease,opacity .22s ease,transform .26s cubic-bezier(.16,1,.3,1),box-shadow .24s ease;
}
.jv .jv-donut-row:hover{
  transform:translateX(5px);
  background:linear-gradient(90deg,color-mix(in srgb,var(--jv-primary) 14%,transparent),transparent 90%);
  box-shadow:inset 3px 0 0 var(--jv-primary);
}
.jv .jv-donut-row:hover .jv-donut-swatch{
  transform:scale(1.38) rotate(12deg);
  box-shadow:0 0 10px color-mix(in srgb,var(--jv-primary) 55%,transparent);
}
.jv .jv-donut-swatch{
  transition:transform .28s cubic-bezier(.16,1,.3,1),box-shadow .24s ease;
}
.jv .jv-donut-svg{
  transition:transform .34s cubic-bezier(.16,1,.3,1),filter .34s ease;
}
.jv .jv-donut-wrap:hover .jv-donut-svg{
  transform:scale(1.03);
}

/* Settings Pickers lively hover */
.jv .jv-picker-card{
  position:relative;
  overflow:hidden;
  transition:transform .28s cubic-bezier(.16,1,.3,1),box-shadow .28s ease,border-color .24s ease,background-color .24s ease;
}
.jv .jv-picker-card:hover{
  transform:translateY(-4px) scale(1.018);
  border-color:var(--jv-rim-glow) !important;
  box-shadow:0 18px 34px -14px color-mix(in srgb,var(--jv-primary) 34%,transparent);
}
.jv .jv-picker-card:hover .jv-palette-dot{
  transform:translateY(-3px) scale(1.2);
}
.jv .jv-picker-card:hover .jv-palette-dots{
  gap:2px;
}
.jv .jv-palette-dots{transition:gap .28s cubic-bezier(.16,1,.3,1)}
.jv .jv-palette-dot{
  transition:transform .3s cubic-bezier(.16,1,.3,1);
  transition-delay:calc(var(--jv-idx,0) * 45ms);
}

/* Sheet Close Button */
.jv .jv-sheet-close{
  transition:transform .3s cubic-bezier(.16,1,.3,1),background-color .22s ease,box-shadow .26s ease;
}
.jv .jv-sheet-close:hover{
  transform:rotate(90deg) scale(1.12);
  background:var(--jv-primary-soft);
  color:var(--jv-primary-ink);
  box-shadow:0 0 0 4px color-mix(in srgb,var(--jv-primary) 18%,transparent);
}

/* ── C. KOTAK (Boxy Architectural) Chart Styling & Active Column Hover ──── */
.jv .jv-chart-plot-box{
  border-bottom:1.5px solid var(--jv-line-2);
  background:linear-gradient(180deg,color-mix(in srgb,var(--jv-primary) 3%,transparent) 0%,transparent 100%);
  transition:border-color .28s ease,background-color .28s ease;
}
.jv .jv-chart-wrap:hover .jv-chart-plot-box{
  border-bottom-color:var(--jv-rim-glow);
}
.jv .jv-chart-col-btn{
  position:relative;
  border-radius:0;
  transition:background-color .22s ease;
}
.jv .jv-chart-col-btn::before{
  content:'';
  position:absolute;
  inset:0 6%;
  background:linear-gradient(180deg,color-mix(in srgb,var(--jv-primary) 14%,transparent),color-mix(in srgb,var(--jv-c3) 6%,transparent) 70%,transparent);
  opacity:0;
  pointer-events:none;
  transition:opacity .22s ease;
}
.jv .jv-chart-col-btn:hover::before,
.jv .jv-chart-col-btn[data-active="true"]::before{
  opacity:1;
}
.jv .jv-box-bar{
  border-radius:0 !important;
  border:1px solid color-mix(in srgb,var(--jv-primary) 26%,transparent);
  border-bottom:0;
  transition:filter .24s ease,border-color .24s ease,box-shadow .24s ease;
}
.jv .jv-chart-col-btn:hover .jv-box-bar{
  filter:brightness(1.12) saturate(1.18);
  border-color:var(--jv-primary);
  box-shadow:0 -4px 16px -4px color-mix(in srgb,var(--jv-primary) 34%,transparent);
}
.jv .jv-box-lens{
  border-radius:0 !important;
  border:1.5px solid color-mix(in srgb,var(--jv-primary-2) 65%,white);
  border-bottom:0;
  box-shadow:inset 0 2px 0 rgba(255,255,255,.55),0 0 26px -4px color-mix(in srgb,var(--jv-primary) 55%,transparent);
}
.jv .jv-box-lens::after{
  content:'';
  position:absolute;
  inset:0;
  background:linear-gradient(180deg,rgba(255,255,255,.32) 0%,transparent 35%,transparent 75%,rgba(255,255,255,.12) 100%);
  pointer-events:none;
}
.jv .jv-chart-wrap:hover .jv-box-lens::before{
  content:'';
  position:absolute;
  inset:0;
  height:36%;
  background:linear-gradient(180deg,transparent,rgba(255,255,255,.42),transparent);
  animation:jv-chart-scan 1.7s cubic-bezier(.16,1,.3,1) infinite;
  pointer-events:none;
}
.jv .jv-chart-tip-box{
  border-radius:4px !important;
  border:1px solid color-mix(in srgb,var(--jv-primary-2) 48%,transparent);
  box-shadow:0 18px 40px -12px rgba(10,20,17,.45),0 0 18px -6px color-mix(in srgb,var(--jv-primary) 38%,transparent);
}

/* ── D. LIQUID HOVER NAVIGATION (Side Dock + Top PillTabs) ──────────────── */
/* Side Floating Dock Liquid System */
.jv .jv-dock-shell{
  transition:box-shadow .34s cubic-bezier(.16,1,.3,1),transform .34s cubic-bezier(.16,1,.3,1);
}
.jv .jv-dock-shell:hover{
  box-shadow:var(--jv-shadow-pop),0 0 36px -8px var(--jv-liquid-dock-glow),inset 0 0 0 1px rgba(255,255,255,.22);
}
.jv .jv-dock-btn{
  z-index:2;
  opacity:.82;
  background:transparent !important;
  box-shadow:none !important;
  transition:opacity .22s ease,transform .28s cubic-bezier(.16,1,.3,1),color .22s ease;
}
.jv .jv-dock-btn:hover,
.jv .jv-dock-btn:focus-visible,
.jv .jv-dock-btn[aria-current="page"],
.jv .jv-dock-btn[aria-expanded="true"]{
  opacity:1;
  background:transparent !important;
  box-shadow:none !important;
}
.jv .jv-dock-btn:hover{
  transform:scale(1.16);
}
.jv .jv-dock-btn:active{
  transform:scale(.94);
}
.jv .jv-dock-btn svg{
  transition:transform .3s cubic-bezier(.16,1,.3,1),filter .26s ease;
}
.jv .jv-dock-btn:hover svg{
  transform:scale(1.1);
  filter:drop-shadow(0 0 10px rgba(255,255,255,.72));
}
.jv .jv-dock-btn[data-dock-kind="signals"]:hover svg{
  animation:jv-bell-swing .68s ease-in-out;
}
.jv .jv-dock-btn[data-dock-kind="theme"]:hover svg{
  transform:rotate(32deg) scale(1.16);
}
.jv .jv-dock-btn[aria-current="page"]::after{
  width:6px;
  height:6px;
  margin-top:-3px;
  box-shadow:0 0 10px rgba(245,158,11,.92),0 0 0 2px rgba(245,158,11,.28);
  transition:transform .28s cubic-bezier(.16,1,.3,1);
}
.jv .jv-dock-btn[aria-current="page"]:hover::after{
  transform:scale(1.35);
}
.jv .jv-tipr{
  transform:translateX(-8px) scale(.92);
  transition:opacity .22s ease,transform .28s cubic-bezier(.16,1,.3,1);
  border:1px solid var(--jv-rim-glow);
}
.jv .jv-dock-btn:hover .jv-tipr,
.jv .jv-dock-btn:focus-visible .jv-tipr{
  opacity:1;
  transform:translateX(0) scale(1);
}
.jv .jv-dock-btn[aria-expanded="true"] .jv-tipr{
  opacity:0 !important;
  pointer-events:none;
}
.jv .jv-dock-home{
  position:relative;
  z-index:2;
  background:transparent !important;
  box-shadow:none !important;
  transition:transform .28s cubic-bezier(.16,1,.3,1);
}
.jv .jv-dock-home:hover{
  transform:scale(1.1);
}
.jv .jv-dock-liquid-active{
  background:var(--jv-liquid-dock-active);
  animation:jv-liquid-breathe 3.4s ease-in-out infinite;
}
.jv .jv-dock-liquid-hover{
  background:var(--jv-liquid-dock-hover);
}
.jv .jv-dock-liquid-glint{
  background:radial-gradient(circle at 30% 24%,rgba(255,255,255,.55) 0%,rgba(255,255,255,.16) 42%,transparent 72%);
  box-shadow:inset 0 1.5px 0 rgba(255,255,255,.55),0 0 18px -2px var(--jv-liquid-dock-glow);
}

/* Top PillTabs Liquid Navigation System */
.jv .jv-tabs-track{
  --lx:50%;
  --ly:50%;
  transition:box-shadow .32s cubic-bezier(.16,1,.3,1),transform .28s cubic-bezier(.16,1,.3,1);
}
.jv .jv-tabs-track:hover{
  box-shadow:inset 0 0 0 1.5px var(--jv-rim-glow),0 16px 34px -14px color-mix(in srgb,var(--jv-primary) 34%,transparent);
}
.jv .jv-tabs-pill{
  background:transparent !important;
  transition:color .2s ease,transform .26s cubic-bezier(.16,1,.3,1);
}
.jv .jv-tabs-pill:hover{
  transform:translateY(-1px) scale(1.03);
}
.jv .jv-tabs-pill:active{
  transform:scale(.97);
}
.jv .jv-tabs-active{
  background:transparent !important;
}
.jv .jv-tabs-liquid-active{
  background:var(--jv-pill);
}
.jv .jv-tabs-liquid-hover{
  background:var(--jv-liquid-tab-hover);
}
.jv .jv-tabs-liquid-caustic{
  background:radial-gradient(125px circle at var(--lx) var(--ly),rgba(255,255,255,.46) 0%,var(--jv-liquid-tab-sheen) 38%,transparent 74%),linear-gradient(180deg,rgba(255,255,255,.34) 0%,transparent 48%,rgba(0,0,0,.06) 100%);
  box-shadow:inset 0 1.5px 0 rgba(255,255,255,.62),inset 0 -1px 0 rgba(255,255,255,.18);
}
.jv .jv-topbar{
  transition:box-shadow .3s ease,transform .3s cubic-bezier(.16,1,.3,1);
}

/* ── E. MODERN LINE CHART & NEURAL IMPULSE BEAM SYSTEM ──────────────────── */
@keyframes jv-line-comet{
  0%{stroke-dashoffset:120;opacity:0}
  10%{opacity:.95}
  85%{opacity:.95}
  100%{stroke-dashoffset:-22;opacity:0}
}
@keyframes jv-node-sonar{
  0%{transform:scale(.6);opacity:.85}
  100%{transform:scale(2.35);opacity:0}
}
@keyframes jv-beam-travel{
  0%{stroke-dashoffset:122;opacity:0}
  10%{opacity:1}
  82%{opacity:1}
  100%{stroke-dashoffset:-22;opacity:0}
}
@keyframes jv-core-ripple{
  0%{transform:scale(.82);opacity:.72}
  70%{opacity:.22}
  100%{transform:scale(1.52);opacity:0}
}
@keyframes jv-core-breathe{
  0%,100%{transform:scale(1);box-shadow:0 0 0 1px color-mix(in srgb,var(--jv-oc-1) 45%,transparent),0 0 28px -4px color-mix(in srgb,var(--jv-oc-1) 50%,transparent)}
  50%{transform:scale(1.035);box-shadow:0 0 0 1.5px color-mix(in srgb,var(--jv-oc-1) 75%,transparent),0 0 40px -2px color-mix(in srgb,var(--jv-oc-1) 72%,transparent)}
}

/* Interactive Modern Line Chart */
.jv .jv-line-plot{
  border-bottom:1.5px solid var(--jv-line-2);
  background:linear-gradient(180deg,color-mix(in srgb,var(--jv-primary) 3.5%,transparent) 0%,transparent 100%);
  transition:border-color .28s ease;
}
.jv .jv-line-wrap:hover .jv-line-plot{
  border-bottom-color:var(--jv-rim-glow);
}
.jv .jv-line-path{
  transition:opacity .26s ease,stroke-width .24s ease,filter .28s ease;
}
.jv .jv-line-wrap:hover .jv-line-path-main{
  filter:drop-shadow(0 0 10px color-mix(in srgb,var(--jv-primary) 52%,transparent));
}
.jv .jv-line-comet{
  stroke-dasharray:14 114;
  stroke-dashoffset:120;
  opacity:0;
  pointer-events:none;
}
.jv .jv-line-wrap:hover .jv-line-comet{
  animation:jv-line-comet 2.1s cubic-bezier(.35,0,.25,1) infinite;
}
.jv .jv-line-sonar{
  transform-box:fill-box;
  transform-origin:center;
  animation:jv-node-sonar 1.45s cubic-bezier(.16,1,.3,1) infinite;
}
.jv .jv-line-legend-btn{
  transition:transform .24s cubic-bezier(.16,1,.3,1),background-color .2s ease,border-color .22s ease,box-shadow .24s ease,opacity .2s ease;
}
.jv .jv-line-legend-btn:hover{
  transform:translateY(-2px) scale(1.04);
  border-color:var(--jv-rim-glow);
  box-shadow:0 8px 18px -8px color-mix(in srgb,var(--jv-primary) 36%,transparent);
}
.jv .jv-line-tip{
  border-radius:12px;
  border:1px solid color-mix(in srgb,var(--jv-primary-2) 52%,transparent);
  box-shadow:0 18px 42px -12px rgba(10,20,17,.45),0 0 22px -6px color-mix(in srgb,var(--jv-primary) 40%,transparent);
}

/* Neural Impulse Beam Card */
.jv .jv-neural-grid{
  background-image:radial-gradient(color-mix(in srgb,var(--jv-oc-1) 18%,transparent) 1px,transparent 1px);
  background-size:18px 18px;
}
.jv .jv-neural-node{
  position:relative;
  overflow:hidden;
  transition:transform .28s cubic-bezier(.16,1,.3,1),border-color .24s ease,background-color .24s ease,box-shadow .28s ease,opacity .24s ease;
}
.jv .jv-neural-node:hover,
.jv .jv-neural-node[data-focused="true"]{
  transform:translateY(-3px) scale(1.025);
  border-color:color-mix(in srgb,var(--jv-node-color,var(--jv-oc-1)) 78%,white);
  background:rgba(255,255,255,.11);
  box-shadow:0 14px 28px -12px rgba(0,0,0,.55),0 0 22px -6px color-mix(in srgb,var(--jv-node-color,var(--jv-oc-1)) 52%,transparent);
}
.jv .jv-neural-node:hover .jv-neural-node-icon,
.jv .jv-neural-node[data-focused="true"] .jv-neural-node-icon{
  transform:scale(1.16) rotate(-7deg);
  box-shadow:0 0 14px -2px color-mix(in srgb,var(--jv-node-color,var(--jv-oc-1)) 65%,transparent);
}
.jv .jv-neural-node-icon{
  transition:transform .28s cubic-bezier(.16,1,.3,1),box-shadow .28s ease;
}
.jv .jv-neural-wire{
  transition:stroke-opacity .26s ease,stroke-width .26s ease,filter .26s ease;
}
.jv .jv-neural-beam{
  stroke-dasharray:18 112;
  stroke-dashoffset:122;
  animation:jv-beam-travel var(--jv-beam-dur,2.9s) cubic-bezier(.42,0,.22,1) infinite;
  animation-delay:var(--jv-beam-delay,0s);
}
.jv .jv-neural-head{
  stroke-dasharray:3.2 126.8;
  stroke-dashoffset:122;
  animation:jv-beam-travel var(--jv-beam-dur,2.9s) cubic-bezier(.42,0,.22,1) infinite;
  animation-delay:var(--jv-beam-delay,0s);
}
.jv .jv-neural-paused .jv-neural-beam,
.jv .jv-neural-paused .jv-neural-head,
.jv .jv-neural-paused .jv-neural-core,
.jv .jv-neural-paused .jv-neural-ring{
  animation-play-state:paused !important;
}
.jv .jv-neural-core{
  background:radial-gradient(120% 120% at 30% 20%,color-mix(in srgb,var(--jv-oc-1) 24%,rgba(19,35,31,.92)),rgba(11,21,18,.96));
  animation:jv-core-breathe 3.2s ease-in-out infinite;
  transition:transform .32s cubic-bezier(.16,1,.3,1),box-shadow .32s ease,border-color .28s ease;
}
.jv .jv-neural-core:hover,
.jv .jv-neural-core[data-surge="true"]{
  transform:scale(1.055);
  border-color:color-mix(in srgb,var(--jv-oc-1) 90%,white);
  box-shadow:0 0 0 2px color-mix(in srgb,var(--jv-oc-1) 52%,transparent),0 0 46px -2px color-mix(in srgb,var(--jv-oc-1) 78%,transparent);
}
.jv .jv-neural-ring{
  animation:jv-core-ripple 2.8s cubic-bezier(.16,1,.3,1) infinite;
}
.jv .jv-neural-ring-2{
  animation:jv-core-ripple 2.8s cubic-bezier(.16,1,.3,1) 1.4s infinite;
}
.jv .jv-neural-pause-btn{
  transition:transform .24s cubic-bezier(.16,1,.3,1),background-color .2s ease,color .2s ease,border-color .2s ease;
}
.jv .jv-neural-pause-btn:hover{
  transform:scale(1.12);
  background:rgba(255,255,255,.18);
  border-color:color-mix(in srgb,var(--jv-oc-1) 65%,transparent);
}

/* Cash Runway Segmented Blocks & Customer Unit Economics Active Hover */
.jv .jv-runway-block{
  transition:transform .26s cubic-bezier(.16,1,.3,1),filter .24s ease,box-shadow .24s ease,opacity .22s ease;
}
.jv .jv-runway-strip:hover .jv-runway-block[data-lit="true"]{
  transform:scaleY(1.22);
  filter:brightness(1.14);
  box-shadow:0 0 12px -2px color-mix(in srgb,var(--jv-primary) 55%,transparent);
  transition-delay:calc(var(--jv-idx,0) * 28ms);
}
.jv .jv-unit-card{
  transition:transform .28s cubic-bezier(.16,1,.3,1),border-color .22s ease,box-shadow .28s ease;
}
.jv .jv-unit-card:hover .jv-unit-val{
  color:var(--jv-primary-ink);
  transform:translateX(2px) scale(1.05);
}
.jv .jv-unit-val{
  display:inline-block;
  transform-origin:left center;
  transition:transform .26s cubic-bezier(.16,1,.3,1),color .22s ease;
}

/* ── F. FINANCIALS & AI INSIGHTS SIGNATURE ONE-SHOT ENTRANCE EFFECTS ─────── */
@keyframes jv-enter-sheen-once{
  0%{transform:translateX(-135%) skewX(-20deg);opacity:0}
  18%{opacity:.95}
  72%{opacity:.7}
  100%{transform:translateX(240%) skewX(-20deg);opacity:0}
}
@keyframes jv-enter-beam-scan{
  0%{transform:translateX(-100%);opacity:0}
  16%{opacity:1}
  82%{opacity:.9}
  100%{transform:translateX(260%);opacity:0}
}
@keyframes jv-enter-bar-flash{
  0%{transform:translateX(-120%);opacity:0}
  25%{opacity:.9}
  100%{transform:translateX(240%);opacity:0}
}
@keyframes jv-badge-ignite{
  0%{transform:scale(.6);opacity:.95}
  100%{transform:scale(2.15);opacity:0}
}
@keyframes jv-enter-dot-ping{
  0%{transform:scale(.6);opacity:.95}
  70%{opacity:.25}
  100%{transform:scale(2.4);opacity:0}
}

/* Precision one-shot diagonal light sweep overlay (dedicated element, zero hover conflict) */
.jv .jv-enter-sweep{
  position:absolute !important;
  inset:0;
  width:44%;
  pointer-events:none;
  z-index:3 !important;
  background:linear-gradient(112deg,transparent 14%,rgba(255,255,255,.32) 46%,color-mix(in srgb,var(--jv-primary-2) 26%,white) 54%,transparent 84%);
  transform:translateX(-140%) skewX(-20deg);
  opacity:0;
  animation:jv-enter-sheen-once .96s cubic-bezier(.16,1,.3,1) var(--jv-enter-delay,.14s) 1 forwards;
}
.jv .jv-forest .jv-enter-sweep,
.jv[data-theme="dark"] .jv-enter-sweep{
  background:linear-gradient(112deg,transparent 14%,rgba(255,255,255,.16) 46%,color-mix(in srgb,var(--jv-oc-1) 28%,transparent) 55%,transparent 84%);
}

/* Precision ruler / neural ignition top scan rail for Financials & AI Insights */
.jv .jv-stage-rail{
  position:relative;
  height:2px;
  width:100%;
  overflow:hidden;
  border-radius:999px;
  background:var(--jv-line);
}
.jv .jv-stage-rail-beam{
  position:absolute;
  top:0;
  bottom:0;
  left:0;
  width:38%;
  border-radius:999px;
  background:linear-gradient(90deg,transparent,var(--jv-primary),var(--jv-c3),var(--jv-primary-2),transparent);
  box-shadow:0 0 14px color-mix(in srgb,var(--jv-primary) 55%,transparent);
  transform:translateX(-100%);
  opacity:0;
  animation:jv-enter-beam-scan .92s cubic-bezier(.16,1,.3,1) .06s 1 forwards;
}

/* One-shot bar shimmer right as Margin Diagnostic bars land */
.jv .jv-meter-enter-flash{
  position:absolute;
  inset:0;
  width:42%;
  pointer-events:none;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.65),transparent);
  transform:translateX(-120%);
  opacity:0;
  animation:jv-enter-bar-flash .85s cubic-bezier(.16,1,.3,1) var(--jv-flash-delay,.45s) 1 forwards;
}

/* One-shot synaptic ignition ring on AI Insight badges & Executive Brief status dot */
.jv .jv-ignite-ring{
  position:absolute;
  inset:-2px;
  border-radius:999px;
  border:1.5px solid var(--jv-primary);
  pointer-events:none;
  opacity:0;
  animation:jv-badge-ignite .72s cubic-bezier(.16,1,.3,1) var(--jv-ignite-delay,.28s) 1 forwards;
}
.jv .jv-forest .jv-ignite-ring{
  border-color:var(--jv-oc-1);
}
.jv .jv-brief-dot-ring{
  position:absolute;
  inset:-3px;
  border-radius:999px;
  border:1.5px solid var(--jv-oc-1);
  pointer-events:none;
  opacity:0;
  animation:jv-enter-dot-ping .85s cubic-bezier(.16,1,.3,1) .16s 1 forwards;
}

/* Reduced Motion Respect for Super-Active + Liquid System */
@media (prefers-reduced-motion:reduce){
  .jv .jv-pane,
  .jv .jv-forest,
  .jv .jv-tile,
  .jv .jv-surface-card,
  .jv .jv-btn,
  .jv .jv-owner-btn,
  .jv .jv-dock-btn,
  .jv .jv-tabs-pill,
  .jv .jv-picker-card,
  .jv .jv-row,
  .jv .jv-interactive-line,
  .jv .jv-sheet-close,
  .jv .jv-neural-node,
  .jv .jv-neural-core,
  .jv .jv-line-legend-btn{
    transition-duration:.01ms !important;
  }
  .jv .jv-pane::after,
  .jv .jv-forest::after,
  .jv .jv-tile::after,
  .jv .jv-btn::after,
  .jv .jv-owner-btn::after,
  .jv .jv-tile:hover .jv-mini-bar-fill,
  .jv .jv-tile:hover .jv-eq-fill,
  .jv .jv-tile:hover .jv-mini-spark-pulse,
  .jv .jv-forest:hover .jv-gauge-halo,
  .jv .jv-meter-row:hover .jv-meter-bar::after,
  .jv .jv-chart-wrap:hover .jv-box-lens::before,
  .jv .jv-dock-liquid-active,
  .jv .jv-line-comet,
  .jv .jv-line-sonar,
  .jv .jv-neural-beam,
  .jv .jv-neural-head,
  .jv .jv-neural-core,
  .jv .jv-neural-ring,
  .jv .jv-neural-ring-2,
  .jv .jv-enter-sweep,
  .jv .jv-stage-rail-beam,
  .jv .jv-meter-enter-flash,
  .jv .jv-ignite-ring,
  .jv .jv-brief-dot-ring{
    animation:none !important;
  }
}
`;
