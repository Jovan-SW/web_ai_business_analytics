export type OctoPose =
  | "idle"
  | "thinking"
  | "listening"
  | "explaining"
  | "happy"
  | "caution";

export type OctoVariant = "full" | "head";

export interface OctoPoseDescriptor {
  id: OctoPose;
  label: string;
  shortHint: string;
  cyberColor: string;
  cyberGlow: string;
}

export const OCTO_POSES: readonly OctoPoseDescriptor[] = [
  {
    id: "idle",
    label: "Idle",
    shortHint: "Buoyant float, breathing & tentacle drift",
    cyberColor: "#38BDF8",
    cyberGlow: "rgba(56, 189, 248, 0.55)",
  },
  {
    id: "thinking",
    label: "Thinking",
    shortHint: "HUD reticle scan, head tilt & neural orbit",
    cyberColor: "#22D3EE",
    cyberGlow: "rgba(34, 211, 238, 0.65)",
  },
  {
    id: "listening",
    label: "Listening",
    shortHint: "Forward lean, sonar pulse & reactive LEDs",
    cyberColor: "#2DD4BF",
    cyberGlow: "rgba(45, 212, 191, 0.72)",
  },
  {
    id: "explaining",
    label: "Explaining",
    shortHint: "Cadenced nods, arm gesture & telemetry beam",
    cyberColor: "#38BDF8",
    cyberGlow: "rgba(56, 189, 248, 0.68)",
  },
  {
    id: "happy",
    label: "Happy",
    shortHint: "Elastic hop, cheerful wave & radiant sparkles",
    cyberColor: "#34D399",
    cyberGlow: "rgba(52, 211, 153, 0.72)",
  },
  {
    id: "caution",
    label: "Caution",
    shortHint: "Alert poise & amber optical sensor pulse",
    cyberColor: "#F59E0B",
    cyberGlow: "rgba(245, 158, 11, 0.72)",
  },
] as const;

export function getOctoPoseMeta(pose: OctoPose): OctoPoseDescriptor {
  return OCTO_POSES.find((p) => p.id === pose) ?? OCTO_POSES[0];
}

export interface OctoRigLayerSpec {
  id: string;
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
  pivotX: number;
  pivotY: number;
}

/**
 * Pixel-verified anatomical WebP rig slices extracted from `/images/octo_mascot.svg`
 * into the native 1500x2000 coordinate system (total ~154 KB vs 1.96 MB raw SVG).
 */
export const OCTO_RIG_LAYERS: Record<
  | "tentacleLeftCurl"
  | "tentacleLeftOuter"
  | "tentacleLeftInner"
  | "tentacleRightLow"
  | "tentacleRightRaised"
  | "bodyCore"
  | "headFace",
  OctoRigLayerSpec
> = {
  tentacleLeftCurl: {
    id: "octo-t-left-curl",
    src: "/images/octo-rig/tentacle-left-curl.webp",
    x: 106,
    y: 1036,
    width: 437,
    height: 467,
    pivotX: 460,
    pivotY: 1280,
  },
  tentacleLeftOuter: {
    id: "octo-t-left-outer",
    src: "/images/octo-rig/tentacle-left-outer.webp",
    x: 97,
    y: 1288,
    width: 556,
    height: 456,
    pivotX: 525,
    pivotY: 1375,
  },
  tentacleLeftInner: {
    id: "octo-t-left-inner",
    src: "/images/octo-rig/tentacle-left-inner.webp",
    x: 308,
    y: 1293,
    width: 544,
    height: 568,
    pivotX: 625,
    pivotY: 1380,
  },
  tentacleRightLow: {
    id: "octo-t-right-low",
    src: "/images/octo-rig/tentacle-right-low.webp",
    x: 738,
    y: 1298,
    width: 672,
    height: 543,
    pivotX: 915,
    pivotY: 1380,
  },
  tentacleRightRaised: {
    id: "octo-t-right-raised",
    src: "/images/octo-rig/tentacle-right-raised.webp",
    x: 958,
    y: 810,
    width: 385,
    height: 566,
    pivotX: 1035,
    pivotY: 1095,
  },
  bodyCore: {
    id: "octo-body-core",
    src: "/images/octo-rig/body-core.webp",
    x: 341,
    y: 851,
    width: 767,
    height: 582,
    pivotX: 750,
    pivotY: 1210,
  },
  headFace: {
    id: "octo-head-face",
    src: "/images/octo-rig/head-face.webp",
    x: 515,
    y: 146,
    width: 478,
    height: 1227,
    pivotX: 750,
    pivotY: 895,
  },
};

/** Exact anatomical coordinates for cybernetic LED nodes on the raised cyber arm */
export const OCTO_ARM_LED_NODES: readonly { cx: number; cy: number; r: number }[] = [
  { cx: 1062, cy: 1029, r: 16 },
  { cx: 1091, cy: 1280, r: 11 },
  { cx: 1184, cy: 1295, r: 10 },
  { cx: 1207, cy: 1255, r: 10 },
  { cx: 1236, cy: 1203, r: 11 },
  { cx: 1254, cy: 1144, r: 11 },
  { cx: 1254, cy: 1088, r: 10 },
  { cx: 1241, cy: 1034, r: 9 },
  { cx: 1224, cy: 984, r: 8 },
] as const;
