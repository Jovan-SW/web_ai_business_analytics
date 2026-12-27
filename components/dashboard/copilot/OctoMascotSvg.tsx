"use client";

import {
  forwardRef,
  useId,
  useImperativeHandle,
  useRef,
  type RefObject,
} from "react";
import {
  OCTO_ARM_LED_NODES,
  OCTO_RIG_LAYERS,
  getOctoPoseMeta,
  type OctoPose,
  type OctoVariant,
} from "./octo-mascot-types";
import {
  useOctoMascotGsap,
  type OctoMascotGsapHandle,
} from "./useOctoMascotGsap";

export interface OctoMascotSvgProps {
  pose?: OctoPose;
  variant?: OctoVariant;
  className?: string;
  paused?: boolean;
  trackCursor?: boolean;
  audioLevelRef?: RefObject<number>;
  /** Decorative by default when wrapped inside an accessible button */
  decorative?: boolean;
  ariaLabel?: string;
}

/**
 * Live2D-style GSAP-rigged Octo Mascot built directly from `/images/octo_mascot.svg`.
 *
 * - Preserves 100% of the exact half-organic / half-cybernetic Kraken illustration.
 * - Uses 7 surgical transparent WebP bone layers (~154 KB total vs 1.96 MB raw SVG)
 *   layered in strict anatomical Z-order for zero-seam 60fps limb articulation.
 * - Combines vector SVG overlays in the exact 1500x2000 coordinate frame for
 *   real blinking eyelids, cybernetic shutter + rotating HUD reticle, LED pulses,
 *   and pose-driven micro-VFX (`idle`, `thinking`, `listening`, `explaining`, `happy`, `caution`).
 */
export const OctoMascotSvg = forwardRef<OctoMascotGsapHandle, OctoMascotSvgProps>(
  function OctoMascotSvg(
    {
      pose = "idle",
      variant = "full",
      className = "",
      paused = false,
      trackCursor = true,
      audioLevelRef,
      decorative = true,
      ariaLabel = "Jovix AI Octo Mascot",
    },
    ref
  ) {
    const uid = useId().replace(/:/g, "");
    const svgRef = useRef<SVGSVGElement | null>(null);
    const poseMeta = getOctoPoseMeta(pose);

    const handle = useOctoMascotGsap({
      svgRef,
      pose,
      variant,
      paused,
      trackCursor,
      audioLevelRef,
    });

    useImperativeHandle(ref, () => handle, [handle]);

    const viewBox =
      variant === "head" ? "455 125 595 795" : "40 85 1420 1835";

    const orgEyeClipId = `octo-org-eye-${uid}`;
    const cyberEyeClipId = `octo-cyber-eye-${uid}`;
    const cyberGlowGradId = `octo-cyber-glow-${uid}`;
    const gemGlowGradId = `octo-gem-glow-${uid}`;
    const shadowGradId = `octo-shadow-grad-${uid}`;
    const auraGradId = `octo-aura-grad-${uid}`;

    return (
      <svg
        ref={svgRef}
        viewBox={viewBox}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`jv-octo-svg ${variant === "head" ? "is-head" : ""} select-none ${className}`}
        role={decorative ? undefined : "img"}
        aria-hidden={decorative ? true : undefined}
        aria-label={decorative ? undefined : ariaLabel}
      >
        <defs>
          {/* Exact organic left eye opening clip for seamless eyelid blinking */}
          <clipPath id={orgEyeClipId}>
            <path d="M592 746 C600 718, 650 718, 669 746 C656 778, 606 778, 592 746 Z" />
          </clipPath>

          {/* Exact cybernetic right optical housing clip for shutter blink & lens scan */}
          <clipPath id={cyberEyeClipId}>
            <circle cx="851" cy="750" r="39" />
          </clipPath>

          {/* Dynamic pose-adaptive radial glow for cybernetic eye & circuits */}
          <radialGradient id={cyberGlowGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="38%" stopColor={poseMeta.cyberColor} stopOpacity="0.88" />
            <stop offset="75%" stopColor={poseMeta.cyberColor} stopOpacity="0.32" />
            <stop offset="100%" stopColor={poseMeta.cyberColor} stopOpacity="0" />
          </radialGradient>

          {/* Warm amber pauldron gem shimmer */}
          <radialGradient id={gemGlowGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0.92" />
            <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#D97706" stopOpacity="0" />
          </radialGradient>

          {/* Soft floating floor shadow */}
          <radialGradient id={shadowGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#091522" stopOpacity="0.48" />
            <stop offset="65%" stopColor="#091522" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#091522" stopOpacity="0" />
          </radialGradient>

          {/* Subtle ambient bioluminescent aura behind mascot */}
          <radialGradient id={auraGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={poseMeta.cyberColor} stopOpacity="0.22" />
            <stop offset="55%" stopColor={poseMeta.cyberColor} stopOpacity="0.06" />
            <stop offset="100%" stopColor={poseMeta.cyberColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground Shadow (full variant only) */}
        {variant === "full" && (
          <ellipse
            data-octo="shadow"
            cx="750"
            cy="1868"
            rx="420"
            ry="44"
            fill={`url(#${shadowGradId})`}
            opacity="0.24"
          />
        )}

        {/* Master Float Container -> Impulse (Hop/Greet) Container */}
        <g data-octo="rig-float">
          <g data-octo="rig-impulse">
            {/* Soft behind-character bioluminescent atmosphere */}
            <circle
              cx="770"
              cy={variant === "head" ? "610" : "980"}
              r={variant === "head" ? "330" : "560"}
              fill={`url(#${auraGradId})`}
            />

            {/* ===============================================================
                BACK LIMB LAYERS (Full Variant — strictly behind core torso)
               =============================================================== */}
            {variant === "full" && (
              <>
                {/* 1. Far-left curled organic tentacle */}
                <g data-octo="t-left-curl">
                  <g data-octo="t-left-curl-wave">
                    <image
                      href={OCTO_RIG_LAYERS.tentacleLeftCurl.src}
                      x={OCTO_RIG_LAYERS.tentacleLeftCurl.x}
                      y={OCTO_RIG_LAYERS.tentacleLeftCurl.y}
                      width={OCTO_RIG_LAYERS.tentacleLeftCurl.width}
                      height={OCTO_RIG_LAYERS.tentacleLeftCurl.height}
                    />
                  </g>
                </g>

                {/* 2. Lower-left outer sweeping organic tentacle */}
                <g data-octo="t-left-outer">
                  <g data-octo="t-left-outer-wave">
                    <image
                      href={OCTO_RIG_LAYERS.tentacleLeftOuter.src}
                      x={OCTO_RIG_LAYERS.tentacleLeftOuter.x}
                      y={OCTO_RIG_LAYERS.tentacleLeftOuter.y}
                      width={OCTO_RIG_LAYERS.tentacleLeftOuter.width}
                      height={OCTO_RIG_LAYERS.tentacleLeftOuter.height}
                    />
                  </g>
                </g>

                {/* 3. Lower-left inner curling organic tentacles */}
                <g data-octo="t-left-inner">
                  <g data-octo="t-left-inner-wave">
                    <image
                      href={OCTO_RIG_LAYERS.tentacleLeftInner.src}
                      x={OCTO_RIG_LAYERS.tentacleLeftInner.x}
                      y={OCTO_RIG_LAYERS.tentacleLeftInner.y}
                      width={OCTO_RIG_LAYERS.tentacleLeftInner.width}
                      height={OCTO_RIG_LAYERS.tentacleLeftInner.height}
                    />
                  </g>
                </g>

                {/* 4. Lower-right sweeping cybernetic tentacles */}
                <g data-octo="t-right-low">
                  <g data-octo="t-right-low-wave">
                    <image
                      href={OCTO_RIG_LAYERS.tentacleRightLow.src}
                      x={OCTO_RIG_LAYERS.tentacleRightLow.x}
                      y={OCTO_RIG_LAYERS.tentacleRightLow.y}
                      width={OCTO_RIG_LAYERS.tentacleRightLow.width}
                      height={OCTO_RIG_LAYERS.tentacleRightLow.height}
                    />
                  </g>
                </g>

                {/* 5. Far-right raised cybernetic arm + animated glowing cyan LED nodes */}
                <g data-octo="t-right-raised">
                  <g data-octo="t-right-raised-wave">
                    <image
                      href={OCTO_RIG_LAYERS.tentacleRightRaised.src}
                      x={OCTO_RIG_LAYERS.tentacleRightRaised.x}
                      y={OCTO_RIG_LAYERS.tentacleRightRaised.y}
                      width={OCTO_RIG_LAYERS.tentacleRightRaised.width}
                      height={OCTO_RIG_LAYERS.tentacleRightRaised.height}
                    />
                    {/* Animated sequential LED pulse overlays aligned to cyber suckers */}
                    <g style={{ mixBlendMode: "screen" }}>
                      {OCTO_ARM_LED_NODES.map((node, idx) => (
                        <circle
                          key={idx}
                          data-octo="arm-led"
                          cx={node.cx}
                          cy={node.cy}
                          r={node.r}
                          fill={`url(#${cyberGlowGradId})`}
                          opacity="0.35"
                        />
                      ))}
                    </g>
                  </g>
                </g>

                {/* 6. Breathing Core Torso + Gold Spiked Pauldron + Amber Gem Glow */}
                <g data-octo="body-core">
                  <image
                    href={OCTO_RIG_LAYERS.bodyCore.src}
                    x={OCTO_RIG_LAYERS.bodyCore.x}
                    y={OCTO_RIG_LAYERS.bodyCore.y}
                    width={OCTO_RIG_LAYERS.bodyCore.width}
                    height={OCTO_RIG_LAYERS.bodyCore.height}
                  />
                  {/* Pauldron amber gem alive pulse */}
                  <circle
                    data-octo="pauldron-gem"
                    cx="528"
                    cy="1094"
                    r="28"
                    fill={`url(#${gemGlowGradId})`}
                    opacity="0.45"
                    style={{ mixBlendMode: "screen" }}
                  />
                </g>
              </>
            )}

            {/* ===============================================================
                7. HEAD, CROWN, BEARD TENTACLES & LIVE VECTOR EYE RIGS
               =============================================================== */}
            <g data-octo="head-group">
              <g data-octo="head-gaze">
                <image
                  href={OCTO_RIG_LAYERS.headFace.src}
                  x={OCTO_RIG_LAYERS.headFace.x}
                  y={OCTO_RIG_LAYERS.headFace.y}
                  width={OCTO_RIG_LAYERS.headFace.width}
                  height={OCTO_RIG_LAYERS.headFace.height}
                />

                {/* --- Organic Left Eye Rig (Subtle Glint Gaze + Natural Blinking Eyelids) --- */}
                <g clipPath={`url(#${orgEyeClipId})`}>
                  <g data-octo="organic-pupil">
                    <g data-octo="organic-pupil-gaze">
                      {/* Crisp specular eye catchlight that tracks gaze subtly */}
                      <circle cx="621" cy="738" r="5.5" fill="#FFFFFF" opacity="0.92" />
                      <circle cx="642" cy="755" r="2.6" fill="#FEF3C7" opacity="0.72" />
                    </g>
                  </g>

                  {/* Upper Organic Eyelid (matches exact teal skin + ink crease) */}
                  <g data-octo="lid-top">
                    <path
                      d="M582 716 H680 V758 C658 764, 608 764, 582 756 Z"
                      fill="#237076"
                    />
                    <path
                      d="M582 752 C608 762, 658 762, 680 754"
                      stroke="#0E1A24"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Lower Organic Eyelid (closes on blink + smiles upward in Happy pose) */}
                  <g data-octo="lid-bot">
                    <path
                      d="M582 784 H680 V752 C655 744, 608 744, 582 752 Z"
                      fill="#2B6770"
                    />
                    <path
                      d="M586 752 C612 744, 652 744, 676 752"
                      stroke="#0E1A24"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </g>
                </g>

                {/* --- Cybernetic Right Eye Optical Sensor Rig --- */}
                <g clipPath={`url(#${cyberEyeClipId})`}>
                  {/* Pose-adaptive glowing optical core & gaze-tracking lens */}
                  <g data-octo="cyber-core">
                    <g data-octo="cyber-iris-gaze">
                      <g data-octo="cyber-core-pulse">
                        <circle
                          cx="851"
                          cy="750"
                          r="36"
                          fill={`url(#${cyberGlowGradId})`}
                          style={{ mixBlendMode: "screen" }}
                        />
                        <circle
                          cx="851"
                          cy="750"
                          r="13"
                          fill="#FFFFFF"
                          opacity="0.88"
                        />
                        <circle
                          cx="845"
                          cy="744"
                          r="4"
                          fill="#FFFFFF"
                          opacity="0.96"
                        />
                      </g>
                    </g>
                  </g>

                  {/* Mechanical Cyber Shutter Blades (synchronized with blink) */}
                  <g data-octo="cyber-shutter-top">
                    <rect x="808" y="706" width="88" height="45" fill="#182532" />
                    <line
                      x1="810"
                      y1="750"
                      x2="894"
                      y2="750"
                      stroke={poseMeta.cyberColor}
                      strokeWidth="3.5"
                      opacity="0.85"
                    />
                  </g>
                  <g data-octo="cyber-shutter-bot">
                    <rect x="808" y="750" width="88" height="45" fill="#131E29" />
                    <line
                      x1="810"
                      y1="751"
                      x2="894"
                      y2="751"
                      stroke="#64748B"
                      strokeWidth="2.5"
                      opacity="0.7"
                    />
                  </g>
                </g>

                {/* Rotating Analytical HUD Reticle around Cyber Eye */}
                <g data-octo="cyber-hud-ring" opacity="0.3">
                  <circle
                    cx="851"
                    cy="750"
                    r="49"
                    stroke={poseMeta.cyberColor}
                    strokeWidth="3.5"
                    strokeDasharray="16 12 6 12"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="851"
                    cy="750"
                    r="58"
                    stroke={poseMeta.cyberColor}
                    strokeWidth="2"
                    strokeDasharray="6 24"
                    opacity="0.65"
                  />
                </g>

                {/* Crown Tip Energy Gleam (flashes subtly on hop / celebration) */}
                <g data-octo="crown-spark" opacity="0">
                  <path
                    d="M752 106 L760 142 L796 150 L760 158 L752 194 L744 158 L708 150 L744 142 Z"
                    fill="#FDE68A"
                    opacity="0.92"
                  />
                </g>

                {/* ===========================================================
                    POSE-SPECIFIC MICRO-VFX OVERLAYS (Zero bloat, GPU only)
                   =========================================================== */}

                {/* THINKING: Orbiting neural calculation nodes above crown */}
                <g data-octo="vfx-thinking" opacity="0">
                  <circle
                    data-octo="think-dot"
                    cx="985"
                    cy="345"
                    r="16"
                    fill="#22D3EE"
                    opacity="0.85"
                  />
                  <circle
                    data-octo="think-dot"
                    cx="1048"
                    cy="290"
                    r="21"
                    fill="#38BDF8"
                    opacity="0.75"
                  />
                  <circle
                    data-octo="think-dot"
                    cx="1116"
                    cy="245"
                    r="13"
                    fill="#A5F3FC"
                    opacity="0.9"
                  />
                </g>

                {/* LISTENING: Concentric acoustic sonar arcs near cyber ear sensor */}
                <g data-octo="vfx-listening" opacity="0">
                  <path
                    data-octo="sonar-arc"
                    d="M998 696 A84 84 0 0 1 998 812"
                    stroke="#2DD4BF"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <path
                    data-octo="sonar-arc"
                    d="M1032 666 A126 126 0 0 1 1032 842"
                    stroke="#5EEAD4"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                  <path
                    data-octo="sonar-arc"
                    d="M1066 638 A168 168 0 0 1 1066 870"
                    stroke="#99F6E4"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </g>

                {/* EXPLAINING: Compact holographic strategy equalizer bars beside cyber side */}
                <g data-octo="vfx-explaining" opacity="0">
                  <rect
                    data-octo="explain-bar"
                    x="1028"
                    y="618"
                    width="16"
                    height="56"
                    rx="8"
                    fill="#38BDF8"
                    opacity="0.82"
                  />
                  <rect
                    data-octo="explain-bar"
                    x="1056"
                    y="594"
                    width="16"
                    height="82"
                    rx="8"
                    fill="#22D3EE"
                    opacity="0.9"
                  />
                  <rect
                    data-octo="explain-bar"
                    x="1084"
                    y="628"
                    width="16"
                    height="46"
                    rx="8"
                    fill="#5EEAD4"
                    opacity="0.82"
                  />
                </g>

                {/* HAPPY: Rising 4-point celebration sparkles */}
                <g data-octo="vfx-happy" opacity="0">
                  <path
                    data-octo="happy-spark"
                    d="M520 340 L528 364 L552 372 L528 380 L520 404 L512 380 L488 372 L512 364 Z"
                    fill="#FBBF24"
                  />
                  <path
                    data-octo="happy-spark"
                    d="M1018 308 L1026 334 L1052 342 L1026 350 L1018 376 L1010 350 L984 342 L1010 334 Z"
                    fill="#34D399"
                  />
                  <path
                    data-octo="happy-spark"
                    d="M752 104 L758 124 L778 130 L758 136 L752 156 L746 136 L726 130 L746 124 Z"
                    fill="#FEF08A"
                  />
                  <path
                    data-octo="happy-spark"
                    d="M1076 472 L1082 490 L1100 496 L1082 502 L1076 520 L1070 502 L1052 496 L1070 490 Z"
                    fill="#38BDF8"
                  />
                </g>

                {/* CAUTION: Subtle amber optical scan pulse */}
                <g data-octo="vfx-caution" opacity="0">
                  <circle
                    data-octo="caution-ring"
                    cx="851"
                    cy="750"
                    r="62"
                    stroke="#F59E0B"
                    strokeWidth="9"
                    opacity="0.85"
                  />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    );
  }
);
