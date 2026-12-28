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
  /* VisionOS Spatial Layered Glass tokens — Jovix Editorial Light */
  --jv-glass-hi:rgba(255,255,255,.86);--jv-glass-lo:rgba(244,240,232,.56);
  --jv-glass-rim-outer:rgba(24,34,30,.12);--jv-glass-bevel-top:rgba(255,255,255,.96);
  --jv-glass-bevel-side:rgba(255,255,255,.72);--jv-glass-bevel-bottom:rgba(24,34,30,.11);
  --jv-glass-caustic:rgba(255,255,255,.76);--jv-glass-caustic-tint:rgba(19,78,74,.14);
  --jv-glass-sub-hi:rgba(255,255,255,.76);--jv-glass-sub-lo:rgba(239,236,230,.46);
  --jv-glass-shadow-rest:0 1px 2px rgba(24,34,30,.05),0 14px 30px -16px rgba(24,34,30,.15),0 28px 56px -30px rgba(19,78,74,.14);
  --jv-glass-shadow-hover:0 2px 4px rgba(24,34,30,.07),0 22px 44px -16px rgba(19,78,74,.24),0 38px 72px -28px rgba(24,34,30,.22);
  --jv-num-shadow:rgba(19,78,74,.22);
  --jv-tile-hero-glass:linear-gradient(148deg,rgba(26,104,98,.92) 0%,rgba(19,78,74,.86) 52%,rgba(13,56,53,.90) 100%);
  --jv-tile-mint-glass:linear-gradient(148deg,rgba(242,250,248,.90) 0%,rgba(226,241,238,.78) 54%,rgba(213,234,229,.74) 100%);
  --jv-tile-sand-glass:linear-gradient(148deg,rgba(252,250,246,.90) 0%,rgba(241,237,229,.80) 54%,rgba(232,226,216,.76) 100%);
  --jv-tile-amber-glass:linear-gradient(148deg,rgba(255,250,235,.92) 0%,rgba(254,242,199,.80) 54%,rgba(251,232,174,.74) 100%);
  /* High-Contrast Chat History Sidebar — Jovix Light */
  --jv-chat-sb-bg:linear-gradient(172deg,#D6D0C3 0%,#C7BFAF 100%);
  --jv-chat-sb-border:rgba(19,78,74,.38);
  --jv-chat-sb-divider:rgba(24,34,30,.18);
  --jv-chat-sb-shadow:0 16px 36px -18px rgba(24,34,30,.32),inset 0 1px 0 rgba(255,255,255,.48);
  --jv-chat-sb-text:#101A17;
  --jv-chat-sb-muted:#2D3D37;
  --jv-chat-sb-surface:rgba(24,34,30,.10);
  --jv-chat-sb-hover:rgba(19,78,74,.15);
  --jv-chat-sb-active-bg:#134E4A;
  --jv-chat-sb-active-text:#FFFFFF;
  --jv-chat-sb-active-border:rgba(15,63,60,.45);
  --jv-chat-sb-menu-bg:#EFECE4;
  --jv-chat-sb-menu-border:rgba(19,78,74,.34);
  --jv-chat-sb-menu-shadow:0 18px 38px -12px rgba(24,34,30,.34),0 2px 8px rgba(24,34,30,.12);
  --jv-chat-sb-danger:#B91C1C;
  --jv-chat-sb-danger-hover:rgba(185,28,28,.13);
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
  /* VisionOS Spatial Layered Glass tokens — Jovix Editorial Dark */
  --jv-glass-hi:rgba(255,255,255,.10);--jv-glass-lo:rgba(12,20,17,.62);
  --jv-glass-rim-outer:rgba(167,243,208,.18);--jv-glass-bevel-top:rgba(255,255,255,.22);
  --jv-glass-bevel-side:rgba(255,255,255,.11);--jv-glass-bevel-bottom:rgba(0,0,0,.52);
  --jv-glass-caustic:rgba(94,234,212,.22);--jv-glass-caustic-tint:rgba(245,158,11,.12);
  --jv-glass-sub-hi:rgba(255,255,255,.075);--jv-glass-sub-lo:rgba(10,18,15,.42);
  --jv-glass-shadow-rest:0 2px 4px rgba(0,0,0,.38),0 18px 36px -18px rgba(0,0,0,.72),0 30px 60px -30px rgba(0,0,0,.78);
  --jv-glass-shadow-hover:0 4px 8px rgba(0,0,0,.44),0 26px 52px -16px rgba(0,0,0,.86),0 0 34px -10px rgba(94,234,212,.26);
  --jv-num-shadow:rgba(0,0,0,.62);
  --jv-tile-hero-glass:linear-gradient(148deg,rgba(26,104,98,.84) 0%,rgba(19,78,74,.78) 54%,rgba(12,48,45,.86) 100%);
  --jv-tile-mint-glass:linear-gradient(148deg,rgba(32,62,56,.82) 0%,rgba(22,41,37,.76) 54%,rgba(15,29,26,.84) 100%);
  --jv-tile-sand-glass:linear-gradient(148deg,rgba(42,52,47,.82) 0%,rgba(29,36,33,.76) 54%,rgba(20,26,23,.84) 100%);
  --jv-tile-amber-glass:linear-gradient(148deg,rgba(62,48,28,.84) 0%,rgba(42,34,21,.78) 54%,rgba(30,24,14,.86) 100%);
  /* High-Contrast Chat History Sidebar — Jovix Dark */
  --jv-chat-sb-bg:linear-gradient(172deg,#172A25 0%,#10201B 100%);
  --jv-chat-sb-border:rgba(94,234,212,.36);
  --jv-chat-sb-divider:rgba(94,234,212,.18);
  --jv-chat-sb-shadow:0 22px 46px -18px rgba(0,0,0,.88),inset 0 1px 0 rgba(94,234,212,.18);
  --jv-chat-sb-text:#F2F8F6;
  --jv-chat-sb-muted:#A8C4BA;
  --jv-chat-sb-surface:rgba(94,234,212,.11);
  --jv-chat-sb-hover:rgba(94,234,212,.16);
  --jv-chat-sb-active-bg:#134E4A;
  --jv-chat-sb-active-text:#F0FDFA;
  --jv-chat-sb-active-border:rgba(94,234,212,.48);
  --jv-chat-sb-menu-bg:#142822;
  --jv-chat-sb-menu-border:rgba(94,234,212,.38);
  --jv-chat-sb-menu-shadow:0 22px 44px -12px rgba(0,0,0,.90),0 0 0 1px rgba(94,234,212,.14);
  --jv-chat-sb-danger:#FDA4AF;
  --jv-chat-sb-danger-hover:rgba(244,63,94,.20);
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
  /* VisionOS Spatial Layered Glass tokens — Frost Ice Light */
  --jv-glass-hi:rgba(255,255,255,.92);--jv-glass-lo:rgba(218,240,255,.64);
  --jv-glass-rim-outer:rgba(3,105,161,.22);--jv-glass-bevel-top:rgba(255,255,255,.98);
  --jv-glass-bevel-side:rgba(255,255,255,.80);--jv-glass-bevel-bottom:rgba(3,105,161,.16);
  --jv-glass-caustic:rgba(255,255,255,.86);--jv-glass-caustic-tint:rgba(14,165,233,.22);
  --jv-glass-sub-hi:rgba(255,255,255,.82);--jv-glass-sub-lo:rgba(204,235,253,.52);
  --jv-glass-shadow-rest:0 1px 2px rgba(3,82,130,.08),0 16px 34px -16px rgba(3,82,130,.22),0 30px 58px -28px rgba(14,165,233,.20);
  --jv-glass-shadow-hover:0 2px 6px rgba(3,82,130,.12),0 24px 48px -16px rgba(3,105,161,.32),0 0 32px -8px rgba(56,189,248,.34);
  --jv-num-shadow:rgba(3,105,161,.26);
  --jv-tile-hero-glass:linear-gradient(145deg,rgba(7,89,133,.90) 0%,rgba(2,132,199,.84) 54%,rgba(14,165,233,.86) 100%);
  --jv-tile-mint-glass:linear-gradient(148deg,rgba(232,248,255,.92) 0%,rgba(184,230,254,.78) 54%,rgba(164,221,252,.74) 100%);
  --jv-tile-sand-glass:linear-gradient(148deg,rgba(242,250,255,.92) 0%,rgba(214,236,252,.80) 54%,rgba(198,228,250,.76) 100%);
  --jv-tile-amber-glass:linear-gradient(148deg,rgba(235,244,255,.92) 0%,rgba(194,220,251,.80) 54%,rgba(176,209,249,.75) 100%);
  /* High-Contrast Chat History Sidebar — Frost Light */
  --jv-chat-sb-bg:linear-gradient(172deg,#9ACDF2 0%,#83BFE9 100%);
  --jv-chat-sb-border:rgba(3,105,161,.44);
  --jv-chat-sb-divider:rgba(3,105,161,.24);
  --jv-chat-sb-shadow:0 18px 38px -18px rgba(3,68,110,.36),inset 0 1px 0 rgba(255,255,255,.55);
  --jv-chat-sb-text:#041A2C;
  --jv-chat-sb-muted:#0C3959;
  --jv-chat-sb-surface:rgba(3,105,161,.14);
  --jv-chat-sb-hover:rgba(3,105,161,.19);
  --jv-chat-sb-active-bg:#0369A1;
  --jv-chat-sb-active-text:#F2FAFF;
  --jv-chat-sb-active-border:rgba(7,78,120,.50);
  --jv-chat-sb-menu-bg:#EBF6FF;
  --jv-chat-sb-menu-border:rgba(3,105,161,.38);
  --jv-chat-sb-menu-shadow:0 18px 38px -12px rgba(3,68,110,.36),0 2px 8px rgba(3,82,130,.14);
  --jv-chat-sb-danger:#BE123C;
  --jv-chat-sb-danger-hover:rgba(190,18,60,.14);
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
  /* VisionOS Spatial Layered Glass tokens — Frost Ice Dark */
  --jv-glass-hi:rgba(56,189,248,.16);--jv-glass-lo:rgba(6,28,48,.74);
  --jv-glass-rim-outer:rgba(125,211,252,.28);--jv-glass-bevel-top:rgba(186,230,253,.32);
  --jv-glass-bevel-side:rgba(125,211,252,.18);--jv-glass-bevel-bottom:rgba(0,0,0,.58);
  --jv-glass-caustic:rgba(125,211,252,.28);--jv-glass-caustic-tint:rgba(14,165,233,.20);
  --jv-glass-sub-hi:rgba(56,189,248,.12);--jv-glass-sub-lo:rgba(8,34,58,.56);
  --jv-glass-shadow-rest:0 2px 5px rgba(0,0,0,.44),0 20px 42px -18px rgba(0,0,0,.78),0 0 26px -12px rgba(56,189,248,.22);
  --jv-glass-shadow-hover:0 4px 10px rgba(0,0,0,.50),0 28px 54px -16px rgba(0,0,0,.88),0 0 40px -8px rgba(56,189,248,.42);
  --jv-num-shadow:rgba(2,18,34,.72);
  --jv-tile-hero-glass:linear-gradient(145deg,rgba(7,108,162,.86) 0%,rgba(2,132,199,.80) 54%,rgba(10,64,104,.88) 100%);
  --jv-tile-mint-glass:linear-gradient(148deg,rgba(18,74,116,.82) 0%,rgba(11,51,84,.76) 54%,rgba(7,35,60,.86) 100%);
  --jv-tile-sand-glass:linear-gradient(148deg,rgba(15,58,94,.82) 0%,rgba(9,39,66,.76) 54%,rgba(6,28,48,.86) 100%);
  --jv-tile-amber-glass:linear-gradient(148deg,rgba(24,84,132,.82) 0%,rgba(16,60,98,.76) 54%,rgba(10,42,72,.86) 100%);
  /* High-Contrast Chat History Sidebar — Frost Dark */
  --jv-chat-sb-bg:linear-gradient(172deg,#0E385E 0%,#072440 100%);
  --jv-chat-sb-border:rgba(125,211,252,.44);
  --jv-chat-sb-divider:rgba(125,211,252,.22);
  --jv-chat-sb-shadow:0 22px 46px -18px rgba(0,0,0,.88),inset 0 1px 0 rgba(186,230,253,.22);
  --jv-chat-sb-text:#F0F9FF;
  --jv-chat-sb-muted:#ABD8F5;
  --jv-chat-sb-surface:rgba(56,189,248,.16);
  --jv-chat-sb-hover:rgba(56,189,248,.22);
  --jv-chat-sb-active-bg:#0369A1;
  --jv-chat-sb-active-text:#FFFFFF;
  --jv-chat-sb-active-border:rgba(186,230,253,.50);
  --jv-chat-sb-menu-bg:#0A2D4C;
  --jv-chat-sb-menu-border:rgba(125,211,252,.44);
  --jv-chat-sb-menu-shadow:0 22px 44px -12px rgba(0,0,0,.90),0 0 0 1px rgba(125,211,252,.18);
  --jv-chat-sb-danger:#FDA4AF;
  --jv-chat-sb-danger-hover:rgba(251,113,133,.22);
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
  /* VisionOS Spatial Layered Glass tokens — Royal Violet Light */
  --jv-glass-hi:rgba(255,253,255,.92);--jv-glass-lo:rgba(232,218,252,.64);
  --jv-glass-rim-outer:rgba(91,33,182,.24);--jv-glass-bevel-top:rgba(255,255,255,.96);
  --jv-glass-bevel-side:rgba(255,255,255,.78);--jv-glass-bevel-bottom:rgba(91,33,182,.16);
  --jv-glass-caustic:rgba(255,255,255,.84);--jv-glass-caustic-tint:rgba(124,58,237,.20);
  --jv-glass-sub-hi:rgba(255,252,255,.82);--jv-glass-sub-lo:rgba(224,207,250,.54);
  --jv-glass-shadow-rest:0 1px 2px rgba(59,7,100,.08),0 16px 34px -16px rgba(59,7,100,.22),0 30px 58px -28px rgba(124,58,237,.20);
  --jv-glass-shadow-hover:0 2px 6px rgba(59,7,100,.12),0 24px 48px -16px rgba(76,29,149,.34),0 0 32px -8px rgba(217,155,38,.28);
  --jv-num-shadow:rgba(76,29,149,.26);
  --jv-tile-hero-glass:linear-gradient(145deg,rgba(68,14,116,.90) 0%,rgba(91,33,182,.84) 54%,rgba(124,58,237,.86) 100%);
  --jv-tile-mint-glass:linear-gradient(148deg,rgba(244,236,255,.92) 0%,rgba(214,194,250,.78) 54%,rgba(198,176,246,.74) 100%);
  --jv-tile-sand-glass:linear-gradient(148deg,rgba(249,245,255,.92) 0%,rgba(228,218,247,.80) 54%,rgba(214,202,240,.76) 100%);
  --jv-tile-amber-glass:linear-gradient(148deg,rgba(255,248,225,.92) 0%,rgba(246,222,160,.80) 54%,rgba(238,208,134,.75) 100%);
  /* High-Contrast Chat History Sidebar — Violet Light */
  --jv-chat-sb-bg:linear-gradient(172deg,#BEA5EC 0%,#AC8CE3 100%);
  --jv-chat-sb-border:rgba(91,33,182,.44);
  --jv-chat-sb-divider:rgba(91,33,182,.24);
  --jv-chat-sb-shadow:0 18px 38px -18px rgba(46,10,82,.38),inset 0 1px 0 rgba(255,255,255,.48);
  --jv-chat-sb-text:#16062E;
  --jv-chat-sb-muted:#33155E;
  --jv-chat-sb-surface:rgba(91,33,182,.14);
  --jv-chat-sb-hover:rgba(91,33,182,.19);
  --jv-chat-sb-active-bg:#5B21B6;
  --jv-chat-sb-active-text:#FAF7FF;
  --jv-chat-sb-active-border:rgba(66,20,138,.52);
  --jv-chat-sb-menu-bg:#F5EEFF;
  --jv-chat-sb-menu-border:rgba(91,33,182,.38);
  --jv-chat-sb-menu-shadow:0 18px 38px -12px rgba(46,10,82,.38),0 2px 8px rgba(59,7,100,.14);
  --jv-chat-sb-danger:#BE185D;
  --jv-chat-sb-danger-hover:rgba(190,24,93,.14);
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
  /* VisionOS Spatial Layered Glass tokens — Royal Violet Dark */
  --jv-glass-hi:rgba(192,132,252,.16);--jv-glass-lo:rgba(28,12,56,.76);
  --jv-glass-rim-outer:rgba(216,180,254,.28);--jv-glass-bevel-top:rgba(233,213,255,.30);
  --jv-glass-bevel-side:rgba(192,132,252,.18);--jv-glass-bevel-bottom:rgba(0,0,0,.58);
  --jv-glass-caustic:rgba(216,180,254,.26);--jv-glass-caustic-tint:rgba(245,196,81,.18);
  --jv-glass-sub-hi:rgba(192,132,252,.12);--jv-glass-sub-lo:rgba(34,14,68,.56);
  --jv-glass-shadow-rest:0 2px 5px rgba(0,0,0,.46),0 20px 42px -18px rgba(0,0,0,.82),0 0 26px -12px rgba(168,85,247,.26);
  --jv-glass-shadow-hover:0 4px 10px rgba(0,0,0,.52),0 28px 54px -16px rgba(0,0,0,.90),0 0 40px -8px rgba(168,85,247,.44);
  --jv-num-shadow:rgba(14,4,30,.74);
  --jv-tile-hero-glass:linear-gradient(145deg,rgba(82,24,148,.86) 0%,rgba(109,40,217,.80) 54%,rgba(60,16,118,.88) 100%);
  --jv-tile-mint-glass:linear-gradient(148deg,rgba(64,32,122,.82) 0%,rgba(43,20,86,.76) 54%,rgba(30,13,62,.86) 100%);
  --jv-tile-sand-glass:linear-gradient(148deg,rgba(52,24,98,.82) 0%,rgba(35,16,69,.76) 54%,rgba(24,10,50,.86) 100%);
  --jv-tile-amber-glass:linear-gradient(148deg,rgba(84,58,24,.82) 0%,rgba(59,41,16,.78) 54%,rgba(42,28,11,.86) 100%);
  /* High-Contrast Chat History Sidebar — Violet Dark */
  --jv-chat-sb-bg:linear-gradient(172deg,#30155E 0%,#1F0C40 100%);
  --jv-chat-sb-border:rgba(216,180,254,.44);
  --jv-chat-sb-divider:rgba(216,180,254,.22);
  --jv-chat-sb-shadow:0 22px 46px -18px rgba(0,0,0,.90),inset 0 1px 0 rgba(233,213,255,.22);
  --jv-chat-sb-text:#FAF6FF;
  --jv-chat-sb-muted:#D8C3F8;
  --jv-chat-sb-surface:rgba(192,132,252,.16);
  --jv-chat-sb-hover:rgba(192,132,252,.22);
  --jv-chat-sb-active-bg:#6D28D9;
  --jv-chat-sb-active-text:#FFFFFF;
  --jv-chat-sb-active-border:rgba(233,213,255,.52);
  --jv-chat-sb-menu-bg:#27104D;
  --jv-chat-sb-menu-border:rgba(216,180,254,.44);
  --jv-chat-sb-menu-shadow:0 22px 44px -12px rgba(0,0,0,.92),0 0 0 1px rgba(216,180,254,.18);
  --jv-chat-sb-danger:#F9A8D4;
  --jv-chat-sb-danger-hover:rgba(244,114,182,.22);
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
  /* VisionOS Spatial Layered Glass tokens — Obsidian Pro Light */
  --jv-glass-hi:rgba(255,255,255,.92);--jv-glass-lo:rgba(218,229,232,.66);
  --jv-glass-rim-outer:rgba(15,23,28,.24);--jv-glass-bevel-top:rgba(255,255,255,.96);
  --jv-glass-bevel-side:rgba(255,255,255,.78);--jv-glass-bevel-bottom:rgba(15,23,28,.16);
  --jv-glass-caustic:rgba(255,255,255,.84);--jv-glass-caustic-tint:rgba(20,184,166,.22);
  --jv-glass-sub-hi:rgba(255,255,255,.82);--jv-glass-sub-lo:rgba(206,220,224,.56);
  --jv-glass-shadow-rest:0 1px 2px rgba(8,14,18,.10),0 16px 34px -16px rgba(8,14,18,.26),0 30px 58px -28px rgba(13,148,136,.20);
  --jv-glass-shadow-hover:0 2px 6px rgba(8,14,18,.14),0 24px 48px -16px rgba(10,16,20,.36),0 0 32px -8px rgba(20,184,166,.34);
  --jv-num-shadow:rgba(11,17,20,.26);
  --jv-tile-hero-glass:linear-gradient(145deg,rgba(14,22,26,.92) 0%,rgba(17,38,40,.86) 56%,rgba(13,76,72,.88) 100%);
  --jv-tile-mint-glass:linear-gradient(148deg,rgba(222,248,244,.90) 0%,rgba(169,234,226,.78) 54%,rgba(148,222,213,.74) 100%);
  --jv-tile-sand-glass:linear-gradient(148deg,rgba(234,240,242,.90) 0%,rgba(204,214,218,.80) 54%,rgba(188,200,205,.76) 100%);
  --jv-tile-amber-glass:linear-gradient(148deg,rgba(224,238,238,.90) 0%,rgba(183,213,212,.80) 54%,rgba(164,199,198,.76) 100%);
  /* High-Contrast Chat History Sidebar — Obsidian Light */
  --jv-chat-sb-bg:linear-gradient(172deg,#9DB0B9 0%,#899FA9 100%);
  --jv-chat-sb-border:rgba(15,23,28,.42);
  --jv-chat-sb-divider:rgba(15,23,28,.22);
  --jv-chat-sb-shadow:0 18px 38px -18px rgba(8,14,18,.40),inset 0 1px 0 rgba(255,255,255,.46);
  --jv-chat-sb-text:#070C0E;
  --jv-chat-sb-muted:#18262C;
  --jv-chat-sb-surface:rgba(15,23,28,.13);
  --jv-chat-sb-hover:rgba(11,138,126,.18);
  --jv-chat-sb-active-bg:#0E1418;
  --jv-chat-sb-active-text:#E8FFFC;
  --jv-chat-sb-active-border:rgba(20,184,166,.46);
  --jv-chat-sb-menu-bg:#ECF2F4;
  --jv-chat-sb-menu-border:rgba(15,23,28,.36);
  --jv-chat-sb-menu-shadow:0 18px 38px -12px rgba(8,14,18,.38),0 2px 8px rgba(8,14,18,.14);
  --jv-chat-sb-danger:#BE123C;
  --jv-chat-sb-danger-hover:rgba(190,18,60,.14);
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
  /* VisionOS Spatial Layered Glass tokens — Obsidian Pro Dark */
  --jv-glass-hi:rgba(45,212,191,.13);--jv-glass-lo:rgba(10,16,19,.84);
  --jv-glass-rim-outer:rgba(45,212,191,.30);--jv-glass-bevel-top:rgba(153,246,228,.28);
  --jv-glass-bevel-side:rgba(45,212,191,.16);--jv-glass-bevel-bottom:rgba(0,0,0,.64);
  --jv-glass-caustic:rgba(45,212,191,.26);--jv-glass-caustic-tint:rgba(0,229,206,.16);
  --jv-glass-sub-hi:rgba(45,212,191,.09);--jv-glass-sub-lo:rgba(12,18,22,.62);
  --jv-glass-shadow-rest:0 2px 5px rgba(0,0,0,.52),0 20px 42px -18px rgba(0,0,0,.88),0 0 26px -12px rgba(20,184,166,.26);
  --jv-glass-shadow-hover:0 4px 10px rgba(0,0,0,.58),0 28px 54px -16px rgba(0,0,0,.94),0 0 42px -8px rgba(45,212,191,.44);
  --jv-num-shadow:rgba(0,0,0,.78);
  --jv-tile-hero-glass:linear-gradient(145deg,rgba(16,48,48,.88) 0%,rgba(14,34,36,.84) 56%,rgba(10,22,26,.90) 100%);
  --jv-tile-mint-glass:linear-gradient(148deg,rgba(18,64,64,.84) 0%,rgba(11,46,46,.78) 54%,rgba(8,32,34,.86) 100%);
  --jv-tile-sand-glass:linear-gradient(148deg,rgba(30,40,46,.84) 0%,rgba(20,27,32,.78) 54%,rgba(13,18,22,.86) 100%);
  --jv-tile-amber-glass:linear-gradient(148deg,rgba(22,54,58,.84) 0%,rgba(14,37,40,.78) 54%,rgba(10,26,28,.86) 100%);
  /* High-Contrast Chat History Sidebar — Obsidian Dark */
  --jv-chat-sb-bg:linear-gradient(172deg,#17242A 0%,#0E171C 100%);
  --jv-chat-sb-border:rgba(45,212,191,.44);
  --jv-chat-sb-divider:rgba(45,212,191,.22);
  --jv-chat-sb-shadow:0 22px 46px -18px rgba(0,0,0,.94),inset 0 1px 0 rgba(153,246,228,.20);
  --jv-chat-sb-text:#F2FAFA;
  --jv-chat-sb-muted:#A8C3C7;
  --jv-chat-sb-surface:rgba(45,212,191,.13);
  --jv-chat-sb-hover:rgba(45,212,191,.20);
  --jv-chat-sb-active-bg:#0F5B56;
  --jv-chat-sb-active-text:#F0FDFA;
  --jv-chat-sb-active-border:rgba(94,234,212,.52);
  --jv-chat-sb-menu-bg:#131E24;
  --jv-chat-sb-menu-border:rgba(45,212,191,.44);
  --jv-chat-sb-menu-shadow:0 22px 44px -12px rgba(0,0,0,.94),0 0 0 1px rgba(45,212,191,.18);
  --jv-chat-sb-danger:#FDA4AF;
  --jv-chat-sb-danger-hover:rgba(251,113,133,.22);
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

/* ═══════════════════════════════════════════════════════════════════════════
   G. VISIONOS 3D SPATIAL GLASS CARDS, 3D CHARTS, HOVER LIGHT SWEEP & LIVING ANIMATIONS
   - Zero-idle CSS vars (--jnx, --jny, --jhover) written by jovix-spatial-engine.ts
   - Physical 3D card slab thickness + pointer spotlight + diagonal hover light sweep
   - True lightweight 3D charts (extruded prism bars, 3D cylinder donut, 3D gauge, 3D spline ribbon)
   - GPU-composited ambient living animations on every Overview card & chart (0 WebGL)
   - Navigation (LiquidDock & PillTabs) stays cleanly in its original fixed position (non-3D)
   ═══════════════════════════════════════════════════════════════════════════ */

@keyframes jv-3d-tick-wave{
  0%,100%{opacity:.82}
  42%{opacity:1;filter:drop-shadow(0 0 6px var(--jv-oc-1))}
  72%{opacity:.86}
}
@keyframes jv-3d-glass-pulse{
  0%,100%{box-shadow:inset 0 1px 0 rgba(255,255,255,.42),0 5px 0 rgba(0,0,0,.46),0 0 0 1px color-mix(in srgb,var(--jv-oc-1) 46%,transparent),0 18px 36px -14px rgba(0,0,0,.55),0 0 28px -6px color-mix(in srgb,var(--jv-oc-1) 48%,transparent)}
  50%{box-shadow:inset 0 1.5px 0 rgba(255,255,255,.58),0 6px 0 rgba(0,0,0,.52),0 0 0 1.5px color-mix(in srgb,var(--jv-oc-1) 78%,transparent),0 22px 44px -14px rgba(0,0,0,.64),0 0 42px -4px color-mix(in srgb,var(--jv-oc-1) 70%,transparent)}
}
@keyframes jv-ambient-bar-breathe{
  0%,100%{transform:scaleY(1)}
  48%{transform:scaleY(1.09)}
  78%{transform:scaleY(.95)}
}
@keyframes jv-ambient-eq-breathe{
  0%,100%{transform:scaleY(1)}
  45%{transform:scaleY(1.16)}
  75%{transform:scaleY(.86)}
}
@keyframes jv-ambient-ring-orbit{
  0%{transform:rotate(0deg)}
  100%{transform:rotate(360deg)}
}
@keyframes jv-ambient-ring-pulse{
  0%,100%{transform:scale(.95);opacity:.68}
  50%{transform:scale(1.38);opacity:.12}
}
@keyframes jv-mini-spark-comet{
  0%{stroke-dashoffset:112;opacity:0}
  12%{opacity:.95}
  82%{opacity:.95}
  100%{stroke-dashoffset:-18;opacity:0}
}
@keyframes jv-ambient-orb-pulse{
  0%,100%{transform:scale(1);opacity:.26}
  50%{transform:scale(1.55);opacity:.06}
}
@keyframes jv-ambient-donut-float{
  0%,100%{transform:perspective(620px) rotateX(22deg) translateY(0px)}
  50%{transform:perspective(620px) rotateX(19deg) translateY(-3.5px)}
}
@keyframes jv-ambient-runway-glow{
  0%,100%{transform:scaleY(1);opacity:1}
  42%{transform:scaleY(1.18);opacity:1}
  75%{transform:scaleY(.96);opacity:.92}
}
@keyframes jv-ambient-bar-comet{
  0%{transform:translateX(-115%);opacity:0}
  18%{opacity:.82}
  76%{opacity:.82}
  100%{transform:translateX(265%);opacity:0}
}
@keyframes jv-ambient-live-dot{
  0%,100%{transform:scale(1);opacity:.85}
  50%{transform:scale(1.9);opacity:0}
}
@keyframes jv-ambient-twinkle{
  0%,100%{transform:scale(1) rotate(0deg);opacity:.86}
  45%{transform:scale(1.16) rotate(10deg);opacity:1}
  75%{transform:scale(.95) rotate(-5deg);opacity:.88}
}
@keyframes jv-3d-sheen-hover{
  0%{transform:translateX(-145%) skewX(-22deg);opacity:0}
  18%{opacity:1}
  82%{opacity:.85}
  100%{transform:translateX(245%) skewX(-22deg);opacity:0}
}

/* Perspective Stage for 3D Tab Entrances & Spatial Cards */
.jv .jv-tab-stage{
  perspective:1400px;
  perspective-origin:50% 22%;
}

/* Base 3D Spatial Surface Contract (Driven purely by GPU transform + lazy rAF spring vars) */
/* Intentionally does NOT override CSS position so fixed/sticky layouts can never break */
.jv [data-jv-3d]{
  --jnx:0;
  --jny:0;
  --jhover:0;
  --jv-tilt-x:6.2deg;
  --jv-tilt-y:6.2deg;
  --jv-lift:-6px;
  --jv-scale-d:0.014;
  --jv-px-scale:0.92;
  transform-origin:center center;
  transform:perspective(1040px)
    rotateX(calc(var(--jny) * var(--jv-tilt-x) * -1))
    rotateY(calc(var(--jnx) * var(--jv-tilt-y)))
    translate3d(0,calc(var(--jhover) * var(--jv-lift)),0)
    scale(calc(1 + var(--jhover) * var(--jv-scale-d)));
  transition:box-shadow .34s cubic-bezier(.16,1,.3,1),border-color .28s ease,background-color .28s ease !important;
}
.jv [data-jv-3d-active="true"]{
  will-change:transform;
}
.jv [data-jv-3d]:hover{
  translate:none !important;
  scale:1 !important;
}

/* 4 Ergonomic 3D Card Tilt Profiles */
.jv [data-jv-3d="hero"]{
  --jv-tilt-x:8.2deg;
  --jv-tilt-y:8.2deg;
  --jv-lift:-7px;
  --jv-scale-d:0.020;
  --jv-px-scale:1.12;
}
.jv [data-jv-3d="card"]{
  --jv-tilt-x:6.2deg;
  --jv-tilt-y:6.2deg;
  --jv-lift:-6px;
  --jv-scale-d:0.014;
  --jv-px-scale:0.95;
}
.jv [data-jv-3d="sub"]{
  --jv-tilt-x:6.8deg;
  --jv-tilt-y:6.8deg;
  --jv-lift:-5px;
  --jv-scale-d:0.024;
  --jv-px-scale:0.72;
}
.jv [data-jv-3d="wide"]{
  --jv-tilt-x:2.4deg;
  --jv-tilt-y:2.4deg;
  --jv-lift:-3.5px;
  --jv-scale-d:0.005;
  --jv-px-scale:0.55;
}

/* ── Tier A1: 3D Physical Slab VisionOS Glass Panes (.jv-pane[data-jv-3d]) ─ */
.jv .jv-pane[data-jv-3d]{
  background:linear-gradient(148deg,var(--jv-glass-hi) 0%,var(--jv-glass) 48%,var(--jv-glass-lo) 100%);
  backdrop-filter:blur(13px) saturate(145%);
  -webkit-backdrop-filter:blur(13px) saturate(145%);
  box-shadow:
    inset 0 0 0 1px var(--jv-glass-rim-outer),
    inset 0 2px 0 var(--jv-glass-bevel-top),
    inset 1.5px 0 0 var(--jv-glass-bevel-side),
    inset 0 -2px 0 var(--jv-glass-bevel-bottom),
    0 4px 0 var(--jv-glass-bevel-bottom),
    0 5px 0 var(--jv-glass-rim-outer),
    var(--jv-glass-shadow-rest);
}
.jv .jv-pane[data-jv-3d]:hover{
  box-shadow:
    inset 0 0 0 1.4px color-mix(in srgb,var(--jv-rim-glow) 78%,var(--jv-glass-bevel-top)),
    inset 0 2px 0 var(--jv-glass-bevel-top),
    inset 1.5px 0 0 var(--jv-glass-bevel-side),
    inset 0 -2px 0 var(--jv-glass-bevel-bottom),
    0 6px 0 color-mix(in srgb,var(--jv-primary) 22%,var(--jv-glass-bevel-bottom)),
    0 7px 0 color-mix(in srgb,var(--jv-rim-glow) 52%,transparent),
    var(--jv-glass-shadow-hover);
}
/* Pointer-Tracking Optical Spotlight + Caustic Aura (::before) */
.jv .jv-pane[data-jv-3d]::before{
  background:radial-gradient(
    330px circle at var(--jx) var(--jy),
    var(--jv-glass-caustic) 0%,
    var(--jv-spot-a) 34%,
    var(--jv-spot-b) 56%,
    transparent 78%
  );
  filter:blur(4px);
  opacity:calc(var(--jhover,0) * .98);
  transition:opacity .28s ease;
  z-index:0;
}
/* Animated Diagonal Glass Light Sweep on Hover (::after) */
.jv .jv-pane[data-jv-3d]::after{
  top:0;
  bottom:0;
  left:0;
  right:auto;
  width:48%;
  height:auto;
  border-radius:inherit;
  background:linear-gradient(
    112deg,
    transparent 12%,
    rgba(255,255,255,.42) 45%,
    color-mix(in srgb,var(--jv-primary-2) 24%,white) 54%,
    transparent 86%
  );
  transform:translateX(-145%) skewX(-22deg);
  opacity:0;
  animation:none;
  pointer-events:none;
  z-index:3;
}
.jv[data-theme="dark"] .jv-pane[data-jv-3d]::after{
  background:linear-gradient(
    112deg,
    transparent 12%,
    rgba(255,255,255,.18) 45%,
    color-mix(in srgb,var(--jv-oc-1) 30%,transparent) 55%,
    transparent 86%
  );
}
.jv .jv-pane[data-jv-3d]:hover::after{
  animation:jv-3d-sheen-hover .88s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-pane[data-jv-3d] > *:not(.jv-enter-sweep):not(.jv-fx-layer){
  position:relative;
  z-index:2;
}

/* ── Tier A2: 4-Tone Tinted 3D VisionOS Glass KPI Tiles (2A) ───────────── */
.jv .jv-tile[data-jv-3d]{
  backdrop-filter:blur(10px) saturate(135%);
  -webkit-backdrop-filter:blur(10px) saturate(135%);
  box-shadow:
    inset 0 0 0 1px var(--jv-glass-rim-outer),
    inset 0 2px 0 var(--jv-glass-bevel-top),
    inset 1.5px 0 0 var(--jv-glass-bevel-side),
    inset 0 -2px 0 var(--jv-glass-bevel-bottom),
    0 5px 0 var(--jv-glass-bevel-bottom),
    0 6px 0 var(--jv-glass-rim-outer),
    var(--jv-glass-shadow-rest);
}
.jv .jv-tile-hero[data-jv-3d]{
  background:var(--jv-tile-hero-glass);
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,.20),
    inset 0 2px 0 rgba(255,255,255,.38),
    inset 1.5px 0 0 rgba(255,255,255,.18),
    inset 0 -2px 0 rgba(0,0,0,.36),
    0 5px 0 rgba(7,34,32,.78),
    0 6px 0 rgba(255,255,255,.14),
    0 20px 38px -16px rgba(13,56,53,.52);
}
.jv .jv-tile-mint[data-jv-3d]{background:var(--jv-tile-mint-glass)}
.jv .jv-tile-sand[data-jv-3d]{background:var(--jv-tile-sand-glass)}
.jv .jv-tile-amber[data-jv-3d]{background:var(--jv-tile-amber-glass)}

.jv .jv-tile[data-jv-3d]:hover{
  box-shadow:
    inset 0 0 0 1.4px color-mix(in srgb,var(--jv-rim-glow) 78%,var(--jv-glass-bevel-top)),
    inset 0 2px 0 var(--jv-glass-bevel-top),
    inset 1.5px 0 0 var(--jv-glass-bevel-side),
    inset 0 -2px 0 var(--jv-glass-bevel-bottom),
    0 7px 0 color-mix(in srgb,var(--jv-primary) 28%,var(--jv-glass-bevel-bottom)),
    0 8px 0 color-mix(in srgb,var(--jv-rim-glow) 54%,transparent),
    var(--jv-glass-shadow-hover);
}
.jv .jv-tile-hero[data-jv-3d]:hover{
  box-shadow:
    inset 0 0 0 1.4px rgba(255,255,255,.46),
    inset 0 2px 0 rgba(255,255,255,.56),
    inset 0 -2px 0 rgba(0,0,0,.42),
    0 7px 0 rgba(6,28,26,.88),
    0 8px 0 color-mix(in srgb,var(--jv-oc-1) 46%,transparent),
    0 28px 54px -14px rgba(10,44,40,.66),
    0 0 38px -6px color-mix(in srgb,var(--jv-oc-1) 50%,transparent);
}
.jv .jv-tile[data-jv-3d]::before{
  background:radial-gradient(
    245px circle at var(--jx) var(--jy),
    var(--jv-glass-caustic) 0%,
    var(--jv-spot-a) 38%,
    var(--jv-spot-b) 58%,
    transparent 78%
  );
  filter:blur(4px);
  opacity:calc(var(--jhover,0) * .98);
  transition:opacity .24s ease;
  z-index:0;
}
.jv .jv-tile-hero[data-jv-3d]::before{
  background:radial-gradient(
    245px circle at var(--jx) var(--jy),
    rgba(255,255,255,.32) 0%,
    color-mix(in srgb,var(--jv-oc-1) 28%,transparent) 40%,
    color-mix(in srgb,var(--jv-oc-2) 14%,transparent) 60%,
    transparent 78%
  );
}
.jv .jv-tile[data-jv-3d]::after{
  top:0;
  bottom:0;
  left:0;
  right:auto;
  width:52%;
  border-radius:inherit;
  background:linear-gradient(
    112deg,
    transparent 12%,
    rgba(255,255,255,.54) 46%,
    rgba(255,255,255,.22) 56%,
    transparent 86%
  );
  transform:translateX(-145%) skewX(-22deg);
  opacity:0;
  animation:none;
  pointer-events:none;
  z-index:3;
}
.jv .jv-tile-hero[data-jv-3d]::after,
.jv[data-theme="dark"] .jv-tile[data-jv-3d]::after{
  background:linear-gradient(
    112deg,
    transparent 12%,
    rgba(255,255,255,.26) 46%,
    color-mix(in srgb,var(--jv-oc-1) 28%,transparent) 56%,
    transparent 86%
  );
}
.jv .jv-tile[data-jv-3d]:hover::after{
  animation:jv-3d-sheen-hover .84s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-tile[data-jv-3d] > *:not(.jv-enter-sweep):not(.jv-fx-layer){
  position:relative;
  z-index:2;
}

/* ── Tier A2: 3D Smoked VisionOS Dark Glass Cards (.jv-forest[data-jv-3d]) ─ */
.jv .jv-forest[data-jv-3d]{
  background:
    radial-gradient(125% 115% at 96% 4%,color-mix(in srgb,var(--jv-oc-1) 30%,transparent),transparent 58%),
    linear-gradient(150deg,color-mix(in srgb,var(--jv-forest) 88%,transparent),color-mix(in srgb,#070E0C 92%,transparent));
  backdrop-filter:blur(10px) saturate(135%);
  -webkit-backdrop-filter:blur(10px) saturate(135%);
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,.18),
    inset 0 2px 0 rgba(255,255,255,.30),
    inset 1.5px 0 0 rgba(255,255,255,.14),
    inset 0 -2px 0 rgba(0,0,0,.56),
    0 5px 0 rgba(4,10,8,.82),
    0 6px 0 rgba(255,255,255,.12),
    0 24px 48px -18px rgba(0,0,0,.66);
}
.jv .jv-forest[data-jv-3d]:hover{
  box-shadow:
    inset 0 0 0 1.4px color-mix(in srgb,var(--jv-oc-1) 66%,rgba(255,255,255,.38)),
    inset 0 2px 0 rgba(255,255,255,.42),
    inset 0 -2px 0 rgba(0,0,0,.62),
    0 7px 0 rgba(3,8,6,.90),
    0 8px 0 color-mix(in srgb,var(--jv-oc-1) 42%,transparent),
    0 32px 64px -16px rgba(0,0,0,.76),
    0 0 42px -8px color-mix(in srgb,var(--jv-oc-1) 48%,transparent);
}
.jv .jv-forest[data-jv-3d]::before{
  background:radial-gradient(
    310px circle at var(--jx) var(--jy),
    color-mix(in srgb,var(--jv-oc-1) 30%,rgba(255,255,255,.14)) 0%,
    color-mix(in srgb,var(--jv-oc-2) 16%,transparent) 40%,
    transparent 78%
  );
  filter:blur(4px);
  opacity:calc(var(--jhover,0) * .98);
  transition:opacity .26s ease;
  z-index:0;
}
.jv .jv-forest[data-jv-3d]::after{
  top:0;
  bottom:0;
  left:0;
  right:auto;
  width:48%;
  border-radius:inherit;
  background:linear-gradient(
    112deg,
    transparent 12%,
    rgba(255,255,255,.20) 46%,
    color-mix(in srgb,var(--jv-oc-1) 30%,transparent) 55%,
    transparent 86%
  );
  transform:translateX(-145%) skewX(-22deg);
  opacity:0;
  animation:none;
  pointer-events:none;
  z-index:3;
}
.jv .jv-forest[data-jv-3d]:hover::after{
  animation:jv-3d-sheen-hover .90s cubic-bezier(.16,1,.3,1) forwards;
}
.jv .jv-forest[data-jv-3d] > *:not(.jv-enter-sweep):not(.jv-fx-layer){
  position:relative;
  z-index:2;
}

/* ── Tier B: Nested 3D Spatial Sub-Cards (ZERO Nested Blur, 3D Slab + Light Sweep) */
.jv [data-jv-3d="sub"]{
  backdrop-filter:none !important;
  -webkit-backdrop-filter:none !important;
  overflow:hidden;
  background:linear-gradient(148deg,var(--jv-glass-sub-hi) 0%,var(--jv-glass-sub-lo) 100%) !important;
  border-color:var(--jv-glass-rim-outer) !important;
  box-shadow:
    inset 0 1.5px 0 var(--jv-glass-bevel-top),
    inset 0 -1.5px 0 var(--jv-glass-bevel-bottom),
    0 3px 0 var(--jv-glass-bevel-bottom),
    0 6px 16px -8px rgba(24,34,30,.15);
}
.jv [data-jv-3d="sub"]:hover{
  border-color:color-mix(in srgb,var(--jv-rim-glow) 80%,var(--jv-glass-bevel-top)) !important;
  box-shadow:
    inset 0 1.5px 0 var(--jv-glass-bevel-top),
    inset 0 -1.5px 0 var(--jv-glass-bevel-bottom),
    0 5px 0 color-mix(in srgb,var(--jv-primary) 26%,var(--jv-glass-bevel-bottom)),
    0 20px 36px -12px color-mix(in srgb,var(--jv-primary) 34%,rgba(12,20,17,.20)),
    0 0 0 1px color-mix(in srgb,var(--jv-primary) 30%,transparent) !important;
}
.jv [data-jv-3d="sub"]::before{
  content:'';
  position:absolute;
  inset:0;
  border-radius:inherit;
  background:radial-gradient(
    210px circle at var(--jx) var(--jy),
    var(--jv-glass-caustic) 0%,
    var(--jv-spot-a) 40%,
    var(--jv-spot-b) 60%,
    transparent 80%
  );
  filter:blur(3px);
  opacity:calc(var(--jhover,0) * .96);
  pointer-events:none;
  transition:opacity .22s ease;
  z-index:0;
}
/* Animated Diagonal Light Sweep on Sub-Card Hover */
.jv [data-jv-3d="sub"]::after{
  content:'';
  position:absolute;
  top:0;
  bottom:0;
  left:0;
  right:auto;
  width:52%;
  border-radius:inherit;
  background:linear-gradient(
    112deg,
    transparent 12%,
    rgba(255,255,255,.46) 46%,
    color-mix(in srgb,var(--jv-primary-2) 24%,white) 56%,
    transparent 86%
  );
  transform:translateX(-150%) skewX(-22deg);
  opacity:0;
  animation:none;
  pointer-events:none;
  z-index:3;
}
.jv[data-theme="dark"] [data-jv-3d="sub"]::after,
.jv .jv-forest [data-jv-3d="sub"]::after{
  background:linear-gradient(
    112deg,
    transparent 12%,
    rgba(255,255,255,.20) 46%,
    color-mix(in srgb,var(--jv-oc-1) 30%,transparent) 56%,
    transparent 86%
  );
}
.jv [data-jv-3d="sub"]:hover::after{
  animation:jv-3d-sheen-hover .78s cubic-bezier(.16,1,.3,1) forwards;
}
.jv [data-jv-3d="sub"] > *:not(.jv-enter-sweep):not(.jv-fx-layer){
  position:relative;
  z-index:2;
}
.jv .jv-forest [data-jv-3d="sub"]{
  background:linear-gradient(148deg,rgba(255,255,255,.11) 0%,rgba(255,255,255,.04) 100%) !important;
  border-color:rgba(255,255,255,.18) !important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.24),0 3px 0 rgba(0,0,0,.50),0 10px 24px -12px rgba(0,0,0,.48);
}
.jv .jv-forest [data-jv-3d="sub"]:hover{
  border-color:color-mix(in srgb,var(--jv-oc-1) 70%,rgba(255,255,255,.34)) !important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.36),0 5px 0 rgba(0,0,0,.58),0 18px 36px -12px rgba(0,0,0,.64),0 0 24px -6px color-mix(in srgb,var(--jv-oc-1) 42%,transparent) !important;
}

/* Suppress legacy neon laser/sheen DOM layers inside [data-jv-3d] cards */
.jv [data-jv-3d] > .jv-top-laser,
.jv [data-jv-3d] > .jv-hover-sheen,
.jv [data-jv-3d] > .jv-unit-rail{
  display:none !important;
}

/* ── 4-Tier Semantic Depth Parallax (Numbers, Text, Badges, Icons, Charts) ─ */
/* Doubled [data-jv-3d] attribute guarantees (0,5,0) specificity over legacy (0,4,0) 2D hover transforms */
.jv [data-jv-3d] .jv-z1,
.jv [data-jv-3d] .jv-z2,
.jv [data-jv-3d] .jv-z3,
.jv [data-jv-3d] .jv-z4,
.jv [data-jv-3d] .jv-z4-hud{
  transition:color .24s ease,filter .28s ease,opacity .24s ease;
}
.jv [data-jv-3d][data-jv-3d] .jv-z1,
.jv [data-jv-3d][data-jv-3d]:hover .jv-z1{
  transform:translate3d(
    calc(var(--jnx,0) * 2px * var(--jv-px-scale,1)),
    calc(var(--jny,0) * 1.5px * var(--jv-px-scale,1)),
    0
  );
}
.jv [data-jv-3d][data-jv-3d] .jv-z2,
.jv [data-jv-3d][data-jv-3d]:hover .jv-z2{
  transform:translate3d(
    calc(var(--jnx,0) * 4.5px * var(--jv-px-scale,1)),
    calc(var(--jny,0) * 3.5px * var(--jv-px-scale,1) - var(--jhover,0) * 1.8px),
    0
  );
}
.jv [data-jv-3d][data-jv-3d] .jv-z3,
.jv [data-jv-3d][data-jv-3d]:hover .jv-z3{
  transform:translate3d(
    calc(var(--jnx,0) * 7.5px * var(--jv-px-scale,1)),
    calc(var(--jny,0) * 5.8px * var(--jv-px-scale,1) - var(--jhover,0) * 3px),
    0
  ) scale(calc(1 + var(--jhover,0) * 0.032));
}
.jv [data-jv-3d]:hover .jv-z3-glow{
  filter:drop-shadow(calc(var(--jnx,0) * -3px) calc(var(--jny,0) * -2.5px + 5px) 9px color-mix(in srgb,var(--jv-primary) 38%,transparent));
}
.jv .jv-forest[data-jv-3d]:hover .jv-z3-glow,
.jv .jv-tile-hero[data-jv-3d]:hover .jv-z3-glow{
  filter:drop-shadow(calc(var(--jnx,0) * -3px) calc(var(--jny,0) * -2.5px + 5px) 11px color-mix(in srgb,var(--jv-oc-1) 52%,transparent));
}
/* Tier 4: Hero Numbers & Key Text Figures (Razor-Sharp Vector Text + Layered 3D Extruded Shadow) */
.jv [data-jv-3d][data-jv-3d] .jv-z4,
.jv [data-jv-3d][data-jv-3d]:hover .jv-z4{
  display:inline-block;
  transform-origin:left center;
  transform:translate3d(
    calc(var(--jnx,0) * 11px * var(--jv-px-scale,1)),
    calc(var(--jny,0) * 8.2px * var(--jv-px-scale,1) - var(--jhover,0) * 4px),
    0
  ) scale(calc(1 + var(--jhover,0) * 0.068));
  text-shadow:
    calc(var(--jnx,0) * -1.4px) calc(var(--jny,0) * -1px + var(--jhover,0) * 1.5px) 0 color-mix(in srgb,var(--jv-num-shadow) 65%,transparent),
    calc(var(--jnx,0) * -5px) calc(var(--jny,0) * -4px + var(--jhover,0) * 6px) calc(2px + var(--jhover,0) * 13px) var(--jv-num-shadow);
}
.jv [data-jv-3d][data-jv-3d] .jv-z4-center,
.jv [data-jv-3d][data-jv-3d]:hover .jv-z4-center{
  transform-origin:center center;
}
.jv [data-jv-3d][data-jv-3d] .jv-z4-right,
.jv [data-jv-3d][data-jv-3d]:hover .jv-z4-right{
  transform-origin:right center;
}
/* Tier 4 HUD: Floating Chart Tooltips & Neural Core */
.jv [data-jv-3d][data-jv-3d] .jv-z4-hud,
.jv [data-jv-3d][data-jv-3d]:hover .jv-z4-hud{
  transform:translate3d(
    calc(var(--jnx,0) * 8.5px * var(--jv-px-scale,1)),
    calc(var(--jny,0) * 6.5px * var(--jv-px-scale,1) - var(--jhover,0) * 3.5px),
    0
  );
}
/* Warm Amber Translucent Glass Banner (Verification Warnings) */
.jv .jv-pane.jv-warn-glass[data-jv-3d]{
  background:linear-gradient(148deg,color-mix(in srgb,var(--jv-warn-soft) 86%,white) 0%,color-mix(in srgb,var(--jv-warn-soft) 72%,transparent) 100%);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb,var(--jv-warn) 38%,transparent),
    inset 0 1.5px 0 var(--jv-glass-bevel-top),
    inset 0 -1.5px 0 var(--jv-glass-bevel-bottom),
    0 4px 0 color-mix(in srgb,var(--jv-warn) 22%,transparent),
    var(--jv-glass-shadow-rest);
}
.jv[data-theme="dark"] .jv-pane.jv-warn-glass[data-jv-3d]{
  background:linear-gradient(148deg,color-mix(in srgb,var(--jv-warn-soft) 92%,rgba(255,255,255,.06)) 0%,rgba(28,22,12,.76) 100%);
}
/* Color & Glow Reactions on Hovered 3D Numbers & Titles */
.jv [data-jv-3d]:hover .jv-kpi-val.jv-z4,
.jv [data-jv-3d]:hover .jv-cash-amount.jv-z4,
.jv [data-jv-3d]:hover .jv-goal-pct.jv-z4,
.jv [data-jv-3d]:hover .jv-flagship-rev.jv-z4,
.jv [data-jv-3d]:hover .jv-econ-pct.jv-z4,
.jv [data-jv-3d]:hover .jv-unit-val.jv-z4,
.jv [data-jv-3d]:hover .jv-gauge-score.jv-z4{
  color:var(--jv-primary-ink);
}
.jv .jv-tile-hero[data-jv-3d]:hover .jv-kpi-val.jv-z4{
  color:#FFFFFF;
  text-shadow:
    calc(var(--jnx,0) * -1.4px) calc(var(--jny,0) * -1px + 1.5px) 0 rgba(0,0,0,.35),
    calc(var(--jnx,0) * -5px) calc(var(--jny,0) * -4px + 6px) 16px rgba(0,0,0,.46),
    0 0 20px color-mix(in srgb,var(--jv-oc-1) 46%,transparent);
}
.jv .jv-forest[data-jv-3d]:hover .jv-gauge-score.jv-z4{
  color:var(--jv-oc-1);
  text-shadow:
    calc(var(--jnx,0) * -1.4px) calc(var(--jny,0) * -1px + 1.5px) 0 rgba(0,0,0,.50),
    calc(var(--jnx,0) * -5px) calc(var(--jny,0) * -4px + 6px) 16px rgba(0,0,0,.60),
    0 0 22px color-mix(in srgb,var(--jv-oc-1) 56%,transparent);
}
.jv .jv-pane[data-jv-3d]:hover .jv-z2-title{
  color:var(--jv-primary-ink);
}
.jv .jv-forest[data-jv-3d]:hover .jv-z2-title{
  color:var(--jv-oc-1);
}

/* Segmented Controls & Tactile Buttons */
.jv .jv-seg-track{
  box-shadow:inset 0 1px 3px rgba(24,34,30,.10),inset 0 -1px 0 rgba(255,255,255,.45);
}
.jv[data-theme="dark"] .jv-seg-track{
  box-shadow:inset 0 1px 3px rgba(0,0,0,.42),inset 0 -1px 0 rgba(255,255,255,.08);
}
.jv .jv-seg-thumb{
  box-shadow:inset 0 1px 0 var(--jv-glass-bevel-top),0 4px 12px -4px rgba(24,34,30,.20);
}
.jv .jv-btn{
  box-shadow:
    inset 0 0 0 1px var(--jv-glass-rim-outer),
    inset 0 1px 0 var(--jv-glass-bevel-top),
    inset 0 -2px 0 var(--jv-glass-bevel-bottom),
    0 3px 0 var(--jv-glass-bevel-bottom),
    0 8px 18px -8px rgba(24,34,30,.20);
}
.jv .jv-btn-ink{
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.32),
    inset 0 -2px 0 rgba(0,0,0,.26),
    0 3px 0 rgba(8,28,26,.46),
    0 10px 22px -10px color-mix(in srgb,var(--jv-pill) 55%,transparent);
}
.jv .jv-btn:active{
  transform:translateY(2px) scale(.975);
  box-shadow:inset 0 2px 4px rgba(0,0,0,.20);
}

/* ═══════════════════════════════════════════════════════════════════════════
   H. TRUE LIGHTWEIGHT 3D CHARTS + AMBIENT LIVING ANIMATIONS (TAB OVERVIEW)
   Pure GPU CSS/SVG — 0 WebGL, 60fps on all devices
   ═══════════════════════════════════════════════════════════════════════════ */

/* 1. KPI Tile Mini-Visuals: Ambient Living Motion at Rest + Turbo on Hover */
.jv .jv-mini-bar-fill{
  transform-origin:bottom center;
  box-shadow:
    inset 0 2.5px 0 rgba(255,255,255,.72),
    inset 1.5px 0 0 rgba(255,255,255,.32),
    inset -3px 0 0 rgba(0,0,0,.22);
  animation:jv-ambient-bar-breathe 3.2s cubic-bezier(.42,0,.58,1) infinite;
  animation-delay:calc(var(--jv-idx,0) * 280ms);
}
.jv .jv-eq-fill{
  transform-origin:bottom center;
  box-shadow:
    inset 0 2px 0 rgba(255,255,255,.66),
    inset 1px 0 0 rgba(255,255,255,.28),
    inset -2px 0 0 rgba(0,0,0,.20);
  animation:jv-ambient-eq-breathe 2.9s cubic-bezier(.42,0,.58,1) infinite;
  animation-delay:calc(var(--jv-idx,0) * 140ms);
}
.jv .jv-mini-spark-comet{
  stroke-dasharray:18 100;
  stroke-dashoffset:112;
  animation:jv-mini-spark-comet 3.4s cubic-bezier(.35,0,.25,1) infinite;
}
.jv .jv-mini-spark-pulse{
  transform-box:fill-box;
  transform-origin:center;
  animation:jv-ambient-ring-pulse 2.4s ease-in-out infinite;
}
.jv .jv-mini-ring-orbit{
  transform-box:fill-box;
  transform-origin:center;
  animation:jv-ambient-ring-orbit 4.4s linear infinite;
}
.jv .jv-tile:hover .jv-mini-ring-orbit{
  animation-duration:1.8s;
}
.jv .jv-tile:hover .jv-mini-spark-comet{
  animation-duration:1.5s;
}

/* 2. True 3D Extruded Prism Bar Chart (RealFinancialChart) */
.jv .jv-chart-plot-box{
  background:linear-gradient(180deg,color-mix(in srgb,var(--jv-primary) 2.5%,transparent) 0%,color-mix(in srgb,var(--jv-primary) 7%,transparent) 100%);
  box-shadow:inset 0 -10px 18px -14px color-mix(in srgb,var(--jv-primary) 34%,transparent);
}
.jv .jv-box-bar{
  box-shadow:
    inset 0 2.5px 0 rgba(255,255,255,.60),
    inset 1.5px 0 0 rgba(255,255,255,.28),
    inset -4px 0 0 rgba(24,34,30,.15),
    4px 0 0 color-mix(in srgb,var(--jv-primary) 16%,transparent);
}
.jv .jv-box-lens{
  box-shadow:
    inset 0 3px 0 rgba(255,255,255,.82),
    inset 1.5px 0 0 rgba(255,255,255,.40),
    inset -5px 0 0 rgba(0,0,0,.26),
    5px -3px 0 color-mix(in srgb,var(--jv-primary-ink) 62%,transparent),
    0 -2px 24px -4px color-mix(in srgb,var(--jv-primary) 54%,transparent),
    8px 10px 22px -6px color-mix(in srgb,var(--jv-primary) 42%,transparent);
}
/* 3D Extruded Prism Top Roof & Right Depth Wall on Bars */
.jv .jv-bar-3d-roof{
  position:absolute;
  top:-6px;
  left:3px;
  right:-4px;
  height:6px;
  transform:skewX(-42deg);
  background:linear-gradient(90deg,rgba(255,255,255,.68),color-mix(in srgb,var(--jv-primary-2) 65%,white));
  pointer-events:none;
}
.jv .jv-bar-3d-roof-hatch{
  background:linear-gradient(90deg,color-mix(in srgb,var(--jv-primary) 24%,rgba(255,255,255,.55)),color-mix(in srgb,var(--jv-primary) 14%,transparent));
}
.jv .jv-bar-3d-side{
  position:absolute;
  top:-3px;
  bottom:3px;
  right:-7px;
  width:7px;
  transform:skewY(-42deg);
  background:linear-gradient(180deg,color-mix(in srgb,var(--jv-primary-ink) 88%,black),color-mix(in srgb,var(--jv-primary-ink) 56%,black));
  pointer-events:none;
}
.jv .jv-bar-3d-side-hatch{
  background:linear-gradient(180deg,color-mix(in srgb,var(--jv-primary) 24%,transparent),color-mix(in srgb,var(--jv-primary) 10%,transparent));
  border-right:1px solid color-mix(in srgb,var(--jv-primary) 26%,transparent);
}
/* Ambient Living Scan clipped cleanly inside front face of active 3D Lens Prism */
.jv .jv-box-lens-scan-clip{
  position:absolute;
  inset:0;
  overflow:hidden;
  pointer-events:none;
}
.jv .jv-box-lens::before{
  display:none !important;
  animation:none !important;
}
.jv .jv-box-lens-scan-clip::before{
  content:'';
  position:absolute;
  inset:0;
  height:36%;
  background:linear-gradient(180deg,transparent,rgba(255,255,255,.38),transparent);
  animation:jv-chart-scan 3.2s cubic-bezier(.16,1,.3,1) infinite;
  pointer-events:none;
}
.jv .jv-chart-wrap:hover .jv-box-lens-scan-clip::before{
  animation-duration:1.55s;
}

/* 3. True 3D Layered Ribbon Line Chart (Ambient Living Comet + Orb Pulse) */
.jv .jv-line-comet{
  animation:jv-line-comet 3.2s cubic-bezier(.35,0,.25,1) infinite;
}
.jv .jv-line-wrap:hover .jv-line-comet{
  animation-duration:1.65s;
}
.jv .jv-line-orb-halo{
  transform-box:fill-box;
  transform-origin:center;
  animation:jv-ambient-orb-pulse 2.4s ease-in-out infinite;
}

/* 4. Elevated Frosted Glass Chart Tooltips */
.jv .jv-chart-tip-box,
.jv .jv-line-tip{
  backdrop-filter:blur(14px) saturate(160%);
  -webkit-backdrop-filter:blur(14px) saturate(160%);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.36),
    0 4px 0 rgba(0,0,0,.28),
    0 22px 46px -12px rgba(10,20,17,.54),
    0 0 24px -6px color-mix(in srgb,var(--jv-primary) 42%,transparent);
}

/* 5. True 3D Sculpted Performance Gauge (Ambient Living Tick Radar + Hover Boost) */
.jv .jv-gauge-tick[data-lit="true"]{
  animation:jv-3d-tick-wave 3.4s ease-in-out infinite;
  animation-delay:calc(var(--jv-tick-i,0) * 65ms);
}
.jv .jv-forest[data-jv-3d]:hover .jv-gauge-tick[data-lit="true"]{
  animation-duration:1.25s;
  animation-delay:calc(var(--jv-tick-i,0) * 28ms);
}
.jv .jv-gauge-knob-halo{
  transform-box:fill-box;
  transform-origin:center;
  animation:jv-ambient-orb-pulse 2.6s ease-in-out infinite;
}

/* 6. True 3D Extruded Cylinder Donut (Tilted 3D Depth Ring + Ambient Float) */
.jv .jv-donut-3d-stage{
  perspective:620px;
}
.jv .jv-donut-svg{
  transform:perspective(620px) rotateX(22deg);
  filter:drop-shadow(0 16px 22px rgba(24,34,30,.18));
  animation:jv-ambient-donut-float 4.4s ease-in-out infinite;
  transition:transform .42s cubic-bezier(.16,1,.3,1),filter .34s ease;
}
.jv[data-theme="dark"] .jv-donut-svg{
  filter:drop-shadow(0 18px 26px rgba(0,0,0,.64));
}
.jv .jv-donut-wrap:hover .jv-donut-svg{
  animation:none;
  transform:perspective(620px) rotateX(10deg) translateY(-3px) scale(1.055);
  filter:drop-shadow(0 22px 30px color-mix(in srgb,var(--jv-primary) 30%,rgba(12,20,17,.22)));
}

/* 7. Neural Hub 3D Smoked-Glass Pods & Levitating Core */
.jv .jv-neural-grid{
  box-shadow:inset 0 1px 0 rgba(255,255,255,.12),inset 0 -2px 0 rgba(0,0,0,.48);
}
.jv .jv-neural-node{
  background:linear-gradient(148deg,rgba(255,255,255,.12) 0%,rgba(255,255,255,.04) 100%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 4px 0 rgba(0,0,0,.46),0 10px 20px -10px rgba(0,0,0,.52);
  backdrop-filter:none !important;
  -webkit-backdrop-filter:none !important;
}
.jv .jv-neural-node:hover,
.jv .jv-neural-node[data-focused="true"]{
  transform:translate3d(4px,-5px,0) scale(1.032);
  box-shadow:inset 0 1.5px 0 rgba(255,255,255,.38),0 6px 0 rgba(0,0,0,.56),0 20px 36px -12px rgba(0,0,0,.66),0 0 26px -6px color-mix(in srgb,var(--jv-node-color,var(--jv-oc-1)) 56%,transparent);
}
.jv .jv-neural-core{
  animation:jv-3d-glass-pulse 3.2s ease-in-out infinite;
}

/* 8. Living Ambient Motion on Cash Runway, Revenue Goal, Customer Economics & Grounded Signals */
.jv .jv-runway-block[data-lit="true"]{
  box-shadow:
    inset 0 2.5px 0 rgba(255,255,255,.60),
    inset -2px 0 0 rgba(0,0,0,.20),
    0 3px 0 color-mix(in srgb,var(--jv-primary-ink) 38%,transparent),
    0 5px 10px -4px color-mix(in srgb,var(--jv-primary) 34%,transparent);
  animation:jv-ambient-runway-glow 3.6s ease-in-out infinite;
  animation-delay:calc(var(--jv-idx,0) * 120ms);
}
.jv .jv-goal-fill::after,
.jv .jv-econ-bar-fill::after{
  animation:jv-ambient-bar-comet 3.8s cubic-bezier(.22,1,.36,1) infinite;
}
.jv .jv-cash-goal-card:hover .jv-goal-fill::after,
.jv .jv-econ-loyalty-card:hover .jv-econ-bar-fill::after{
  animation:jv-bar-comet .95s cubic-bezier(.22,1,.36,1) infinite;
}
.jv .jv-live-dot{
  position:relative;
  display:inline-flex;
  height:8px;
  width:8px;
  border-radius:999px;
  background:var(--jv-primary);
}
.jv .jv-live-dot::after{
  content:'';
  position:absolute;
  inset:-2px;
  border-radius:999px;
  border:1.5px solid var(--jv-primary);
  animation:jv-ambient-live-dot 2.4s cubic-bezier(.16,1,.3,1) infinite;
}
.jv .jv-ov-spark{
  animation:jv-ambient-twinkle 3.6s ease-in-out infinite;
  animation-delay:calc(var(--jv-idx,0) * 420ms);
}
.jv .jv-trophy-badge{
  animation:jv-ambient-twinkle 4.0s ease-in-out infinite;
}

/* ── Clean Floating 3D Header Typography (No Box/Bubble) & Executive Summary Glass Ribbon */
.jv .jv-brand-3d-head .jv-eyebrow-3d{
  text-shadow:0 1px 2px color-mix(in srgb,var(--jv-num-shadow) 35%,transparent);
}
.jv .jv-brand-3d-head .jv-title-3d{
  text-shadow:
    0 1px 0 color-mix(in srgb,var(--jv-num-shadow) 55%,transparent),
    0 2px 0 color-mix(in srgb,var(--jv-num-shadow) 32%,transparent),
    0 6px 14px color-mix(in srgb,var(--jv-num-shadow) 42%,transparent);
  transition:transform .28s cubic-bezier(.16,1,.3,1),text-shadow .28s ease,color .24s ease;
}
.jv .jv-brand-3d-head:hover .jv-title-3d{
  transform:translate3d(0,-2px,0) scale(1.015);
  color:var(--jv-primary-ink);
  text-shadow:
    0 2px 0 color-mix(in srgb,var(--jv-num-shadow) 60%,transparent),
    0 3px 0 color-mix(in srgb,var(--jv-num-shadow) 35%,transparent),
    0 10px 20px color-mix(in srgb,var(--jv-num-shadow) 48%,transparent);
}
.jv .jv-summary-3d-bar{
  overflow:hidden;
  border-radius:18px;
}
.jv .jv-summary-3d-bar .jv-summary-biz{
  display:inline-block;
  padding:1px 9px;
  border-radius:999px;
  background:var(--jv-primary-soft);
  color:var(--jv-primary-ink);
  box-shadow:inset 0 1px 0 var(--jv-glass-bevel-top),0 2px 6px -2px color-mix(in srgb,var(--jv-primary) 28%,transparent);
}

/* ═══════════════════════════════════════════════════════════════════════════
   I. TAB FINANCIALS 3D GLASS, PRESERVED HOVER LIGHTS & LIVING DECORATIVE FX
   Pure GPU CSS/SVG — preserves existing Financials hover lights & entrances
   ═══════════════════════════════════════════════════════════════════════════ */

@keyframes jv-fin-waterfall-idle{
  0%,100%{transform:scaleY(1);opacity:.86}
  45%{transform:scaleY(1.20);opacity:1}
  75%{transform:scaleY(.88);opacity:.90}
}
@keyframes jv-fin-waterfall-hover{
  0%,100%{transform:scaleY(1);filter:brightness(1.05)}
  38%{transform:scaleY(1.38);filter:brightness(1.26) drop-shadow(0 0 6px color-mix(in srgb,var(--jv-primary) 60%,transparent))}
  70%{transform:scaleY(.76);filter:brightness(1)}
}
@keyframes jv-fin-gyro-cw{
  0%{transform:rotate(0deg)}
  100%{transform:rotate(360deg)}
}
@keyframes jv-fin-gyro-ccw{
  0%{transform:rotate(360deg)}
  100%{transform:rotate(0deg)}
}
@keyframes jv-fin-aura-pulse{
  0%,100%{transform:scale(.92);opacity:.72}
  50%{transform:scale(1.34);opacity:.18}
}
@keyframes jv-fin-radar-spin{
  0%{transform:rotate(0deg)}
  100%{transform:rotate(360deg)}
}

/* Preserve glowing top laser light bar on Financials 3D cards alongside diagonal glass sweep */
.jv .jv-fin-deck [data-jv-3d] > .jv-top-laser{
  display:block !important;
  z-index:4 !important;
}
.jv .jv-fin-deck [data-jv-3d]:hover > .jv-top-laser{
  transform:scaleX(1);
  opacity:1;
}

/* Financials 3D Hover Number Glow (Right-Aligned Figures Stay Crisp & Unclipped) */
.jv .jv-fin-deck [data-jv-3d]:hover .jv-fin-num.jv-z4{
  text-shadow:
    calc(var(--jnx,0) * -1.4px) calc(var(--jny,0) * -1px + 1.5px) 0 color-mix(in srgb,var(--jv-num-shadow) 65%,transparent),
    calc(var(--jnx,0) * -5px) calc(var(--jny,0) * -4px + 6px) 14px var(--jv-num-shadow),
    0 0 16px color-mix(in srgb,var(--jv-primary) 34%,transparent);
}
.jv .jv-fin-deck .jv-forest[data-jv-3d]:hover .jv-fin-meter b.jv-z4{
  color:var(--jv-oc-1);
  text-shadow:
    calc(var(--jnx,0) * -1.4px) calc(var(--jny,0) * -1px + 1.5px) 0 rgba(0,0,0,.52),
    calc(var(--jnx,0) * -5px) calc(var(--jny,0) * -4px + 6px) 16px rgba(0,0,0,.62),
    0 0 18px color-mix(in srgb,var(--jv-oc-1) 58%,transparent);
}

/* 1. Living 3D P&L Waterfall / Ledger Equalizer Decorative Prism Bars */
.jv .jv-fin-deco-bars{
  display:inline-flex;
  align-items:flex-end;
  gap:3.5px;
  height:24px;
  padding:3px 6px;
  border-radius:10px;
  background:var(--jv-surface-2);
  box-shadow:inset 0 1px 0 var(--jv-glass-bevel-top),inset 0 -1px 0 var(--jv-glass-bevel-bottom),0 3px 8px -4px rgba(24,34,30,.16);
}
.jv .jv-fin-deco-bar{
  width:4.5px;
  border-radius:1px;
  transform-origin:bottom center;
  box-shadow:inset 0 1.5px 0 rgba(255,255,255,.68),inset -1.5px 0 0 rgba(0,0,0,.20);
  animation:jv-fin-waterfall-idle 3.1s cubic-bezier(.42,0,.58,1) infinite;
  animation-delay:calc(var(--jv-idx,0) * 210ms);
}
.jv .jv-fin-card:hover .jv-fin-deco-bar,
.jv .jv-summary-3d-bar:hover .jv-fin-deco-bar{
  animation:jv-fin-waterfall-hover .92s cubic-bezier(.22,1,.36,1) infinite;
  animation-delay:calc(var(--jv-idx,0) * 110ms);
}

/* 2. Living 3D Orbital Precision Gyro Decorative Emblem (Margin Diagnostics) */
.jv .jv-fin-deco-gyro{
  width:44px;
  height:44px;
  flex-shrink:0;
  filter:drop-shadow(0 6px 12px rgba(0,0,0,.46));
  transition:transform .36s cubic-bezier(.16,1,.3,1),filter .3s ease;
}
.jv .jv-fin-deco-gyro-outer{
  transform-box:fill-box;
  transform-origin:center;
  animation:jv-fin-gyro-cw 7.5s linear infinite;
}
.jv .jv-fin-deco-gyro-inner{
  transform-box:fill-box;
  transform-origin:center;
  animation:jv-fin-gyro-ccw 4.8s linear infinite;
}
.jv .jv-fin-deco-gyro-core{
  transform-box:fill-box;
  transform-origin:center;
  animation:jv-fin-aura-pulse 2.6s ease-in-out infinite;
}
.jv .jv-fin-margin:hover .jv-fin-deco-gyro{
  transform:scale(1.12);
  filter:drop-shadow(0 0 14px color-mix(in srgb,var(--jv-oc-1) 66%,transparent));
}
.jv .jv-fin-margin:hover .jv-fin-deco-gyro-outer{
  animation-duration:2.4s;
}
.jv .jv-fin-margin:hover .jv-fin-deco-gyro-inner{
  animation-duration:1.65s;
}

/* 3. Living 3D Profit Aura Orb (Net Operating Profit Spotlight Card) */
.jv .jv-fin-deco-aura{
  position:relative;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:22px;
  height:22px;
  border-radius:999px;
  background:color-mix(in srgb,var(--jv-up) 16%,transparent);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 2px 6px -2px color-mix(in srgb,var(--jv-up) 45%,transparent);
}
.jv .jv-fin-deco-aura.is-deficit{
  background:color-mix(in srgb,var(--jv-down) 16%,transparent);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 2px 6px -2px color-mix(in srgb,var(--jv-down) 45%,transparent);
}
.jv .jv-fin-deco-aura::before{
  content:'';
  position:absolute;
  inset:-2px;
  border-radius:999px;
  border:1.5px solid var(--jv-up);
  animation:jv-fin-aura-pulse 2.4s ease-in-out infinite;
}
.jv .jv-fin-deco-aura.is-deficit::before{
  border-color:var(--jv-down);
}
.jv .jv-fin-deco-aura i{
  display:block;
  width:7px;
  height:7px;
  border-radius:999px;
  background:var(--jv-up);
  box-shadow:0 0 8px var(--jv-up);
}
.jv .jv-fin-deco-aura.is-deficit i{
  background:var(--jv-down);
  box-shadow:0 0 8px var(--jv-down);
}
.jv .jv-fin-net-card:hover .jv-fin-deco-aura::before{
  animation-duration:1.1s;
}

/* 4. 3D Recessed Meter Track & Ambient Living Comet (Margin Diagnostics) */
.jv .jv-fin-meter-track{
  position:relative;
  box-shadow:inset 0 2px 4px rgba(0,0,0,.52),inset 0 -1px 0 rgba(255,255,255,.12);
}
.jv .jv-fin-meter .jv-meter-bar{
  position:relative;
  overflow:hidden;
  box-shadow:inset 0 2px 0 rgba(255,255,255,.56),inset -2px 0 0 rgba(0,0,0,.22),0 0 12px -2px color-mix(in srgb,var(--jv-oc-1) 36%,transparent);
}
.jv .jv-fin-meter-comet{
  position:absolute;
  inset:0;
  width:42%;
  pointer-events:none;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.68),transparent);
  transform:translateX(-120%);
  animation:jv-ambient-bar-comet 3.6s cubic-bezier(.22,1,.36,1) infinite;
  animation-delay:calc(var(--jv-idx,0) * 450ms);
}
.jv .jv-fin-margin:hover .jv-fin-meter-comet,
.jv .jv-fin-meter:hover .jv-fin-meter-comet{
  animation-duration:1.15s;
}

/* 5. Living 3D Verification Scan Radar (Verified Figures & Citations Table) */
.jv .jv-fin-deco-radar{
  width:34px;
  height:34px;
  flex-shrink:0;
  filter:drop-shadow(0 4px 8px color-mix(in srgb,var(--jv-primary) 26%,transparent));
  transition:transform .32s cubic-bezier(.16,1,.3,1),filter .28s ease;
}
.jv .jv-fin-deco-radar-sweep{
  transform-box:fill-box;
  transform-origin:center;
  animation:jv-fin-radar-spin 5.4s linear infinite;
}
.jv .jv-fin-table-card:hover .jv-fin-deco-radar{
  transform:scale(1.12);
  filter:drop-shadow(0 0 12px color-mix(in srgb,var(--jv-primary) 54%,transparent));
}
.jv .jv-fin-table-card:hover .jv-fin-deco-radar-sweep{
  animation-duration:1.7s;
}
.jv tr.jv-fin-tr:hover td:last-child{
  text-shadow:
    0 1px 0 color-mix(in srgb,var(--jv-num-shadow) 60%,transparent),
    0 5px 12px var(--jv-num-shadow),
    0 0 14px color-mix(in srgb,var(--jv-primary) 36%,transparent);
}

/* ═══════════════════════════════════════════════════════════════════════════
   J. TAB AI INSIGHTS 3D GLASS, PRESERVED HOVER LIGHTS & LIVING NEURAL FX
   Pure GPU CSS/SVG — preserves top lasers, sonar badges, alert wiggle & entrances
   ═══════════════════════════════════════════════════════════════════════════ */

@keyframes jv-ins-wave-idle{
  0%,100%{transform:scaleY(.55);opacity:.65}
  45%{transform:scaleY(1.15);opacity:1}
  75%{transform:scaleY(.72);opacity:.82}
}
@keyframes jv-ins-wave-hover{
  0%,100%{transform:scaleY(.5);filter:brightness(1)}
  38%{transform:scaleY(1.36);filter:brightness(1.25) drop-shadow(0 0 6px color-mix(in srgb,var(--jv-primary) 62%,transparent))}
  70%{transform:scaleY(.76);filter:brightness(1.05)}
}
@keyframes jv-ins-matrix-pulse{
  0%,100%{transform:scale(1);opacity:.48}
  42%{transform:scale(1.18);opacity:1;box-shadow:0 0 8px color-mix(in srgb,var(--jv-primary) 64%,transparent)}
  75%{transform:scale(.95);opacity:.62}
}
@keyframes jv-ins-docscan-beam{
  0%,100%{transform:translateY(-8px);opacity:.35}
  50%{transform:translateY(8px);opacity:1}
}
@keyframes jv-ins-synapse-pulse{
  0%,100%{opacity:.45;transform:scale(.92)}
  50%{opacity:1;transform:scale(1.22)}
}

/* Preserve glowing top lasers on AI Insights 3D cards alongside diagonal glass light sweep */
.jv .jv-insights-deck [data-jv-3d] > .jv-top-laser{
  display:block !important;
  z-index:4 !important;
}
.jv .jv-insights-deck [data-jv-3d]:hover > .jv-top-laser{
  transform:scaleX(1);
  opacity:1;
}

/* Executive Brief 3D Stat Boxes & Hover Glow */
.jv .jv-insights-deck .jv-ins-brief .jv-stat-box[data-jv-3d="sub"]{
  padding:13px 15px;
  border-radius:16px;
}
.jv .jv-insights-deck .jv-ins-brief .jv-stat-box[data-jv-3d="sub"]:hover .jv-stat-num.jv-z4{
  color:var(--jv-oc-1);
  text-shadow:
    calc(var(--jnx,0) * -1.4px) calc(var(--jny,0) * -1px + 1.5px) 0 rgba(0,0,0,.52),
    calc(var(--jnx,0) * -5px) calc(var(--jny,0) * -4px + 6px) 16px rgba(0,0,0,.64),
    0 0 18px color-mix(in srgb,var(--jv-oc-1) 60%,transparent);
}
.jv .jv-insights-deck .jv-ins-kpi-card[data-jv-3d="sub"]:hover .jv-ins-kpi-label.jv-z4,
.jv .jv-insights-deck .jv-ins-doc-card[data-jv-3d="sub"]:hover .jv-ins-doc-title.jv-z4{
  color:var(--jv-primary-ink);
}

/* Ambient + Turbo Sonar on Numbered Signal Badges */
.jv .jv-insights-deck .jv-ins-num-badge{
  box-shadow:inset 0 1.5px 0 rgba(255,255,255,.45),0 3px 0 color-mix(in srgb,var(--jv-primary-ink) 55%,transparent),0 6px 14px -4px color-mix(in srgb,var(--jv-primary) 50%,transparent);
}
.jv .jv-insights-deck .jv-signal-sonar{
  animation:jv-sonar-loop 2.8s cubic-bezier(.16,1,.3,1) infinite;
  animation-delay:calc(var(--jv-idx,0) * 420ms);
}
.jv .jv-insights-deck .jv-ins-signal-row:hover .jv-signal-sonar{
  animation-duration:1.05s;
}

/* 1. Living 3D Neural Synapse Emblem (Top Action Ribbon) */
.jv .jv-ins-deco-synapse{
  width:30px;
  height:22px;
  flex-shrink:0;
}
.jv .jv-ins-synapse-node{
  transform-box:fill-box;
  transform-origin:center;
  animation:jv-ins-synapse-pulse 2.6s ease-in-out infinite;
  animation-delay:calc(var(--jv-idx,0) * 340ms);
}
.jv .jv-summary-3d-bar:hover .jv-ins-synapse-node{
  animation-duration:1.05s;
}

/* 2. Living 3D Neural Core Lattice Emblem (Executive Brief Dark Card) */
.jv .jv-ins-deco-brain{
  width:46px;
  height:46px;
  flex-shrink:0;
  filter:drop-shadow(0 6px 14px rgba(0,0,0,.52));
  transition:transform .36s cubic-bezier(.16,1,.3,1),filter .3s ease;
}
.jv .jv-ins-brief:hover .jv-ins-deco-brain{
  transform:scale(1.12);
  filter:drop-shadow(0 0 16px color-mix(in srgb,var(--jv-oc-1) 68%,transparent));
}
.jv .jv-ins-brief:hover .jv-fin-deco-gyro-outer{
  animation-duration:2.3s;
}
.jv .jv-ins-brief:hover .jv-fin-deco-gyro-inner{
  animation-duration:1.6s;
}

/* 3. Living 3D Signal Waveform Pulse (Key Business Signals Card) */
.jv .jv-ins-deco-wave{
  display:inline-flex;
  align-items:center;
  gap:3px;
  height:24px;
  padding:4px 7px;
  border-radius:10px;
  background:var(--jv-surface-2);
  box-shadow:inset 0 1px 0 var(--jv-glass-bevel-top),inset 0 -1px 0 var(--jv-glass-bevel-bottom),0 3px 8px -4px rgba(24,34,30,.16);
}
.jv .jv-ins-wave-bar{
  width:3.5px;
  height:14px;
  border-radius:999px;
  background:var(--jv-primary);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.65);
  animation:jv-ins-wave-idle 2.8s cubic-bezier(.42,0,.58,1) infinite;
  animation-delay:calc(var(--jv-idx,0) * 180ms);
}
.jv .jv-ins-signals:hover .jv-ins-wave-bar{
  animation:jv-ins-wave-hover .88s cubic-bezier(.22,1,.36,1) infinite;
  animation-delay:calc(var(--jv-idx,0) * 90ms);
}

/* 4. Living 3D Diagnostic Pulse Beacon (Data Gaps Card) */
.jv .jv-ins-deco-diag{
  width:30px;
  height:30px;
  flex-shrink:0;
  transition:transform .32s cubic-bezier(.16,1,.3,1),filter .28s ease;
}
.jv .jv-ins-gaps:hover .jv-ins-deco-diag{
  transform:scale(1.14);
  filter:drop-shadow(0 0 10px color-mix(in srgb,var(--jv-warn) 56%,transparent));
}
.jv .jv-ins-gaps:hover .jv-fin-deco-radar-sweep{
  animation-duration:1.6s;
}

/* 5. Living 3D Matrix Cube Grid (Recommended KPI Dictionary Card) */
.jv .jv-ins-deco-matrix{
  display:grid;
  grid-template-columns:repeat(2,9px);
  gap:3.5px;
  padding:5px;
  border-radius:10px;
  background:var(--jv-surface-2);
  box-shadow:inset 0 1px 0 var(--jv-glass-bevel-top),inset 0 -1px 0 var(--jv-glass-bevel-bottom),0 3px 8px -4px rgba(24,34,30,.16);
}
.jv .jv-ins-matrix-cell{
  width:9px;
  height:9px;
  border-radius:2.5px;
  background:var(--jv-primary);
  box-shadow:inset 0 1.5px 0 rgba(255,255,255,.65),0 1.5px 0 color-mix(in srgb,var(--jv-primary-ink) 45%,transparent);
  animation:jv-ins-matrix-pulse 3.2s ease-in-out infinite;
  animation-delay:calc(var(--jv-idx,0) * 320ms);
}
.jv .jv-ins-kpi-grid:hover .jv-ins-matrix-cell{
  animation-duration:1.1s;
  animation-delay:calc(var(--jv-idx,0) * 140ms);
}

/* 6. Living 3D AI Document Scanner Lens (Documents Read by AI Card) */
.jv .jv-ins-deco-docscan{
  position:relative;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:30px;
  height:32px;
  border-radius:9px;
  background:var(--jv-surface-2);
  border:1px solid var(--jv-glass-rim-outer);
  box-shadow:inset 0 1px 0 var(--jv-glass-bevel-top),0 3px 0 var(--jv-glass-bevel-bottom),0 6px 12px -6px rgba(24,34,30,.22);
  overflow:hidden;
  flex-shrink:0;
  transition:transform .32s cubic-bezier(.16,1,.3,1),box-shadow .28s ease;
}
.jv .jv-ins-docscan-beam{
  position:absolute;
  left:2px;
  right:2px;
  height:2.5px;
  border-radius:999px;
  background:var(--jv-primary);
  box-shadow:0 0 8px var(--jv-primary);
  animation:jv-ins-docscan-beam 2.8s ease-in-out infinite;
}
.jv .jv-ins-docs:hover .jv-ins-deco-docscan{
  transform:scale(1.12);
  box-shadow:inset 0 1px 0 var(--jv-glass-bevel-top),0 4px 0 var(--jv-glass-bevel-bottom),0 0 14px -2px color-mix(in srgb,var(--jv-primary) 54%,transparent);
}
.jv .jv-ins-docs:hover .jv-ins-docscan-beam{
  animation-duration:1.1s;
}

/* ═══════════════════════════════════════════════════════════════════════════
   K. TAB DATA SOURCES 3D GLASS, ENTRANCE CASCADE & LIVING VAULT DECORATIONS
   Pure GPU CSS/SVG — preserves top lasers, row sheens & all 8 theme variants
   ═══════════════════════════════════════════════════════════════════════════ */

@keyframes jv-src-stack-bob{
  0%,100%{transform:translateY(0)}
  50%{transform:translateY(-2.5px)}
}
@keyframes jv-src-cell-lit{
  0%,100%{opacity:.34;transform:scale(.92)}
  45%{opacity:1;transform:scale(1.12)}
  75%{opacity:.48;transform:scale(.96)}
}

/* Preserve glowing top lasers on Data Sources 3D cards */
.jv .jv-src-deck [data-jv-3d] > .jv-top-laser{
  display:block !important;
  z-index:4 !important;
}
.jv .jv-src-deck [data-jv-3d]:hover > .jv-top-laser{
  transform:scaleX(1);
  opacity:1;
}

/* 3D Stat Card Number Glow & Hover Elevation */
.jv .jv-src-deck .jv-src-stat[data-jv-3d]:hover .jv-src-stat-val.jv-z4{
  color:var(--jv-primary-ink);
  text-shadow:
    calc(var(--jnx,0) * -1.4px) calc(var(--jny,0) * -1px + 1.5px) 0 color-mix(in srgb,var(--jv-num-shadow) 65%,transparent),
    calc(var(--jnx,0) * -5px) calc(var(--jny,0) * -4px + 6px) 15px var(--jv-num-shadow),
    0 0 18px color-mix(in srgb,var(--jv-primary) 36%,transparent);
}

/* 1. Living 3D Stacked Vault Sheets (Attached Files Stat Card) */
.jv .jv-src-deco-stack{
  width:28px;
  height:26px;
  flex-shrink:0;
  transition:transform .32s cubic-bezier(.16,1,.3,1),filter .28s ease;
}
.jv .jv-src-stack-layer{
  animation:jv-src-stack-bob 3.2s ease-in-out infinite;
  animation-delay:calc(var(--jv-idx,0) * 240ms);
}
.jv .jv-src-stat:hover .jv-src-deco-stack{
  transform:scale(1.14);
  filter:drop-shadow(0 0 10px color-mix(in srgb,var(--jv-primary) 54%,transparent));
}
.jv .jv-src-stat:hover .jv-src-stack-layer{
  animation-duration:1.15s;
}

/* 2. Living 3D PDF Scanner Micro-Tile (PDF Reports Stat Card) */
.jv .jv-src-deco-pdf{
  position:relative;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:26px;
  height:28px;
  border-radius:8px;
  background:var(--jv-warn-soft);
  border:1px solid color-mix(in srgb,var(--jv-warn) 36%,transparent);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 2.5px 0 color-mix(in srgb,var(--jv-warn) 28%,transparent);
  overflow:hidden;
  flex-shrink:0;
  transition:transform .32s cubic-bezier(.16,1,.3,1),box-shadow .28s ease;
}
.jv .jv-src-pdf-beam{
  position:absolute;
  left:2px;
  right:2px;
  height:2px;
  border-radius:999px;
  background:var(--jv-warn);
  box-shadow:0 0 8px var(--jv-warn);
  animation:jv-ins-docscan-beam 2.9s ease-in-out infinite;
}
.jv .jv-src-stat:hover .jv-src-deco-pdf{
  transform:scale(1.14) rotate(-5deg);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.70),0 3px 0 color-mix(in srgb,var(--jv-warn) 38%,transparent),0 0 14px -2px color-mix(in srgb,var(--jv-warn) 60%,transparent);
}
.jv .jv-src-stat:hover .jv-src-pdf-beam{
  animation-duration:1.05s;
}

/* 3. Living 3D Spreadsheet Cells Grid (Spreadsheets Stat Card) */
.jv .jv-src-deco-cells{
  display:grid;
  grid-template-columns:repeat(3,6px);
  gap:2.5px;
  padding:4.5px;
  border-radius:8px;
  background:var(--jv-primary-soft);
  box-shadow:inset 0 1px 0 var(--jv-glass-bevel-top),0 2.5px 0 color-mix(in srgb,var(--jv-primary) 26%,transparent);
  flex-shrink:0;
  transition:transform .32s cubic-bezier(.16,1,.3,1),box-shadow .28s ease;
}
.jv .jv-src-cell{
  width:6px;
  height:5px;
  border-radius:1.5px;
  background:var(--jv-primary);
  animation:jv-src-cell-lit 3.0s ease-in-out infinite;
  animation-delay:calc(var(--jv-idx,0) * 200ms);
}
.jv .jv-src-stat:hover .jv-src-deco-cells{
  transform:scale(1.14);
  box-shadow:inset 0 1px 0 var(--jv-glass-bevel-top),0 3px 0 color-mix(in srgb,var(--jv-primary) 34%,transparent),0 0 14px -2px color-mix(in srgb,var(--jv-primary) 54%,transparent);
}
.jv .jv-src-stat:hover .jv-src-cell{
  animation-duration:1.0s;
  animation-delay:calc(var(--jv-idx,0) * 90ms);
}

/* 4. Living 3D Sync Orbital Ring (Update Cadence Stat Card) */
.jv .jv-src-deco-sync{
  width:28px;
  height:28px;
  flex-shrink:0;
  transition:transform .32s cubic-bezier(.16,1,.3,1),filter .28s ease;
}
.jv .jv-src-stat:hover .jv-src-deco-sync{
  transform:scale(1.14);
  filter:drop-shadow(0 0 10px color-mix(in srgb,var(--jv-c3) 56%,transparent));
}
.jv .jv-src-stat:hover .jv-fin-deco-gyro-outer{
  animation-duration:2.0s;
}

/* 5. 3D Sculpted Icon Badges & Row Depth inside Data Sources List */
.jv .jv-src-icon-3d{
  box-shadow:
    inset 0 1.5px 0 rgba(255,255,255,.55),
    inset 0 -1.5px 0 rgba(0,0,0,.14),
    0 3px 0 color-mix(in srgb,var(--jv-primary) 20%,transparent),
    0 6px 14px -6px rgba(24,34,30,.24);
}
.jv .jv-src-file-row:hover .jv-src-row-title,
.jv .jv-src-profile-row:hover .jv-src-row-title{
  text-shadow:0 2px 10px color-mix(in srgb,var(--jv-num-shadow) 55%,transparent);
}

/* ═══════════════════════════════════════════════════════════════════════════
   L. TAB SETTINGS 3D GLASS, 3D PALETTE PICKER ORBS & LIVING DECORATIONS
   Pure GPU CSS/SVG — preserves all 4 palettes x Light/Dark & hover lights
   ═══════════════════════════════════════════════════════════════════════════ */

@keyframes jv-set-swatch-idle{
  0%,100%{transform:translateY(0) scale(1)}
  50%{transform:translateY(-2px) scale(1.06)}
}

/* Preserve glowing top lasers & picker rails inside Settings 3D cards */
.jv .jv-set-deck [data-jv-3d] > .jv-top-laser{
  display:block !important;
  z-index:4 !important;
}
.jv .jv-set-deck [data-jv-3d]:hover > .jv-top-laser{
  transform:scaleX(1);
  opacity:1;
}
.jv .jv-picker-card[data-jv-3d="sub"] > .jv-picker-rail{
  display:block !important;
  z-index:4 !important;
}
.jv .jv-picker-card[data-jv-3d="sub"].is-active{
  background:linear-gradient(148deg,color-mix(in srgb,var(--jv-primary-soft) 92%,white) 0%,color-mix(in srgb,var(--jv-primary-soft) 72%,transparent) 100%) !important;
  border-color:color-mix(in srgb,var(--jv-primary) 72%,var(--jv-glass-bevel-top)) !important;
}
.jv[data-theme="dark"] .jv-picker-card[data-jv-3d="sub"].is-active{
  background:linear-gradient(148deg,color-mix(in srgb,var(--jv-primary-soft) 92%,rgba(255,255,255,.06)) 0%,rgba(14,26,24,.72) 100%) !important;
}
.jv .jv-picker-card[data-jv-3d="sub"]:hover .jv-picker-name.jv-z4{
  color:var(--jv-primary-ink);
}

/* Glossy 3D Swatch Orbs (Ambient Gentle Bob at Rest + Lively Dance on Hover) */
.jv .jv-palette-dot-3d{
  position:relative;
  box-shadow:
    inset -2px -2px 4px rgba(0,0,0,.28),
    inset 2px 2px 4px rgba(255,255,255,.52),
    0 4px 10px -3px rgba(12,20,17,.36);
  animation:jv-set-swatch-idle 3.2s ease-in-out infinite;
  animation-delay:calc(var(--jv-idx,0) * 260ms);
}
.jv .jv-picker-card:hover .jv-palette-dot-3d{
  animation:jv-swatch-dance .78s cubic-bezier(.22,1,.36,1) infinite;
  animation-delay:calc(var(--jv-idx,0) * 95ms);
}

/* 1. Living 3D Chromatic Prism Orb (Appearance & Theme Card) */
.jv .jv-set-deco-prism{
  width:38px;
  height:38px;
  flex-shrink:0;
  filter:drop-shadow(0 5px 10px color-mix(in srgb,var(--jv-primary) 26%,transparent));
  transition:transform .34s cubic-bezier(.16,1,.3,1),filter .28s ease;
}
.jv .jv-set-card:hover .jv-set-deco-prism{
  transform:scale(1.14);
  filter:drop-shadow(0 0 14px color-mix(in srgb,var(--jv-primary) 54%,transparent));
}
.jv .jv-set-card:hover .jv-set-deco-prism .jv-fin-deco-gyro-outer{
  animation-duration:2.2s;
}
.jv .jv-set-card:hover .jv-set-deco-prism .jv-fin-deco-gyro-inner{
  animation-duration:1.5s;
}

/* 2. Living 3D Workspace Identity Orbital Badge (Workspace & Account Card) */
.jv .jv-set-deco-shield{
  width:36px;
  height:36px;
  flex-shrink:0;
  filter:drop-shadow(0 5px 10px color-mix(in srgb,var(--jv-c3) 26%,transparent));
  transition:transform .34s cubic-bezier(.16,1,.3,1),filter .28s ease;
}
.jv .jv-set-card:hover .jv-set-deco-shield{
  transform:scale(1.14);
  filter:drop-shadow(0 0 14px color-mix(in srgb,var(--jv-c3) 56%,transparent));
}
.jv .jv-set-card:hover .jv-set-deco-shield .jv-fin-deco-radar-sweep{
  animation-duration:1.7s;
}

/* Settings Metadata Row 3D Value Glow */
.jv .jv-set-meta-row:hover .jv-set-dd{
  text-shadow:0 2px 10px color-mix(in srgb,var(--jv-num-shadow) 55%,transparent);
}

/* 9. Sheet & Signals Popover Optical Glass */
.jv .jv-float{
  backdrop-filter:blur(18px) saturate(160%);
  -webkit-backdrop-filter:blur(18px) saturate(160%);
  box-shadow:
    inset 0 0 0 1px var(--jv-glass-rim-outer),
    inset 0 1.5px 0 var(--jv-glass-bevel-top),
    var(--jv-shadow-pop);
}

/* Reduced Motion Respect for Super-Active + Liquid + VisionOS 3D System */
@media (prefers-reduced-motion:reduce){
  .jv [data-jv-3d],
  .jv [data-jv-3d][data-jv-3d] .jv-z1,
  .jv [data-jv-3d][data-jv-3d] .jv-z2,
  .jv [data-jv-3d][data-jv-3d] .jv-z3,
  .jv [data-jv-3d][data-jv-3d] .jv-z4,
  .jv [data-jv-3d][data-jv-3d] .jv-z4-hud{
    transform:none !important;
    text-shadow:none !important;
    will-change:auto !important;
    transition-duration:.01ms !important;
  }
  .jv .jv-gauge-tick,
  .jv .jv-gauge-knob-halo,
  .jv .jv-mini-bar-fill,
  .jv .jv-eq-fill,
  .jv .jv-mini-spark-comet,
  .jv .jv-mini-spark-pulse,
  .jv .jv-mini-ring-orbit,
  .jv .jv-box-lens-scan-clip::before,
  .jv .jv-line-orb-halo,
  .jv .jv-donut-svg,
  .jv .jv-live-dot::after,
  .jv .jv-fin-deco-bar,
  .jv .jv-fin-deco-gyro-outer,
  .jv .jv-fin-deco-gyro-inner,
  .jv .jv-fin-deco-gyro-core,
  .jv .jv-fin-deco-aura::before,
  .jv .jv-fin-meter-comet,
  .jv .jv-fin-deco-radar-sweep,
  .jv .jv-ins-synapse-node,
  .jv .jv-ins-wave-bar,
  .jv .jv-ins-matrix-cell,
  .jv .jv-ins-docscan-beam,
  .jv .jv-src-stack-layer,
  .jv .jv-src-pdf-beam,
  .jv .jv-src-cell,
  .jv .jv-palette-dot-3d,
  .jv [data-jv-3d]::after{
    animation:none !important;
  }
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
  /* Mobile GPU Blur Budget: Tier A1 reduced to 8px, Tier A2 (tiles/forest) zero-blur frosted gradient */
  .jv .jv-pane[data-jv-3d],
  .jv .jv-summary-3d-bar,
  .jv .jv-float{
    backdrop-filter:blur(8px) saturate(125%);
    -webkit-backdrop-filter:blur(8px) saturate(125%);
  }
  .jv .jv-tile[data-jv-3d],
  .jv .jv-forest[data-jv-3d]{
    backdrop-filter:none;
    -webkit-backdrop-filter:none;
  }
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
  .jv [data-jv-3d],
  .jv [data-jv-3d]:hover,
  .jv [data-jv-3d][data-jv-3d] .jv-z1,
  .jv [data-jv-3d][data-jv-3d] .jv-z2,
  .jv [data-jv-3d][data-jv-3d] .jv-z3,
  .jv [data-jv-3d][data-jv-3d] .jv-z4,
  .jv [data-jv-3d][data-jv-3d] .jv-z4-hud{
    transform:none !important;
    translate:none !important;
    scale:1 !important;
    text-shadow:none !important;
    will-change:auto !important;
  }
  .jv [data-jv-3d]:active{
    transform:scale(.982) !important;
    box-shadow:inset 0 2px 6px rgba(0,0,0,.16),inset 0 0 0 1px var(--jv-glass-rim-outer) !important;
    transition-duration:.12s !important;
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

/* ============================================================================
   JOVIX HAMMERHEAD SHARK MASCOT & AI CHATBOT WORKSPACE
   Strictly scoped inside .jv so every palette (Jovix/Frost/Violet/Obsidian)
   and light/dark mode adapts automatically with zero style leakage.
   ============================================================================ */
.jv .jv-dock-btn-shark{
  opacity:1 !important;
  overflow:visible;
}
.jv .jv-dock-btn-shark[aria-current="page"]{
  background:rgba(255,255,255,.18);
  box-shadow:0 0 0 1.5px var(--jv-liquid-dock-glow);
}
.jv .jv-shark-svg{
  display:block;
  overflow:visible;
  pointer-events:none;
}
.jv .jv-shark-svg.is-head{
  overflow:hidden;
}
.jv .jv-shark-dock{
  position:fixed;
  right:18px;
  bottom:14px;
  z-index:42;
  display:flex;
  align-items:flex-end;
  pointer-events:none;
}
.jv .jv-shark-fab{
  position:relative;
  display:flex;
  align-items:center;
  justify-content:center;
  padding:2px;
  border:0;
  background:transparent;
  cursor:pointer;
  pointer-events:auto;
  touch-action:manipulation;
  -webkit-tap-highlight-color:transparent;
  transition:transform .22s cubic-bezier(.16,1,.3,1);
}
.jv .jv-shark-fab:focus-visible{
  outline:2px solid var(--jv-primary);
  outline-offset:4px;
  border-radius:24px;
}
.jv .jv-shark-fab:active{
  transform:scale(.95);
}
.jv .jv-shark-fab-svg{
  width:168px;
  height:168px;
  filter:drop-shadow(0 14px 22px rgba(10,31,51,.24));
  transition:filter .24s ease;
}
@media (min-width:1440px){
  .jv .jv-shark-fab-svg{
    width:178px;
    height:178px;
  }
}
.jv .jv-shark-fab:hover .jv-shark-fab-svg{
  filter:drop-shadow(0 18px 28px rgba(19,78,74,.34));
}

/* ── Theme-Adaptive AI Chatbot & AiMascotInput Styles ────────────────────── */
.jv .jv-chat-dot-grid{
  -webkit-mask-image:radial-gradient(ellipse 84% 78% at 50% 48%,#000 44%,rgba(0,0,0,.45) 74%,transparent 100%);
  mask-image:radial-gradient(ellipse 84% 78% at 50% 48%,#000 44%,rgba(0,0,0,.45) 74%,transparent 100%);
}
.jv .jv-chat-shell{
  min-height:calc(100dvh - 48px);
}
.jv .jv-chat-shell ::selection{
  background:color-mix(in srgb,var(--jv-primary) 26%,transparent);
  color:var(--jv-text);
}
.jv .jv-chat-composer-docked{
  padding-top:156px;
}
@media (max-width:1279.98px){
  .jv .jv-chat-composer-docked{
    padding-top:144px;
  }
}
@media (max-width:1023.98px){
  .jv .jv-chat-composer-docked{
    padding-top:128px;
  }
}
@media (max-width:639.98px){
  .jv .jv-chat-composer-docked{
    padding-top:96px;
  }
}
.jv .jv-chat-action-btn{
  color:var(--jv-chat-sb-text);
  background:var(--jv-chat-sb-bg);
  border:1.5px solid var(--jv-chat-sb-border);
  box-shadow:var(--jv-chat-sb-shadow);
  cursor:pointer;
  transition:transform .18s cubic-bezier(.16,1,.3,1),border-color .18s ease,background-color .18s ease,filter .18s ease;
}
.jv .jv-chat-action-btn:active{
  transform:scale(.96);
}
.jv .jv-chat-count-pill{
  background:var(--jv-chat-sb-active-bg);
  color:var(--jv-chat-sb-active-text);
}
.jv .jv-chat-mascot-hero,
.jv .jv-chat-mascot-perch{
  position:relative;
  isolation:isolate;
  filter:drop-shadow(0 18px 26px rgba(10,31,51,.28)) drop-shadow(0 6px 14px color-mix(in srgb,var(--jv-primary) 24%,transparent));
  transition:transform .42s cubic-bezier(.22,1,.36,1),filter .38s ease;
}
.jv .jv-chat-mascot-hero::before,
.jv .jv-chat-mascot-perch::before{
  content:'';
  position:absolute;
  inset:12%;
  border-radius:999px;
  background:radial-gradient(circle at 50% 50%,color-mix(in srgb,var(--jv-primary) 34%,rgba(36,241,251,.36)) 0%,color-mix(in srgb,var(--jv-primary) 12%,transparent) 52%,transparent 74%);
  opacity:.42;
  transform:scale(.88);
  filter:blur(16px);
  pointer-events:none;
  z-index:0;
  transition:opacity .38s ease,transform .46s cubic-bezier(.22,1,.36,1);
}
.jv .jv-chat-mascot-hero::after{
  content:'';
  position:absolute;
  left:50%;
  bottom:4px;
  width:56%;
  height:14px;
  transform:translateX(-50%) scaleX(1);
  border-radius:999px;
  background:radial-gradient(ellipse at center,rgba(10,31,51,.30) 0%,rgba(10,31,51,.10) 56%,transparent 80%);
  filter:blur(4px);
  pointer-events:none;
  z-index:0;
  transition:transform .42s cubic-bezier(.22,1,.36,1),opacity .36s ease;
}
.jv .jv-chat-mascot-hero:active,
.jv .jv-chat-mascot-perch:active{
  transform:translateY(-2px) scale(.97);
}
.jv .jv-chat-composer{
  background:linear-gradient(152deg,var(--jv-glass-hi) 0%,var(--jv-glass-lo) 100%);
  border:1px solid var(--jv-glass-rim-outer);
  box-shadow:inset 0 1.5px 0 var(--jv-glass-bevel-top),inset 0 -1px 0 var(--jv-glass-bevel-bottom),var(--jv-glass-shadow-rest);
  backdrop-filter:blur(18px) saturate(145%);
  -webkit-backdrop-filter:blur(18px) saturate(145%);
  transition:border-color .22s ease,box-shadow .24s ease;
}
.jv .jv-chat-composer:focus-within{
  border-color:color-mix(in srgb,var(--jv-primary) 58%,var(--jv-glass-rim-outer));
  box-shadow:inset 0 1.5px 0 var(--jv-glass-bevel-top),0 0 0 3px color-mix(in srgb,var(--jv-primary) 14%,transparent),var(--jv-glass-shadow-hover);
}
.jv .jv-chat-action-btn:focus-visible,
.jv .jv-chat-mic-btn:focus-visible,
.jv .jv-chat-mic-cancel:focus-visible,
.jv .jv-chat-mic-done:focus-visible,
.jv .jv-chat-send-btn:focus-visible,
.jv .jv-chat-starter:focus-visible,
.jv .jv-chat-followup:focus-visible{
  outline:2px solid var(--jv-primary);
  outline-offset:2px;
}
.jv .jv-chat-wave{
  background:rgba(244,63,94,.12);
  border:1px solid rgba(244,63,94,.28);
}
.jv .jv-chat-mic-btn{
  color:var(--jv-muted);
  background:transparent;
  border:1px solid transparent;
  cursor:pointer;
}
.jv .jv-chat-mic-btn.is-listening{
  background:#E11D48;
  color:#FFFFFF;
  border-color:rgba(255,255,255,.22);
  box-shadow:0 0 16px rgba(225,29,72,.45);
}
.jv .jv-chat-mic-cancel{
  background:var(--jv-well);
  color:var(--jv-muted);
  border:1px solid var(--jv-line);
  cursor:pointer;
  transition:background .16s ease,color .16s ease,border-color .16s ease,transform .14s ease;
}
.jv .jv-chat-mic-cancel:active{
  transform:scale(.95);
}
.jv .jv-chat-mic-done{
  background:var(--jv-primary);
  color:#FFFFFF;
  border:1px solid rgba(255,255,255,.18);
  box-shadow:0 6px 16px -6px color-mix(in srgb,var(--jv-primary) 55%,transparent);
  cursor:pointer;
  transition:background .16s ease,transform .14s ease,box-shadow .16s ease;
}
.jv .jv-chat-mic-done:active{
  transform:scale(.95);
}
.jv .jv-chat-send-btn{
  border:1px solid transparent;
  cursor:pointer;
}
.jv .jv-chat-send-btn.is-ready{
  background:var(--jv-pill);
  color:var(--jv-on-pill);
  box-shadow:0 8px 18px -8px color-mix(in srgb,var(--jv-primary) 55%,transparent);
}
.jv .jv-chat-send-btn.is-ready:active{
  transform:scale(.95);
}
.jv .jv-chat-send-btn.is-idle{
  background:var(--jv-well);
  color:var(--jv-faint);
  cursor:not-allowed;
}
.jv .jv-chat-send-btn.is-sending{
  background:var(--jv-warn-soft);
  color:var(--jv-warn);
  border-color:color-mix(in srgb,var(--jv-warn) 42%,transparent);
}
.jv .jv-chat-starter{
  background:linear-gradient(152deg,var(--jv-glass-hi) 0%,var(--jv-glass-lo) 100%);
  border:1px solid var(--jv-glass-rim-outer);
  box-shadow:inset 0 1px 0 var(--jv-glass-bevel-top),0 6px 16px -10px rgba(10,31,51,.18);
  backdrop-filter:blur(10px) saturate(135%);
  -webkit-backdrop-filter:blur(10px) saturate(135%);
  cursor:pointer;
}
.jv .jv-chat-starter:active{
  transform:scale(.97);
}
.jv .jv-chat-avatar{
  background:linear-gradient(150deg,var(--jv-glass-hi) 0%,var(--jv-glass-lo) 100%);
  border:1px solid var(--jv-glass-rim-outer);
  box-shadow:inset 0 1px 0 var(--jv-glass-bevel-top);
}
.jv .jv-chat-msg-user{
  background:var(--jv-pill);
  color:var(--jv-on-pill);
  box-shadow:0 12px 26px -14px color-mix(in srgb,var(--jv-primary) 45%,transparent);
}
.jv .jv-chat-msg-ai{
  background:linear-gradient(155deg,var(--jv-glass-hi) 0%,var(--jv-glass-lo) 100%);
  color:var(--jv-text);
  border:1px solid var(--jv-glass-rim-outer);
  box-shadow:inset 0 1px 0 var(--jv-glass-bevel-top),var(--jv-glass-shadow-rest);
}
.jv .jv-chat-followup{
  color:var(--jv-primary-ink);
  background:var(--jv-primary-soft);
  border:1px solid color-mix(in srgb,var(--jv-primary) 26%,transparent);
  cursor:pointer;
}
.jv .jv-chat-followup:active{
  transform:scale(.97);
}

/* ── Desktop Flagship Sidebar Rail (High-Contrast All Palettes · lg+ ONLY) ─ */
.jv .jv-chat-dside{
  border-radius:20px;
  color:var(--jv-chat-sb-text);
  background:var(--jv-chat-sb-bg);
  border:1.5px solid var(--jv-chat-sb-border);
  box-shadow:var(--jv-chat-sb-shadow);
}
.jv .jv-chat-dside.is-rail{
  border-radius:18px;
}
.jv .jv-chat-dside-sec-label{
  color:var(--jv-chat-sb-muted);
}
.jv .jv-chat-dside-footer{
  border-top:1px solid var(--jv-chat-sb-divider);
}
.jv .jv-chat-dside-iconbtn{
  border:1px solid transparent;
  background:transparent;
  color:var(--jv-chat-sb-muted);
  cursor:pointer;
  transition:background-color .16s ease,color .16s ease,border-color .16s ease,transform .14s ease;
}
.jv .jv-chat-dside-iconbtn.is-accent{
  background:var(--jv-chat-sb-active-bg);
  color:var(--jv-chat-sb-active-text);
  border-color:var(--jv-chat-sb-active-border);
}
.jv .jv-chat-dside-iconbtn.is-active{
  background:var(--jv-chat-sb-surface);
  color:var(--jv-chat-sb-text);
  border-color:var(--jv-chat-sb-divider);
}
.jv .jv-chat-dside-iconbtn:active{
  transform:scale(.94);
}
.jv .jv-chat-dside-railbadge{
  background:var(--jv-chat-sb-active-bg);
  color:var(--jv-chat-sb-active-text);
}
.jv .jv-chat-dside-newrow{
  border:1px solid var(--jv-chat-sb-divider);
  background:var(--jv-chat-sb-surface);
  color:var(--jv-chat-sb-text);
  cursor:pointer;
}
.jv .jv-chat-dside-newrow.is-fresh{
  background:var(--jv-chat-sb-hover);
  border-color:var(--jv-chat-sb-border);
}
.jv .jv-chat-dside-newicon{
  background:var(--jv-chat-sb-active-bg);
  color:var(--jv-chat-sb-active-text);
  transition:transform .16s ease,background-color .16s ease,color .16s ease;
}
.jv .jv-chat-dside-row{
  border:1px solid transparent;
  color:var(--jv-chat-sb-text);
}
.jv .jv-chat-dside-row.is-active{
  background:var(--jv-chat-sb-active-bg);
  color:var(--jv-chat-sb-active-text);
  border-color:var(--jv-chat-sb-active-border);
  box-shadow:0 8px 18px -12px rgba(0,0,0,.45);
}
.jv .jv-chat-dside-row.is-active .jv-chat-dside-titlebtn{
  font-weight:700;
  color:var(--jv-chat-sb-active-text);
}
.jv .jv-chat-dside-row.is-active .jv-chat-row-more{
  color:var(--jv-chat-sb-active-text);
  opacity:.92;
}
.jv .jv-chat-dside-titlebtn{
  border:0;
  background:transparent;
  color:inherit;
  font-weight:600;
  cursor:pointer;
}
.jv .jv-chat-row-more{
  border:1px solid transparent;
  background:transparent;
  color:var(--jv-chat-sb-muted);
  opacity:.82;
  cursor:pointer;
  transition:background-color .14s ease,color .14s ease,opacity .14s ease,transform .12s ease;
}
.jv .jv-chat-row-more.is-open{
  opacity:1;
  background:var(--jv-chat-sb-surface);
  color:var(--jv-chat-sb-text);
  border-color:var(--jv-chat-sb-divider);
}
.jv .jv-chat-dside-row.is-active .jv-chat-row-more.is-open{
  background:rgba(255,255,255,.18);
  color:var(--jv-chat-sb-active-text);
  border-color:rgba(255,255,255,.28);
}
.jv .jv-chat-row-more:active{
  transform:scale(.93);
}
.jv .jv-chat-row-menu{
  background:var(--jv-chat-sb-menu-bg);
  border:1.5px solid var(--jv-chat-sb-menu-border);
  box-shadow:var(--jv-chat-sb-menu-shadow);
  color:var(--jv-chat-sb-text);
}
.jv .jv-chat-row-menuitem{
  border:0;
  background:transparent;
  color:var(--jv-chat-sb-text);
  cursor:pointer;
  transition:background-color .13s ease,color .13s ease;
}
.jv .jv-chat-row-menuitem.is-danger{
  color:var(--jv-chat-sb-danger);
}
.jv .jv-chat-row-menu-sep{
  height:1px;
  background:var(--jv-chat-sb-divider);
}
.jv .jv-chat-dside-iconbtn:focus-visible,
.jv .jv-chat-dside-newrow:focus-visible,
.jv .jv-chat-dside-titlebtn:focus-visible,
.jv .jv-chat-row-more:focus-visible,
.jv .jv-chat-row-menuitem:focus-visible{
  outline:2px solid var(--jv-primary);
  outline-offset:2px;
}

/* ── Mobile Left Slide-Over Chat Sidebar (High-Contrast All Palettes) ─────── */
.jv .jv-chat-sidebar-mobile{
  position:fixed;
  top:max(10px,env(safe-area-inset-top,0px));
  bottom:max(10px,env(safe-area-inset-bottom,0px));
  left:10px;
  z-index:50;
  width:min(308px,85vw);
  border-radius:22px;
  overflow:hidden;
  color:var(--jv-chat-sb-text);
  background:var(--jv-chat-sb-bg);
  border:1.5px solid var(--jv-chat-sb-border);
  box-shadow:var(--jv-shadow-pop);
}
.jv .jv-chat-history-scrim{
  position:fixed;
  inset:0;
  z-index:48;
  background:rgba(9,17,15,.44);
  backdrop-filter:blur(4px);
  -webkit-backdrop-filter:blur(4px);
}
.jv .jv-chat-history-search{
  background:var(--jv-chat-sb-surface);
  border:1px solid var(--jv-chat-sb-divider);
  transition:border-color .18s ease,background-color .18s ease;
}
.jv .jv-chat-history-search:focus-within{
  border-color:var(--jv-primary);
  background:var(--jv-chat-sb-menu-bg);
}

/* Hover physics strictly guarded for pointer devices (zero sticky-hover on touch!) */
@media (hover:hover){
  .jv .jv-chat-action-btn:hover{
    transform:translateY(-1px);
    border-color:var(--jv-primary);
    filter:brightness(.97);
  }
  .jv .jv-chat-mascot-hero:hover,
  .jv .jv-chat-mascot-perch:hover{
    transform:translateY(-8px) scale(1.06);
    filter:drop-shadow(0 28px 40px rgba(10,31,51,.36)) drop-shadow(0 0 28px color-mix(in srgb,var(--jv-primary) 48%,rgba(36,241,251,.32)));
  }
  .jv .jv-chat-mascot-hero:hover::before,
  .jv .jv-chat-mascot-perch:hover::before{
    opacity:.95;
    transform:scale(1.18);
  }
  .jv .jv-chat-mascot-hero:hover::after{
    transform:translateX(-50%) scaleX(.74) translateY(8px);
    opacity:.48;
  }
  .jv .jv-chat-mic-btn:hover:not(:disabled){
    color:var(--jv-text);
    background:var(--jv-well);
  }
  .jv .jv-chat-mic-cancel:hover:not(:disabled){
    color:#E11D48;
    background:rgba(225,29,72,.12);
    border-color:rgba(225,29,72,.35);
  }
  .jv .jv-chat-mic-done:hover:not(:disabled){
    transform:scale(1.04);
    box-shadow:0 10px 22px -8px color-mix(in srgb,var(--jv-primary) 65%,transparent);
  }
  .jv .jv-chat-send-btn.is-ready:hover,
  .jv .jv-chat-send-btn.is-sending:hover{
    transform:scale(1.05);
  }
  .jv .jv-chat-starter:hover{
    transform:translateY(-2px);
    border-color:color-mix(in srgb,var(--jv-primary) 54%,var(--jv-glass-rim-outer));
    background:var(--jv-primary-soft);
    box-shadow:inset 0 1px 0 var(--jv-glass-bevel-top),0 12px 24px -12px color-mix(in srgb,var(--jv-primary) 38%,transparent);
  }
  .jv .jv-chat-followup:hover{
    transform:translateY(-1px);
    border-color:var(--jv-primary);
  }
  .jv .jv-chat-dside-iconbtn:hover{
    background:var(--jv-chat-sb-hover);
    color:var(--jv-chat-sb-text);
  }
  .jv .jv-chat-dside-iconbtn.is-accent:hover{
    filter:brightness(1.08);
  }
  .jv .jv-chat-dside-newrow:hover{
    background:var(--jv-chat-sb-hover);
    border-color:var(--jv-chat-sb-border);
  }
  .jv .jv-chat-dside-newrow:hover .jv-chat-dside-newicon{
    transform:scale(1.05);
  }
  .jv .jv-chat-dside-row:hover:not(.is-active){
    background:var(--jv-chat-sb-hover);
    color:var(--jv-chat-sb-text);
  }
  .jv .jv-chat-dside-row:hover .jv-chat-row-more{
    opacity:1;
  }
  .jv .jv-chat-row-more:hover{
    opacity:1;
    background:var(--jv-chat-sb-surface);
    color:var(--jv-chat-sb-text);
  }
  .jv .jv-chat-dside-row.is-active .jv-chat-row-more:hover{
    background:rgba(255,255,255,.18);
    color:var(--jv-chat-sb-active-text);
  }
  .jv .jv-chat-row-menuitem:hover{
    background:var(--jv-chat-sb-hover);
  }
  .jv .jv-chat-row-menuitem.is-danger:hover{
    background:var(--jv-chat-sb-danger-hover);
  }
}

/* Mobile & Tablet: Thumb-Friendly Composer & Crisp Contrast */
@media (max-width:1023.98px){
  .jv .jv-shark-dock{
    right:10px;
    bottom:calc(88px + env(safe-area-inset-bottom,0px));
  }
  .jv .jv-shark-fab-svg{
    width:120px;
    height:120px;
    filter:none;
  }
  .jv .jv-chat-shell{
    min-height:calc(100dvh - 210px);
  }
  .jv .jv-chat-composer{
    background:var(--jv-surface);
    backdrop-filter:blur(10px);
    -webkit-backdrop-filter:blur(10px);
  }
}

@media (max-width:419.98px){
  .jv .jv-shark-fab-svg{
    width:108px;
    height:108px;
  }
}

@media (prefers-reduced-motion:reduce){
  .jv .jv-shark-fab,
  .jv .jv-chat-action-btn,
  .jv .jv-chat-starter,
  .jv .jv-chat-followup,
  .jv .jv-chat-mic-cancel,
  .jv .jv-chat-mic-done,
  .jv .jv-chat-send-btn,
  .jv .jv-chat-mascot-hero,
  .jv .jv-chat-mascot-hero::before,
  .jv .jv-chat-mascot-hero::after,
  .jv .jv-chat-mascot-perch,
  .jv .jv-chat-mascot-perch::before{
    transition:none;
  }
  .jv .jv-chat-mascot-hero:hover,
  .jv .jv-chat-mascot-perch:hover{
    transform:none;
  }
}
`;
