"use client";

import { useEffect } from "react";
import { initPwaInstallListeners } from "@/lib/pwa/install-store";

export function PwaRegistrar() {
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    initPwaInstallListeners();

    if (!("serviceWorker" in navigator)) {
      return;
    }

    let isMounted = true;

    const registerServiceWorker = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });

        if (isMounted) {
          void registration.update().catch(() => {
            // Ignore background update errors when offline
          });
        }
      } catch {
        // Gracefully degrade if service worker registration is blocked
      }
    };

    void registerServiceWorker();

    return () => {
      isMounted = false;
    };
  }, []);

  return null;
}
