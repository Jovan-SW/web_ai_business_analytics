const SYNC_CHANNEL_NAME = "jovix_workspace_sync";
const STORAGE_MUTATION_KEY = "jovix_workspace_mutated_at";

export interface WorkspaceMutationSignal {
  type: "workspace-mutated";
  ts: number;
}

export function readLastWorkspaceMutationTs(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_MUTATION_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

/**
 * Broadcasts a client-side workspace mutation signal (zero PII/secrets) so any
 * mounted or BFCache-restored Dashboard/Onboarding view immediately re-fetches
 * fresh RLS-verified server state without waiting for stale Router Cache expiry.
 */
export function notifyWorkspaceMutated(): number {
  const ts = Date.now();
  if (typeof window === "undefined") return ts;

  try {
    window.sessionStorage.setItem(STORAGE_MUTATION_KEY, String(ts));
  } catch {
    // Ignore storage quota / private mode restrictions
  }

  if ("BroadcastChannel" in window) {
    try {
      const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      const msg: WorkspaceMutationSignal = { type: "workspace-mutated", ts };
      channel.postMessage(msg);
      channel.close();
    } catch {
      // Ignore BroadcastChannel unavailability
    }
  }

  return ts;
}

/**
 * Subscribes to cross-tab mutations, BFCache back-forward restores, and tab focus
 * after a recorded mutation so active views stay synchronized in real time.
 */
export function subscribeWorkspaceMutations(
  getLastSyncedTs: () => number,
  onStaleDetected: () => void
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  let channel: BroadcastChannel | null = null;
  if ("BroadcastChannel" in window) {
    try {
      channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.onmessage = (event: MessageEvent<WorkspaceMutationSignal>) => {
        if (event.data?.type === "workspace-mutated") {
          onStaleDetected();
        }
      };
    } catch {
      channel = null;
    }
  }

  const checkIfMutatedSinceLastSync = () => {
    const mutatedAt = readLastWorkspaceMutationTs();
    if (mutatedAt > getLastSyncedTs()) {
      onStaleDetected();
    }
  };

  const onPageShow = (event: PageTransitionEvent) => {
    if (event.persisted) {
      onStaleDetected();
      return;
    }
    checkIfMutatedSinceLastSync();
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === "visible") {
      checkIfMutatedSinceLastSync();
    }
  };

  window.addEventListener("pageshow", onPageShow);
  window.addEventListener("focus", checkIfMutatedSinceLastSync);
  document.addEventListener("visibilitychange", onVisibilityChange);

  return () => {
    if (channel) {
      try {
        channel.close();
      } catch {
        // Ignore close errors
      }
    }
    window.removeEventListener("pageshow", onPageShow);
    window.removeEventListener("focus", checkIfMutatedSinceLastSync);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}
