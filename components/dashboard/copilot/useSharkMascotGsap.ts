"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import type { SharkPose, SharkVariant } from "./shark-mascot-types";

export interface UseSharkMascotGsapOptions {
  svgRef: RefObject<SVGSVGElement | null>;
  pose: SharkPose;
  variant: SharkVariant;
  paused?: boolean;
  /** Enable lightweight cursor gaze tracking on desktop fine-pointer devices */
  trackCursor?: boolean;
  /** Optional live 0..1 audio volume ref for reactive `listening` animations */
  audioLevelRef?: RefObject<number>;
}

export interface SharkMascotGsapHandle {
  /** Trigger a smooth joyful 360° celebratory swim spin */
  triggerSpin: () => void;
  /** Trigger an immediate natural LED eye blink */
  triggerBlink: () => void;
  /** Trigger a fluid 2-joint hello fin wave + playful wink + buoyant lift */
  triggerGreet: () => void;
}

/**
 * Shared GSAP SVG origin config: because every animated `<g>` in `SharkMascotSvg`
 * is statically wrapped in `translate(px py) ... translate(-px -py)`, local `(0, 0)`
 * IS the exact anatomical joint socket. Passing `svgOrigin: "0 0"` +
 * `smoothOrigin: false` eliminates GSAP's non-identity `_applySVGOrigin` offset
 * compounding completely, guaranteeing 0.000px joint drift on every browser.
 */
const ZERO_ORIGIN = { svgOrigin: "0 0", smoothOrigin: false } as const;

function setListPaused(list: gsap.core.Animation[], paused: boolean): void {
  for (const anim of list) {
    anim.paused(paused);
  }
}

export function useSharkMascotGsap({
  svgRef,
  pose,
  variant,
  paused = false,
  trackCursor = true,
  audioLevelRef,
}: UseSharkMascotGsapOptions): SharkMascotGsapHandle {
  const isPausedRef = useRef<boolean>(paused);
  const isVisibleRef = useRef<boolean>(true);
  const reducedMotionRef = useRef<boolean>(false);
  const poseRef = useRef<SharkPose>(pose);

  const ambientAnimsRef = useRef<gsap.core.Animation[]>([]);
  const poseAnimsRef = useRef<gsap.core.Animation[]>([]);
  const blinkTimerRef = useRef<gsap.core.Tween | null>(null);
  const spinTlRef = useRef<gsap.core.Timeline | null>(null);
  const greetTlRef = useRef<gsap.core.Timeline | null>(null);
  const happyLoopRef = useRef<gsap.core.Timeline | null>(null);
  const helloLoopRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    poseRef.current = pose;
  }, [pose]);

  const isEffectivelyActive = useCallback(() => {
    return (
      !isPausedRef.current &&
      isVisibleRef.current &&
      !reducedMotionRef.current &&
      (typeof document === "undefined" || !document.hidden)
    );
  }, []);

  /** Crisp natural LED eye blink inside the visor */
  const triggerBlink = useCallback(() => {
    const svg = svgRef.current;
    if (!svg || reducedMotionRef.current) return;

    const eyesBlink = svg.querySelector<SVGGElement>("[data-shark='eyes-blink']");
    if (!eyesBlink) return;

    const tl = gsap.timeline({ overwrite: "auto" });
    tl.to(eyesBlink, {
      scaleY: 0.08,
      scaleX: 1.06,
      ...ZERO_ORIGIN,
      duration: 0.06,
      ease: "power2.in",
    }).to(eyesBlink, {
      scaleY: 1,
      scaleX: 1,
      ...ZERO_ORIGIN,
      duration: 0.135,
      ease: "back.out(1.8)",
    });
  }, [svgRef]);

  /** Joyful cohesive 360° celebratory swim spin on click */
  const triggerSpin = useCallback(() => {
    const svg = svgRef.current;
    if (!svg || reducedMotionRef.current) return;

    const actionBone = svg.querySelector<SVGGElement>("[data-shark='swim-action']");
    const shadow = svg.querySelector<SVGEllipseElement>("[data-shark='shadow']");
    const tail = svg.querySelector<SVGGElement>("[data-shark='tail-pose']");
    const leftFin = svg.querySelector<SVGGElement>("[data-shark='left-fin-pose']");
    const rightFin = svg.querySelector<SVGGElement>("[data-shark='right-fin-pose']");
    const rightForearm = svg.querySelector<SVGGElement>("[data-shark='right-forearm-pose']");
    if (!actionBone) return;

    if (poseRef.current === "happy" && happyLoopRef.current) {
      happyLoopRef.current.restart(true);
      return;
    }

    spinTlRef.current?.kill();
    const tl = gsap.timeline();
    spinTlRef.current = tl;

    if (variant === "head") {
      tl.to(actionBone, {
        y: 6,
        scaleX: 1.06,
        scaleY: 0.94,
        ...ZERO_ORIGIN,
        duration: 0.11,
        ease: "power2.in",
      })
        .to(actionBone, {
          y: -12,
          rotation: -360,
          scaleX: 1,
          scaleY: 1,
          ...ZERO_ORIGIN,
          duration: 0.64,
          ease: "power2.inOut",
        })
        .set(actionBone, { rotation: 0, ...ZERO_ORIGIN })
        .to(actionBone, {
          y: 0,
          ...ZERO_ORIGIN,
          duration: 0.36,
          ease: "elastic.out(1, 0.52)",
        });
      return;
    }

    // Whole connected shark dips, launches into an elastic 360° barrel spin, and settles!
    tl.to(actionBone, {
      y: 10,
      rotation: 12,
      scaleX: 1.05,
      scaleY: 0.95,
      ...ZERO_ORIGIN,
      duration: 0.15,
      ease: "power2.in",
    })
      .to(actionBone, {
        x: -16,
        y: -22,
        rotation: -180,
        scaleX: 0.97,
        scaleY: 1.04,
        ...ZERO_ORIGIN,
        duration: 0.38,
        ease: "power1.in",
      })
      .to(actionBone, {
        x: 12,
        y: -12,
        rotation: -368,
        scaleX: 1.03,
        scaleY: 0.97,
        ...ZERO_ORIGIN,
        duration: 0.4,
        ease: "power2.out",
      })
      .set(actionBone, { rotation: -8, ...ZERO_ORIGIN })
      .to(actionBone, {
        x: 0,
        y: 0,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        ...ZERO_ORIGIN,
        duration: 0.44,
        ease: "elastic.out(1, 0.52)",
      });

    if (shadow) {
      tl.to(shadow, { scaleX: 1.1, opacity: 0.28, ...ZERO_ORIGIN, duration: 0.15 }, 0)
        .to(shadow, { scaleX: 0.64, opacity: 0.11, ...ZERO_ORIGIN, duration: 0.38 }, 0.15)
        .to(shadow, { scaleX: 0.84, opacity: 0.16, ...ZERO_ORIGIN, duration: 0.4 }, 0.53)
        .to(shadow, { scaleX: 1, opacity: 0.22, ...ZERO_ORIGIN, duration: 0.44 }, 0.93);
    }

    if (tail) {
      tl.to(tail, { rotation: 6.5, ...ZERO_ORIGIN, duration: 0.15, overwrite: "auto" }, 0.14)
        .to(tail, { rotation: -6.5, ...ZERO_ORIGIN, duration: 0.16 }, 0.29)
        .to(tail, { rotation: 6, ...ZERO_ORIGIN, duration: 0.16 }, 0.45)
        .to(tail, { rotation: -5, ...ZERO_ORIGIN, duration: 0.16 }, 0.61)
        .to(tail, { rotation: 0, ...ZERO_ORIGIN, duration: 0.3, ease: "power2.out" }, 0.77);
    }

    if (leftFin && rightFin) {
      tl.to(leftFin, { rotation: 8, ...ZERO_ORIGIN, duration: 0.18, overwrite: "auto" }, 0.14)
        .to(rightFin, { rotation: -34, ...ZERO_ORIGIN, duration: 0.2, ease: "sine.out", overwrite: "auto" }, 0.14)
        .to(leftFin, { rotation: 0, ...ZERO_ORIGIN, duration: 0.42, ease: "power2.out" }, 0.72)
        .to(rightFin, { rotation: 0, ...ZERO_ORIGIN, duration: 0.44, ease: "power2.out" }, 0.72);
    }

    if (rightForearm) {
      tl.to(rightForearm, { rotation: -18, ...ZERO_ORIGIN, duration: 0.22, ease: "sine.out", overwrite: "auto" }, 0.2)
        .to(rightForearm, { rotation: 0, ...ZERO_ORIGIN, duration: 0.46, ease: "power2.out" }, 0.78);
    }
  }, [svgRef, variant]);

  /** Fluid 2-joint hello wave (shoulder + delayed flexing elbow) + playful wink */
  const triggerGreet = useCallback(() => {
    const svg = svgRef.current;
    if (!svg || reducedMotionRef.current || !isEffectivelyActive()) return;

    if (poseRef.current === "hello" && helloLoopRef.current) {
      helloLoopRef.current.restart(true);
      const corePulse = svg.querySelector<SVGGElement>("[data-shark='core-pulse']");
      const rightEye = svg.querySelector<SVGGElement>("[data-shark='eye-right-wink']");
      if (corePulse) {
        gsap
          .timeline()
          .to(corePulse, { scale: 1.24, opacity: 1, ...ZERO_ORIGIN, duration: 0.16, ease: "power2.out" })
          .to(corePulse, { scale: 1.04, opacity: 0.9, ...ZERO_ORIGIN, duration: 0.34, ease: "sine.inOut" });
      }
      if (rightEye) {
        gsap
          .timeline()
          .to(rightEye, { scaleY: 0.12, scaleX: 1.12, ...ZERO_ORIGIN, duration: 0.08, ease: "power2.in" })
          .to(rightEye, { scaleY: 1, scaleX: 1, ...ZERO_ORIGIN, duration: 0.2, ease: "back.out(2)" });
      }
      return;
    }
    if (poseRef.current === "happy") return;

    const actionBone = svg.querySelector<SVGGElement>("[data-shark='swim-action']");
    const headPose = svg.querySelector<SVGGElement>("[data-shark='head-pose']");
    const rightFin = svg.querySelector<SVGGElement>("[data-shark='right-fin-pose']");
    const rightForearm = svg.querySelector<SVGGElement>("[data-shark='right-forearm-pose']");
    const leftFin = svg.querySelector<SVGGElement>("[data-shark='left-fin-pose']");
    const tail = svg.querySelector<SVGGElement>("[data-shark='tail-pose']");
    const rightEye = svg.querySelector<SVGGElement>("[data-shark='eye-right-wink']");
    if (!actionBone) return;

    greetTlRef.current?.kill();
    const tl = gsap.timeline();
    greetTlRef.current = tl;

    tl.to(actionBone, {
      y: -11,
      rotation: -4.5,
      scaleX: 0.99,
      scaleY: 1.02,
      ...ZERO_ORIGIN,
      duration: 0.24,
      ease: "power2.out",
    })
      .to(actionBone, {
        y: -7,
        rotation: 3.5,
        ...ZERO_ORIGIN,
        duration: 0.36,
        ease: "sine.inOut",
      })
      .to(actionBone, {
        y: 0,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        ...ZERO_ORIGIN,
        duration: 0.46,
        ease: "elastic.out(1, 0.58)",
      });

    if (headPose && poseRef.current === "idle") {
      tl.to(headPose, { rotation: 4.5, ...ZERO_ORIGIN, duration: 0.22, ease: "power2.out" }, 0)
        .to(headPose, { rotation: -2, ...ZERO_ORIGIN, duration: 0.32, ease: "sine.inOut" }, 0.26)
        .to(headPose, { rotation: 0, ...ZERO_ORIGIN, duration: 0.34, ease: "power2.out" }, 0.64);
    }

    // 2-joint articulated fluid wave: upper arm lifts smoothly, forearm trails & waves at elbow!
    if (variant === "full" && rightFin && poseRef.current === "idle") {
      tl.to(rightFin, { rotation: -54, ...ZERO_ORIGIN, duration: 0.24, ease: "sine.out", overwrite: "auto" }, 0)
        .to(rightFin, { rotation: -40, ...ZERO_ORIGIN, duration: 0.18, ease: "sine.inOut" }, 0.24)
        .to(rightFin, { rotation: -58, ...ZERO_ORIGIN, duration: 0.18, ease: "sine.inOut" }, 0.42)
        .to(rightFin, { rotation: -42, ...ZERO_ORIGIN, duration: 0.18, ease: "sine.inOut" }, 0.6)
        .to(rightFin, { rotation: 0, ...ZERO_ORIGIN, duration: 0.38, ease: "power2.inOut" }, 0.78);
    }

    if (variant === "full" && rightForearm && poseRef.current === "idle") {
      tl.to(rightForearm, { rotation: -20, ...ZERO_ORIGIN, duration: 0.24, ease: "sine.out", overwrite: "auto" }, 0.06)
        .to(rightForearm, { rotation: -2, ...ZERO_ORIGIN, duration: 0.18, ease: "sine.inOut" }, 0.3)
        .to(rightForearm, { rotation: -22, ...ZERO_ORIGIN, duration: 0.18, ease: "sine.inOut" }, 0.48)
        .to(rightForearm, { rotation: -3, ...ZERO_ORIGIN, duration: 0.18, ease: "sine.inOut" }, 0.66)
        .to(rightForearm, { rotation: 0, ...ZERO_ORIGIN, duration: 0.36, ease: "power2.inOut" }, 0.84);
    }

    if (variant === "full" && leftFin && poseRef.current === "idle") {
      tl.to(leftFin, { rotation: 8, ...ZERO_ORIGIN, duration: 0.22, ease: "power2.out" }, 0.04)
        .to(leftFin, { rotation: 0, ...ZERO_ORIGIN, duration: 0.38, ease: "power2.out" }, 0.62);
    }

    if (variant === "full" && tail && poseRef.current === "idle") {
      tl.to(tail, { rotation: 6.5, ...ZERO_ORIGIN, duration: 0.16, ease: "sine.inOut" }, 0.06)
        .to(tail, { rotation: -6, ...ZERO_ORIGIN, duration: 0.18, ease: "sine.inOut" }, 0.22)
        .to(tail, { rotation: 5.5, ...ZERO_ORIGIN, duration: 0.18, ease: "sine.inOut" }, 0.4)
        .to(tail, { rotation: 0, ...ZERO_ORIGIN, duration: 0.32, ease: "power2.out" }, 0.6);
    }

    if (rightEye && poseRef.current === "idle") {
      tl.to(rightEye, { scaleY: 0.12, scaleX: 1.08, ...ZERO_ORIGIN, duration: 0.08, ease: "power2.in" }, 0.12)
        .to(rightEye, { scaleY: 1, scaleX: 1, ...ZERO_ORIGIN, duration: 0.18, ease: "back.out(2)" }, 0.34);
    }
  }, [isEffectivelyActive, svgRef, variant]);

  // =========================================================================
  // 1. Mount Base Ambient Living Layer (Figure-8 Swim, Unified Breathe, Fluid Fins)
  // =========================================================================
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;

    const anims: gsap.core.Animation[] = [];
    const q = (sel: string) => svg.querySelector<SVGElement>(sel);

    const syncPauseState = () => {
      const shouldRun = isEffectivelyActive();
      setListPaused(ambientAnimsRef.current, !shouldRun);
      setListPaused(poseAnimsRef.current, !shouldRun);
    };

    if (!reducedMotionRef.current) {
      const floatBone = q("[data-shark='swim-float']");
      const wholeBreathe = q("[data-shark='whole-breathe']");
      const shadow = q("[data-shark='shadow']");
      const visorSheen = q("[data-shark='visor-sheen']");
      const corePulse = q("[data-shark='core-pulse']");
      const tailWave = q("[data-shark='tail-wave']");
      const leftFinWave = q("[data-shark='left-fin-wave']");
      const rightFinWave = q("[data-shark='right-fin-wave']");
      const rightForearmWave = q("[data-shark='right-forearm-wave']");
      const dorsalWave = q("[data-shark='dorsal-wave']");

      // 1) Fluid Figure-8 Aquatic Glide (out-of-phase vertical buoyancy + lateral swim roll)
      if (floatBone) {
        anims.push(
          gsap.to(floatBone, {
            y: variant === "head" ? -6.5 : -13,
            ...ZERO_ORIGIN,
            duration: 1.95,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
          gsap.to(floatBone, {
            x: variant === "head" ? 3 : 6,
            rotation: variant === "head" ? 1.8 : 2.6,
            ...ZERO_ORIGIN,
            duration: 3.05,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          })
        );
      }

      // 2) Unified Elastic Whole-Body Breathing (ALL anatomical parts breathe together!)
      if (wholeBreathe) {
        anims.push(
          gsap.to(wholeBreathe, {
            scaleX: 1.022,
            scaleY: 0.982,
            ...ZERO_ORIGIN,
            duration: 2.15,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          })
        );
      }

      // 3) Crisp Glossy Visor Glass Sheen Sweep
      if (visorSheen) {
        anims.push(
          gsap.fromTo(
            visorSheen,
            { x: -115, opacity: 0.06 },
            {
              x: 152,
              opacity: 0.2,
              duration: 2.2,
              repeat: -1,
              repeatDelay: 3.2,
              ease: "power1.inOut",
            }
          )
        );
      }

      if (variant === "full") {
        // Synchronized soft buoyant ground shadow
        if (shadow) {
          anims.push(
            gsap.to(shadow, {
              scaleX: 0.84,
              opacity: 0.13,
              ...ZERO_ORIGIN,
              duration: 1.95,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            })
          );
        }

        // Lively double-beat chest reactor glow
        if (corePulse) {
          const coreBeat = gsap.timeline({ repeat: -1, repeatDelay: 0.5 });
          coreBeat
            .to(corePulse, { scale: 1.13, opacity: 0.96, ...ZERO_ORIGIN, duration: 0.38, ease: "power2.out" })
            .to(corePulse, { scale: 1.02, opacity: 0.84, ...ZERO_ORIGIN, duration: 0.28, ease: "sine.inOut" })
            .to(corePulse, { scale: 1.1, opacity: 0.94, ...ZERO_ORIGIN, duration: 0.34, ease: "power2.out" })
            .to(corePulse, { scale: 1, opacity: 0.8, ...ZERO_ORIGIN, duration: 0.65, ease: "sine.inOut" });
          anims.push(coreBeat);
        }

        // Active Seamless Hydrodynamic Swimming Rhythm
        if (tailWave) {
          anims.push(
            gsap.fromTo(
              tailWave,
              { rotation: -4.0, ...ZERO_ORIGIN },
              {
                rotation: 4.5,
                ...ZERO_ORIGIN,
                duration: 1.35,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              }
            )
          );
        }

        if (leftFinWave) {
          anims.push(
            gsap.fromTo(
              leftFinWave,
              { rotation: 3.5, ...ZERO_ORIGIN },
              {
                rotation: -4.5,
                ...ZERO_ORIGIN,
                duration: 1.75,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              }
            )
          );
        }

        if (rightFinWave) {
          anims.push(
            gsap.fromTo(
              rightFinWave,
              { rotation: -4.0, ...ZERO_ORIGIN },
              {
                rotation: 4.5,
                ...ZERO_ORIGIN,
                duration: 1.95,
                delay: 0.25,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              }
            )
          );
        }

        // Subtle delayed aquatic flipper follow-through at the elbow!
        if (rightForearmWave) {
          anims.push(
            gsap.fromTo(
              rightForearmWave,
              { rotation: -3.5, ...ZERO_ORIGIN },
              {
                rotation: 4.5,
                ...ZERO_ORIGIN,
                duration: 1.95,
                delay: 0.55,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              }
            )
          );
        }

        if (dorsalWave) {
          anims.push(
            gsap.fromTo(
              dorsalWave,
              { rotation: 2.0, ...ZERO_ORIGIN },
              {
                rotation: -2.5,
                ...ZERO_ORIGIN,
                duration: 2.05,
                delay: 0.15,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              }
            )
          );
        }
      }
    }

    ambientAnimsRef.current = anims;

    // Autonomous Natural Eye Blinking (2.2s - 4.6s randomized + occasional double-blink)
    let blinkCancelled = false;
    const scheduleNextBlink = () => {
      if (blinkCancelled || reducedMotionRef.current) return;
      const delay = 2.2 + Math.random() * 2.4;
      blinkTimerRef.current = gsap.delayedCall(delay, () => {
        if (blinkCancelled) return;
        if (isEffectivelyActive()) {
          triggerBlink();
          if (Math.random() < 0.28) {
            gsap.delayedCall(0.2, () => {
              if (!blinkCancelled && isEffectivelyActive()) {
                triggerBlink();
              }
            });
          }
        }
        scheduleNextBlink();
      });
    };
    scheduleNextBlink();

    const onVisibility = () => syncPauseState();
    document.addEventListener("visibilitychange", onVisibility);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          isVisibleRef.current = entries.some((e) => e.isIntersecting);
          syncPauseState();
        },
        { threshold: 0.05 }
      );
      io.observe(svg);
    }

    const onReducedChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      syncPauseState();
    };
    mq.addEventListener?.("change", onReducedChange);

    syncPauseState();

    return () => {
      blinkCancelled = true;
      blinkTimerRef.current?.kill();
      spinTlRef.current?.kill();
      greetTlRef.current?.kill();
      for (const a of ambientAnimsRef.current) a.kill();
      ambientAnimsRef.current = [];
      document.removeEventListener("visibilitychange", onVisibility);
      mq.removeEventListener?.("change", onReducedChange);
      io?.disconnect();
    };
  }, [isEffectivelyActive, svgRef, triggerBlink, variant]);

  // =========================================================================
  // 2. Sync External `paused` Prop Without Resetting Positions
  // =========================================================================
  useEffect(() => {
    isPausedRef.current = paused;
    const shouldRun = isEffectivelyActive();
    setListPaused(ambientAnimsRef.current, !shouldRun);
    setListPaused(poseAnimsRef.current, !shouldRun);
  }, [paused, isEffectivelyActive]);

  // =========================================================================
  // 3. Lively Cohesive 6-Pose Choreography (Zero Origin Drift, Fluid 2-Joint Arm!)
  // =========================================================================
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    for (const a of poseAnimsRef.current) a.kill();
    poseAnimsRef.current = [];
    happyLoopRef.current = null;
    helloLoopRef.current = null;

    const q = (sel: string) => svg.querySelector<SVGElement>(sel);
    const qAll = (sel: string) => Array.from(svg.querySelectorAll<SVGElement>(sel));

    const anims: gsap.core.Animation[] = [];
    const reduced = reducedMotionRef.current;
    const dur = reduced ? 0.01 : 0.36;
    const ease = "power2.out";

    const actionBone = q("[data-shark='swim-action']");
    const headPose = q("[data-shark='head-pose']");
    const eyesGlance = q("[data-shark='eyes-glance']");
    const leftEye = q("[data-shark='eye-left-shape']");
    const rightEye = q("[data-shark='eye-right-shape']");
    const rightEyeWink = q("[data-shark='eye-right-wink']");
    const happyArcs = q("[data-shark='eyes-happy-arcs']");
    const openLed = q("[data-shark='eyes-open-led']");
    const cautionLed = q("[data-shark='eyes-caution-led']");
    const mouthSmile = q("[data-shark='mouth-smile']");
    const leftFin = q("[data-shark='left-fin-pose']");
    const rightFin = q("[data-shark='right-fin-pose']");
    const rightForearm = q("[data-shark='right-forearm-pose']");
    const dorsalFin = q("[data-shark='dorsal-pose']");
    const tail = q("[data-shark='tail-pose']");
    const visorScan = q("[data-shark='visor-scan']");
    const vfxHello = q("[data-shark='vfx-hello']");
    const vfxHappy = q("[data-shark='vfx-happy']");
    const vfxListening = q("[data-shark='vfx-listening']");
    const vfxCaution = q("[data-shark='vfx-caution']");

    // Switch clean LED eye layers smoothly
    if (happyArcs) {
      gsap.to(happyArcs, {
        opacity: pose === "happy" ? 1 : 0,
        ...(pose !== "happy" ? { y: 0, scale: 1, ...ZERO_ORIGIN } : {}),
        duration: 0.2,
        overwrite: "auto",
      });
    }
    if (openLed) {
      gsap.to(openLed, {
        opacity: pose !== "happy" && pose !== "caution" ? 1 : 0,
        duration: 0.2,
        overwrite: "auto",
      });
    }
    if (cautionLed) {
      gsap.to(cautionLed, {
        opacity: pose === "caution" ? 1 : 0,
        duration: 0.2,
        overwrite: "auto",
      });
    }

    if (rightEyeWink) {
      gsap.to(rightEyeWink, { scaleY: 1, scaleX: 1, ...ZERO_ORIGIN, duration: 0.2, overwrite: "auto" });
    }
    if (eyesGlance && pose !== "idle" && pose !== "thinking" && pose !== "caution") {
      gsap.to(eyesGlance, { x: 0, y: 0, duration: 0.25, overwrite: "auto" });
    }

    if (visorScan && pose !== "thinking") gsap.to(visorScan, { opacity: 0, duration: 0.2, overwrite: "auto" });
    if (vfxHello && pose !== "hello") gsap.to(vfxHello, { opacity: 0, duration: 0.2, overwrite: "auto" });
    if (vfxHappy && pose !== "happy") gsap.to(vfxHappy, { opacity: 0, duration: 0.2, overwrite: "auto" });
    if (vfxListening && pose !== "listening") gsap.to(vfxListening, { opacity: 0, duration: 0.2, overwrite: "auto" });
    if (vfxCaution && pose !== "caution") gsap.to(vfxCaution, { opacity: 0, duration: 0.2, overwrite: "auto" });

    // Normalize any accumulated 360° spin angle to (-180, 180] so pose exits take the shortest arc
    if (actionBone && pose !== "happy" && pose !== "hello") {
      const currentRot = Number(gsap.getProperty(actionBone, "rotation")) || 0;
      const wrappedRot = ((((currentRot + 180) % 360) + 360) % 360) - 180;
      if (Math.abs(wrappedRot - currentRot) > 0.1) {
        gsap.set(actionBone, { rotation: wrappedRot, ...ZERO_ORIGIN });
      }
      anims.push(
        gsap.to(actionBone, {
          x: 0,
          y: 0,
          rotation: pose === "thinking" ? -6.0 : pose === "listening" ? 5.0 : 0,
          scaleX: pose === "listening" ? 1.045 : 1,
          scaleY: pose === "listening" ? 1.045 : 1,
          ...ZERO_ORIGIN,
          duration: dur,
          ease,
          overwrite: "auto",
        })
      );
    }

    if (headPose && pose !== "hello" && pose !== "caution") {
      anims.push(
        gsap.to(headPose, {
          rotation: pose === "thinking" ? -4.0 : pose === "listening" ? 3.6 : 0,
          ...ZERO_ORIGIN,
          duration: dur,
          ease,
          overwrite: "auto",
        })
      );
    }

    if (leftEye) {
      anims.push(
        gsap.to(leftEye, {
          scaleX: pose === "listening" ? 1.15 : pose === "hello" ? 1.08 : 1,
          scaleY: pose === "listening" ? 1.18 : pose === "thinking" ? 1.12 : pose === "hello" ? 1.1 : 1,
          x: pose === "thinking" ? 4.5 : 0,
          y: pose === "thinking" ? -3 : pose === "hello" ? -1.5 : 0,
          ...ZERO_ORIGIN,
          duration: 0.26,
          ease,
          overwrite: "auto",
        })
      );
    }

    if (rightEye) {
      anims.push(
        gsap.to(rightEye, {
          scaleX: pose === "listening" ? 1.15 : pose === "thinking" ? 1.08 : pose === "hello" ? 1.08 : 1,
          scaleY: pose === "listening" ? 1.18 : pose === "thinking" ? 0.56 : pose === "hello" ? 1.1 : 1,
          x: pose === "thinking" ? 4.5 : 0,
          y: pose === "thinking" ? -2.5 : pose === "hello" ? -1.5 : 0,
          ...ZERO_ORIGIN,
          duration: 0.26,
          ease,
          overwrite: "auto",
        })
      );
    }

    if (mouthSmile) {
      anims.push(
        gsap.to(mouthSmile, {
          scaleX:
            pose === "happy" || pose === "hello"
              ? 1.13
              : pose === "thinking"
                ? 0.78
                : pose === "caution"
                  ? 0.68
                  : 1,
          scaleY:
            pose === "happy" || pose === "hello"
              ? 1.16
              : pose === "caution"
                ? 0.48
                : 1,
          ...ZERO_ORIGIN,
          duration: 0.24,
          ease,
          overwrite: "auto",
        })
      );
    }

    if (variant === "full") {
      if (leftFin && pose !== "happy" && pose !== "hello") {
        anims.push(
          gsap.to(leftFin, {
            rotation:
              pose === "thinking"
                ? -8.5
                : pose === "listening"
                  ? 6.5
                  : pose === "caution"
                    ? -7.0
                    : 0,
            ...ZERO_ORIGIN,
            duration: dur,
            ease,
            overwrite: "auto",
          })
        );
      }
      if (rightFin && pose !== "happy" && pose !== "hello") {
        anims.push(
          gsap.to(rightFin, {
            rotation:
              pose === "thinking"
                ? -24
                : pose === "listening"
                  ? -14
                  : pose === "caution"
                    ? 6
                    : 0,
            ...ZERO_ORIGIN,
            duration: dur,
            ease,
            overwrite: "auto",
          })
        );
      }
      if (rightForearm && pose !== "happy" && pose !== "hello") {
        anims.push(
          gsap.to(rightForearm, {
            rotation:
              pose === "thinking"
                ? -16
                : pose === "listening"
                  ? -8
                  : pose === "caution"
                    ? 4
                    : 0,
            ...ZERO_ORIGIN,
            duration: dur,
            ease,
            overwrite: "auto",
          })
        );
      }
      if (dorsalFin && pose !== "happy") {
        anims.push(
          gsap.to(dorsalFin, {
            rotation: pose === "listening" || pose === "caution" ? 3.2 : pose === "hello" ? 2.5 : 0,
            ...ZERO_ORIGIN,
            duration: dur,
            ease,
            overwrite: "auto",
          })
        );
      }
      if (tail && pose !== "happy" && pose !== "hello" && pose !== "caution") {
        anims.push(
          gsap.to(tail, {
            rotation: 0,
            ...ZERO_ORIGIN,
            duration: dur,
            ease,
            overwrite: "auto",
          })
        );
      }
    }

    // -----------------------------------------------------------------------
    // POSE-SPECIFIC LIVELY CHOREOGRAPHY (All Joints Strictly Locked & Fluid!)
    // -----------------------------------------------------------------------
    if (!reduced) {
      if (pose === "idle") {
        if (headPose) {
          const idleHead = gsap.timeline({ repeat: -1 });
          idleHead
            .to(headPose, { rotation: 3.4, ...ZERO_ORIGIN, duration: 2.0, ease: "sine.inOut" })
            .to(headPose, { rotation: -2.8, ...ZERO_ORIGIN, duration: 2.3, ease: "sine.inOut" })
            .to(headPose, { rotation: 1.5, ...ZERO_ORIGIN, duration: 1.7, ease: "sine.inOut" })
            .to(headPose, { rotation: 0, ...ZERO_ORIGIN, duration: 1.4, ease: "sine.inOut" });
          anims.push(idleHead);
        }

        if (actionBone) {
          const idlePlay = gsap.timeline({ repeat: -1, repeatDelay: 3.4, delay: 1.8 });
          idlePlay
            .to(actionBone, {
              y: 4,
              scaleX: 1.03,
              scaleY: 0.97,
              ...ZERO_ORIGIN,
              duration: 0.16,
              ease: "power2.in",
            })
            .to(actionBone, {
              y: -10,
              rotation: -4,
              scaleX: 0.98,
              scaleY: 1.025,
              ...ZERO_ORIGIN,
              duration: 0.34,
              ease: "power2.out",
            })
            .to(actionBone, {
              y: 0,
              rotation: 2.5,
              scaleX: 1,
              scaleY: 1,
              ...ZERO_ORIGIN,
              duration: 0.4,
              ease: "sine.inOut",
            })
            .to(actionBone, {
              rotation: 0,
              ...ZERO_ORIGIN,
              duration: 0.36,
              ease: "power2.out",
            });
          anims.push(idlePlay);
        }

        if (eyesGlance) {
          const idleGlance = gsap.timeline({ repeat: -1, repeatDelay: 2.4, delay: 1.2 });
          idleGlance
            .to(eyesGlance, { x: -5.5, y: -1.2, duration: 0.32, ease: "power2.out" })
            .to(eyesGlance, { x: -5.5, y: -1.2, duration: 0.75 })
            .to(eyesGlance, { x: 5.5, y: -0.8, duration: 0.38, ease: "power2.inOut" })
            .to(eyesGlance, { x: 5.5, y: -0.8, duration: 0.65 })
            .to(eyesGlance, { x: 0, y: 0, duration: 0.35, ease: "power2.out" });
          anims.push(idleGlance);
        }

        if (variant === "full" && tail) {
          const idleTailKick = gsap.timeline({ repeat: -1, repeatDelay: 3.6, delay: 1.9 });
          idleTailKick
            .to(tail, { rotation: 6.0, ...ZERO_ORIGIN, duration: 0.2, ease: "sine.inOut" })
            .to(tail, { rotation: -5.5, ...ZERO_ORIGIN, duration: 0.22, ease: "sine.inOut" })
            .to(tail, { rotation: 4.5, ...ZERO_ORIGIN, duration: 0.2, ease: "sine.inOut" })
            .to(tail, { rotation: 0, ...ZERO_ORIGIN, duration: 0.3, ease: "power2.out" });
          anims.push(idleTailKick);
        }
      } else if (pose === "hello") {
        // ===================================================================
        // HELLO — Fluid 2-Joint Articulated Wave (Shoulder + Delayed Elbow!)
        // ===================================================================
        if (vfxHello) {
          anims.push(gsap.to(vfxHello, { opacity: 1, duration: 0.24, overwrite: "auto" }));
        }

        const helloArcs = qAll("[data-shark='hello-arc']");
        if (helloArcs.length > 0) {
          anims.push(
            gsap.fromTo(
              helloArcs,
              { opacity: 0.9, scale: 0.84, ...ZERO_ORIGIN },
              {
                opacity: 0,
                scale: 1.26,
                ...ZERO_ORIGIN,
                duration: 0.88,
                stagger: { each: 0.22, repeat: -1, repeatDelay: 0.42 },
                ease: "power1.out",
              }
            )
          );
        }

        if (actionBone) {
          const currentRot = Number(gsap.getProperty(actionBone, "rotation")) || 0;
          const wrappedRot = ((((currentRot + 180) % 360) + 360) % 360) - 180;
          if (Math.abs(wrappedRot - currentRot) > 0.1) {
            gsap.set(actionBone, { rotation: wrappedRot, ...ZERO_ORIGIN });
          }

          const helloBody = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });
          helloBody
            .to(actionBone, {
              x: 0,
              y: 5,
              rotation: 3.5,
              scaleX: 1.035,
              scaleY: 0.965,
              ...ZERO_ORIGIN,
              duration: 0.18,
              ease: "power2.in",
              overwrite: "auto",
            })
            .to(actionBone, {
              y: -14,
              rotation: -5.5,
              scaleX: 0.98,
              scaleY: 1.025,
              ...ZERO_ORIGIN,
              duration: 0.32,
              ease: "sine.out",
            })
            .to(actionBone, {
              y: -9,
              rotation: 4,
              scaleX: 1.01,
              scaleY: 0.99,
              ...ZERO_ORIGIN,
              duration: 0.46,
              ease: "sine.inOut",
            })
            .to(actionBone, {
              y: -13,
              rotation: -4,
              ...ZERO_ORIGIN,
              duration: 0.46,
              ease: "sine.inOut",
            })
            .to(actionBone, {
              y: 0,
              rotation: 0,
              scaleX: 1,
              scaleY: 1,
              ...ZERO_ORIGIN,
              duration: 0.48,
              ease: "sine.inOut",
            });
          helloLoopRef.current = helloBody;
          anims.push(helloBody);
        }

        if (headPose) {
          const helloHead = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });
          helloHead
            .to(headPose, { rotation: 4.8, ...ZERO_ORIGIN, duration: 0.34, ease: "sine.out", overwrite: "auto" })
            .to(headPose, { rotation: -2.6, ...ZERO_ORIGIN, duration: 0.48, ease: "sine.inOut" })
            .to(headPose, { rotation: 3.8, ...ZERO_ORIGIN, duration: 0.48, ease: "sine.inOut" })
            .to(headPose, { rotation: 0.5, ...ZERO_ORIGIN, duration: 0.6, ease: "sine.inOut" });
          anims.push(helloHead);
        }

        if (rightEyeWink) {
          const helloWink = gsap.timeline({ repeat: -1, repeatDelay: 1.0, delay: 0.32 });
          helloWink
            .to(rightEyeWink, { scaleY: 0.12, scaleX: 1.12, ...ZERO_ORIGIN, duration: 0.08, ease: "power2.in" })
            .to(rightEyeWink, { scaleY: 0.12, scaleX: 1.12, ...ZERO_ORIGIN, duration: 0.24 })
            .to(rightEyeWink, { scaleY: 1, scaleX: 1, ...ZERO_ORIGIN, duration: 0.18, ease: "back.out(2)" });
          anims.push(helloWink);
        }

        if (variant === "full") {
          // Upper arm lifts smoothly inside welded shoulder collar (300, 260) — zero gap!
          if (rightFin) {
            const waveShoulder = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });
            waveShoulder
              .to(rightFin, { rotation: -56, ...ZERO_ORIGIN, duration: 0.3, ease: "sine.out", overwrite: "auto" })
              .to(rightFin, { rotation: -42, ...ZERO_ORIGIN, duration: 0.22, ease: "sine.inOut" })
              .to(rightFin, { rotation: -60, ...ZERO_ORIGIN, duration: 0.22, ease: "sine.inOut" })
              .to(rightFin, { rotation: -44, ...ZERO_ORIGIN, duration: 0.22, ease: "sine.inOut" })
              .to(rightFin, { rotation: -56, ...ZERO_ORIGIN, duration: 0.22, ease: "sine.inOut" })
              .to(rightFin, { rotation: -46, ...ZERO_ORIGIN, duration: 0.24, ease: "sine.inOut" })
              .to(rightFin, { rotation: -18, ...ZERO_ORIGIN, duration: 0.48, ease: "sine.inOut" });
            anims.push(waveShoulder);
          }

          // Forearm flexes smoothly at elbow drum (324, 276) with 0.07s organic follow-through!
          if (rightForearm) {
            const waveElbow = gsap.timeline({ repeat: -1, repeatDelay: 0.4, delay: 0.07 });
            waveElbow
              .to(rightForearm, { rotation: -22, ...ZERO_ORIGIN, duration: 0.3, ease: "sine.out", overwrite: "auto" })
              .to(rightForearm, { rotation: -3, ...ZERO_ORIGIN, duration: 0.22, ease: "sine.inOut" })
              .to(rightForearm, { rotation: -24, ...ZERO_ORIGIN, duration: 0.22, ease: "sine.inOut" })
              .to(rightForearm, { rotation: -4, ...ZERO_ORIGIN, duration: 0.22, ease: "sine.inOut" })
              .to(rightForearm, { rotation: -20, ...ZERO_ORIGIN, duration: 0.22, ease: "sine.inOut" })
              .to(rightForearm, { rotation: -8, ...ZERO_ORIGIN, duration: 0.24, ease: "sine.inOut" })
              .to(rightForearm, { rotation: -4, ...ZERO_ORIGIN, duration: 0.48, ease: "sine.inOut" });
            anims.push(waveElbow);
          }

          if (leftFin) {
            const waveLeft = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });
            waveLeft
              .to(leftFin, { rotation: 8.5, ...ZERO_ORIGIN, duration: 0.34, ease: "sine.out", overwrite: "auto" })
              .to(leftFin, { rotation: -3.5, ...ZERO_ORIGIN, duration: 0.48, ease: "sine.inOut" })
              .to(leftFin, { rotation: 7.5, ...ZERO_ORIGIN, duration: 0.48, ease: "sine.inOut" })
              .to(leftFin, { rotation: 1.0, ...ZERO_ORIGIN, duration: 0.6, ease: "sine.inOut" });
            anims.push(waveLeft);
          }

          if (tail) {
            const waveTail = gsap.timeline();
            waveTail
              .to(tail, { rotation: -6.0, ...ZERO_ORIGIN, duration: 0.18, ease: "sine.out", overwrite: "auto" })
              .to(tail, { rotation: 6.5, ...ZERO_ORIGIN, duration: 0.24, repeat: -1, yoyo: true, ease: "sine.inOut" });
            anims.push(waveTail);
          }
        }
      } else if (pose === "happy") {
        if (vfxHappy) {
          anims.push(gsap.to(vfxHappy, { opacity: 1, duration: 0.25, overwrite: "auto" }));
        }
        if (happyArcs) {
          anims.push(
            gsap.to(happyArcs, {
              y: -2.4,
              scale: 1.07,
              ...ZERO_ORIGIN,
              duration: 0.3,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            })
          );
        }

        // Joyful Connected 360° Barrel Swim Spin + Two Cheerful Victory Hops!
        if (actionBone) {
          const happyLoop = gsap.timeline({ repeat: -1, repeatDelay: 0.45 });
          if (variant === "full") {
            happyLoop
              .to(actionBone, {
                y: 10,
                rotation: 12,
                scaleX: 1.06,
                scaleY: 0.94,
                ...ZERO_ORIGIN,
                duration: 0.16,
                ease: "power2.in",
              })
              .to(actionBone, {
                x: -18,
                y: -24,
                rotation: -180,
                scaleX: 0.96,
                scaleY: 1.04,
                ...ZERO_ORIGIN,
                duration: 0.44,
                ease: "power1.in",
              })
              .to(actionBone, {
                x: 14,
                y: -12,
                rotation: -368,
                scaleX: 1.04,
                scaleY: 0.96,
                ...ZERO_ORIGIN,
                duration: 0.44,
                ease: "power2.out",
              })
              .set(actionBone, { rotation: -8, ...ZERO_ORIGIN })
              .to(actionBone, {
                x: 0,
                y: 0,
                rotation: 0,
                scaleX: 1,
                scaleY: 1,
                ...ZERO_ORIGIN,
                duration: 0.38,
                ease: "elastic.out(1, 0.54)",
              })
              .to(actionBone, {
                y: -14,
                rotation: 7,
                scaleX: 0.97,
                scaleY: 1.03,
                ...ZERO_ORIGIN,
                duration: 0.24,
                ease: "power2.out",
              })
              .to(actionBone, {
                y: 0,
                rotation: -6.5,
                scaleX: 1.03,
                scaleY: 0.97,
                ...ZERO_ORIGIN,
                duration: 0.24,
                ease: "sine.inOut",
              })
              .to(actionBone, {
                y: -11,
                rotation: 5,
                ...ZERO_ORIGIN,
                duration: 0.22,
                ease: "power2.out",
              })
              .to(actionBone, {
                y: 0,
                rotation: 0,
                scaleX: 1,
                scaleY: 1,
                ...ZERO_ORIGIN,
                duration: 0.3,
                ease: "elastic.out(1, 0.58)",
              });
          } else {
            happyLoop
              .to(actionBone, { y: -9, rotation: 8, ...ZERO_ORIGIN, duration: 0.24, ease: "power2.out" })
              .to(actionBone, { y: 0, rotation: -8, ...ZERO_ORIGIN, duration: 0.24, ease: "sine.inOut" })
              .to(actionBone, { y: 0, rotation: 0, ...ZERO_ORIGIN, duration: 0.3, ease: "elastic.out(1, 0.55)" });
          }
          happyLoopRef.current = happyLoop;
          anims.push(happyLoop);
        }

        if (variant === "full") {
          if (tail) {
            const tailHappy = gsap.timeline();
            tailHappy
              .to(tail, { rotation: -6.8, ...ZERO_ORIGIN, duration: 0.18, ease: "sine.out", overwrite: "auto" })
              .to(tail, { rotation: 7.2, ...ZERO_ORIGIN, duration: 0.22, repeat: -1, yoyo: true, ease: "sine.inOut" });
            anims.push(tailHappy);
          }
          if (leftFin) {
            const leftHappy = gsap.timeline();
            leftHappy
              .to(leftFin, { rotation: 9.0, ...ZERO_ORIGIN, duration: 0.22, ease: "sine.out", overwrite: "auto" })
              .to(leftFin, { rotation: -9.0, ...ZERO_ORIGIN, duration: 0.32, repeat: -1, yoyo: true, ease: "sine.inOut" });
            anims.push(leftHappy);
          }
          // Smooth articulated 2-joint celebratory flipper wave (shoulder + delayed elbow follow-through)
          if (rightFin) {
            const rightHappy = gsap.timeline();
            rightHappy
              .to(rightFin, { rotation: -38, ...ZERO_ORIGIN, duration: 0.24, ease: "sine.out", overwrite: "auto" })
              .to(rightFin, { rotation: 4, ...ZERO_ORIGIN, duration: 0.36, repeat: -1, yoyo: true, ease: "sine.inOut" });
            anims.push(rightHappy);
          }
          if (rightForearm) {
            const forearmHappy = gsap.timeline({ delay: 0.08 });
            forearmHappy
              .to(rightForearm, { rotation: -18, ...ZERO_ORIGIN, duration: 0.24, ease: "sine.out", overwrite: "auto" })
              .to(rightForearm, { rotation: 6, ...ZERO_ORIGIN, duration: 0.36, repeat: -1, yoyo: true, ease: "sine.inOut" });
            anims.push(forearmHappy);
          }
          if (dorsalFin) {
            anims.push(
              gsap.to(dorsalFin, {
                rotation: 3.4,
                ...ZERO_ORIGIN,
                duration: 0.26,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
                overwrite: "auto",
              })
            );
          }
        }

        const glints = qAll("[data-shark='happy-glint']");
        if (glints.length > 0) {
          anims.push(
            gsap.fromTo(
              glints,
              { opacity: 0, y: 8, scale: 0.45, ...ZERO_ORIGIN },
              {
                opacity: 0.92,
                y: -18,
                scale: 1.1,
                ...ZERO_ORIGIN,
                duration: 0.95,
                stagger: { each: 0.24, repeat: -1 },
                ease: "power1.out",
              }
            )
          );
        }
      } else if (pose === "thinking") {
        if (visorScan) {
          anims.push(
            gsap.to(visorScan, { opacity: 0.78, duration: 0.25, overwrite: "auto" }),
            gsap.fromTo(
              visorScan,
              { x: -54 },
              { x: 54, duration: 1.45, repeat: -1, yoyo: true, ease: "sine.inOut" }
            )
          );
        }
        if (actionBone) {
          anims.push(
            gsap.to(actionBone, {
              y: -7,
              rotation: -3.5,
              ...ZERO_ORIGIN,
              duration: 1.75,
              delay: dur,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            })
          );
        }
        if (headPose) {
          anims.push(
            gsap.to(headPose, {
              rotation: -1.6,
              ...ZERO_ORIGIN,
              duration: 1.85,
              delay: dur,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            })
          );
        }
        if (eyesGlance) {
          const thinkGlance = gsap.timeline({ repeat: -1 });
          thinkGlance
            .to(eyesGlance, { x: 4, y: -2.2, duration: 0.9, ease: "sine.inOut" })
            .to(eyesGlance, { x: -4.5, y: -2.6, duration: 1.2, ease: "sine.inOut" })
            .to(eyesGlance, { x: 2, y: -1.8, duration: 1.0, ease: "sine.inOut" });
          anims.push(thinkGlance);
        }
        if (variant === "full") {
          if (rightFin) {
            anims.push(
              gsap.to(rightFin, {
                rotation: -18,
                ...ZERO_ORIGIN,
                duration: 1.4,
                delay: dur,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              })
            );
          }
          if (rightForearm) {
            anims.push(
              gsap.to(rightForearm, {
                rotation: -10,
                ...ZERO_ORIGIN,
                duration: 1.4,
                delay: dur + 0.12,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              })
            );
          }
        }
      } else if (pose === "listening") {
        if (vfxListening) {
          anims.push(gsap.to(vfxListening, { opacity: 1, duration: 0.24, overwrite: "auto" }));
        }
        const sonarArcs = qAll("[data-shark='sonar-arc']");
        if (sonarArcs.length > 0) {
          anims.push(
            gsap.fromTo(
              sonarArcs,
              { opacity: 0.9, scale: 0.82, ...ZERO_ORIGIN },
              {
                opacity: 0,
                scale: 1.42,
                ...ZERO_ORIGIN,
                duration: 1.15,
                stagger: { each: 0.38, repeat: -1 },
                ease: "power1.out",
              }
            )
          );
        }
        if (actionBone) {
          anims.push(
            gsap.to(actionBone, {
              y: -5,
              rotation: 8,
              ...ZERO_ORIGIN,
              duration: 0.85,
              delay: dur,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            })
          );
        }
        if (headPose) {
          anims.push(
            gsap.to(headPose, {
              rotation: 1.4,
              ...ZERO_ORIGIN,
              duration: 0.85,
              delay: dur,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            })
          );
        }
        if (variant === "full") {
          if (rightFin) {
            anims.push(
              gsap.to(rightFin, {
                rotation: -20,
                ...ZERO_ORIGIN,
                duration: 0.9,
                delay: dur,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              })
            );
          }
          if (rightForearm) {
            anims.push(
              gsap.to(rightForearm, {
                rotation: -14,
                ...ZERO_ORIGIN,
                duration: 0.9,
                delay: dur + 0.08,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              })
            );
          }
        }
      } else if (pose === "caution") {
        if (vfxCaution) {
          anims.push(gsap.to(vfxCaution, { opacity: 1, duration: 0.24, overwrite: "auto" }));
        }
        const cautionRing = q("[data-shark='caution-ring']");
        if (cautionRing) {
          anims.push(
            gsap.fromTo(
              cautionRing,
              { opacity: 0.86, scale: 0.88, ...ZERO_ORIGIN },
              {
                opacity: 0,
                scale: 1.75,
                ...ZERO_ORIGIN,
                duration: 1.25,
                repeat: -1,
                ease: "power2.out",
              }
            )
          );
        }
        if (actionBone) {
          const cautionHover = gsap.timeline({ repeat: -1, delay: dur });
          cautionHover
            .to(actionBone, { y: -5, rotation: -3, ...ZERO_ORIGIN, duration: 0.75, ease: "sine.inOut" })
            .to(actionBone, { y: 0, rotation: 3, ...ZERO_ORIGIN, duration: 0.75, ease: "sine.inOut" });
          anims.push(cautionHover);
        }
        if (headPose) {
          const cautionScan = gsap.timeline({ repeat: -1 });
          cautionScan
            .to(headPose, { rotation: -3.6, ...ZERO_ORIGIN, duration: 0.65, ease: "power2.inOut", overwrite: "auto" })
            .to(headPose, { rotation: -3.6, ...ZERO_ORIGIN, duration: 0.35 })
            .to(headPose, { rotation: 3.6, ...ZERO_ORIGIN, duration: 0.7, ease: "power2.inOut" })
            .to(headPose, { rotation: 3.6, ...ZERO_ORIGIN, duration: 0.35 });
          anims.push(cautionScan);
        }
        if (eyesGlance) {
          const alertEyes = gsap.timeline({ repeat: -1 });
          alertEyes
            .to(eyesGlance, { x: -6.5, y: 0, duration: 0.65, ease: "power2.inOut" })
            .to(eyesGlance, { x: -6.5, y: 0, duration: 0.35 })
            .to(eyesGlance, { x: 6.5, y: 0, duration: 0.7, ease: "power2.inOut" })
            .to(eyesGlance, { x: 6.5, y: 0, duration: 0.35 });
          anims.push(alertEyes);
        }
        if (variant === "full" && tail) {
          const alertTail = gsap.timeline();
          alertTail
            .to(tail, { rotation: -5, ...ZERO_ORIGIN, duration: 0.2, ease: "sine.out", overwrite: "auto" })
            .to(tail, { rotation: 5.5, ...ZERO_ORIGIN, duration: 0.32, repeat: -1, yoyo: true, ease: "sine.inOut" });
          anims.push(alertTail);
        }
      }
    }

    poseAnimsRef.current = anims;

    if (!isEffectivelyActive()) {
      setListPaused(anims, true);
    }

    return () => {
      for (const a of anims) a.kill();
    };
  }, [isEffectivelyActive, pose, svgRef, variant]);

  // =========================================================================
  // 4. Desktop Fine-Pointer Smooth Visor Eye Gaze + Whisper Head Turn
  // =========================================================================
  useEffect(() => {
    if (!trackCursor) return;
    const svg = svgRef.current;
    if (!svg) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return;

    const eyesGaze = svg.querySelector<SVGGElement>("[data-shark='eyes-gaze']");
    const headGaze = svg.querySelector<SVGGElement>("[data-shark='head-gaze']");
    if (!eyesGaze) return;

    const eyeX = gsap.quickTo(eyesGaze, "x", { duration: 0.25, ease: "power2.out" });
    const eyeY = gsap.quickTo(eyesGaze, "y", { duration: 0.25, ease: "power2.out" });

    let pendingFrame = 0;
    let lastClientX = 0;
    let lastClientY = 0;

    const updateGaze = () => {
      pendingFrame = 0;
      if (!isEffectivelyActive() || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.36;
      const nx = Math.max(-1, Math.min(1, (lastClientX - cx) / 340));
      const ny = Math.max(-1, Math.min(1, (lastClientY - cy) / 340));

      eyeX(nx * 7.5);
      eyeY(ny * 3.2);

      if (headGaze) {
        gsap.to(headGaze, {
          rotation: nx * 2.2,
          ...ZERO_ORIGIN,
          duration: 0.42,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      if (!pendingFrame) {
        pendingFrame = window.requestAnimationFrame(updateGaze);
      }
    };

    const onReset = () => {
      eyeX(0);
      eyeY(0);
      if (headGaze) {
        gsap.to(headGaze, {
          rotation: 0,
          ...ZERO_ORIGIN,
          duration: 0.42,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("blur", onReset);
    document.documentElement.addEventListener("pointerleave", onReset);

    return () => {
      if (pendingFrame) window.cancelAnimationFrame(pendingFrame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", onReset);
      document.documentElement.removeEventListener("pointerleave", onReset);
    };
  }, [isEffectivelyActive, svgRef, trackCursor]);

  // =========================================================================
  // 5. Optional Real-Time Mic Audio Volume Reactivity in `listening` Pose
  // =========================================================================
  useEffect(() => {
    if (pose !== "listening" || !audioLevelRef) return;
    const svg = svgRef.current;
    if (!svg || reducedMotionRef.current) return;

    const core = svg.querySelector<SVGGElement>("[data-shark='core-pulse']");
    if (!core) return;

    let rafId = 0;
    const tick = () => {
      if (isEffectivelyActive()) {
        const lvl = Math.max(0, Math.min(1, audioLevelRef.current ?? 0));
        gsap.set(core, { scale: 1 + lvl * 0.24, ...ZERO_ORIGIN });
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      gsap.to(core, { scale: 1, ...ZERO_ORIGIN, duration: 0.2 });
    };
  }, [audioLevelRef, isEffectivelyActive, pose, svgRef]);

  return {
    triggerSpin,
    triggerBlink,
    triggerGreet,
  };
}
