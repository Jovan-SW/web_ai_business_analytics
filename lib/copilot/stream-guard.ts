/**
 * Per-instance guard that allows at most ONE in-flight Copilot stream per chat
 * session, so double-submits cannot fork the Interaction Chain or race two
 * persisted turns. Locks auto-expire as a safety net if a stream never settles.
 */
const LOCK_TTL_MS = 120_000;
const activeStreamLocks = new Map<string, number>();

export function acquireSessionStreamLock(key: string): boolean {
  const now = Date.now();
  const heldUntil = activeStreamLocks.get(key);
  if (heldUntil !== undefined && heldUntil > now) {
    return false;
  }
  activeStreamLocks.set(key, now + LOCK_TTL_MS);
  if (activeStreamLocks.size > 1000) {
    for (const [k, until] of activeStreamLocks.entries()) {
      if (until <= now) activeStreamLocks.delete(k);
    }
  }
  return true;
}

export function releaseSessionStreamLock(key: string): void {
  activeStreamLocks.delete(key);
}
