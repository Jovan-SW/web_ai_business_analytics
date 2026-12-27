"use client";

import {
  forwardRef,
  useId,
  useImperativeHandle,
  useRef,
  type RefObject,
} from "react";
import {
  getSharkPoseMeta,
  type SharkPose,
  type SharkVariant,
} from "./shark-mascot-types";
import { SHARK_SVG_PATHS } from "./shark-svg-paths";
import {
  useSharkMascotGsap,
  type SharkMascotGsapHandle,
} from "./useSharkMascotGsap";

export interface SharkMascotSvgProps {
  pose?: SharkPose;
  variant?: SharkVariant;
  className?: string;
  paused?: boolean;
  trackCursor?: boolean;
  audioLevelRef?: RefObject<number>;
  /** Decorative by default when wrapped inside an accessible button */
  decorative?: boolean;
  ariaLabel?: string;
}

/**
 * Pure-vector GSAP-rigged Hammerhead Shark Mascot built verbatim from
 * `public/images/jovix_mascot.svg` (108 crisp paths, zero raster bloat).
 *
 * Bulletproof Zero-Detachment Joint Math:
 * Every animated bone is wrapped in static SVG coordinate-shift pairs:
 *   `<g transform="translate(px py)"><g data-shark="..."><g transform="translate(-px -py)">`
 * Because `(0, 0)` inside every animated `<g>` IS mathematically the exact
 * joint socket, GSAP runs pure `svgOrigin: "0 0", smoothOrigin: false`
 * transforms with 0.000px origin drift across unlimited pose switches,
 * 360 deg spins, and pointer moves on every browser.
 */
export const SharkMascotSvg = forwardRef<
  SharkMascotGsapHandle,
  SharkMascotSvgProps
>(function SharkMascotSvg(
  {
    pose = "idle",
    variant = "full",
    className = "",
    paused = false,
    trackCursor = true,
    audioLevelRef,
    decorative = true,
    ariaLabel = "Jovix AI Hammerhead Shark Mascot",
  },
  ref
) {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);
  const poseMeta = getSharkPoseMeta(pose);

  const handle = useSharkMascotGsap({
    svgRef,
    pose,
    variant,
    paused,
    trackCursor,
    audioLevelRef,
  });

  useImperativeHandle(ref, () => handle, [handle]);

  const viewBox =
    variant === "head" ? "84 74 288 182" : "34 40 444 440";

  const rootCx = variant === "head" ? 226 : 248;
  const rootCy = variant === "head" ? 156 : 272;

  const tailClipId = `shark-tail-clip-${uid}`;
  const visorClipId = `shark-visor-clip-${uid}`;
  const coreGlowGradId = `shark-core-glow-${uid}`;
  const shadowGradId = `shark-shadow-grad-${uid}`;
  const auraGradId = `shark-aura-grad-${uid}`;

  return (
    <svg
      ref={svgRef}
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`jv-shark-svg ${variant === "head" ? "is-head" : ""} select-none ${className}`}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : ariaLabel}
    >
      <defs>
        {/* Clips hidden left-belly overlap on #tail (already drawn by #torso)
            in 512x512 coordinates so the caudal tail fin swings seamlessly */}
        <clipPath id={tailClipId}>
          <rect x="296" y="295" width="176" height="185" />
        </clipPath>

        {/* Exact dark face visor clip for eye gaze, blink, glass sheen & soft scan */}
        <clipPath id={visorClipId}>
          <rect x="147" y="121" width="126" height="38" rx="16" />
        </clipPath>

        {/* Pose-adaptive chest reactor core glow */}
        <radialGradient id={coreGlowGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="42%" stopColor={poseMeta.accentColor} stopOpacity="0.85" />
          <stop offset="78%" stopColor={poseMeta.accentColor} stopOpacity="0.28" />
          <stop offset="100%" stopColor={poseMeta.accentColor} stopOpacity="0" />
        </radialGradient>

        {/* Soft buoyant ground reflection shadow */}
        <radialGradient id={shadowGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0A1F33" stopOpacity="0.38" />
          <stop offset="65%" stopColor="#0A1F33" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#0A1F33" stopOpacity="0" />
        </radialGradient>

        {/* Subtle bioluminescent glow behind shark */}
        <radialGradient id={auraGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={poseMeta.accentColor} stopOpacity="0.16" />
          <stop offset="60%" stopColor={poseMeta.accentColor} stopOpacity="0.04" />
          <stop offset="100%" stopColor={poseMeta.accentColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft Floating Floor Shadow centered at (256, 456) */}
      {variant === "full" && (
        <g transform="translate(256 456)">
          <ellipse
            data-shark="shadow"
            cx="0"
            cy="0"
            rx="118"
            ry="14"
            fill={`url(#${shadowGradId})`}
            opacity="0.22"
          />
        </g>
      )}

      {/* Master Whole-Body Pivot at (rootCx, rootCy): Float -> Action (360° Spin/Lean) -> Unified Breathe */}
      <g transform={`translate(${rootCx} ${rootCy})`}>
        <g data-shark="swim-float">
          <g data-shark="swim-action">
            <g data-shark="whole-breathe">
              <g transform={`translate(${-rootCx} ${-rootCy})`}>
                {/* Subtle atmosphere glow behind shark */}
                <circle
                  cx={rootCx}
                  cy={rootCy}
                  r={variant === "head" ? "110" : "172"}
                  fill={`url(#${auraGradId})`}
                />

                {/* =============================================================
                    FULL BODY PARTS (Exact Z-order, every joint wrapped at its socket)
                   ============================================================= */}
                {variant === "full" && (
                  <>
                    {/* 1. Dorsal Fin — pivot locked at (312, 232) */}
                    <g transform="translate(312 232)">
                      <g data-shark="dorsal-pose">
                        <g data-shark="dorsal-wave">
                          <g transform="translate(-312 -232)">
                            {SHARK_SVG_PATHS.dorsalFin.map((p, idx) => (
                              <path key={idx} d={p.d} fill={p.fill} />
                            ))}
                          </g>
                        </g>
                      </g>
                    </g>

                    {/* 2. Caudal Tail — pivot locked at (326, 382), clipped cleanly behind torso */}
                    <g transform="translate(326 382)">
                      <g data-shark="tail-pose">
                        <g data-shark="tail-wave">
                          <g transform="translate(-326 -382)">
                            <g clipPath={`url(#${tailClipId})`}>
                              {SHARK_SVG_PATHS.tail.map((p, idx) => (
                                <path key={idx} d={p.d} fill={p.fill} />
                              ))}
                            </g>
                          </g>
                        </g>
                      </g>
                    </g>

                    {/* 3. Left Pectoral Fin — pivot locked at (163, 250) inside shoulder socket */}
                    <g transform="translate(163 250)">
                      <g data-shark="left-fin-pose">
                        <g data-shark="left-fin-wave">
                          <g transform="translate(-163 -250)">
                            <ellipse
                              cx="164"
                              cy="252"
                              rx="12"
                              ry="20"
                              fill="#2A4660"
                              stroke="#0A1F33"
                              strokeWidth="4"
                            />
                            {SHARK_SVG_PATHS.leftFin.map((p, idx) => (
                              <path key={idx} d={p.d} fill={p.fill} />
                            ))}
                          </g>
                        </g>
                      </g>
                    </g>

                    {/* 4. Torso Chassis + Glowing Chest Reactor Core */}
                    <g>
                      {SHARK_SVG_PATHS.torsoBase.map((p, idx) => (
                        <path key={idx} d={p.d} fill={p.fill} />
                      ))}

                      {/* Glowing Inner Reactor Orb — pivot locked at (209, 285) */}
                      <g transform="translate(209 285)">
                        <g data-shark="core-pulse">
                          <g transform="translate(-209 -285)">
                            {SHARK_SVG_PATHS.coreGlow.map((p, idx) => (
                              <path key={idx} d={p.d} fill={poseMeta.accentColor} />
                            ))}
                            <circle
                              cx="209"
                              cy="285"
                              r="25"
                              fill={`url(#${coreGlowGradId})`}
                              opacity="0.7"
                            />
                            <circle
                              cx="203"
                              cy="278"
                              r="5"
                              fill="#FFFFFF"
                              opacity="0.72"
                            />
                          </g>
                        </g>
                      </g>

                      {/* Crisp Core Frame & Chest Seam Lines */}
                      {SHARK_SVG_PATHS.coreFrame.map((p, idx) => (
                        <path key={idx} d={p.d} fill={p.fill} />
                      ))}

                      {/* Subtle Caution Amber Pulse Ring centered at (209, 285) */}
                      <g data-shark="vfx-caution" opacity="0">
                        <g transform="translate(209 285)">
                          <circle
                            data-shark="caution-ring"
                            cx="0"
                            cy="0"
                            r="27"
                            stroke="#FBBF24"
                            strokeWidth="2.8"
                            opacity="0.82"
                          />
                        </g>
                      </g>
                    </g>
                  </>
                )}

                {/* =============================================================
                    5. HAMMERHEAD — pivot locked deep in neck collar (226, 226)
                   ============================================================= */}
                <g transform="translate(226 226)">
                  <g data-shark="head-pose">
                    <g data-shark="head-gaze">
                      <g transform="translate(-226 -226)">
                        {/* Verbatim Hammerhead Chassis */}
                        {SHARK_SVG_PATHS.headBase.map((p, idx) => (
                          <path key={idx} d={p.d} fill={p.fill} />
                        ))}

                        {/* Expressive Mouth — pivot locked at (210, 181) */}
                        <g transform="translate(210 181)">
                          <g data-shark="mouth-smile">
                            <g transform="translate(-210 -181)">
                              {SHARK_SVG_PATHS.mouth.map((p, idx) => (
                                <path key={idx} d={p.d} fill={p.fill} />
                              ))}
                            </g>
                          </g>
                        </g>

                        {/* Dark Digital Face Visor */}
                        {SHARK_SVG_PATHS.visor.map((p, idx) => (
                          <path key={idx} d={p.d} fill={p.fill} />
                        ))}

                        {/* Clipped Digital LED Face Screen Contents */}
                        <g clipPath={`url(#${visorClipId})`}>
                          {/* Quiet Diagonal Glass Sheen across Visor */}
                          <path
                            data-shark="visor-sheen"
                            d="M168 115 L192 115 L176 166 L152 166 Z"
                            fill="#FFFFFF"
                            opacity="0.1"
                          />

                          {/* Subtle Thinking Scan Bar inside Visor */}
                          <g data-shark="visor-scan" opacity="0">
                            <rect
                              x="207"
                              y="121"
                              width="4.5"
                              height="38"
                              rx="2.2"
                              fill="#38BDF8"
                              opacity="0.48"
                            />
                          </g>

                          {/* Gaze (pure x/y) -> Autonomous Idle Glance -> Blink centered at (208, 140) */}
                          <g data-shark="eyes-gaze">
                            <g data-shark="eyes-glance">
                              <g transform="translate(208 140)">
                                <g data-shark="eyes-blink">
                                  <g transform="translate(-208 -140)">
                                    {/* A) Iconic Verbatim Happy `^ ^` Cyan LED Eyes */}
                                    <g transform="translate(208 140)">
                                      <g data-shark="eyes-happy-arcs" opacity="0">
                                        <g transform="translate(-208 -140)">
                                          {SHARK_SVG_PATHS.happyEyes.map((p, idx) => (
                                            <path key={idx} d={p.d} fill={p.fill} />
                                          ))}
                                        </g>
                                      </g>
                                    </g>

                                    {/* B) Friendly Glowing Rounded LED Eyes */}
                                    <g data-shark="eyes-open-led" opacity="1">
                                      <g transform="translate(176.5 140)">
                                        <g data-shark="eye-left-shape">
                                          <rect
                                            x="-11.5"
                                            y="-10"
                                            width="23"
                                            height="20"
                                            rx="10"
                                            fill={poseMeta.accentColor}
                                          />
                                          <circle
                                            cx="-4"
                                            cy="-3.5"
                                            r="3.2"
                                            fill="#FFFFFF"
                                            opacity="0.92"
                                          />
                                        </g>
                                      </g>
                                      <g transform="translate(238.5 140)">
                                        <g data-shark="eye-right-wink">
                                          <g data-shark="eye-right-shape">
                                            <rect
                                              x="-11.5"
                                              y="-10"
                                              width="23"
                                              height="20"
                                              rx="10"
                                              fill={poseMeta.accentColor}
                                            />
                                            <circle
                                              cx="-4"
                                              cy="-3.5"
                                              r="3.2"
                                              fill="#FFFFFF"
                                              opacity="0.92"
                                            />
                                          </g>
                                        </g>
                                      </g>
                                    </g>

                                    {/* C) Focused Slanted Warm-Amber Caution Eyes */}
                                    <g data-shark="eyes-caution-led" opacity="0">
                                      <path
                                        d="M164 134 L190 139 C190 146, 184 150, 176 150 C168 150, 164 145, 164 134 Z"
                                        fill="#FBBF24"
                                      />
                                      <path
                                        d="M251 134 L225 139 C225 146, 231 150, 239 150 C247 150, 251 145, 251 134 Z"
                                        fill="#FBBF24"
                                      />
                                      <circle cx="173" cy="141" r="2.5" fill="#FFFBEB" opacity="0.9" />
                                      <circle cx="242" cy="141" r="2.5" fill="#FFFBEB" opacity="0.9" />
                                    </g>
                                  </g>
                                </g>
                              </g>
                            </g>
                          </g>
                        </g>

                        {/* LISTENING: Clean subtle acoustic arcs from right ear-pod (336, 138) */}
                        <g data-shark="vfx-listening" opacity="0">
                          <g transform="translate(336 138)">
                            <path
                              data-shark="sonar-arc"
                              d="M26 -20 A28 28 0 0 1 26 20"
                              stroke="#2DD4BF"
                              strokeWidth="3.6"
                              strokeLinecap="round"
                            />
                            <path
                              data-shark="sonar-arc"
                              d="M40 -30 A42 42 0 0 1 40 30"
                              stroke="#5EEAD4"
                              strokeWidth="2.8"
                              strokeLinecap="round"
                            />
                          </g>
                        </g>

                        {/* HAPPY: 3 quiet delicate star glints during joyful spin */}
                        <g data-shark="vfx-happy" opacity="0">
                          <g transform="translate(112 90)">
                            <path
                              data-shark="happy-glint"
                              d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5 Z"
                              fill="#34D399"
                            />
                          </g>
                          <g transform="translate(352 86)">
                            <path
                              data-shark="happy-glint"
                              d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5 Z"
                              fill="#24F1FB"
                            />
                          </g>
                          <g transform="translate(236 66)">
                            <path
                              data-shark="happy-glint"
                              d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 Z"
                              fill="#FDE047"
                            />
                          </g>
                        </g>
                      </g>
                    </g>
                  </g>
                </g>

                {/* =============================================================
                    6. ARTICULATED 2-JOINT RIGHT PECTORAL FIN
                    - Static white shoulder collar welded onto torso (zero step/break)
                    - Upper arm pivots seamlessly inside shoulder socket at (300, 260)
                    - Forearm blade flexes smoothly at mechanical elbow drum (324, 276)
                   ============================================================= */}
                {variant === "full" && (
                  <>
                    {/* A) Welded Shoulder Collar Ring (fixed to torso chest) */}
                    <g>
                      <path
                        d={SHARK_SVG_PATHS.rightFin[3].d}
                        fill="#0A1F33"
                        stroke="#0A1F33"
                        strokeWidth="9"
                        strokeLinejoin="round"
                      />
                      <path
                        d={SHARK_SVG_PATHS.rightFin[3].d}
                        fill={SHARK_SVG_PATHS.rightFin[3].fill}
                      />
                      <path
                        d={SHARK_SVG_PATHS.rightFin[6].d}
                        fill={SHARK_SVG_PATHS.rightFin[6].fill}
                      />
                      <path
                        d={SHARK_SVG_PATHS.rightFin[9].d}
                        fill={SHARK_SVG_PATHS.rightFin[9].fill}
                      />
                    </g>

                    {/* B) Articulated Shoulder (300, 260) -> Nested Elbow (324, 276) */}
                    <g transform="translate(300 260)">
                      <g data-shark="right-fin-pose">
                        <g data-shark="right-fin-wave">
                          <g transform="translate(-300 -260)">
                            {/* Shoulder socket ball + upper arm ink outline + elbow drum outline */}
                            <circle cx="300" cy="260" r="18" fill="#0A1F33" />
                            <path
                              d={SHARK_SVG_PATHS.rightFin[2].d}
                              fill="#0A1F33"
                              stroke="#0A1F33"
                              strokeWidth="9.5"
                              strokeLinejoin="round"
                            />
                            <circle cx="324" cy="276" r="16.5" fill="#0A1F33" />

                            {/* Shoulder socket ball + elbow drum + upper arm fills */}
                            <circle cx="300" cy="260" r="13.5" fill="#2C4764" />
                            <circle cx="324" cy="276" r="12" fill="#2C4764" />
                            {[2, 7, 10, 12].map((idx) => (
                              <path
                                key={idx}
                                d={SHARK_SVG_PATHS.rightFin[idx].d}
                                fill={SHARK_SVG_PATHS.rightFin[idx].fill}
                              />
                            ))}

                            {/* C) Flexing Forearm Blade + Circular Bearing at Elbow (324, 276) */}
                            <g transform="translate(324 276)">
                              <g data-shark="right-forearm-pose">
                                <g data-shark="right-forearm-wave">
                                  <g transform="translate(-324 -276)">
                                    <path
                                      d={SHARK_SVG_PATHS.rightFin[1].d}
                                      fill="#0A1F33"
                                      stroke="#0A1F33"
                                      strokeWidth="9"
                                      strokeLinejoin="round"
                                    />
                                    <path
                                      d={SHARK_SVG_PATHS.rightFin[1].d}
                                      fill={SHARK_SVG_PATHS.rightFin[1].fill}
                                    />
                                    <path
                                      d={SHARK_SVG_PATHS.rightFin[4].d}
                                      fill={SHARK_SVG_PATHS.rightFin[4].fill}
                                    />
                                    {/* Circular robotic elbow bearing cap */}
                                    <circle cx="331.5" cy="271.7" r="11.5" fill="#0A1F33" />
                                    {[5, 8, 11].map((idx) => (
                                      <path
                                        key={idx}
                                        d={SHARK_SVG_PATHS.rightFin[idx].d}
                                        fill={SHARK_SVG_PATHS.rightFin[idx].fill}
                                      />
                                    ))}
                                  </g>
                                </g>
                              </g>
                            </g>
                          </g>
                        </g>
                      </g>
                    </g>

                    {/* HELLO: Crisp minimal kinetic wave arcs echoing the raised forearm */}
                    <g data-shark="vfx-hello" opacity="0">
                      <g transform="translate(384 198)">
                        <path
                          data-shark="hello-arc"
                          d="M6 -18 A24 24 0 0 1 18 14"
                          stroke="#22D3EE"
                          strokeWidth="3.8"
                          strokeLinecap="round"
                        />
                        <path
                          data-shark="hello-arc"
                          d="M18 -26 A36 36 0 0 1 32 22"
                          stroke="#67E8F9"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                      </g>
                    </g>
                  </>
                )}
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
});
