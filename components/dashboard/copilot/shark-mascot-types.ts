export type SharkPose =
  | "idle"
  | "hello"
  | "happy"
  | "thinking"
  | "listening"
  | "caution";

export type SharkVariant = "full" | "head";

export interface SharkPoseDescriptor {
  id: SharkPose;
  label: string;
  shortHint: string;
  accentColor: string;
  accentGlow: string;
}

export const SHARK_POSES: readonly SharkPoseDescriptor[] = [
  {
    id: "idle",
    label: "Idle",
    shortHint: "Lively figure-8 swim, curious glances & playful blinks",
    accentColor: "#24F1FB",
    accentGlow: "rgba(36, 241, 251, 0.54)",
  },
  {
    id: "hello",
    label: "Hello",
    shortHint: "Fluid articulated fin wave, cheerful wink & buoyant lift",
    accentColor: "#22D3EE",
    accentGlow: "rgba(34, 211, 238, 0.62)",
  },
  {
    id: "happy",
    label: "Happy",
    shortHint: "Joyful 360° barrel swim spin, ^ ^ eyes & victory hops",
    accentColor: "#34D399",
    accentGlow: "rgba(52, 211, 153, 0.6)",
  },
  {
    id: "thinking",
    label: "Thinking",
    shortHint: "Inquisitive tilt, bent-fin poise & soft visor scan",
    accentColor: "#38BDF8",
    accentGlow: "rgba(56, 189, 248, 0.58)",
  },
  {
    id: "listening",
    label: "Listening",
    shortHint: "Eager forward lean, wide curious eyes & ear sonar",
    accentColor: "#2DD4BF",
    accentGlow: "rgba(45, 212, 191, 0.62)",
  },
  {
    id: "caution",
    label: "Caution",
    shortHint: "Sharp radar scan, braced fins & warm amber visor glow",
    accentColor: "#FBBF24",
    accentGlow: "rgba(251, 191, 36, 0.62)",
  },
] as const;

export function getSharkPoseMeta(pose: SharkPose): SharkPoseDescriptor {
  return SHARK_POSES.find((p) => p.id === pose) ?? SHARK_POSES[0];
}

/**
 * Exact anatomical joint centers in the 512x512 SVG coordinate frame.
 * Used as static `translate(px py) ... translate(-px -py)` wrappers in
 * `SharkMascotSvg` so GSAP transforms always execute at local `(0, 0)` with
 * `svgOrigin: "0 0", smoothOrigin: false` and zero joint drift.
 */
export const SHARK_PIVOTS = {
  bodyCenter: "248 272",
  shadow: "256 456",
  core: "209 285",
  head: "226 226",
  eyes: "208 140",
  leftEye: "176 140",
  rightEye: "239 140",
  mouth: "210 181",
  leftFin: "163 250",
  rightShoulder: "300 260",
  rightElbow: "324 276",
  dorsalFin: "312 232",
  tail: "326 382",
  sonarPod: "336 138",
} as const;
