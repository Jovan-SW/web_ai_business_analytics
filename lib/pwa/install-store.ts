"use client";

import { useSyncExternalStore } from "react";

export type InstallPlatform =
  | "ios"
  | "macos-safari"
  | "android"
  | "firefox"
  | "chromium-desktop"
  | "other";

export type InstallOutcome =
  | "accepted"
  | "dismissed"
  | "already-installed"
  | "manual-guide"
  | "aborted";

interface PromptChoiceResult {
  outcome: "accepted" | "dismissed";
  platform?: string;
}

interface BeforeInstallPromptEvent extends Event {
  readonly platforms?: string[];
  readonly userChoice?: Promise<PromptChoiceResult>;
  prompt: () => Promise<PromptChoiceResult | void>;
}

export interface PwaInstallSnapshot {
  canNativeInstall: boolean;
  isInstalled: boolean;
  isPrompting: boolean;
  platform: InstallPlatform;
}

interface PwaGlobalBridge {
  initialized: boolean;
  deferredPrompt: BeforeInstallPromptEvent | null;
  snapshot: PwaInstallSnapshot;
  listeners: Set<() => void>;
}

declare global {
  interface Window {
    __jovixPwaBridge?: PwaGlobalBridge;
  }
}

const SERVER_SNAPSHOT: PwaInstallSnapshot = {
  canNativeInstall: false,
  isInstalled: false,
  isPrompting: false,
  platform: "other",
};

const PROMPT_NO_BLUR_TIMEOUT_MS = 3500;
const PROMPT_HARD_TIMEOUT_MS = 6500;
const PROMPT_FOCUS_RETURN_GRACE_MS = 600;

function detectPlatform(): InstallPlatform {
  if (typeof navigator === "undefined") {
    return "other";
  }

  const ua = navigator.userAgent;
  const isTouchMac =
    navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;

  if (/iPad|iPhone|iPod/i.test(ua) || isTouchMac) {
    return "ios";
  }

  if (/Android/i.test(ua)) {
    return "android";
  }

  if (/Firefox|FxiOS/i.test(ua)) {
    return "firefox";
  }

  const isSafari =
    /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|Brave|CriOS/i.test(ua);
  if (isSafari && /Macintosh|Mac OS X/i.test(ua)) {
    return "macos-safari";
  }

  if (/Chrome|Chromium|Edg|OPR|Brave/i.test(ua)) {
    return "chromium-desktop";
  }

  return "other";
}

function detectStandalone(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const mediaStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: minimal-ui)").matches;

  const iosStandalone = Boolean(
    (navigator as Navigator & { standalone?: boolean }).standalone
  );

  const androidReferrer =
    typeof document !== "undefined" &&
    document.referrer.startsWith("android-app://");

  return mediaStandalone || iosStandalone || androidReferrer;
}

function getBridge(): PwaGlobalBridge | null {
  if (typeof window === "undefined") {
    return null;
  }

  if (!window.__jovixPwaBridge) {
    window.__jovixPwaBridge = {
      initialized: false,
      deferredPrompt: null,
      snapshot: SERVER_SNAPSHOT,
      listeners: new Set<() => void>(),
    };
  }

  return window.__jovixPwaBridge;
}

function emitChange(bridge: PwaGlobalBridge) {
  for (const listener of bridge.listeners) {
    listener();
  }
}

function updateSnapshot(partial: Partial<PwaInstallSnapshot>) {
  const bridge = getBridge();
  if (!bridge) {
    return;
  }

  const next: PwaInstallSnapshot = { ...bridge.snapshot, ...partial };
  if (
    next.canNativeInstall === bridge.snapshot.canNativeInstall &&
    next.isInstalled === bridge.snapshot.isInstalled &&
    next.isPrompting === bridge.snapshot.isPrompting &&
    next.platform === bridge.snapshot.platform
  ) {
    return;
  }

  bridge.snapshot = next;
  emitChange(bridge);
}

function extractChoiceOutcome(
  result: unknown
): "accepted" | "dismissed" | null {
  if (
    typeof result === "object" &&
    result !== null &&
    "outcome" in result
  ) {
    const outcome = (result as { outcome?: unknown }).outcome;
    if (outcome === "accepted" || outcome === "dismissed") {
      return outcome;
    }
  }
  return null;
}

export function initPwaInstallListeners() {
  const bridge = getBridge();
  if (!bridge || bridge.initialized) {
    return;
  }

  bridge.initialized = true;
  bridge.snapshot = {
    canNativeInstall: bridge.deferredPrompt !== null,
    isInstalled: detectStandalone(),
    isPrompting: false,
    platform: detectPlatform(),
  };

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    bridge.deferredPrompt = event as BeforeInstallPromptEvent;
    updateSnapshot({
      canNativeInstall: true,
      isInstalled: detectStandalone(),
      isPrompting: false,
    });
  });

  window.addEventListener("appinstalled", () => {
    bridge.deferredPrompt = null;
    updateSnapshot({
      canNativeInstall: false,
      isInstalled: true,
      isPrompting: false,
    });
  });

  const displayModeQuery = window.matchMedia("(display-mode: standalone)");
  const onDisplayModeChange = (event: MediaQueryListEvent) => {
    if (event.matches) {
      bridge.deferredPrompt = null;
      updateSnapshot({
        canNativeInstall: false,
        isInstalled: true,
        isPrompting: false,
      });
    }
  };

  if (typeof displayModeQuery.addEventListener === "function") {
    displayModeQuery.addEventListener("change", onDisplayModeChange);
  }
}

export function triggerPwaInstall(): Promise<InstallOutcome> {
  initPwaInstallListeners();

  const bridge = getBridge();
  if (!bridge) {
    return Promise.resolve("manual-guide");
  }

  if (bridge.snapshot.isInstalled || detectStandalone()) {
    updateSnapshot({
      isInstalled: true,
      canNativeInstall: false,
      isPrompting: false,
    });
    return Promise.resolve("already-installed");
  }

  const promptEvent = bridge.deferredPrompt;
  if (!promptEvent) {
    return Promise.resolve("manual-guide");
  }

  // Consume one-shot event and invoke prompt() synchronously BEFORE mutating React state
  // so Chromium's transient user activation stays intact.
  bridge.deferredPrompt = null;

  let promptPromise: Promise<PromptChoiceResult | void>;
  try {
    promptPromise = Promise.resolve(promptEvent.prompt());
  } catch {
    updateSnapshot({
      canNativeInstall: bridge.deferredPrompt !== null,
      isPrompting: false,
    });
    return Promise.resolve("manual-guide");
  }

  updateSnapshot({ canNativeInstall: false, isPrompting: true });

  return new Promise<InstallOutcome>((resolve) => {
    let settled = false;
    let sawWindowBlur = false;
    let noBlurTimer: number | null = null;
    let hardTimer: number | null = null;
    let focusGraceTimer: number | null = null;

    const cleanup = () => {
      if (noBlurTimer !== null) {
        window.clearTimeout(noBlurTimer);
        noBlurTimer = null;
      }
      if (hardTimer !== null) {
        window.clearTimeout(hardTimer);
        hardTimer = null;
      }
      if (focusGraceTimer !== null) {
        window.clearTimeout(focusGraceTimer);
        focusGraceTimer = null;
      }
      window.removeEventListener("blur", onWindowBlur);
      window.removeEventListener("focus", onWindowFocus);
      window.removeEventListener("appinstalled", onAppInstalled);
    };

    const finish = (outcome: InstallOutcome) => {
      if (settled) return;
      settled = true;
      cleanup();

      if (outcome === "accepted") {
        updateSnapshot({
          canNativeInstall: false,
          isInstalled: true,
          isPrompting: false,
        });
      } else {
        updateSnapshot({
          canNativeInstall: bridge.deferredPrompt !== null,
          isInstalled: detectStandalone() || bridge.snapshot.isInstalled,
          isPrompting: false,
        });
      }

      resolve(outcome);
    };

    const handleChoice = (result: unknown) => {
      const choice = extractChoiceOutcome(result);
      if (choice === "accepted") {
        if (!settled) {
          finish("accepted");
        } else {
          // Late resolution after timeout: still reflect installed state cleanly
          updateSnapshot({
            canNativeInstall: false,
            isInstalled: true,
            isPrompting: false,
          });
        }
      } else if (choice === "dismissed" && !settled) {
        finish("dismissed");
      }
    };

    const onAppInstalled = () => {
      finish("accepted");
    };

    const onWindowBlur = () => {
      sawWindowBlur = true;
      if (noBlurTimer !== null) {
        window.clearTimeout(noBlurTimer);
        noBlurTimer = null;
      }
    };

    const onWindowFocus = () => {
      if (!sawWindowBlur || settled) return;
      if (focusGraceTimer !== null) {
        window.clearTimeout(focusGraceTimer);
      }
      // Give Chromium a brief grace period to resolve userChoice / appinstalled after focus returns
      focusGraceTimer = window.setTimeout(() => {
        if (!settled) {
          finish(detectStandalone() ? "accepted" : "dismissed");
        }
      }, PROMPT_FOCUS_RETURN_GRACE_MS);
    };

    window.addEventListener("blur", onWindowBlur);
    window.addEventListener("focus", onWindowFocus);
    window.addEventListener("appinstalled", onAppInstalled);

    promptPromise.then(
      (result) => {
        handleChoice(result);
      },
      () => {
        if (!settled) {
          finish("manual-guide");
        }
      }
    );

    if (promptEvent.userChoice) {
      Promise.resolve(promptEvent.userChoice).then(
        (result) => {
          handleChoice(result);
        },
        () => {
          if (!settled) {
            finish("manual-guide");
          }
        }
      );
    }

    // If the browser never shifted focus to a native dialog (silently suppressed/dropped),
    // release the button promptly and show manual install instructions.
    noBlurTimer = window.setTimeout(() => {
      if (!settled && !sawWindowBlur) {
        finish("manual-guide");
      }
    }, PROMPT_NO_BLUR_TIMEOUT_MS);

    // Absolute safety ceiling so the button can never remain stuck loading.
    hardTimer = window.setTimeout(() => {
      if (!settled) {
        finish(sawWindowBlur ? "aborted" : "manual-guide");
      }
    }, PROMPT_HARD_TIMEOUT_MS);
  });
}

function subscribe(listener: () => void) {
  initPwaInstallListeners();
  const bridge = getBridge();
  if (!bridge) {
    return () => {};
  }
  bridge.listeners.add(listener);
  return () => {
    bridge.listeners.delete(listener);
  };
}

function getClientSnapshot(): PwaInstallSnapshot {
  initPwaInstallListeners();
  return getBridge()?.snapshot ?? SERVER_SNAPSHOT;
}

function getServerSnapshot(): PwaInstallSnapshot {
  return SERVER_SNAPSHOT;
}

export function usePwaInstall() {
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  return {
    ...state,
    promptInstall: triggerPwaInstall,
  };
}
