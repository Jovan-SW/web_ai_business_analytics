/**
 * Scoped design-system CSS for Jovix AI Dashboard (`.jv` root scope).
 * Adapts Corbel's refined glass-pane, floating dock, gliding lens, and solid-tile
 * architecture to Jovix's official Alabaster / Forest Teal / Sand / Amber palette
 * (default `jovix`), plus `frost`, `violet`, and `obsidian` themes in light & dark modes.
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
  font-size:15px;font-weight:500;line-height:1.5;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;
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
.jv[data-palette="frost"]{
  --jv-bg:#CAE6FA;--jv-mesh-a:rgba(14,165,233,.40);--jv-mesh-b:rgba(56,189,248,.34);--jv-mesh-c:rgba(186,230,253,.98);
  --jv-glass:rgba(246,252,255,.86);--jv-glass-2:rgba(232,246,255,.92);--jv-glass-3:#FFFFFF;--jv-rim:rgba(3,105,161,.24);
  --jv-float:#F4FAFF;--jv-surface:#F7FCFF;--jv-surface-2:rgba(196,232,252,.62);
  --jv-well:rgba(3,105,161,.11);--jv-line:rgba(3,105,161,.16);--jv-line-2:rgba(3,105,161,.28);
  --jv-shadow:0 1px 0 rgba(255,255,255,.96) inset,0 24px 48px -24px rgba(3,82,130,.28);
  --jv-shadow-pop:0 26px 64px -18px rgba(3,68,110,.34),0 2px 8px rgba(3,82,130,.10);
  --jv-text:#062136;--jv-muted:#1E4E6E;--jv-faint:#3E6F8E;
  --jv-primary:#0369A1;--jv-primary-2:#0EA5E9;--jv-primary-ink:#074E78;--jv-primary-soft:#CBEBFE;
  --jv-pill:#0369A1;--jv-on-pill:#F2FAFF;--jv-dock:#062840;--jv-on-dock:#E8F6FF;
  --jv-tile-hero:#0369A1;--jv-tile-mint:#B8E6FE;--jv-tile-sand:#D6ECFC;--jv-tile-amber:#C2DCFB;
  --jv-forest:#072A44;--jv-oc-1:#38BDF8;--jv-oc-2:#BAE6FD;--jv-oc-3:#0EA5E9;
  --jv-c1:#0369A1;--jv-c2:#0EA5E9;--jv-c3:#0284C7;--jv-c4:#2563EB;--jv-c5:#06B6D4;
  --jv-hatch:rgba(3,105,161,.28);--jv-hatch-bg:rgba(14,165,233,.09);
  --jv-up:#0369A1;--jv-up-soft:#C2E9FD;--jv-down:#BE123C;--jv-down-soft:#FFE0E8;
  --jv-warn:#1D4ED8;--jv-warn-soft:#CFE5FE;--jv-sea:#0284C7;--jv-sea-soft:#CBEBFE;
  --jv-spot-a:rgba(14,165,233,.28);--jv-spot-b:rgba(3,105,161,.20);--jv-rim-glow:rgba(2,132,199,.68);
  --jv-hover-shadow:0 24px 50px -14px rgba(3,105,161,.38),0 8px 22px -6px rgba(14,165,233,.34);
  --jv-liquid-tab-hover:#0284C7;--jv-liquid-tab-sheen:rgba(186,230,253,.78);
  --jv-liquid-dock-active:#0284C7;--jv-liquid-dock-hover:#38BDF8;--jv-liquid-dock-glow:rgba(56,189,248,.70);
  background:linear-gradient(150deg,#DCF1FF 0%,#BEDFF7 48%,#D3ECFD 100%);
}
.jv[data-palette="frost"][data-theme="dark"]{
  --jv-bg:#041322;--jv-mesh-a:rgba(14,165,233,.46);--jv-mesh-b:rgba(56,189,248,.28);--jv-mesh-c:rgba(3,105,161,.44);
  --jv-glass:rgba(12,46,76,.74);--jv-glass-2:rgba(16,60,98,.82);--jv-glass-3:#12446E;--jv-rim:rgba(56,189,248,.30);
  --jv-float:#0A2B47;--jv-surface:#09253E;--jv-surface-2:rgba(56,189,248,.12);
  --jv-well:rgba(56,189,248,.14);--jv-line:rgba(125,211,252,.18);--jv-line-2:rgba(125,211,252,.32);
  --jv-shadow:0 1px 0 rgba(186,230,253,.14) inset,0 26px 52px -26px rgba(0,0,0,.84);
  --jv-shadow-pop:0 26px 64px -18px rgba(0,0,0,.86),0 0 0 1px rgba(56,189,248,.26);
  --jv-text:#F0F9FF;--jv-muted:#A8D5F2;--jv-faint:#79B4DC;
  --jv-primary:#38BDF8;--jv-primary-2:#7DD3FC;--jv-primary-ink:#BAE6FD;--jv-primary-soft:rgba(56,189,248,.22);
  --jv-pill:#38BDF8;--jv-on-pill:#031524;--jv-dock:rgba(8,38,64,.92);--jv-on-dock:#F0F9FF;
  --jv-tile-hero:#0284C7;--jv-tile-mint:#0B3354;--jv-tile-sand:#092742;--jv-tile-amber:#103C62;
  --jv-forest:#082640;--jv-oc-1:#38BDF8;--jv-oc-2:#E0F2FE;--jv-oc-3:#0EA5E9;
  --jv-c1:#38BDF8;--jv-c2:#7DD3FC;--jv-c3:#0EA5E9;--jv-c4:#60A5FA;--jv-c5:#22D3EE;
  --jv-hatch:rgba(56,189,248,.32);--jv-hatch-bg:rgba(56,189,248,.09);
  --jv-up:#38BDF8;--jv-up-soft:rgba(56,189,248,.22);--jv-down:#FB7185;--jv-down-soft:rgba(251,113,133,.20);
  --jv-warn:#93C5FD;--jv-warn-soft:rgba(147,197,253,.20);--jv-sea:#38BDF8;--jv-sea-soft:rgba(56,189,248,.22);
  --jv-spot-a:rgba(56,189,248,.28);--jv-spot-b:rgba(125,211,252,.20);--jv-rim-glow:rgba(56,189,248,.74);
  --jv-hover-shadow:0 28px 56px -16px rgba(0,0,0,.88),0 0 36px -6px rgba(56,189,248,.46);
  --jv-liquid-tab-hover:#7DD3FC;--jv-liquid-tab-sheen:rgba(255,255,255,.84);
  --jv-liquid-dock-active:#0284C7;--jv-liquid-dock-hover:#38BDF8;--jv-liquid-dock-glow:rgba(56,189,248,.74);
  background:linear-gradient(150deg,#031120 0%,#08233C 52%,#041729 100%);
}
.jv[data-palette="violet"]{
  --jv-bg:#DFD0F7;--jv-mesh-a:rgba(109,40,217,.32);--jv-mesh-b:rgba(217,155,38,.28);--jv-mesh-c:rgba(216,195,250,.96);
  --jv-glass:rgba(252,249,255,.86);--jv-glass-2:rgba(244,237,255,.92);--jv-glass-3:#FFFFFF;--jv-rim:rgba(91,33,182,.26);
  --jv-float:#FBF8FF;--jv-surface:#FDFBFF;--jv-surface-2:rgba(221,203,250,.60);
  --jv-well:rgba(91,33,182,.11);--jv-line:rgba(91,33,182,.17);--jv-line-2:rgba(91,33,182,.29);
  --jv-shadow:0 1px 0 rgba(255,255,255,.94) inset,0 24px 48px -24px rgba(59,7,100,.28);
  --jv-shadow-pop:0 26px 64px -18px rgba(46,10,82,.36),0 2px 8px rgba(59,7,100,.10);
  --jv-text:#1D0A38;--jv-muted:#4C2C78;--jv-faint:#6F4E9E;
  --jv-primary:#5B21B6;--jv-primary-2:#7C3AED;--jv-primary-ink:#42148A;--jv-primary-soft:#E4D4FC;
  --jv-pill:#5B21B6;--jv-on-pill:#FAF7FF;--jv-dock:#220A45;--jv-on-dock:#F5EEFF;
  --jv-tile-hero:#4C1D95;--jv-tile-mint:#D6C2FA;--jv-tile-sand:#E4DAF7;--jv-tile-amber:#F6DEA0;
  --jv-forest:#240D4A;--jv-oc-1:#C084FC;--jv-oc-2:#F5C451;--jv-oc-3:#E9D5FF;
  --jv-c1:#5B21B6;--jv-c2:#8B5CF6;--jv-c3:#C2851A;--jv-c4:#B91C66;--jv-c5:#6D28D9;
  --jv-hatch:rgba(91,33,182,.28);--jv-hatch-bg:rgba(124,58,237,.085);
  --jv-up:#5B21B6;--jv-up-soft:#E2D1FC;--jv-down:#BE185D;--jv-down-soft:#FCE0ED;
  --jv-warn:#A16207;--jv-warn-soft:#FBE8B2;--jv-sea:#6D28D9;--jv-sea-soft:#E4D4FC;
  --jv-spot-a:rgba(124,58,237,.25);--jv-spot-b:rgba(217,155,38,.22);--jv-rim-glow:rgba(109,40,217,.68);
  --jv-hover-shadow:0 24px 50px -14px rgba(76,29,149,.38),0 8px 22px -6px rgba(217,155,38,.30);
  --jv-liquid-tab-hover:#6D28D9;--jv-liquid-tab-sheen:rgba(233,213,255,.72);
  --jv-liquid-dock-active:#6D28D9;--jv-liquid-dock-hover:#9333EA;--jv-liquid-dock-glow:rgba(192,132,252,.68);
  background:linear-gradient(150deg,#EAE0FB 0%,#D4BFF3 50%,#E6D8FA 100%);
}
.jv[data-palette="violet"][data-theme="dark"]{
  --jv-bg:#120624;--jv-mesh-a:rgba(139,92,246,.44);--jv-mesh-b:rgba(245,196,81,.24);--jv-mesh-c:rgba(88,28,135,.46);
  --jv-glass:rgba(42,18,82,.74);--jv-glass-2:rgba(56,24,108,.82);--jv-glass-3:#3A1B70;--jv-rim:rgba(192,132,252,.30);
  --jv-float:#26104B;--jv-surface:#210E42;--jv-surface-2:rgba(192,132,252,.12);
  --jv-well:rgba(192,132,252,.14);--jv-line:rgba(216,180,254,.18);--jv-line-2:rgba(216,180,254,.32);
  --jv-shadow:0 1px 0 rgba(233,213,255,.12) inset,0 26px 52px -26px rgba(0,0,0,.86);
  --jv-shadow-pop:0 26px 64px -18px rgba(0,0,0,.88),0 0 0 1px rgba(192,132,252,.26);
  --jv-text:#F8F4FF;--jv-muted:#CDB8EE;--jv-faint:#A68AD4;
  --jv-primary:#C084FC;--jv-primary-2:#E9D5FF;--jv-primary-ink:#E9D5FF;--jv-primary-soft:rgba(192,132,252,.22);
  --jv-pill:#C084FC;--jv-on-pill:#15062B;--jv-dock:rgba(36,14,72,.92);--jv-on-dock:#F8F4FF;
  --jv-tile-hero:#6D28D9;--jv-tile-mint:#2B1456;--jv-tile-sand:#231045;--jv-tile-amber:#3B2910;
  --jv-forest:#220D47;--jv-oc-1:#C084FC;--jv-oc-2:#F5C451;--jv-oc-3:#E9D5FF;
  --jv-c1:#C084FC;--jv-c2:#A855F7;--jv-c3:#F5C451;--jv-c4:#F472B6;--jv-c5:#D8B4FE;
  --jv-hatch:rgba(192,132,252,.32);--jv-hatch-bg:rgba(192,132,252,.09);
  --jv-up:#C084FC;--jv-up-soft:rgba(192,132,252,.22);--jv-down:#F472B6;--jv-down-soft:rgba(244,114,182,.20);
  --jv-warn:#F5C451;--jv-warn-soft:rgba(245,196,81,.22);--jv-sea:#C084FC;--jv-sea-soft:rgba(192,132,252,.22);
  --jv-spot-a:rgba(192,132,252,.28);--jv-spot-b:rgba(245,196,81,.20);--jv-rim-glow:rgba(192,132,252,.72);
  --jv-hover-shadow:0 28px 56px -16px rgba(0,0,0,.90),0 0 36px -6px rgba(168,85,247,.46);
  --jv-liquid-tab-hover:#E9D5FF;--jv-liquid-tab-sheen:rgba(255,255,255,.80);
  --jv-liquid-dock-active:#6D28D9;--jv-liquid-dock-hover:#A855F7;--jv-liquid-dock-glow:rgba(192,132,252,.72);
  background:linear-gradient(150deg,#100521 0%,#1E0B3D 52%,#130728 100%);
}
.jv[data-palette="obsidian"]{
  --jv-bg:#C5CFD4;--jv-mesh-a:rgba(13,148,136,.32);--jv-mesh-b:rgba(15,23,28,.24);--jv-mesh-c:rgba(153,246,228,.54);
  --jv-glass:rgba(244,248,248,.88);--jv-glass-2:rgba(232,239,240,.92);--jv-glass-3:#FFFFFF;--jv-rim:rgba(15,23,28,.26);
  --jv-float:#F5F9F9;--jv-surface:#F7FAFA;--jv-surface-2:rgba(202,216,220,.64);
  --jv-well:rgba(15,23,28,.12);--jv-line:rgba(15,23,28,.18);--jv-line-2:rgba(15,23,28,.30);
  --jv-shadow:0 1px 0 rgba(255,255,255,.92) inset,0 24px 48px -24px rgba(8,14,18,.32);
  --jv-shadow-pop:0 26px 64px -18px rgba(8,14,18,.40),0 2px 8px rgba(8,14,18,.12);
  --jv-text:#0B1114;--jv-muted:#334147;--jv-faint:#52636B;
  --jv-primary:#0B8A7E;--jv-primary-2:#14B8A6;--jv-primary-ink:#065F58;--jv-primary-soft:#C0F2EC;
  --jv-pill:#0E1316;--jv-on-pill:#E8FFFC;--jv-dock:#0B0F12;--jv-on-dock:#EBF7F6;
  --jv-tile-hero:#0E1418;--jv-tile-mint:#A9EAE2;--jv-tile-sand:#CCD6DA;--jv-tile-amber:#B7D5D4;
  --jv-forest:#101619;--jv-oc-1:#2DD4BF;--jv-oc-2:#00E5CE;--jv-oc-3:#CBD5E1;
  --jv-c1:#0B8A7E;--jv-c2:#14B8A6;--jv-c3:#111820;--jv-c4:#475569;--jv-c5:#0891B2;
  --jv-hatch:rgba(11,138,126,.30);--jv-hatch-bg:rgba(20,184,166,.10);
  --jv-up:#087F74;--jv-up-soft:#B8F1EA;--jv-down:#C41E48;--jv-down-soft:#FCDCE5;
  --jv-warn:#141E26;--jv-warn-soft:#CCD7DD;--jv-sea:#0B8A7E;--jv-sea-soft:#C0F2EC;
  --jv-spot-a:rgba(20,184,166,.28);--jv-spot-b:rgba(14,20,24,.20);--jv-rim-glow:rgba(13,148,136,.72);
  --jv-hover-shadow:0 24px 50px -14px rgba(10,16,20,.38),0 8px 22px -6px rgba(20,184,166,.34);
  --jv-liquid-tab-hover:#0B8A7E;--jv-liquid-tab-sheen:rgba(94,234,212,.72);
  --jv-liquid-dock-active:#0D9488;--jv-liquid-dock-hover:#2DD4BF;--jv-liquid-dock-glow:rgba(45,212,191,.74);
  background:linear-gradient(150deg,#CFD8DC 0%,#B8C4C9 50%,#C7D3D6 100%);
}
.jv[data-palette="obsidian"][data-theme="dark"]{
  --jv-bg:#050708;--jv-mesh-a:rgba(20,184,166,.38);--jv-mesh-b:rgba(45,212,191,.20);--jv-mesh-c:rgba(16,32,36,.44);
  --jv-glass:rgba(16,22,26,.88);--jv-glass-2:rgba(22,30,35,.92);--jv-glass-3:#1A2429;--jv-rim:rgba(20,184,166,.34);
  --jv-float:#0E1417;--jv-surface:#0C1114;--jv-surface-2:rgba(45,212,191,.09);
  --jv-well:rgba(255,255,255,.09);--jv-line:rgba(45,212,191,.18);--jv-line-2:rgba(45,212,191,.34);
  --jv-shadow:0 1px 0 rgba(45,212,191,.12) inset,0 26px 52px -26px rgba(0,0,0,.92);
  --jv-shadow-pop:0 26px 64px -18px rgba(0,0,0,.92),0 0 0 1px rgba(45,212,191,.28);
  --jv-text:#F0F7F7;--jv-muted:#9EB4B8;--jv-faint:#758E94;
  --jv-primary:#14B8A6;--jv-primary-2:#2DD4BF;--jv-primary-ink:#5EEAD4;--jv-primary-soft:rgba(20,184,166,.22);
  --jv-pill:#14B8A6;--jv-on-pill:#041514;--jv-dock:rgba(14,19,22,.94);--jv-on-dock:#F0F7F7;
  --jv-tile-hero:#0E2C2C;--jv-tile-mint:#0B2E2E;--jv-tile-sand:#141B20;--jv-tile-amber:#0E2528;
  --jv-forest:#0E1518;--jv-oc-1:#2DD4BF;--jv-oc-2:#00E5CE;--jv-oc-3:#94A3B8;
  --jv-c1:#2DD4BF;--jv-c2:#14B8A6;--jv-c3:#94A3B8;--jv-c4:#38BDF8;--jv-c5:#00E5CE;
  --jv-hatch:rgba(45,212,191,.32);--jv-hatch-bg:rgba(20,184,166,.09);
  --jv-up:#2DD4BF;--jv-up-soft:rgba(45,212,191,.20);--jv-down:#FB7185;--jv-down-soft:rgba(251,113,133,.20);
  --jv-warn:#94A3B8;--jv-warn-soft:rgba(148,163,184,.22);--jv-sea:#2DD4BF;--jv-sea-soft:rgba(45,212,191,.20);
  --jv-spot-a:rgba(45,212,191,.28);--jv-spot-b:rgba(0,229,206,.18);--jv-rim-glow:rgba(45,212,191,.76);
  --jv-hover-shadow:0 28px 56px -16px rgba(0,0,0,.94),0 0 38px -6px rgba(20,184,166,.48);
  --jv-liquid-tab-hover:#5EEAD4;--jv-liquid-tab-sheen:rgba(255,255,255,.82);
  --jv-liquid-dock-active:#0D9488;--jv-liquid-dock-hover:#2DD4BF;--jv-liquid-dock-glow:rgba(45,212,191,.76);
  background:linear-gradient(150deg,#040607 0%,#0A0F12 52%,#050809 100%);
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
.jv-delta{display:inline-flex;align-items:center;gap:3px;height:24px;padding:0 9px 0 7px;border-radius:999px;background:var(--jv-up-soft);color:var(--jv-up);font-size:12px;font-weight:700}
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

/* Scoped palette harmonization for Frost Ice, Royal Violet & Obsidian Pro (Jovix Editorial stays 100% untouched) */
.jv[data-palette="frost"] .jv-tile-hero{
  background:linear-gradient(142deg,#075985 0%,#0284C7 58%,#0EA5E9 100%);
  --jv-text:#F2FAFF;--jv-muted:rgba(242,250,255,.86);--jv-faint:rgba(242,250,255,.74);
  --jv-up:#E0F2FE;--jv-up-soft:rgba(224,242,254,.24);--jv-down:#FFE4E6;--jv-down-soft:rgba(251,113,133,.28);
  --jv-primary:#F2FAFF;--jv-primary-ink:#F2FAFF;--jv-c1:#F2FAFF;--jv-c2:rgba(242,250,255,.46);--jv-c3:#BAE6FD;
}
.jv[data-palette="frost"]:not([data-theme="dark"]) .jv-tile-mint,
.jv[data-palette="frost"]:not([data-theme="dark"]) .jv-tile-sand,
.jv[data-palette="frost"]:not([data-theme="dark"]) .jv-tile-amber{
  --jv-text:#062136;--jv-muted:rgba(6,33,54,.78);--jv-faint:rgba(6,33,54,.66);
  --jv-well:rgba(3,105,161,.13);--jv-line:rgba(3,105,161,.20);--jv-line-2:rgba(3,105,161,.32);
  --jv-surface:rgba(255,255,255,.88);--jv-up:#0369A1;--jv-up-soft:rgba(255,255,255,.84);
  --jv-down:#BE123C;--jv-down-soft:rgba(255,255,255,.86);
  --jv-c1:#0369A1;--jv-c2:rgba(3,105,161,.32);--jv-c3:#0284C7;
}
.jv[data-palette="frost"] .jv-forest{
  background:radial-gradient(125% 120% at 100% 0%,rgba(14,165,233,.54),transparent 58%),linear-gradient(155deg,var(--jv-forest),#041526);
  box-shadow:inset 0 0 0 1px rgba(125,211,252,.22),var(--jv-shadow);
  --jv-text:#F0F9FF;--jv-muted:rgba(240,249,255,.82);--jv-faint:rgba(240,249,255,.68);
  --jv-surface:#0B2F4D;--jv-up:#7DD3FC;--jv-up-soft:rgba(56,189,248,.22);--jv-down:#FDA4AF;--jv-down-soft:rgba(253,164,175,.20);
  --jv-primary:#38BDF8;--jv-primary-ink:#BAE6FD;
}

.jv[data-palette="violet"] .jv-tile-hero{
  background:linear-gradient(142deg,#3B0764 0%,#5B21B6 56%,#7C3AED 100%);
  --jv-text:#FAF7FF;--jv-muted:rgba(250,247,255,.86);--jv-faint:rgba(250,247,255,.72);
  --jv-up:#F5C451;--jv-up-soft:rgba(245,196,81,.22);--jv-down:#FBCFE8;--jv-down-soft:rgba(244,114,182,.26);
  --jv-primary:#FAF7FF;--jv-primary-ink:#FAF7FF;--jv-c1:#FAF7FF;--jv-c2:rgba(250,247,255,.44);--jv-c3:#F5C451;
}
.jv[data-palette="violet"]:not([data-theme="dark"]) .jv-tile-mint,
.jv[data-palette="violet"]:not([data-theme="dark"]) .jv-tile-sand,
.jv[data-palette="violet"]:not([data-theme="dark"]) .jv-tile-amber{
  --jv-text:#1D0A38;--jv-muted:rgba(29,10,56,.78);--jv-faint:rgba(29,10,56,.66);
  --jv-well:rgba(91,33,182,.13);--jv-line:rgba(91,33,182,.20);--jv-line-2:rgba(91,33,182,.32);
  --jv-surface:rgba(255,255,255,.86);--jv-up:#5B21B6;--jv-up-soft:rgba(255,255,255,.82);
  --jv-down:#BE185D;--jv-down-soft:rgba(255,255,255,.84);
  --jv-c1:#5B21B6;--jv-c2:rgba(91,33,182,.32);--jv-c3:#C2851A;
}
.jv[data-palette="violet"] .jv-forest{
  background:radial-gradient(125% 120% at 100% 0%,rgba(139,92,246,.52),transparent 58%),radial-gradient(85% 75% at 0% 100%,rgba(245,196,81,.22),transparent 56%),linear-gradient(155deg,var(--jv-forest),#110524);
  box-shadow:inset 0 0 0 1px rgba(192,132,252,.24),var(--jv-shadow);
  --jv-text:#F8F4FF;--jv-muted:rgba(248,244,255,.82);--jv-faint:rgba(248,244,255,.68);
  --jv-surface:#25114A;--jv-up:#D8B4FE;--jv-up-soft:rgba(192,132,252,.22);--jv-down:#FBCFE8;--jv-down-soft:rgba(244,114,182,.20);
  --jv-primary:#C084FC;--jv-primary-ink:#E9D5FF;
}

.jv[data-palette="obsidian"] .jv-tile-hero{
  background:linear-gradient(142deg,#090D0F 0%,#112224 58%,#0D4744 100%);
  box-shadow:inset 0 0 0 1px rgba(45,212,191,.30);
  --jv-text:#F0FAFA;--jv-muted:rgba(240,250,250,.82);--jv-faint:rgba(240,250,250,.68);
  --jv-up:#2DD4BF;--jv-up-soft:rgba(45,212,191,.22);--jv-down:#FDA4AF;--jv-down-soft:rgba(253,164,175,.22);
  --jv-primary:#F0FAFA;--jv-primary-ink:#F0FAFA;--jv-c1:#F0FAFA;--jv-c2:rgba(240,250,250,.42);--jv-c3:#2DD4BF;
}
.jv[data-palette="obsidian"]:not([data-theme="dark"]) .jv-tile-mint,
.jv[data-palette="obsidian"]:not([data-theme="dark"]) .jv-tile-sand,
.jv[data-palette="obsidian"]:not([data-theme="dark"]) .jv-tile-amber{
  --jv-text:#0B1114;--jv-muted:rgba(11,17,20,.78);--jv-faint:rgba(11,17,20,.65);
  --jv-well:rgba(11,17,20,.13);--jv-line:rgba(11,17,20,.20);--jv-line-2:rgba(11,17,20,.32);
  --jv-surface:rgba(255,255,255,.86);--jv-up:#087F74;--jv-up-soft:rgba(255,255,255,.82);
  --jv-down:#C41E48;--jv-down-soft:rgba(255,255,255,.84);
  --jv-c1:#0B8A7E;--jv-c2:rgba(11,17,20,.32);--jv-c3:#0E1418;
}
.jv[data-palette="obsidian"] .jv-forest{
  background:radial-gradient(125% 120% at 100% 0%,rgba(20,184,166,.46),transparent 56%),linear-gradient(155deg,var(--jv-forest),#050708);
  box-shadow:inset 0 0 0 1px rgba(45,212,191,.24),var(--jv-shadow);
  --jv-text:#EFF7F7;--jv-muted:rgba(239,247,247,.80);--jv-faint:rgba(239,247,247,.66);
  --jv-surface:#131C20;--jv-up:#2DD4BF;--jv-up-soft:rgba(45,212,191,.20);--jv-down:#FDA4AF;--jv-down-soft:rgba(253,164,175,.20);
  --jv-primary:#2DD4BF;--jv-primary-ink:#5EEAD4;
}

.jv-hatch{background:repeating-linear-gradient(-45deg,var(--jv-hatch) 0 2px,transparent 2px 7px),var(--jv-hatch-bg)}
.jv-hatch-fc{border:1.5px dashed color-mix(in srgb,var(--jv-primary) 50%,transparent);background:repeating-linear-gradient(-45deg,color-mix(in srgb,var(--jv-hatch) 55%,transparent) 0 2px,transparent 2px 7px)}
.jv-lens{background:linear-gradient(180deg,var(--jv-primary-2),var(--jv-primary) 42%,var(--jv-primary-ink));box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
.jv-lens.is-fc{background:repeating-linear-gradient(-45deg,rgba(255,255,255,.28) 0 2px,transparent 2px 7px),linear-gradient(180deg,var(--jv-primary-2),var(--jv-primary))}
.jv-tip{background:var(--jv-dock);color:var(--jv-on-dock);box-shadow:var(--jv-shadow-pop)}
.jv[data-theme="dark"] .jv-tip{background:#EEF2F0;color:#0B110F}
.jv-tip .is-up{color:#6EE7B7}.jv-tip .is-down{color:#FDBA74}
.jv[data-theme="dark"] .jv-tip .is-up{color:#134E4A}.jv[data-theme="dark"] .jv-tip .is-down{color:#C2410C}
.jv[data-palette="frost"] .jv-tip .is-up{color:#7DD3FC}.jv[data-palette="frost"] .jv-tip .is-down{color:#FDA4AF}
.jv[data-palette="frost"][data-theme="dark"] .jv-tip{background:#ECF6FD;color:#07141E}
.jv[data-palette="frost"][data-theme="dark"] .jv-tip .is-up{color:#0B6B8A}.jv[data-palette="frost"][data-theme="dark"] .jv-tip .is-down{color:#BE3455}
.jv[data-palette="violet"] .jv-tip .is-up{color:#C4A5FF}.jv[data-palette="violet"] .jv-tip .is-down{color:#FDA4B8}
.jv[data-palette="violet"][data-theme="dark"] .jv-tip{background:#F4F0FA;color:#120A20}
.jv[data-palette="violet"][data-theme="dark"] .jv-tip .is-up{color:#3D1E70}.jv[data-palette="violet"][data-theme="dark"] .jv-tip .is-down{color:#B4294E}
.jv[data-palette="obsidian"] .jv-tip .is-up{color:#2DD4BF}.jv[data-palette="obsidian"] .jv-tip .is-down{color:#FDA4AF}
.jv[data-palette="obsidian"][data-theme="dark"] .jv-tip{background:#EFF4F5;color:#0A0E11}
.jv[data-palette="obsidian"][data-theme="dark"] .jv-tip .is-up{color:#0A7870}.jv[data-palette="obsidian"][data-theme="dark"] .jv-tip .is-down{color:#C4344D}

.jv-mesh i{position:absolute;border-radius:50%;filter:blur(72px);opacity:.9}
.jv-mesh i:nth-child(1){width:58vmax;height:58vmax;left:-18vmax;top:-22vmax;background:radial-gradient(closest-side,var(--jv-mesh-a),transparent);animation:jv-drift-a 26s ease-in-out infinite alternate}
.jv-mesh i:nth-child(2){width:64vmax;height:64vmax;right:-20vmax;bottom:-26vmax;background:radial-gradient(closest-side,var(--jv-mesh-b),transparent);animation:jv-drift-b 32s ease-in-out infinite alternate}
.jv-mesh i:nth-child(3){width:46vmax;height:46vmax;right:10vmax;top:-14vmax;background:radial-gradient(closest-side,var(--jv-mesh-c),transparent);animation:jv-drift-c 22s ease-in-out infinite alternate}
@keyframes jv-drift-a{to{transform:translate3d(6vmax,5vmax,0) scale(1.06)}}
@keyframes jv-drift-b{to{transform:translate3d(-6vmax,-4vmax,0) scale(1.08)}}
@keyframes jv-drift-c{to{transform:translate3d(-4vmax,6vmax,0) scale(.94)}}

.jv-dock-btn{position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;opacity:.76;transition:opacity .2s,background-color .2s}
.jv-dock-btn:hover,.jv-dock-btn:focus-visible,.jv-dock-btn[aria-current="page"],.jv-dock-btn[aria-expanded="true"]{opacity:1;background:rgba(255,255,255,.14)}
.jv-dock-btn:focus-visible{outline-color:var(--jv-on-dock)}
.jv-tipr{position:absolute;left:calc(100% + 14px);top:50%;translate:0 -50%;padding:6px 10px;border-radius:10px;background:var(--jv-float);color:var(--jv-text);box-shadow:var(--jv-shadow-pop);font-size:12.5px;font-weight:600;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .18s}
.jv-dock-btn:hover .jv-tipr,.jv-dock-btn:focus-visible .jv-tipr{opacity:1}
@media (max-width:1023.98px){
  .jv-tipr{display:none}
}
.jv-scroll{scrollbar-width:thin;scrollbar-color:var(--jv-line-2) transparent}
.jv-noscroll{scrollbar-width:none}.jv-noscroll::-webkit-scrollbar{display:none}
.jv-row{transition:background-color .15s}
.jv-row:hover{background:var(--jv-surface-2)}
@media (prefers-reduced-motion:reduce){.jv-mesh i{animation:none}}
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
.jv .jv-pane > *:not(.jv-enter-sweep):not(.jv-fx-layer){position:relative;z-index:1}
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
.jv .jv-forest > *:not(.jv-enter-sweep):not(.jv-fx-layer){position:relative;z-index:1}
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
/* Palette-matched hover glows for Frost Ice, Royal Violet & Obsidian Pro */
.jv[data-palette="frost"] .jv-tile-hero::before{
  background:radial-gradient(225px circle at var(--jx) var(--jy),rgba(186,230,253,.32) 0%,rgba(56,189,248,.18) 38%,rgba(186,230,253,.06) 60%,transparent 78%);
}
.jv[data-palette="frost"] .jv-tile-hero::after,
.jv[data-palette="frost"][data-theme="dark"] .jv-tile::after{
  background:linear-gradient(112deg,transparent 15%,rgba(255,255,255,.26) 48%,rgba(186,230,253,.22) 56%,transparent 85%);
}
.jv[data-palette="frost"] .jv-tile:hover{
  box-shadow:inset 0 0 0 1.5px var(--jv-rim-glow),0 24px 44px -14px rgba(14,83,119,.30),0 8px 20px -8px rgba(56,189,248,.26);
}
.jv[data-palette="frost"] .jv-tile-hero:hover{
  box-shadow:inset 0 0 0 1.5px rgba(186,230,253,.72),0 26px 50px -14px rgba(8,48,74,.58),0 0 32px -6px rgba(125,211,252,.44);
}
.jv[data-palette="frost"] .jv-tile-amber:hover{
  box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--jv-c3) 65%,transparent),0 24px 44px -14px rgba(2,132,199,.30),0 6px 18px -6px rgba(56,189,248,.24);
}
.jv[data-palette="violet"] .jv-tile-hero::before{
  background:radial-gradient(225px circle at var(--jx) var(--jy),rgba(216,192,255,.30) 0%,rgba(232,188,98,.16) 38%,rgba(196,165,255,.05) 60%,transparent 78%);
}
.jv[data-palette="violet"] .jv-tile-hero::after,
.jv[data-palette="violet"][data-theme="dark"] .jv-tile::after{
  background:linear-gradient(112deg,transparent 15%,rgba(255,255,255,.22) 48%,rgba(216,192,255,.22) 56%,transparent 85%);
}
.jv[data-palette="violet"] .jv-tile:hover{
  box-shadow:inset 0 0 0 1.5px var(--jv-rim-glow),0 24px 44px -14px rgba(61,30,112,.30),0 8px 20px -8px rgba(194,146,56,.22);
}
.jv[data-palette="violet"] .jv-tile-hero:hover{
  box-shadow:inset 0 0 0 1.5px rgba(216,192,255,.68),0 26px 50px -14px rgba(34,14,68,.62),0 0 32px -6px rgba(196,165,255,.40);
}
.jv[data-palette="violet"] .jv-tile-amber:hover{
  box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--jv-c3) 65%,transparent),0 24px 44px -14px rgba(185,133,36,.32),0 6px 18px -6px rgba(194,146,56,.22);
}
.jv[data-palette="obsidian"] .jv-tile-hero::before{
  background:radial-gradient(225px circle at var(--jx) var(--jy),rgba(45,212,191,.30) 0%,rgba(103,243,223,.14) 38%,rgba(45,212,191,.05) 60%,transparent 78%);
}
.jv[data-palette="obsidian"] .jv-tile-hero::after,
.jv[data-palette="obsidian"][data-theme="dark"] .jv-tile::after{
  background:linear-gradient(112deg,transparent 15%,rgba(255,255,255,.22) 48%,rgba(45,212,191,.22) 56%,transparent 85%);
}
.jv[data-palette="obsidian"] .jv-tile:hover{
  box-shadow:inset 0 0 0 1.5px var(--jv-rim-glow),0 24px 44px -14px rgba(15,20,24,.32),0 8px 20px -8px rgba(20,184,166,.26);
}
.jv[data-palette="obsidian"] .jv-tile-hero:hover{
  box-shadow:inset 0 0 0 1.5px rgba(45,212,191,.70),0 26px 50px -14px rgba(8,12,14,.68),0 0 32px -6px rgba(45,212,191,.42);
}
.jv[data-palette="obsidian"] .jv-tile-amber:hover{
  box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--jv-primary) 62%,transparent),0 24px 44px -14px rgba(15,20,24,.30),0 6px 18px -6px rgba(20,184,166,.24);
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
.jv .jv-surface-card:not(.jv-float) > *:not(.jv-enter-sweep):not(.jv-fx-layer){position:relative;z-index:1}
.jv .jv-surface-card:not(.jv-float):hover{
  transform:translateY(-3.5px) scale(1.012);
  border-color:var(--jv-rim-glow);
  box-shadow:0 16px 32px -14px rgba(19,78,74,.24),0 0 0 1px color-mix(in srgb,var(--jv-primary) 28%,transparent);
}
.jv[data-palette="frost"] .jv-surface-card:not(.jv-float):hover{
  box-shadow:0 16px 32px -14px rgba(14,83,119,.26),0 0 0 1px color-mix(in srgb,var(--jv-primary) 30%,transparent);
}
.jv[data-palette="violet"] .jv-surface-card:not(.jv-float):hover{
  box-shadow:0 16px 32px -14px rgba(61,30,112,.26),0 0 0 1px color-mix(in srgb,var(--jv-primary) 30%,transparent);
}
.jv[data-palette="obsidian"] .jv-surface-card:not(.jv-float):hover{
  box-shadow:0 16px 32px -14px rgba(15,20,24,.28),0 0 0 1px color-mix(in srgb,var(--jv-primary) 32%,transparent);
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
  min-width:0;
  border-radius:14px;
  padding:12px 14px;
  margin:0;
  border:1px solid rgba(255,255,255,.12);
  background:rgba(255,255,255,.045);
  transition:translate .26s cubic-bezier(.16,1,.3,1),scale .26s cubic-bezier(.16,1,.3,1),background-color .22s ease,border-color .22s ease,box-shadow .26s ease;
}
.jv .jv-stat-box:hover{
  background:rgba(255,255,255,.11);
  border-color:color-mix(in srgb,var(--jv-oc-1) 56%,transparent);
  box-shadow:0 12px 24px -10px rgba(0,0,0,.48);
}
.jv .jv-stat-box:hover .jv-stat-num{
  color:var(--jv-oc-1);
  transform:scale(1.04);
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
@keyframes jv-swatch-dance{
  0%,100%{transform:translateY(0) scale(1)}
  38%{transform:translateY(-6px) scale(1.26)}
  70%{transform:translateY(-1px) scale(1.12)}
}
.jv .jv-picker-card{
  position:relative;
  overflow:hidden;
  transition:translate .3s cubic-bezier(.16,1,.3,1),scale .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .24s ease,background-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-picker-card::before{
  content:'';
  position:absolute;
  inset:0;
  border-radius:inherit;
  background:radial-gradient(210px circle at var(--jx) var(--jy),var(--jv-spot-a) 0%,var(--jv-spot-b) 42%,transparent 76%);
  filter:blur(5px);
  opacity:0;
  pointer-events:none;
  transition:opacity .42s cubic-bezier(.22,1,.36,1);
  z-index:0;
}
.jv .jv-picker-card > *:not(.jv-fx-layer){position:relative;z-index:1}
.jv .jv-picker-rail{
  left:10%;
  right:10%;
  bottom:0;
  height:2.5px;
  border-radius:999px;
  z-index:3 !important;
  background:linear-gradient(90deg,var(--jv-primary),var(--jv-c3),var(--jv-primary-2));
  transform:scaleX(0);
  transform-origin:left center;
  opacity:0;
  transition:transform .34s cubic-bezier(.16,1,.3,1),opacity .24s ease;
}
.jv .jv-picker-card.is-active > .jv-picker-rail{
  transform:scaleX(.55);
  opacity:.72;
}
.jv .jv-picker-card:hover{
  transform:none;
  translate:0 -6px;
  scale:1.034;
  border-color:var(--jv-rim-glow) !important;
  box-shadow:0 22px 42px -12px color-mix(in srgb,var(--jv-primary) 42%,transparent),0 0 0 1.5px color-mix(in srgb,var(--jv-primary) 48%,transparent);
}
.jv .jv-picker-card:hover::before{opacity:1}
.jv .jv-picker-card:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .74s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-picker-card:hover > .jv-picker-rail{
  transform:scaleX(1);
  opacity:1;
}
.jv .jv-picker-name{
  transition:transform .28s cubic-bezier(.16,1,.3,1),color .22s ease;
}
.jv .jv-picker-card:hover .jv-picker-name{
  transform:translateX(3px);
  color:var(--jv-primary-ink);
}
.jv .jv-picker-card:hover .jv-palette-dot{
  animation:jv-swatch-dance .78s cubic-bezier(.22,1,.36,1) infinite;
  animation-delay:calc(var(--jv-idx,0) * 95ms);
  box-shadow:0 8px 16px -4px color-mix(in srgb,var(--jv-primary) 45%,transparent);
}
.jv .jv-picker-card:hover .jv-palette-dots{
  gap:5px;
}
.jv .jv-palette-dots{transition:gap .28s cubic-bezier(.16,1,.3,1)}
.jv .jv-palette-dot{
  transition:transform .3s cubic-bezier(.16,1,.3,1),box-shadow .26s ease;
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
@keyframes jv-beam-travel{
  0%{stroke-dashoffset:122;opacity:0}
  10%{opacity:1}
  82%{opacity:1}
  100%{stroke-dashoffset:-22;opacity:0}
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
.jv .jv-neural-paused .jv-neural-core{
  animation-play-state:paused !important;
}
.jv .jv-neural-core{
  background:radial-gradient(120% 120% at 30% 20%,color-mix(in srgb,var(--jv-oc-1) 24%,rgba(19,35,31,.92)),rgba(11,21,18,.96));
  animation:jv-core-breathe 3.2s ease-in-out infinite;
  transition:transform .32s cubic-bezier(.16,1,.3,1),box-shadow .32s ease,border-color .28s ease;
}
.jv[data-palette="frost"] .jv-neural-core{
  background:radial-gradient(120% 120% at 30% 20%,color-mix(in srgb,var(--jv-oc-1) 24%,rgba(10,34,54,.94)),rgba(6,19,30,.98));
}
.jv[data-palette="violet"] .jv-neural-core{
  background:radial-gradient(120% 120% at 30% 20%,color-mix(in srgb,var(--jv-oc-1) 24%,rgba(28,16,52,.94)),rgba(12,7,22,.98));
}
.jv[data-palette="obsidian"] .jv-neural-core{
  background:radial-gradient(120% 120% at 30% 20%,color-mix(in srgb,var(--jv-oc-1) 24%,rgba(18,24,28,.94)),rgba(8,10,12,.98));
}
.jv .jv-neural-core:hover,
.jv .jv-neural-core[data-surge="true"]{
  transform:scale(1.055);
  border-color:color-mix(in srgb,var(--jv-oc-1) 90%,white);
  box-shadow:0 0 0 2px color-mix(in srgb,var(--jv-oc-1) 52%,transparent),0 0 46px -2px color-mix(in srgb,var(--jv-oc-1) 78%,transparent);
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
@keyframes jv-runway-wave{
  0%,100%{transform:scaleY(1);filter:brightness(1)}
  40%{transform:scaleY(1.42);filter:brightness(1.25)}
  72%{transform:scaleY(.90);filter:brightness(1.06)}
}
@keyframes jv-bar-comet{
  0%{transform:translateX(-110%);opacity:0}
  20%{opacity:1}
  80%{opacity:1}
  100%{transform:translateX(260%);opacity:0}
}
@keyframes jv-trophy-pop{
  0%,100%{transform:scale(1.16) rotate(-6deg)}
  35%{transform:scale(1.30) rotate(10deg)}
  68%{transform:scale(1.22) rotate(-8deg)}
}
@keyframes jv-alert-wiggle{
  0%,100%{transform:scale(1.22) rotate(0deg)}
  22%{transform:scale(1.30) rotate(-14deg)}
  48%{transform:scale(1.30) rotate(14deg)}
  74%{transform:scale(1.24) rotate(-8deg)}
}
@keyframes jv-target-spin{
  0%{transform:scale(1) rotate(0deg)}
  45%{transform:scale(1.32) rotate(95deg)}
  100%{transform:scale(1.18) rotate(180deg)}
}

/* Shared Non-Interactive Hover FX Layers (never clobbered by z-index/position rules) */
.jv .jv-fx-layer{
  position:absolute !important;
  pointer-events:none;
}
.jv .jv-hover-sheen{
  inset:0;
  width:52%;
  z-index:2 !important;
  background:linear-gradient(112deg,transparent 14%,rgba(255,255,255,.36) 46%,color-mix(in srgb,var(--jv-primary-2) 26%,white) 56%,transparent 86%);
  transform:translateX(-150%) skewX(-22deg);
  opacity:0;
}
.jv[data-theme="dark"] .jv-hover-sheen,
.jv .jv-hover-sheen-oc{
  background:linear-gradient(112deg,transparent 14%,rgba(255,255,255,.18) 46%,color-mix(in srgb,var(--jv-oc-1) 30%,transparent) 56%,transparent 86%);
}
.jv .jv-top-laser{
  top:0;
  left:10%;
  right:10%;
  height:2.5px;
  border-radius:999px;
  z-index:3 !important;
  background:linear-gradient(90deg,transparent,var(--jv-primary),var(--jv-c3),var(--jv-primary-2),transparent);
  box-shadow:0 0 12px color-mix(in srgb,var(--jv-primary) 58%,transparent);
  transform:scaleX(0);
  opacity:0;
  transition:transform .38s cubic-bezier(.16,1,.3,1),opacity .26s ease;
}
.jv .jv-top-laser-warm{
  background:linear-gradient(90deg,transparent,var(--jv-c3),var(--jv-warn),var(--jv-primary),transparent);
  box-shadow:0 0 12px color-mix(in srgb,var(--jv-c3) 58%,transparent);
}
.jv .jv-top-laser-oc{
  background:linear-gradient(90deg,transparent,var(--jv-oc-1),var(--jv-oc-2),var(--jv-oc-3),transparent);
  box-shadow:0 0 14px color-mix(in srgb,var(--jv-oc-1) 66%,transparent);
}

/* ── SUPER-ALIVE HOVER: AI INSIGHTS TAB (ALL CARDS + SUB-CARDS) ─────────── */
/* Uses individual CSS translate & scale so Framer Motion inline transform:none NEVER blocks hover lift */
.jv .jv-ins-card{
  transition:translate .34s cubic-bezier(.16,1,.3,1),scale .34s cubic-bezier(.16,1,.3,1),box-shadow .34s ease,border-color .28s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-ins-card:hover{
  translate:0 -6px;
  scale:1.012;
}
.jv .jv-ins-card:hover > .jv-top-laser{
  transform:scaleX(1);
  opacity:1;
}
.jv .jv-ins-title{
  transition:transform .3s cubic-bezier(.16,1,.3,1),color .24s ease;
}
.jv .jv-ins-card:hover .jv-ins-title{
  transform:translateX(4px);
}
.jv .jv-pane.jv-ins-card:hover .jv-ins-title{
  color:var(--jv-primary-ink);
}
.jv .jv-ins-brief:hover .jv-ins-title{
  color:var(--jv-oc-1);
}

/* Executive Brief glowing sub-cards + neatly contained stat boxes */
.jv .jv-ins-brief-sub{
  transition:translate .3s cubic-bezier(.16,1,.3,1),scale .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .24s ease,background-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-ins-brief-sub:hover{
  translate:0 -6px;
  scale:1.028;
  background:rgba(255,255,255,.11);
  border-color:color-mix(in srgb,var(--jv-oc-1) 76%,transparent);
  box-shadow:0 20px 38px -12px rgba(0,0,0,.64),0 0 28px -6px color-mix(in srgb,var(--jv-oc-1) 48%,transparent);
}
.jv .jv-ins-brief-sub:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .78s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-ins-brief-sub:hover .jv-ins-sub-label{
  color:var(--jv-oc-1);
}
.jv .jv-ins-brief .jv-stat-box{
  transition:translate .28s cubic-bezier(.16,1,.3,1),scale .28s cubic-bezier(.16,1,.3,1),background-color .22s ease,border-color .24s ease,box-shadow .28s ease;
}
.jv .jv-ins-brief .jv-stat-box::after{
  content:'';
  position:absolute;
  left:12%;
  right:12%;
  bottom:0;
  height:2.5px;
  border-radius:999px;
  background:linear-gradient(90deg,var(--jv-oc-1),var(--jv-oc-2));
  transform:scaleX(0);
  opacity:0;
  transition:transform .3s cubic-bezier(.16,1,.3,1),opacity .22s ease;
}
.jv .jv-ins-brief .jv-stat-box:hover{
  translate:0 -4px;
  scale:1.02;
  background:rgba(255,255,255,.13);
  border-color:color-mix(in srgb,var(--jv-oc-1) 66%,transparent);
  box-shadow:0 14px 26px -10px rgba(0,0,0,.55),0 0 20px -6px color-mix(in srgb,var(--jv-oc-1) 40%,transparent);
}
.jv .jv-ins-brief .jv-stat-box:hover::after{
  transform:scaleX(1);
  opacity:1;
}
.jv .jv-ins-brief .jv-stat-box:hover .jv-stat-num{
  text-shadow:0 0 16px color-mix(in srgb,var(--jv-oc-1) 55%,transparent);
}

/* Key Business Signals rows — sliding lift & sweeping sheen */
.jv .jv-ins-signal-row{
  transition:translate .3s cubic-bezier(.16,1,.3,1),scale .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .24s ease,background-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-ins-signal-row:hover{
  translate:6px -4px;
  scale:1.022;
  background:var(--jv-glass-3);
  box-shadow:0 18px 34px -12px color-mix(in srgb,var(--jv-primary) 34%,transparent),0 0 0 1.5px var(--jv-rim-glow);
}
.jv .jv-ins-signal-row:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .76s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-ins-num-badge{
  transition:scale .3s cubic-bezier(.16,1,.3,1),rotate .3s cubic-bezier(.16,1,.3,1),box-shadow .28s ease;
}
@keyframes jv-sonar-loop{
  0%{transform:scale(.85);opacity:.92}
  100%{transform:scale(2.35);opacity:0}
}
.jv .jv-signal-sonar{
  position:absolute;
  inset:-2px;
  border-radius:999px;
  border:1.5px solid var(--jv-primary);
  opacity:0;
  pointer-events:none;
}
.jv .jv-ins-signal-row:hover .jv-ins-num-badge{
  scale:1.24;
  rotate:-10deg;
  box-shadow:0 0 18px -2px color-mix(in srgb,var(--jv-primary) 72%,transparent);
}
.jv .jv-ins-signal-row:hover .jv-signal-sonar{
  animation:jv-sonar-loop 1.1s cubic-bezier(.16,1,.3,1) infinite;
}

/* Data Gaps rows — active radar lift, alert icon wiggle + beacon glow */
.jv .jv-ins-gap-row,
.jv .jv-ins-gap-ok{
  transition:translate .3s cubic-bezier(.16,1,.3,1),scale .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .24s ease,background-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-ins-gap-row:hover{
  translate:6px -4px;
  scale:1.022;
  background:var(--jv-glass-3);
  border-color:color-mix(in srgb,var(--jv-warn) 68%,transparent);
  box-shadow:0 18px 34px -12px color-mix(in srgb,var(--jv-warn) 32%,transparent),0 0 0 1px color-mix(in srgb,var(--jv-warn) 42%,transparent);
}
.jv .jv-ins-gap-row:hover::after{
  background:linear-gradient(180deg,var(--jv-warn),var(--jv-primary));
}
.jv .jv-ins-gap-row:hover > .jv-hover-sheen,
.jv .jv-ins-gap-ok:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .76s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-ins-gap-row:hover .jv-gap-alert{
  animation:jv-alert-wiggle .72s cubic-bezier(.22,1,.36,1) infinite;
  filter:drop-shadow(0 0 8px color-mix(in srgb,var(--jv-warn) 72%,transparent));
}
.jv .jv-ins-gap-ok:hover{
  translate:0 -4px;
  scale:1.024;
  box-shadow:0 16px 30px -12px color-mix(in srgb,var(--jv-up) 36%,transparent),0 0 0 1.5px color-mix(in srgb,var(--jv-up) 48%,transparent);
}

/* Recommended KPI Dictionary cards — snappy command-deck tile pop + top laser + live beacon */
.jv .jv-ins-kpi-card{
  transition:translate .3s cubic-bezier(.16,1,.3,1),scale .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .24s ease,background-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-ins-kpi-card:hover{
  translate:0 -6px;
  scale:1.032;
  background:var(--jv-glass-3);
  border-color:var(--jv-rim-glow);
  box-shadow:0 20px 38px -12px color-mix(in srgb,var(--jv-primary) 36%,transparent),0 0 0 1.5px color-mix(in srgb,var(--jv-primary) 42%,transparent);
}
.jv .jv-ins-kpi-card:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .74s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-ins-kpi-card:hover > .jv-top-laser{
  transform:scaleX(1);
  opacity:1;
}
.jv .jv-ins-kpi-label{
  transition:transform .28s cubic-bezier(.16,1,.3,1),color .22s ease;
}
.jv .jv-ins-kpi-card:hover .jv-ins-kpi-label{
  transform:translateX(3px);
  color:var(--jv-primary-ink);
}

/* Documents Read by AI cards — scanner beam + pill badge ignition */
.jv .jv-ins-doc-card{
  transition:translate .3s cubic-bezier(.16,1,.3,1),scale .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .24s ease,background-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-ins-doc-card:hover{
  translate:0 -6px;
  scale:1.024;
  background:var(--jv-glass-3);
  border-color:var(--jv-rim-glow);
  box-shadow:0 20px 38px -12px color-mix(in srgb,var(--jv-primary) 34%,transparent),0 0 0 1.5px color-mix(in srgb,var(--jv-primary) 40%,transparent);
}
.jv .jv-ins-doc-card:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .78s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-ins-doc-card:hover > .jv-top-laser{
  transform:scaleX(1);
  opacity:1;
}
.jv .jv-ins-doc-title{
  transition:transform .28s cubic-bezier(.16,1,.3,1),color .22s ease;
}
.jv .jv-ins-doc-card:hover .jv-ins-doc-title{
  transform:translateX(3px);
  color:var(--jv-primary-ink);
}
.jv .jv-ins-doc-period{
  transition:background-color .24s ease,color .24s ease,transform .28s cubic-bezier(.16,1,.3,1),box-shadow .24s ease;
}
.jv .jv-ins-doc-card:hover .jv-ins-doc-period{
  background:var(--jv-primary-soft);
  color:var(--jv-primary-ink);
  transform:scale(1.06);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--jv-primary) 40%,transparent);
}

/* ── SUPER-ALIVE HOVER: OVERVIEW PRIORITIES, CASH RESERVE & UNIT ECONOMICS ─ */
.jv .jv-ov-priorities,
.jv .jv-ov-cash,
.jv .jv-ov-economics{
  transition:translate .34s cubic-bezier(.16,1,.3,1),scale .34s cubic-bezier(.16,1,.3,1),box-shadow .34s ease,border-color .28s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-ov-priorities:hover,
.jv .jv-ov-cash:hover,
.jv .jv-ov-economics:hover{
  translate:0 -6px;
  scale:1.01;
}
.jv .jv-ov-priorities .jv-ov-heading,
.jv .jv-ov-cash h2,
.jv .jv-ov-economics h2{
  transition:transform .28s cubic-bezier(.16,1,.3,1),color .22s ease;
}
.jv .jv-ov-priorities:hover .jv-ov-heading,
.jv .jv-ov-cash:hover h2,
.jv .jv-ov-economics:hover h2{
  transform:translateX(3px);
  color:var(--jv-primary-ink);
}

/* 1. Your business priorities & signals */
.jv .jv-ov-goal-card,
.jv .jv-ov-challenge-card{
  transition:translate .3s cubic-bezier(.16,1,.3,1),scale .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .24s ease,background-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-ov-goal-card:hover,
.jv .jv-ov-challenge-card:hover{
  transform:none;
  translate:0 -6px;
  scale:1.03;
  background:var(--jv-glass-3);
  border-color:var(--jv-rim-glow);
  box-shadow:0 20px 38px -12px color-mix(in srgb,var(--jv-primary) 34%,transparent),0 0 0 1.5px color-mix(in srgb,var(--jv-primary) 42%,transparent);
}
.jv .jv-ov-goal-card:hover > .jv-hover-sheen,
.jv .jv-ov-challenge-card:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .76s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-ov-goal-card:hover > .jv-top-laser,
.jv .jv-ov-challenge-card:hover > .jv-top-laser{
  transform:scaleX(1);
  opacity:1;
}
.jv .jv-ov-goal-card:hover .jv-target-ic,
.jv .jv-cash-goal-card:hover .jv-target-ic{
  color:var(--jv-primary);
  animation:jv-target-spin .68s cubic-bezier(.16,1,.3,1) forwards;
  filter:drop-shadow(0 0 8px color-mix(in srgb,var(--jv-primary) 70%,transparent));
}
.jv .jv-ov-signal-row{
  transition:translate .3s cubic-bezier(.16,1,.3,1),scale .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .24s ease,background-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-ov-signal-row:hover{
  transform:none;
  translate:6px -4px;
  scale:1.022;
  background:var(--jv-glass-3);
  border-color:var(--jv-rim-glow);
  box-shadow:0 18px 34px -12px color-mix(in srgb,var(--jv-primary) 34%,transparent),0 0 0 1px color-mix(in srgb,var(--jv-primary) 38%,transparent);
}
.jv .jv-ov-signal-row:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .74s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-ov-signal-row:hover .jv-ov-spark{
  animation:jv-sparkle-pop .72s cubic-bezier(.16,1,.3,1) infinite;
  color:var(--jv-primary);
  filter:drop-shadow(0 0 8px color-mix(in srgb,var(--jv-primary) 72%,transparent));
}

/* 2. Cash Reserve & Revenue Target */
.jv .jv-cash-reserve-card,
.jv .jv-cash-goal-card,
.jv .jv-cash-flagship-card{
  transition:translate .3s cubic-bezier(.16,1,.3,1),scale .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .24s ease,background-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-cash-reserve-card:hover,
.jv .jv-cash-goal-card:hover,
.jv .jv-cash-flagship-card:hover{
  transform:none;
  translate:0 -5px;
  scale:1.022;
  background:var(--jv-glass-3);
  border-color:var(--jv-rim-glow);
  box-shadow:0 20px 38px -12px color-mix(in srgb,var(--jv-primary) 34%,transparent),0 0 0 1.5px color-mix(in srgb,var(--jv-primary) 42%,transparent);
}
.jv .jv-cash-reserve-card:hover > .jv-hover-sheen,
.jv .jv-cash-goal-card:hover > .jv-hover-sheen,
.jv .jv-cash-flagship-card:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .78s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-cash-reserve-card:hover > .jv-top-laser,
.jv .jv-cash-goal-card:hover > .jv-top-laser{
  transform:scaleX(1);
  opacity:1;
}
.jv .jv-cash-amount,
.jv .jv-goal-pct,
.jv .jv-flagship-rev,
.jv .jv-flagship-name,
.jv .jv-econ-pct{
  display:inline-block;
  transform-origin:left center;
  transition:transform .28s cubic-bezier(.16,1,.3,1),color .22s ease,text-shadow .24s ease;
}
.jv .jv-cash-reserve-card:hover .jv-cash-amount{
  transform:translateX(3px) scale(1.045);
  color:var(--jv-primary-ink);
}
.jv .jv-cash-reserve-card:hover .jv-wallet-ic{
  color:var(--jv-primary);
  transform:scale(1.26) rotate(-12deg);
  filter:drop-shadow(0 0 8px color-mix(in srgb,var(--jv-primary) 65%,transparent));
}
.jv .jv-cash-reserve-card:hover .jv-cash-pill{
  transform:scale(1.08);
  box-shadow:0 6px 16px -4px color-mix(in srgb,var(--jv-primary) 46%,transparent);
}
.jv .jv-runway-block{
  transform-origin:bottom center;
  transition:transform .26s cubic-bezier(.16,1,.3,1),filter .24s ease,box-shadow .24s ease,opacity .22s ease;
}
.jv .jv-cash-reserve-card:hover .jv-runway-block[data-lit="true"],
.jv .jv-runway-strip:hover .jv-runway-block[data-lit="true"]{
  animation:jv-runway-wave .85s cubic-bezier(.22,1,.36,1) infinite;
  animation-delay:calc(var(--jv-idx,0) * 48ms);
  box-shadow:0 0 14px -2px color-mix(in srgb,var(--jv-primary) 66%,transparent);
}
.jv .jv-cash-goal-card:hover .jv-goal-pct{
  transform:scale(1.10);
  text-shadow:0 0 14px color-mix(in srgb,var(--jv-primary) 42%,transparent);
}
.jv .jv-goal-fill::after,
.jv .jv-econ-bar-fill::after{
  content:'';
  position:absolute;
  inset:0;
  width:46%;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.72),transparent);
  transform:translateX(-110%);
  opacity:0;
  pointer-events:none;
}
.jv .jv-cash-goal-card:hover .jv-goal-fill,
.jv .jv-econ-loyalty-card:hover .jv-econ-bar-fill{
  filter:brightness(1.16);
  box-shadow:0 0 16px -2px color-mix(in srgb,var(--jv-primary) 66%,transparent);
}
.jv .jv-cash-goal-card:hover .jv-goal-fill::after,
.jv .jv-econ-loyalty-card:hover .jv-econ-bar-fill::after{
  animation:jv-bar-comet .95s cubic-bezier(.22,1,.36,1) infinite;
}
.jv .jv-cash-flagship-card:hover .jv-trophy-badge{
  animation:jv-trophy-pop .76s cubic-bezier(.22,1,.36,1) infinite;
  box-shadow:0 0 20px -2px color-mix(in srgb,var(--jv-warn) 68%,transparent);
}
.jv .jv-cash-flagship-card:hover .jv-flagship-name{
  transform:translateX(3px);
  color:var(--jv-primary-ink);
}
.jv .jv-cash-flagship-card:hover .jv-flagship-rev{
  transform:scale(1.08);
}

/* 3. Customer & Unit Economics */
.jv .jv-econ-loyalty-card{
  transition:translate .3s cubic-bezier(.16,1,.3,1),scale .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .24s ease,background-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-econ-loyalty-card:hover{
  transform:none;
  translate:0 -5px;
  scale:1.022;
  background:var(--jv-glass-3);
  border-color:var(--jv-rim-glow);
  box-shadow:0 20px 38px -12px color-mix(in srgb,var(--jv-primary) 34%,transparent),0 0 0 1.5px color-mix(in srgb,var(--jv-primary) 42%,transparent);
}
.jv .jv-econ-loyalty-card:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .78s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-econ-loyalty-card:hover .jv-econ-pct{
  transform:scale(1.09);
  text-shadow:0 0 14px color-mix(in srgb,var(--jv-primary) 42%,transparent);
}
.jv .jv-unit-card{
  transition:translate .3s cubic-bezier(.16,1,.3,1),scale .3s cubic-bezier(.16,1,.3,1),border-color .24s ease,box-shadow .3s ease,background-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-unit-rail{
  left:12%;
  right:12%;
  bottom:0;
  height:2.5px;
  border-radius:999px;
  z-index:3 !important;
  background:linear-gradient(90deg,var(--jv-primary),var(--jv-c3),var(--jv-primary-2));
  transform:scaleX(0);
  transform-origin:left center;
  opacity:0;
  transition:transform .34s cubic-bezier(.16,1,.3,1),opacity .24s ease;
}
.jv .jv-unit-card:hover{
  transform:none;
  translate:0 -6px;
  scale:1.038;
  background:var(--jv-glass-3);
  border-color:var(--jv-rim-glow);
  box-shadow:0 20px 36px -12px color-mix(in srgb,var(--jv-primary) 38%,transparent),0 0 0 1.5px color-mix(in srgb,var(--jv-primary) 46%,transparent);
}
.jv .jv-unit-card:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .72s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-unit-card:hover > .jv-unit-rail{
  transform:scaleX(1);
  opacity:1;
}
.jv .jv-unit-card:hover .jv-unit-val{
  color:var(--jv-primary-ink);
  transform:translateX(3px) scale(1.09);
  text-shadow:0 0 16px color-mix(in srgb,var(--jv-primary) 34%,transparent);
}
.jv .jv-unit-card:hover .jv-unit-hint{
  color:var(--jv-muted);
}
.jv .jv-unit-val{
  display:inline-block;
  transform-origin:left center;
  transition:transform .28s cubic-bezier(.16,1,.3,1),color .22s ease,text-shadow .24s ease;
}

/* ── SUPER-ALIVE HOVER: FINANCIALS, DATA SOURCES & SETTINGS TABS ────────── */

/* Shared Search Bar Icon & Input Reactive Energy */
.jv .jv-search-ic{
  transition:transform .28s cubic-bezier(.16,1,.3,1),color .22s ease;
}
.jv .jv-search-wrap:hover .jv-search-ic,
.jv .jv-search-wrap:focus-within .jv-search-ic{
  transform:translateY(-50%) scale(1.2) rotate(-10deg);
  color:var(--jv-primary);
}
.jv .jv-search-wrap:hover .jv-input{
  box-shadow:inset 0 0 0 1.5px var(--jv-rim-glow),0 10px 24px -12px color-mix(in srgb,var(--jv-primary) 34%,transparent);
}

/* 1. FINANCIALS TAB — All 5 Cards, P&L Waterfall Rows, Net Profit, Meters & Citations */
.jv .jv-fin-card{
  transition:translate .34s cubic-bezier(.16,1,.3,1),scale .34s cubic-bezier(.16,1,.3,1),box-shadow .34s ease,border-color .28s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-fin-card:hover{
  translate:0 -6px;
  scale:1.01;
}
.jv .jv-fin-table-card:hover{
  translate:0 -5px;
  scale:1.005;
}
.jv .jv-fin-card:hover > .jv-top-laser{
  transform:scaleX(1);
  opacity:1;
}
.jv .jv-fin-title{
  transition:transform .28s cubic-bezier(.16,1,.3,1),color .22s ease;
}
.jv .jv-fin-card:hover .jv-fin-title{
  transform:translateX(4px);
}
.jv .jv-pane.jv-fin-card:hover .jv-fin-title{
  color:var(--jv-primary-ink);
}
.jv .jv-fin-margin:hover .jv-fin-title{
  color:var(--jv-oc-1);
}

/* P&L Statement Rows (Revenue, Expenses, Target Profit) & Itemized Sub-Rows */
.jv .jv-fin-row,
.jv .jv-fin-subrow{
  overflow:hidden;
  transition:translate .28s cubic-bezier(.16,1,.3,1),scale .28s cubic-bezier(.16,1,.3,1),background-color .22s ease,box-shadow .26s ease;
}
.jv .jv-fin-row > *:not(.jv-fx-layer){position:relative;z-index:1}
.jv .jv-fin-row:hover{
  translate:6px -2px;
  scale:1.014;
  background:linear-gradient(90deg,color-mix(in srgb,var(--jv-primary) 16%,transparent),color-mix(in srgb,var(--jv-c3) 8%,transparent) 55%,transparent);
  box-shadow:inset 4px 0 0 var(--jv-primary),0 12px 26px -14px color-mix(in srgb,var(--jv-primary) 34%,transparent);
}
.jv .jv-fin-row-plain:hover{
  transform:none;
}
.jv .jv-fin-row:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .74s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-fin-subrow:hover{
  translate:7px 0;
  scale:1.012;
  background:linear-gradient(90deg,color-mix(in srgb,var(--jv-primary) 13%,transparent),transparent 85%);
  box-shadow:inset 3px 0 0 var(--jv-c2);
}
.jv .jv-fin-num{
  display:inline-block;
  transform-origin:right center;
  transition:transform .28s cubic-bezier(.16,1,.3,1),color .22s ease,text-shadow .24s ease;
}
.jv .jv-fin-row:hover .jv-fin-num,
.jv .jv-fin-subrow:hover .jv-fin-num{
  transform:scale(1.08);
  text-shadow:0 0 14px color-mix(in srgb,var(--jv-primary) 34%,transparent);
}

/* Net Operating Profit Spotlight Sub-Card */
.jv .jv-fin-net-card{
  transition:translate .3s cubic-bezier(.16,1,.3,1),scale .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .24s ease,background-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-fin-net-card:hover{
  translate:0 -6px;
  scale:1.024;
  background:var(--jv-glass-3);
  border-color:var(--jv-rim-glow);
  box-shadow:0 22px 42px -12px color-mix(in srgb,var(--jv-primary) 40%,transparent),0 0 0 1.5px color-mix(in srgb,var(--jv-primary) 46%,transparent);
}
.jv .jv-fin-net-card:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .74s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-fin-net-card:hover > .jv-top-laser{
  transform:scaleX(1);
  opacity:1;
}
.jv .jv-fin-net-card:hover .jv-fin-num{
  transform:scale(1.10);
  text-shadow:0 0 18px color-mix(in srgb,var(--jv-up) 45%,transparent);
}

/* Margin Diagnostics Boxy Meters & Takeaway Box */
.jv .jv-fin-meter{
  position:relative;
  transition:translate .28s cubic-bezier(.16,1,.3,1),scale .28s cubic-bezier(.16,1,.3,1),background-color .22s ease,box-shadow .26s ease;
}
.jv .jv-fin-meter:hover{
  translate:6px -2px;
  scale:1.022;
  background:rgba(255,255,255,.12);
  box-shadow:inset 3.5px 0 0 var(--jv-oc-1),0 14px 28px -12px rgba(0,0,0,.52);
}
.jv .jv-fin-meter .jv-meter-bar{
  transition:transform .28s cubic-bezier(.16,1,.3,1),filter .24s ease,box-shadow .24s ease;
}
.jv .jv-fin-meter:hover .jv-meter-bar{
  transform:scaleY(1.22);
  filter:brightness(1.18);
  box-shadow:0 0 16px -2px color-mix(in srgb,var(--jv-oc-1) 70%,transparent);
}
.jv .jv-fin-meter:hover b{
  color:var(--jv-oc-1);
  transform:scale(1.15);
  text-shadow:0 0 14px color-mix(in srgb,var(--jv-oc-1) 60%,transparent);
}
.jv .jv-fin-takeaway{
  transition:translate .3s cubic-bezier(.16,1,.3,1),scale .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .24s ease,background-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-fin-takeaway:hover{
  translate:0 -5px;
  scale:1.024;
  background:rgba(255,255,255,.11);
  border-color:color-mix(in srgb,var(--jv-oc-1) 72%,transparent);
  box-shadow:0 20px 38px -12px rgba(0,0,0,.62),0 0 26px -6px color-mix(in srgb,var(--jv-oc-1) 46%,transparent);
}
.jv .jv-fin-takeaway:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .76s cubic-bezier(.16,1,.3,1) forwards;
}

/* Verified Figures Table Rows & Empty State */
.jv tr.jv-fin-tr:hover{
  background:linear-gradient(90deg,color-mix(in srgb,var(--jv-primary) 17%,transparent),color-mix(in srgb,var(--jv-c3) 9%,transparent) 55%,transparent);
  box-shadow:inset 4px 0 0 var(--jv-primary);
}
.jv tr.jv-fin-tr:hover td:first-child{
  color:var(--jv-primary-ink);
  transform:translateX(6px);
}
.jv tr.jv-fin-tr:hover td:last-child{
  color:var(--jv-primary-ink);
  transform:scale(1.08);
  text-shadow:0 0 12px color-mix(in srgb,var(--jv-primary) 34%,transparent);
}
.jv .jv-fin-empty{
  transition:transform .28s cubic-bezier(.16,1,.3,1),border-color .24s ease,background-color .24s ease,box-shadow .28s ease;
}
.jv .jv-fin-empty:hover{
  transform:translateY(-3px);
  border-color:var(--jv-rim-glow);
  background:color-mix(in srgb,var(--jv-primary-soft) 32%,transparent);
  box-shadow:0 16px 32px -14px color-mix(in srgb,var(--jv-primary) 30%,transparent);
}

/* 2. DATA SOURCES TAB — 4 Stat Cards, Profile Banner, File Rows & Empty State */
.jv .jv-src-stat{
  transition:translate .3s cubic-bezier(.16,1,.3,1),scale .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .24s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-src-stat:hover{
  transform:none;
  translate:0 -7px;
  scale:1.036;
  box-shadow:inset 0 0 0 1.5px var(--jv-rim-glow),0 22px 42px -12px color-mix(in srgb,var(--jv-primary) 38%,transparent),0 8px 20px -8px color-mix(in srgb,var(--jv-c3) 22%,transparent);
}
.jv .jv-src-stat:hover > .jv-top-laser{
  transform:scaleX(1);
  opacity:1;
}
.jv .jv-src-stat-val{
  display:inline-block;
  transform-origin:left center;
  transition:transform .3s cubic-bezier(.16,1,.3,1),color .22s ease,text-shadow .24s ease;
}
.jv .jv-src-stat:hover .jv-src-stat-val{
  transform:translateX(4px) scale(1.12);
  color:var(--jv-primary-ink);
  text-shadow:0 0 18px color-mix(in srgb,var(--jv-primary) 34%,transparent);
}
.jv .jv-src-stat:hover .jv-src-stat-label{
  color:var(--jv-text);
}

.jv .jv-src-list-card{
  transition:translate .34s cubic-bezier(.16,1,.3,1),scale .34s cubic-bezier(.16,1,.3,1),box-shadow .34s ease,border-color .28s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-src-list-card:hover{
  translate:0 -5px;
  scale:1.006;
}
.jv .jv-src-list-card:hover > .jv-top-laser{
  transform:scaleX(1);
  opacity:1;
}
.jv .jv-src-profile-row,
.jv .jv-src-file-row{
  overflow:hidden;
  transition:translate .28s cubic-bezier(.16,1,.3,1),background-color .22s ease,box-shadow .26s ease;
}
.jv .jv-src-profile-row > *:not(.jv-fx-layer),
.jv .jv-src-file-row > *:not(.jv-fx-layer){position:relative;z-index:1}
.jv .jv-src-profile-row:hover,
.jv .jv-src-file-row:hover{
  transform:none;
  translate:4px 0;
  background:linear-gradient(90deg,color-mix(in srgb,var(--jv-primary) 16%,transparent),color-mix(in srgb,var(--jv-c3) 9%,transparent) 55%,transparent);
  box-shadow:inset 4px 0 0 var(--jv-primary);
}
.jv .jv-src-profile-row:hover > .jv-hover-sheen,
.jv .jv-src-file-row:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .78s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-src-profile-row:hover .jv-src-icon,
.jv .jv-src-file-row:hover .jv-src-icon{
  transform:scale(1.22) rotate(-9deg);
  box-shadow:0 10px 22px -6px color-mix(in srgb,var(--jv-primary) 54%,transparent);
}
.jv .jv-src-row-title{
  transition:transform .28s cubic-bezier(.16,1,.3,1),color .22s ease;
}
.jv .jv-src-profile-row:hover .jv-src-row-title,
.jv .jv-src-file-row:hover .jv-src-row-title{
  transform:translateX(3px);
  color:var(--jv-primary-ink);
}
.jv .jv-src-type-pill{
  transition:background-color .22s ease,color .22s ease,box-shadow .22s ease;
}
.jv .jv-src-file-row:hover .jv-src-type-pill{
  background:var(--jv-primary-soft);
  color:var(--jv-primary-ink);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--jv-primary) 38%,transparent);
}
.jv .jv-src-file-row:hover .jv-row-arrow{
  transform:translateX(7px) scale(1.18);
  color:var(--jv-primary);
}
.jv .jv-src-empty-ic{
  transition:transform .32s cubic-bezier(.16,1,.3,1),background-color .24s ease,color .24s ease,box-shadow .28s ease;
}
.jv .jv-src-empty:hover .jv-src-empty-ic{
  transform:scale(1.18) rotate(-8deg);
  background:var(--jv-primary-soft);
  color:var(--jv-primary-ink);
  box-shadow:0 12px 26px -8px color-mix(in srgb,var(--jv-primary) 44%,transparent);
}

/* 3. SETTINGS TAB — Appearance & Workspace Cards + Metadata Rows */
.jv .jv-set-card{
  transition:translate .34s cubic-bezier(.16,1,.3,1),scale .34s cubic-bezier(.16,1,.3,1),box-shadow .34s ease,border-color .28s ease,--jx .11s cubic-bezier(.22,1,.36,1),--jy .11s cubic-bezier(.22,1,.36,1);
}
.jv .jv-set-card:hover{
  translate:0 -6px;
  scale:1.01;
}
.jv .jv-set-card:hover > .jv-top-laser{
  transform:scaleX(1);
  opacity:1;
}
.jv .jv-set-title{
  transition:transform .28s cubic-bezier(.16,1,.3,1),color .22s ease;
}
.jv .jv-set-card:hover .jv-set-title{
  transform:translateX(4px);
  color:var(--jv-primary-ink);
}
.jv .jv-set-meta-row{
  overflow:hidden;
  transition:translate .28s cubic-bezier(.16,1,.3,1),scale .28s cubic-bezier(.16,1,.3,1),background-color .22s ease,box-shadow .26s ease,border-color .22s ease;
}
.jv .jv-set-meta-row > *:not(.jv-fx-layer){position:relative;z-index:1}
.jv .jv-set-meta-row:hover{
  transform:none;
  translate:6px -2px;
  scale:1.018;
  background:linear-gradient(90deg,color-mix(in srgb,var(--jv-primary) 16%,transparent),color-mix(in srgb,var(--jv-c3) 9%,transparent) 60%,transparent);
  box-shadow:inset 4px 0 0 var(--jv-primary),0 12px 24px -12px color-mix(in srgb,var(--jv-primary) 34%,transparent);
  border-color:color-mix(in srgb,var(--jv-primary) 32%,transparent);
}
.jv .jv-set-meta-row:hover > .jv-hover-sheen{
  animation:jv-sheen-sweep .72s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-set-dt{
  transition:color .22s ease,transform .24s cubic-bezier(.16,1,.3,1);
}
.jv .jv-set-dd{
  transition:color .22s ease,transform .26s cubic-bezier(.16,1,.3,1);
}
.jv .jv-set-meta-row:hover .jv-set-dt{
  color:var(--jv-text);
  transform:translateX(2px);
}
.jv .jv-set-meta-row:hover .jv-set-dd{
  color:var(--jv-primary-ink);
  transform:scale(1.04);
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
  .jv .jv-line-legend-btn,
  .jv .jv-fin-card,
  .jv .jv-fin-row,
  .jv .jv-fin-subrow,
  .jv .jv-fin-meter,
  .jv .jv-src-stat,
  .jv .jv-src-list-card,
  .jv .jv-set-card,
  .jv .jv-set-meta-row{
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
  .jv .jv-meter-row:hover .jv-meter-bar::after,
  .jv .jv-chart-wrap:hover .jv-box-lens::before,
  .jv .jv-dock-liquid-active,
  .jv .jv-line-comet,
  .jv .jv-neural-beam,
  .jv .jv-neural-head,
  .jv .jv-neural-core,
  .jv .jv-enter-sweep,
  .jv .jv-stage-rail-beam,
  .jv .jv-meter-enter-flash,
  .jv .jv-hover-sheen,
  .jv .jv-signal-sonar,
  .jv .jv-gap-alert,
  .jv .jv-target-ic,
  .jv .jv-ov-spark,
  .jv .jv-runway-block,
  .jv .jv-goal-fill::after,
  .jv .jv-econ-bar-fill::after,
  .jv .jv-trophy-badge,
  .jv .jv-picker-card:hover .jv-palette-dot{
    animation:none !important;
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   MOBILE-ONLY RESPONSIVE POLISH (< 1024px & < 640px & Touch Input)
   Strictly media-gated — ZERO changes to Desktop (>= 1024px / fine mouse).
   ═══════════════════════════════════════════════════════════════════════════ */
@media (max-width:1023.98px){
  /* Safe-area bottom clearance above floating mobile dock across all 5 tabs */
  .jv > .relative.z-10{
    padding-bottom:calc(108px + env(safe-area-inset-bottom,0px));
  }
  /* Crisp floating bottom dock pill with safe-area breathing room & tactile rim */
  .jv .jv-dock-shell{
    max-width:calc(100vw - 24px);
    padding:6px 8px;
    gap:4px;
    border:1px solid rgba(255,255,255,.16);
    box-shadow:0 20px 44px -10px rgba(0,0,0,.46),inset 0 1px 0 rgba(255,255,255,.22);
  }
  .jv .jv-dock-btn{
    min-width:44px;
    min-height:44px;
    touch-action:manipulation;
    -webkit-tap-highlight-color:transparent;
  }
  /* Smooth horizontal touch scroll on mobile PillTabs */
  .jv .jv-tabs-track{
    width:100%;
    -webkit-overflow-scrolling:touch;
    overscroll-behavior-x:contain;
    scroll-padding-inline:16px;
  }
  .jv .jv-tabs-pill{
    min-height:40px;
    touch-action:manipulation;
    -webkit-tap-highlight-color:transparent;
  }
}

@media (max-width:639.98px){
  /* Balanced phone container spacing & crisp card radii */
  .jv > .relative.z-10{
    padding-left:14px;
    padding-right:14px;
    padding-top:max(16px,env(safe-area-inset-top,16px));
  }
  .jv .jv-pane,
  .jv .jv-forest,
  .jv .jv-tile{
    border-radius:18px;
  }
  /* Prevent negative-margin rows from kissing card edges on narrow 360px screens */
  .jv .jv-interactive-line{
    margin-left:-6px;
    margin-right:-6px;
    padding-left:8px;
    padding-right:8px;
  }
  .jv .jv-meter-row{
    margin:0 -6px;
    padding:8px 8px;
  }
  /* Comfortable mobile touch buttons & inputs (prevents iOS 16px auto-zoom!) */
  .jv .jv-btn{
    min-height:44px;
    padding:0 14px;
    font-size:13.5px;
    touch-action:manipulation;
    -webkit-tap-highlight-color:transparent;
  }
  .jv .jv-input{
    min-height:44px;
    font-size:16px;
  }
  /* Financials Verified Figures 4-col table -> Clean stacked mobile citation cards */
  .jv .jv-fin-table,
  .jv .jv-fin-table tbody{
    display:block;
    width:100%;
  }
  .jv .jv-fin-table thead{
    display:none;
  }
  .jv .jv-fin-table tbody{
    display:grid;
    gap:10px;
  }
  .jv .jv-fin-table tr.jv-fin-tr{
    display:grid;
    grid-template-columns:1fr;
    gap:6px;
    padding:13px 14px;
    border-radius:14px;
    border:1px solid var(--jv-line);
    background:var(--jv-surface-2);
  }
  .jv .jv-fin-table tr.jv-fin-tr td{
    display:flex;
    align-items:baseline;
    justify-content:space-between;
    gap:12px;
    padding:0 !important;
    text-align:right;
  }
  .jv .jv-fin-table tr.jv-fin-tr td::before{
    content:attr(data-label);
    font-size:11.5px;
    font-weight:600;
    color:var(--jv-faint);
    text-align:left;
    flex-shrink:0;
  }
  .jv .jv-fin-table tr.jv-fin-tr td:first-child{
    padding-bottom:6px !important;
    margin-bottom:2px;
    border-bottom:1px solid var(--jv-line);
    font-size:14.5px;
    text-align:left;
    justify-content:flex-start;
  }
  .jv .jv-fin-table tr.jv-fin-tr td:first-child::before{
    display:none;
  }
  .jv .jv-fin-table tr.jv-fin-tr td:last-child{
    font-size:16px;
    color:var(--jv-primary-ink);
  }
}

/* Touch-only devices: prevent sticky :hover states & deliver crisp native :active press feedback */
@media (hover:none),(pointer:coarse){
  .jv button,
  .jv a{
    -webkit-tap-highlight-color:transparent;
    touch-action:manipulation;
  }
  .jv .jv-pane:hover,
  .jv .jv-forest:hover,
  .jv .jv-tile:hover,
  .jv .jv-surface-card:not(.jv-float):hover,
  .jv .jv-ins-card:hover,
  .jv .jv-ins-brief-sub:hover,
  .jv .jv-ins-signal-row:hover,
  .jv .jv-ins-gap-row:hover,
  .jv .jv-ins-gap-ok:hover,
  .jv .jv-ins-kpi-card:hover,
  .jv .jv-ins-doc-card:hover,
  .jv .jv-ov-priorities:hover,
  .jv .jv-ov-cash:hover,
  .jv .jv-ov-economics:hover,
  .jv .jv-ov-goal-card:hover,
  .jv .jv-ov-challenge-card:hover,
  .jv .jv-ov-signal-row:hover,
  .jv .jv-cash-reserve-card:hover,
  .jv .jv-cash-goal-card:hover,
  .jv .jv-cash-flagship-card:hover,
  .jv .jv-econ-loyalty-card:hover,
  .jv .jv-unit-card:hover,
  .jv .jv-fin-card:hover,
  .jv .jv-fin-row:hover,
  .jv .jv-fin-subrow:hover,
  .jv .jv-fin-net-card:hover,
  .jv .jv-fin-meter:hover,
  .jv .jv-fin-takeaway:hover,
  .jv .jv-src-stat:hover,
  .jv .jv-src-list-card:hover,
  .jv .jv-src-profile-row:hover,
  .jv .jv-src-file-row:hover,
  .jv .jv-set-card:hover,
  .jv .jv-set-meta-row:hover,
  .jv .jv-picker-card:hover{
    translate:none;
    scale:1;
    transform:none;
  }
  .jv .jv-pane:hover::before,
  .jv .jv-forest:hover::before,
  .jv .jv-tile:hover::before,
  .jv .jv-surface-card:not(.jv-float):hover::before,
  .jv .jv-picker-card:hover::before{
    opacity:0;
  }
  .jv .jv-btn:active,
  .jv .jv-picker-card:active,
  .jv .jv-dock-btn:active,
  .jv .jv-src-file-row:active,
  .jv .jv-donut-row:active,
  .jv .jv-neural-node:active{
    transform:scale(.97);
    transition-duration:.12s;
  }
}
`;
