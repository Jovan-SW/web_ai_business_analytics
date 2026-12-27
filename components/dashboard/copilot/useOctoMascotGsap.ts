"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import {
  OCTO_RIG_LAYERS,
  type OctoPose,
  type OctoVariant,
} from "./octo-mascot-types";

export interface UseOctoMascotGsapOptions {
  svgRef: RefObject<SVGSVGElement | null>;
  pose: OctoPose;
  variant: OctoVariant;
  paused?: boolean;
  /** Enable lightweight cursor gaze tracking on desktop fine-pointer devices */
  trackCursor?: boolean;
  /** Optional live 0..1 audio volume ref for reactive `listening` animations */
  audioLevelRef?: RefObject<number>;
}

export interface OctoMascotGsapHandle {
  /** Trigger an organic squash-and-stretch hop + sparkle flourish */
  triggerHop: () => void;
  /** Trigger an immediate natural eye blink (organic eyelid + cyber shutter) */
  triggerBlink: () => void;
  /** Trigger a gentle welcoming perk when hovered */
  triggerGreet: () => void;
}

function setContextPaused(ctx: gsap.Context | null, paused: boolean): void {
  if (!ctx) return;
  for (const item of ctx.data as unknown[]) {
    if (
      item &&
      typeof item === "object" &&
      "paused" in item &&
      typeof (item as gsap.core.Animation).paused === "function"
    ) {
      (item as gsap.core.Animation).paused(paused);
    }
  }
}

/**
 * Pure GSAP 3.15 character rigging & state-machine controller for OctoMascotSvg.
 *
 * Performance & Craft Guarantees:
 * - Zero React re-renders per frame (all animation runs directly in GSAP on SVG transforms).
 * - Multi-layered non-repeating organic rhythm (prime/irrational loop durations per tentacle).
 * - Automatic pause on `document.hidden` & offscreen `IntersectionObserver`.
 * - Full `prefers-reduced-motion: reduce` compliance.
 * - Mobile-safe: skips cursor listeners on touch devices.
 */
export function useOctoMascotGsap({
  svgRef,
  pose,
  variant,
  paused = false,
  trackCursor = true,
  audioLevelRef,
}: UseOctoMascotGsapOptions): OctoMascotGsapHandle {
  const isPausedRef = useRef<boolean>(paused);
  const isVisibleRef = useRef<boolean>(true);
  const reducedMotionRef = useRef<boolean>(false);
  const poseRef = useRef<OctoPose>(pose);
  const blinkTimerRef = useRef<gsap.core.Tween | null>(null);
  const hopTlRef = useRef<gsap.core.Timeline | null>(null);
  const greetTlRef = useRef<gsap.core.Timeline | null>(null);
  const ambientCtxRef = useRef<gsap.Context | null>(null);
  const poseCtxRef = useRef<gsap.Context | null>(null);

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

  /** Natural dual-eye blink: organic eyelid snaps closed + cyber shutter lags 25ms */
  const triggerBlink = useCallback(() => {
    const svg = svgRef.current;
    if (!svg || reducedMotionRef.current) return;

    const topLid = svg.querySelector<SVGGElement>("[data-octo='lid-top']");
    const botLid = svg.querySelector<SVGGElement>("[data-octo='lid-bot']");
    const cyberTop = svg.querySelector<SVGGElement>("[data-octo='cyber-shutter-top']");
    const cyberBot = svg.querySelector<SVGGElement>("[data-octo='cyber-shutter-bot']");
    const cyberCore = svg.querySelector<SVGGElement>("[data-octo='cyber-core']");

    const isHappy = poseRef.current === "happy";
    const isThinking = poseRef.current === "thinking";
    const restTopScale = isThinking ? 0.34 : 0.01;
    const restBotScale = isHappy ? 0.42 : 0.01;

    const tl = gsap.timeline({ overwrite: "auto" });
    if (topLid && botLid) {
      tl.to(
        topLid,
        { scaleY: 1, duration: 0.075, ease: "power2.in" },
        0
      )
        .to(
          botLid,
          { scaleY: 0.56, duration: 0.075, ease: "power2.in" },
          0
        )
        .to(
          topLid,
          { scaleY: restTopScale, duration: 0.13, ease: "power2.out" },
          0.09
        )
        .to(
          botLid,
          { scaleY: restBotScale, duration: 0.13, ease: "power2.out" },
          0.09
        );
    }

    if (cyberTop && cyberBot) {
      tl.to(
        [cyberTop, cyberBot],
        { scaleY: 1, duration: 0.065, ease: "power3.in" },
        0.025
      ).to(
        [cyberTop, cyberBot],
        { scaleY: 0.01, duration: 0.11, ease: "power2.out" },
        0.105
      );
    }

    if (cyberCore) {
      tl.to(cyberCore, { opacity: 0.35, duration: 0.06 }, 0.025).to(
        cyberCore,
        { opacity: 1, duration: 0.12 },
        0.105
      );
    }
  }, [svgRef]);

  /** Organic squash-and-stretch playful hop on click / celebration */
  const triggerHop = useCallback(() => {
    const svg = svgRef.current;
    if (!svg || reducedMotionRef.current) return;

    const rig = svg.querySelector<SVGGElement>("[data-octo='rig-impulse']");
    const shadow = svg.querySelector<SVGEllipseElement>("[data-octo='shadow']");
    const rightArm = svg.querySelector<SVGGElement>("[data-octo='t-right-raised']");
    const leftCurl = svg.querySelector<SVGGElement>("[data-octo='t-left-curl']");
    const crownFlash = svg.querySelector<SVGGElement>("[data-octo='crown-spark']");

    if (!rig) return;

    hopTlRef.current?.kill();
    const tl = gsap.timeline();
    hopTlRef.current = tl;

    // Anticipation squash -> airborne stretch -> elastic cushion landing
    tl.to(rig, {
      y: 26,
      scaleX: 1.075,
      scaleY: 0.915,
      duration: 0.13,
      ease: "power2.in",
    })
      .to(rig, {
        y: variant === "head" ? -34 : -74,
        scaleX: 0.945,
        scaleY: 1.065,
        rotation: -2.2,
        duration: 0.24,
        ease: "power2.out",
      })
      .to(rig, {
        y: 12,
        scaleX: 1.045,
        scaleY: 0.955,
        rotation: 1.2,
        duration: 0.2,
        ease: "power2.in",
      })
      .to(rig, {
        y: 0,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        duration: 0.34,
        ease: "elastic.out(1, 0.55)",
      });

    if (shadow) {
      tl.to(shadow, { scaleX: 1.12, opacity: 0.34, duration: 0.13 }, 0)
        .to(shadow, { scaleX: 0.68, opacity: 0.14, duration: 0.24 }, 0.13)
        .to(shadow, { scaleX: 1.06, opacity: 0.3, duration: 0.2 }, 0.37)
        .to(shadow, { scaleX: 1, opacity: 0.24, duration: 0.34, ease: "power2.out" }, 0.57);
    }

    if (variant === "full" && rightArm) {
      tl.to(
        rightArm,
        { rotation: -15, duration: 0.18, ease: "back.out(2.2)", overwrite: "auto" },
        0.1
      ).to(
        rightArm,
        { rotation: 0, duration: 0.42, ease: "elastic.out(1, 0.5)" },
        0.34
      );
    }

    if (variant === "full" && leftCurl) {
      tl.to(
        leftCurl,
        { rotation: 11, duration: 0.18, ease: "back.out(1.8)", overwrite: "auto" },
        0.1
      ).to(
        leftCurl,
        { rotation: 0, duration: 0.42, ease: "elastic.out(1, 0.5)" },
        0.34
      );
    }

    if (crownFlash) {
      tl.fromTo(
        crownFlash,
        { opacity: 0, scale: 0.55 },
        { opacity: 1, scale: 1.25, duration: 0.18, ease: "power2.out" },
        0.14
      ).to(crownFlash, { opacity: 0, scale: 0.85, duration: 0.32, ease: "power2.in" }, 0.36);
    }
  }, [svgRef, variant]);

  /** Subtle welcoming perk when pointer enters the mascot */
  const triggerGreet = useCallback(() => {
    const svg = svgRef.current;
    if (!svg || reducedMotionRef.current || !isEffectivelyActive()) return;

    const rig = svg.querySelector<SVGGElement>("[data-octo='rig-impulse']");
    const rightArm = svg.querySelector<SVGGElement>("[data-octo='t-right-raised']");
    if (!rig) return;

    greetTlRef.current?.kill();
    const tl = gsap.timeline();
    greetTlRef.current = tl;

    tl.to(rig, {
      y: -18,
      scaleX: 0.985,
      scaleY: 1.025,
      duration: 0.22,
      ease: "power2.out",
    }).to(rig, {
      y: 0,
      scaleX: 1,
      scaleY: 1,
      duration: 0.45,
      ease: "elastic.out(1, 0.65)",
    });

    if (variant === "full" && rightArm && poseRef.current === "idle") {
      tl.to(rightArm, { rotation: -12, duration: 0.18, ease: "power2.out" }, 0)
        .to(rightArm, { rotation: 5, duration: 0.18, ease: "sine.inOut" }, 0.18)
        .to(rightArm, { rotation: -8, duration: 0.16, ease: "sine.inOut" }, 0.36)
        .to(rightArm, { rotation: 0, duration: 0.32, ease: "power2.out" }, 0.52);
    }
  }, [isEffectivelyActive, svgRef, variant]);

  // =========================================================================
  // 1. Mount Base Rig: Origins, Continuous Ambient Buoyancy, Tentacles, Blink
  // =========================================================================
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;

    const syncPauseState = () => {
      const shouldRun = isEffectivelyActive();
      setContextPaused(ambientCtxRef.current, !shouldRun);
      setContextPaused(poseCtxRef.current, !shouldRun);
    };

    const ctx = gsap.context(() => {
      // Configure anatomical transform origins in SVG user units
      gsap.set("[data-octo='rig-float']", { svgOrigin: "750 1120" });
      gsap.set("[data-octo='rig-impulse']", { svgOrigin: "750 1650" });
      gsap.set("[data-octo='shadow']", { svgOrigin: "750 1865" });
      gsap.set("[data-octo='body-core']", {
        svgOrigin: `${OCTO_RIG_LAYERS.bodyCore.pivotX} ${OCTO_RIG_LAYERS.bodyCore.pivotY}`,
      });
      gsap.set("[data-octo='head-group']", {
        svgOrigin: `${OCTO_RIG_LAYERS.headFace.pivotX} ${OCTO_RIG_LAYERS.headFace.pivotY}`,
      });
      gsap.set("[data-octo='head-gaze']", { svgOrigin: "750 750" });
      gsap.set("[data-octo='lid-top']", { svgOrigin: "631 719", scaleY: 0.01 });
      gsap.set("[data-octo='lid-bot']", { svgOrigin: "631 776", scaleY: 0.01 });
      gsap.set("[data-octo='cyber-shutter-top']", { svgOrigin: "851 710", scaleY: 0.01 });
      gsap.set("[data-octo='cyber-shutter-bot']", { svgOrigin: "851 790", scaleY: 0.01 });
      gsap.set("[data-octo='cyber-hud-ring']", { svgOrigin: "851 750" });
      gsap.set("[data-octo='cyber-core']", { svgOrigin: "851 750" });
      gsap.set("[data-octo='crown-spark']", { svgOrigin: "752 152", opacity: 0, scale: 0.6 });
      gsap.set("[data-octo='pauldron-gem']", { svgOrigin: "528 1094" });

      if (variant === "full") {
        gsap.set("[data-octo='t-left-curl']", {
          svgOrigin: `${OCTO_RIG_LAYERS.tentacleLeftCurl.pivotX} ${OCTO_RIG_LAYERS.tentacleLeftCurl.pivotY}`,
        });
        gsap.set("[data-octo='t-left-outer']", {
          svgOrigin: `${OCTO_RIG_LAYERS.tentacleLeftOuter.pivotX} ${OCTO_RIG_LAYERS.tentacleLeftOuter.pivotY}`,
        });
        gsap.set("[data-octo='t-left-inner']", {
          svgOrigin: `${OCTO_RIG_LAYERS.tentacleLeftInner.pivotX} ${OCTO_RIG_LAYERS.tentacleLeftInner.pivotY}`,
        });
        gsap.set("[data-octo='t-right-low']", {
          svgOrigin: `${OCTO_RIG_LAYERS.tentacleRightLow.pivotX} ${OCTO_RIG_LAYERS.tentacleRightLow.pivotY}`,
        });
        gsap.set("[data-octo='t-right-raised']", {
          svgOrigin: `${OCTO_RIG_LAYERS.tentacleRightRaised.pivotX} ${OCTO_RIG_LAYERS.tentacleRightRaised.pivotY}`,
        });
      }

      if (reducedMotionRef.current) return;

      // 1) Continuous Buoyant Floating + Synchronized Ground Shadow
      gsap.to("[data-octo='rig-float']", {
        y: variant === "head" ? -14 : -26,
        duration: 2.35,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      if (variant === "full") {
        gsap.to("[data-octo='shadow']", {
          scaleX: 0.86,
          opacity: 0.16,
          duration: 2.35,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        // 2) Organic Breathing Squash-and-Stretch on Torso
        gsap.to("[data-octo='body-core']", {
          scaleX: 1.022,
          scaleY: 0.984,
          duration: 2.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        // 3) Asynchronous Living Tentacles (Non-Repeating Prime Durations)
        gsap.to("[data-octo='t-left-curl-wave']", {
          rotation: -8.5,
          y: -8,
          svgOrigin: `${OCTO_RIG_LAYERS.tentacleLeftCurl.pivotX} ${OCTO_RIG_LAYERS.tentacleLeftCurl.pivotY}`,
          duration: 2.9,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to("[data-octo='t-left-outer-wave']", {
          rotation: 5.5,
          svgOrigin: `${OCTO_RIG_LAYERS.tentacleLeftOuter.pivotX} ${OCTO_RIG_LAYERS.tentacleLeftOuter.pivotY}`,
          duration: 3.3,
          delay: 0.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to("[data-octo='t-left-inner-wave']", {
          rotation: -4.2,
          svgOrigin: `${OCTO_RIG_LAYERS.tentacleLeftInner.pivotX} ${OCTO_RIG_LAYERS.tentacleLeftInner.pivotY}`,
          duration: 3.7,
          delay: 0.85,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to("[data-octo='t-right-low-wave']", {
          rotation: 4.8,
          svgOrigin: `${OCTO_RIG_LAYERS.tentacleRightLow.pivotX} ${OCTO_RIG_LAYERS.tentacleRightLow.pivotY}`,
          duration: 3.1,
          delay: 0.25,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to("[data-octo='t-right-raised-wave']", {
          rotation: -6.2,
          svgOrigin: `${OCTO_RIG_LAYERS.tentacleRightRaised.pivotX} ${OCTO_RIG_LAYERS.tentacleRightRaised.pivotY}`,
          duration: 2.75,
          delay: 0.15,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        // 4) Cybernetic Tentacle LED Traveling Pulse Wave + Pauldron Amber Gem Shimmer
        gsap.to("[data-octo='arm-led']", {
          opacity: 0.95,
          scale: 1.22,
          transformOrigin: "50% 50%",
          duration: 0.55,
          stagger: { each: 0.1, from: "start", repeat: -1, yoyo: true, repeatDelay: 1.1 },
          ease: "sine.inOut",
        });

        gsap.to("[data-octo='pauldron-gem']", {
          opacity: 0.88,
          scale: 1.16,
          duration: 2.1,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      // 5) Cyber Eye Core Breathing Glow
      gsap.to("[data-octo='cyber-core-pulse']", {
        scale: 1.12,
        opacity: 0.95,
        svgOrigin: "851 750",
        duration: 1.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, svg);

    ambientCtxRef.current = ctx;

    // 6) Autonomous Natural Eye Blinking Scheduler (Randomized 2.6s - 5.4s + Double-Blink)
    let blinkCancelled = false;
    const scheduleNextBlink = () => {
      if (blinkCancelled || reducedMotionRef.current) return;
      const delay = 2.6 + Math.random() * 2.8;
      blinkTimerRef.current = gsap.delayedCall(delay, () => {
        if (blinkCancelled) return;
        if (isEffectivelyActive()) {
          triggerBlink();
          if (Math.random() < 0.22) {
            gsap.delayedCall(0.24, () => {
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

    // Pause on browser tab hidden
    const onVisibility = () => syncPauseState();
    document.addEventListener("visibilitychange", onVisibility);

    // Pause when scrolled out of viewport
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
      hopTlRef.current?.kill();
      greetTlRef.current?.kill();
      document.removeEventListener("visibilitychange", onVisibility);
      mq.removeEventListener?.("change", onReducedChange);
      io?.disconnect();
      ctx.revert();
      ambientCtxRef.current = null;
    };
  }, [isEffectivelyActive, svgRef, triggerBlink, variant]);

  // =========================================================================
  // 2. Sync External `paused` Prop Without Rebuilding Timelines
  // =========================================================================
  useEffect(() => {
    isPausedRef.current = paused;
    const shouldRun = isEffectivelyActive();
    setContextPaused(ambientCtxRef.current, !shouldRun);
    setContextPaused(poseCtxRef.current, !shouldRun);
  }, [paused, isEffectivelyActive]);

  // =========================================================================
  // 3. Pose Choreography State Machine (Idle / Thinking / Listening / Explaining / Happy / Caution)
  // =========================================================================
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    // Cleanly revert previous pose overrides before entering new pose
    poseCtxRef.current?.revert();

    const ctx = gsap.context(() => {
      // Reset all pose-specific VFX containers cleanly first
      gsap.set(
        [
          "[data-octo='vfx-thinking']",
          "[data-octo='vfx-listening']",
          "[data-octo='vfx-explaining']",
          "[data-octo='vfx-happy']",
          "[data-octo='vfx-caution']",
        ],
        { opacity: 0, scale: 0.88, transformOrigin: "50% 50%" }
      );

      // Baseline neutral pose transitions (smooth crossfade)
      const ease = "power2.out";
      const dur = reducedMotionRef.current ? 0.01 : 0.42;

      gsap.to("[data-octo='head-group']", {
        rotation: 0,
        x: 0,
        y: 0,
        scale: 1,
        duration: dur,
        ease,
      });
      gsap.to("[data-octo='lid-top']", { scaleY: 0.01, duration: 0.22, ease });
      gsap.to("[data-octo='lid-bot']", { scaleY: 0.01, duration: 0.22, ease });
      gsap.to("[data-octo='organic-pupil']", { x: 0, y: 0, duration: 0.3, ease });
      gsap.to("[data-octo='cyber-hud-ring']", { opacity: 0.3, scale: 1, duration: 0.3 });

      if (variant === "full") {
        gsap.to("[data-octo='t-right-raised']", { rotation: 0, x: 0, y: 0, duration: dur, ease });
        gsap.to("[data-octo='t-left-curl']", { rotation: 0, x: 0, y: 0, duration: dur, ease });
        gsap.to("[data-octo='t-left-outer']", { rotation: 0, duration: dur, ease });
        gsap.to("[data-octo='t-left-inner']", { rotation: 0, duration: dur, ease });
        gsap.to("[data-octo='t-right-low']", { rotation: 0, duration: dur, ease });
      }

      if (pose === "idle") {
        if (!reducedMotionRef.current) {
          gsap.to("[data-octo='head-group']", {
            rotation: 2.6,
            y: -6,
            duration: 3.4,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to("[data-octo='cyber-hud-ring']", {
            rotation: "+=360",
            duration: 18,
            repeat: -1,
            ease: "none",
          });
        }
        return;
      }

      if (pose === "thinking") {
        gsap.to("[data-octo='head-group']", {
          rotation: -6.5,
          y: -12,
          duration: dur,
          ease: "power2.out",
        });
        gsap.to("[data-octo='lid-top']", { scaleY: 0.34, duration: 0.25 });
        gsap.to("[data-octo='organic-pupil']", { x: 4, y: -3.5, duration: 0.35 });
        gsap.to("[data-octo='vfx-thinking']", { opacity: 1, scale: 1, duration: 0.35 });
        gsap.to("[data-octo='cyber-hud-ring']", { opacity: 0.95, scale: 1.08, duration: 0.3 });

        if (variant === "full") {
          gsap.to("[data-octo='t-right-raised']", { rotation: 8, duration: dur, ease });
          gsap.to("[data-octo='t-left-curl']", { rotation: 5, duration: dur, ease });
        }

        if (!reducedMotionRef.current) {
          gsap.to("[data-octo='head-group']", {
            rotation: -3.8,
            duration: 2.1,
            delay: dur,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to("[data-octo='cyber-hud-ring']", {
            rotation: "+=360",
            duration: 3.4,
            repeat: -1,
            ease: "none",
          });
          gsap.to("[data-octo='think-dot']", {
            y: -26,
            opacity: 1,
            scale: 1.22,
            transformOrigin: "50% 50%",
            duration: 0.85,
            stagger: { each: 0.24, repeat: -1, yoyo: true },
            ease: "sine.inOut",
          });
        }
        return;
      }

      if (pose === "listening") {
        gsap.to("[data-octo='head-group']", {
          rotation: 4.5,
          y: 8,
          scale: 1.032,
          duration: dur,
          ease: "back.out(1.6)",
        });
        gsap.to("[data-octo='vfx-listening']", { opacity: 1, scale: 1, duration: 0.28 });
        gsap.to("[data-octo='cyber-hud-ring']", { opacity: 0.9, scale: 1.12, duration: 0.28 });

        if (variant === "full") {
          gsap.to("[data-octo='t-right-raised']", { rotation: -9.5, duration: dur, ease });
          gsap.to("[data-octo='t-left-curl']", { rotation: -6, duration: dur, ease });
        }

        if (!reducedMotionRef.current) {
          // Attentive rhythmic pulse + acoustic sonar wave expansion
          gsap.to("[data-octo='head-group']", {
            y: 15,
            rotation: 6.2,
            duration: 0.9,
            delay: dur,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.fromTo(
            "[data-octo='sonar-arc']",
            { opacity: 0.9, scale: 0.82, svgOrigin: "960 754" },
            {
              opacity: 0,
              scale: 1.38,
              duration: 1.25,
              stagger: { each: 0.38, repeat: -1 },
              ease: "power1.out",
            }
          );
          gsap.to("[data-octo='cyber-hud-ring']", {
            scale: 1.22,
            duration: 0.55,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        }
        return;
      }

      if (pose === "explaining") {
        gsap.to("[data-octo='vfx-explaining']", { opacity: 1, scale: 1, duration: 0.3 });
        gsap.to("[data-octo='cyber-hud-ring']", { opacity: 0.85, scale: 1.04, duration: 0.28 });

        if (variant === "full") {
          gsap.to("[data-octo='t-right-raised']", {
            rotation: -11,
            duration: 0.32,
            ease: "power2.out",
          });
        }

        if (!reducedMotionRef.current) {
          // Executive conversational head cadence
          const headTalk = gsap.timeline({ repeat: -1, repeatDelay: 0.25 });
          headTalk
            .to("[data-octo='head-group']", { rotation: 4.5, y: 8, duration: 0.38, ease: "sine.inOut" })
            .to("[data-octo='head-group']", { rotation: -3.2, y: -6, duration: 0.44, ease: "sine.inOut" })
            .to("[data-octo='head-group']", { rotation: 2.2, y: 4, duration: 0.34, ease: "sine.inOut" })
            .to("[data-octo='head-group']", { rotation: 0, y: 0, duration: 0.4, ease: "sine.inOut" });

          if (variant === "full") {
            // Raised cyber arm gestures smoothly like presenting key metrics
            const armTalk = gsap.timeline({ repeat: -1, repeatDelay: 0.2 });
            armTalk
              .to("[data-octo='t-right-raised']", { rotation: -14, duration: 0.45, ease: "power1.inOut" })
              .to("[data-octo='t-right-raised']", { rotation: -3, duration: 0.5, ease: "power1.inOut" })
              .to("[data-octo='t-right-raised']", { rotation: -12, duration: 0.4, ease: "power1.inOut" })
              .to("[data-octo='t-right-raised']", { rotation: -5, duration: 0.45, ease: "power1.inOut" });

            gsap.to("[data-octo='t-left-curl']", {
              rotation: -7.5,
              duration: 0.85,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            });
          }

          gsap.to("[data-octo='explain-bar']", {
            scaleY: 1.55,
            opacity: 0.95,
            transformOrigin: "50% 100%",
            duration: 0.42,
            stagger: { each: 0.12, repeat: -1, yoyo: true },
            ease: "sine.inOut",
          });
        }
        return;
      }

      if (pose === "happy") {
        // Warm smiling eye squint + glowing celebration VFX + joyful bouncing cadence!
        gsap.to("[data-octo='lid-bot']", { scaleY: 0.42, duration: 0.24, ease: "back.out(2)" });
        gsap.to("[data-octo='vfx-happy']", { opacity: 1, scale: 1, duration: 0.3 });
        gsap.to("[data-octo='cyber-hud-ring']", { opacity: 0.92, scale: 1.1, duration: 0.28 });

        if (!reducedMotionRef.current) {
          // Initial celebration hop!
          triggerHop();

          // Cheerful swaying head & waving cyber arm
          gsap.to("[data-octo='head-group']", {
            rotation: 5.2,
            y: -14,
            duration: 0.55,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });

          if (variant === "full") {
            gsap.fromTo(
              "[data-octo='t-right-raised']",
              { rotation: -15 },
              {
                rotation: 5,
                duration: 0.44,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              }
            );
            gsap.fromTo(
              "[data-octo='t-left-curl']",
              { rotation: -10 },
              {
                rotation: 7,
                duration: 0.52,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              }
            );
          }

          gsap.fromTo(
            "[data-octo='happy-spark']",
            { opacity: 0, y: 18, scale: 0.5, transformOrigin: "50% 50%" },
            {
              opacity: 1,
              y: -38,
              scale: 1.18,
              transformOrigin: "50% 50%",
              duration: 1.15,
              stagger: { each: 0.22, repeat: -1 },
              ease: "power1.out",
            }
          );
        }
        return;
      }

      if (pose === "caution") {
        gsap.to("[data-octo='head-group']", {
          rotation: -3.2,
          y: 4,
          duration: dur,
          ease: "power2.out",
        });
        gsap.to("[data-octo='lid-top']", { scaleY: 0.24, duration: 0.25 });
        gsap.to("[data-octo='vfx-caution']", { opacity: 1, scale: 1, duration: 0.3 });
        gsap.to("[data-octo='cyber-hud-ring']", { opacity: 0.95, scale: 1.06, duration: 0.25 });

        if (variant === "full") {
          gsap.to("[data-octo='t-right-raised']", { rotation: -12, duration: 0.35, ease: "back.out(1.6)" });
          gsap.to("[data-octo='t-left-curl']", { rotation: 6, duration: 0.35, ease });
        }

        if (!reducedMotionRef.current) {
          gsap.to("[data-octo='caution-ring']", {
            scale: 1.32,
            opacity: 0,
            svgOrigin: "851 750",
            duration: 1.4,
            repeat: -1,
            ease: "power2.out",
          });
        }
      }
    }, svg);

    poseCtxRef.current = ctx;

    // Respect pause immediately if currently paused
    if (!isEffectivelyActive()) {
      setContextPaused(ctx, true);
    }

    return () => {
      ctx.revert();
      poseCtxRef.current = null;
    };
  }, [isEffectivelyActive, pose, svgRef, triggerHop, variant]);

  // =========================================================================
  // 4. Desktop Fine-Pointer Smooth Gaze Tracking (`gsap.quickTo` — 0 re-renders)
  // =========================================================================
  useEffect(() => {
    if (!trackCursor) return;
    const svg = svgRef.current;
    if (!svg) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return;

    const headGaze = svg.querySelector<SVGGElement>("[data-octo='head-gaze']");
    const cyberIris = svg.querySelector<SVGGElement>("[data-octo='cyber-iris-gaze']");
    const organicPupil = svg.querySelector<SVGGElement>("[data-octo='organic-pupil-gaze']");
    if (!headGaze) return;

    const headX = gsap.quickTo(headGaze, "x", { duration: 0.45, ease: "power3.out" });
    const headY = gsap.quickTo(headGaze, "y", { duration: 0.45, ease: "power3.out" });
    const headRot = gsap.quickTo(headGaze, "rotation", { duration: 0.5, ease: "power3.out" });
    const irisX = cyberIris
      ? gsap.quickTo(cyberIris, "x", { duration: 0.28, ease: "power2.out" })
      : null;
    const irisY = cyberIris
      ? gsap.quickTo(cyberIris, "y", { duration: 0.28, ease: "power2.out" })
      : null;
    const orgX = organicPupil
      ? gsap.quickTo(organicPupil, "x", { duration: 0.3, ease: "power2.out" })
      : null;
    const orgY = organicPupil
      ? gsap.quickTo(organicPupil, "y", { duration: 0.3, ease: "power2.out" })
      : null;

    let pendingFrame = 0;
    let lastClientX = 0;
    let lastClientY = 0;

    const updateGaze = () => {
      pendingFrame = 0;
      if (!isEffectivelyActive() || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.38;
      const nx = Math.max(-1, Math.min(1, (lastClientX - cx) / 360));
      const ny = Math.max(-1, Math.min(1, (lastClientY - cy) / 360));

      headX(nx * 14);
      headY(ny * 10);
      headRot(nx * 3.8);
      irisX?.(nx * 7.5);
      irisY?.(ny * 6.5);
      orgX?.(nx * 4.5);
      orgY?.(ny * 3.5);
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
      headX(0);
      headY(0);
      headRot(0);
      irisX?.(0);
      irisY?.(0);
      orgX?.(0);
      orgY?.(0);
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

    const core = svg.querySelector<SVGGElement>("[data-octo='cyber-core']");
    if (!core) return;
    const setScale = gsap.quickTo(core, "scale", { duration: 0.08, ease: "power1.out" });

    let rafId = 0;
    const tick = () => {
      if (isEffectivelyActive()) {
        const lvl = Math.max(0, Math.min(1, audioLevelRef.current ?? 0));
        setScale(1 + lvl * 0.28);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      gsap.to(core, { scale: 1, duration: 0.2 });
    };
  }, [audioLevelRef, isEffectivelyActive, pose, svgRef]);

  return {
    triggerHop,
    triggerBlink,
    triggerGreet,
  };
}
