import crypto from "crypto";
import { NextResponse } from "next/server";
import { getAuthenticatedSessionUser, isValidUuid } from "@/lib/neon/rls";
import { getOnboardingState } from "@/lib/neon/user-sync";
import {
  countRecentUserChatMessages,
  createSessionAndPersistFirstTurn,
  deriveChatSessionTitle,
  getChatSessionById,
  getRecentFallbackHistory,
  persistChatTurn,
  type ChatSessionRecord,
} from "@/lib/neon/chat-store";
import { deriveDashboardData } from "@/lib/dashboard/derive-dashboard";
import {
  buildContextDeltaMessage,
  buildCopilotContextDigest,
} from "@/lib/copilot/context-digest";
import { streamCopilotFromEngine } from "@/lib/copilot/interactions-bridge";
import {
  acquireSessionStreamLock,
  releaseSessionStreamLock,
} from "@/lib/copilot/stream-guard";
import type { ChatInputMode } from "@/lib/copilot/types";

export const maxDuration = 60;

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

const INTERACTION_TTL_MS = 6 * 24 * 60 * 60 * 1000; // 6-day conservative Interactions API chain TTL
const STREAM_TIMEOUT_MS = 55_000; // Stay cleanly below Vercel's maxDuration=60 so timeout SSE & lock cleanup always settle
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

// Lightweight per-user sliding-window guard to prevent accidental quota burn
const userRateBuckets = new Map<string, number[]>();

function checkUserRateLimit(userId: string): number | null {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (userRateBuckets.get(userId) ?? []).filter((ts) => ts > cutoff);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    const retryMs = Math.max(1000, timestamps[0] + RATE_LIMIT_WINDOW_MS - now);
    userRateBuckets.set(userId, timestamps);
    return Math.ceil(retryMs / 1000);
  }
  timestamps.push(now);
  userRateBuckets.set(userId, timestamps);
  if (userRateBuckets.size > 500) {
    for (const [key, list] of userRateBuckets.entries()) {
      if (list.every((ts) => ts <= cutoff)) {
        userRateBuckets.delete(key);
      }
    }
  }
  return null;
}

function formatSseFrame(eventName: string, payload: unknown): Uint8Array {
  const encoder = new TextEncoder();
  return encoder.encode(
    `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`
  );
}

/**
 * POST /api/dashboard/chat/stream
 * Streams a strictly business-grounded Copilot Agent response using Google's
 * Interactions API (default `gemini-3.5-flash` with stateful `previous_interaction_id`
 * and automatic DB fallback recovery), then atomically persists both Chat Messages
 * and updated Chat Session metadata under Neon RLS.
 */
export async function POST(request: Request) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const retryAfterSec = checkUserRateLimit(sessionUser.id);
  if (retryAfterSec !== null) {
    return NextResponse.json(
      { error: "Too many requests in a short time. Please try again shortly." },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(retryAfterSec),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 422, headers: NO_STORE_HEADERS }
    );
  }

  const input = body as Record<string, unknown>;
  const rawMessage = typeof input.message === "string" ? input.message.trim() : "";
  if (!rawMessage || rawMessage.length > 4000) {
    return NextResponse.json(
      { error: "Message must be between 1 and 4,000 characters." },
      { status: 422, headers: NO_STORE_HEADERS }
    );
  }

  const inputMode: ChatInputMode = input.inputMode === "voice" ? "voice" : "text";

  const requestedWorkspaceId =
    typeof input.workspaceId === "string" && input.workspaceId.trim()
      ? input.workspaceId.trim()
      : null;
  if (requestedWorkspaceId && !isValidUuid(requestedWorkspaceId)) {
    return NextResponse.json(
      { error: "Invalid workspaceId." },
      { status: 422, headers: NO_STORE_HEADERS }
    );
  }

  const requestedSessionId =
    typeof input.sessionId === "string" && input.sessionId.trim()
      ? input.sessionId.trim()
      : null;
  if (requestedSessionId && !isValidUuid(requestedSessionId)) {
    return NextResponse.json(
      { error: "Chat session not found." },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  // Phase 1 (Short RLS Read): Verify Workspace, compile fresh Context Digest, validate Session
  let state;
  try {
    state = await getOnboardingState(sessionUser);
  } catch (error) {
    console.error("[chat/stream] failed loading workspace state", error);
    return NextResponse.json(
      { error: "Failed to load your business context." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }

  if (!state.workspace) {
    return NextResponse.json(
      { error: "Business workspace not found. Complete onboarding first." },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  if (requestedWorkspaceId && requestedWorkspaceId !== state.workspace.id) {
    return NextResponse.json(
      { error: "Workspace not found." },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const persistedRecentTurns = await countRecentUserChatMessages(sessionUser.id, 60);
    if (persistedRecentTurns >= RATE_LIMIT_MAX_REQUESTS) {
      return NextResponse.json(
        { error: "Too many requests in a short time. Please try again shortly." },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            "Retry-After": "30",
          },
        }
      );
    }
  } catch (rateErr) {
    console.warn("[chat/stream] DB rate check warning", {
      code: (rateErr as { code?: string } | null)?.code,
    });
  }

  const workspace = state.workspace;
  const derived = deriveDashboardData({
    profile: state.profile,
    workspace,
    dataSources: state.dataSources,
    latestJob: state.latestJob,
  });

  const { digest, contextVersionHash, dashboardSync } = buildCopilotContextDigest({
    derived,
    workspace,
    dataSources: state.dataSources,
    latestJob: state.latestJob,
    enrichedAnalysis: state.latestJob?.resultPayload ?? workspace.aiAnalysis ?? null,
  });

  let existingSession: ChatSessionRecord | null = null;
  let previousInteractionId: string | null = null;
  let fallbackHistory: Array<{ role: "user" | "assistant"; content: string }> = [];
  let contextDelta: string | null = null;

  if (requestedSessionId) {
    try {
      existingSession = await getChatSessionById(sessionUser.id, requestedSessionId);
    } catch (error) {
      console.error("[chat/stream] failed loading chat session", error);
      return NextResponse.json(
        { error: "Failed to open conversation session." },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    // Strict anti-IDOR & workspace scoping check
    if (!existingSession || existingSession.workspaceId !== workspace.id) {
      return NextResponse.json(
        { error: "Chat session not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    // Detect ANY mid-session dashboard update (new/deleted docs, KPI overrides,
    // onboarding edits, or completed AI re-analysis)
    const contextChanged = Boolean(
      existingSession.contextVersionHash &&
        existingSession.contextVersionHash !== contextVersionHash
    );

    const lastAtMs = existingSession.lastInteractionAt
      ? Date.parse(existingSession.lastInteractionAt)
      : NaN;
    const chainStillFresh =
      Boolean(existingSession.lastInteractionId) &&
      Number.isFinite(lastAtMs) &&
      Date.now() - lastAtMs < INTERACTION_TTL_MS;

    // Only reuse Interactions API server-side chain when the dashboard snapshot
    // has NOT changed. When the dashboard was updated, force a brand-new chain
    // initialized with the 100% fresh <WORKSPACE_CONTEXT_DIGEST> + DB history
    // so stale figures from Turn 1 can NEVER leak into new replies.
    if (chainStillFresh && !contextChanged) {
      previousInteractionId = existingSession.lastInteractionId;
    }

    // Always fetch bounded recent messages so refreshed/expired chains keep full continuity
    if (existingSession.messageCount > 0) {
      fallbackHistory = await getRecentFallbackHistory(
        sessionUser.id,
        existingSession.id,
        10
      );
    }

    if (contextChanged) {
      contextDelta = buildContextDeltaMessage(derived, digest);
    }
  }

  const traceSessionId = existingSession?.id ?? crypto.randomUUID();
  const autoTitle = deriveChatSessionTitle(rawMessage);
  const streamLockKey = `${sessionUser.id}:${existingSession?.id ?? `new:${workspace.id}`}`;
  if (!acquireSessionStreamLock(streamLockKey)) {
    return NextResponse.json(
      {
        error:
          "This conversation is still processing the previous response. Please wait until it finishes before sending another message.",
      },
      { status: 409, headers: NO_STORE_HEADERS }
    );
  }

  let lockReleased = false;
  const releaseLockOnce = () => {
    if (!lockReleased) {
      lockReleased = true;
      releaseSessionStreamLock(streamLockKey);
    }
  };

  // Phase 2 (External Interactions API Stream — ZERO DB transaction held open!)
  // Phase 3 (Short Atomic RLS Write before `done` event)
  const stream = new ReadableStream<Uint8Array>({
    cancel() {
      releaseLockOnce();
    },
    async start(controller) {
      const abortController = new AbortController();
      const timeoutHandle = setTimeout(() => {
        abortController.abort();
      }, STREAM_TIMEOUT_MS);

      const onClientAbort = () => abortController.abort();
      request.signal.addEventListener("abort", onClientAbort, { once: true });

      let emittedTerminal = false;

      try {
        // Immediately signal server-verified thinking pose so mascot responds on frame 1
        controller.enqueue(
          formatSseFrame("status", {
            message: `Agent is analyzing ${derived.businessName}'s context...`,
            mascotPose: "thinking",
          })
        );

        for await (const ev of streamCopilotFromEngine(
          {
            userId: sessionUser.id,
            workspaceId: workspace.id,
            sessionId: traceSessionId,
            message: rawMessage,
            inputMode,
            previousInteractionId,
            contextDelta,
            workspaceDigest: digest,
            fallbackHistory,
          },
          abortController.signal
        )) {
          if (abortController.signal.aborted) break;

          if (ev.event === "status") {
            controller.enqueue(
              formatSseFrame("status", {
                message: ev.data.message,
                mascotPose: ev.data.mascot_pose ?? "thinking",
              })
            );
          } else if (ev.event === "text_delta") {
            controller.enqueue(formatSseFrame("text_delta", ev.data));
          } else if (ev.event === "done") {
            const doneData = ev.data;
            const structuredBlocks = {
              followUps: doneData.follow_ups ?? [],
              scenarios: doneData.scenarios ?? [],
              toolsUsed: doneData.tools_used ?? [],
              contextUpdated: Boolean(contextDelta),
              recoveredChain: Boolean(doneData.recovered_chain),
            };

            const persisted = existingSession
              ? await persistChatTurn({
                  userId: sessionUser.id,
                  workspaceId: workspace.id,
                  sessionId: existingSession.id,
                  userContent: rawMessage,
                  inputMode,
                  assistantContent: doneData.content,
                  structuredBlocks,
                  interactionId: doneData.interaction_id,
                  modelUsed: doneData.model_used,
                  tokenUsage: doneData.token_usage,
                  contextVersionHash,
                  autoTitleIfDefault: autoTitle,
                })
              : await createSessionAndPersistFirstTurn({
                  userId: sessionUser.id,
                  workspaceId: workspace.id,
                  title: autoTitle,
                  userContent: rawMessage,
                  inputMode,
                  assistantContent: doneData.content,
                  structuredBlocks,
                  interactionId: doneData.interaction_id,
                  modelUsed: doneData.model_used,
                  tokenUsage: doneData.token_usage,
                  contextVersionHash,
                });

            emittedTerminal = true;
            controller.enqueue(
              formatSseFrame("done", {
                session: persisted.session,
                userMessage: persisted.userMessage,
                assistantMessage: persisted.assistantMessage,
                modelUsed: doneData.model_used,
                contextUpdated: Boolean(contextDelta),
                recoveredChain: Boolean(doneData.recovered_chain),
                dashboardSync,
                mascotPose: doneData.mascot_pose ?? "happy",
              })
            );
          } else if (ev.event === "error") {
            emittedTerminal = true;
            controller.enqueue(
              formatSseFrame("error", {
                ...ev.data,
                mascotPose: ev.data.mascot_pose ?? "caution",
              })
            );
          }
        }

        if (!emittedTerminal && !request.signal.aborted) {
          controller.enqueue(
            formatSseFrame("error", {
              code: abortController.signal.aborted ? "AI_TIMEOUT" : "INCOMPLETE_STREAM",
              message: abortController.signal.aborted
                ? "The analysis request timed out. Try asking a shorter question."
                : "The AI response stopped before completing. Please try sending again.",
              status: abortController.signal.aborted ? 504 : 502,
            })
          );
        }
      } catch (error) {
        if (!request.signal.aborted) {
          const isTimeout =
            abortController.signal.aborted ||
            (error instanceof Error &&
              (error.name === "AbortError" || error.name === "TimeoutError"));
          const errCode =
            typeof (error as { code?: unknown } | null)?.code === "string"
              ? (error as { code: string }).code
              : undefined;
          console.error("[chat/stream] streaming/persistence error", {
            code: errCode,
            name: error instanceof Error ? error.name : "unknown",
            message: error instanceof Error ? error.message : String(error),
          });
          controller.enqueue(
            formatSseFrame("error", {
              code: isTimeout ? "AI_TIMEOUT" : "INTERNAL_CHAT_ERROR",
              message: isTimeout
                ? "The analysis request timed out. Try asking a shorter question."
                : "An error occurred while saving or processing the conversation.",
              status: isTimeout ? 504 : 500,
              mascotPose: "caution",
            })
          );
        }
      } finally {
        releaseLockOnce();
        clearTimeout(timeoutHandle);
        request.signal.removeEventListener("abort", onClientAbort);
        try {
          controller.close();
        } catch {
          // Stream already closed
        }
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      ...NO_STORE_HEADERS,
      "Content-Type": "text/event-stream; charset=utf-8",
      "X-Accel-Buffering": "no",
    },
  });
}
