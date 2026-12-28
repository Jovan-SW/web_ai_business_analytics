import { after, NextResponse } from "next/server";
import { getAuthenticatedSessionUser, isValidUuid } from "@/lib/neon/rls";
import {
  deleteChatSession,
  getChatSessionWithMessages,
  updateChatSession,
} from "@/lib/neon/chat-store";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

interface RouteContext {
  params: Promise<{ sessionId: string }>;
}

/**
 * GET /api/dashboard/chat/sessions/[sessionId]
 * Returns a strictly RLS-isolated Chat Session and its ordered Chat Messages.
 * Returns 404 for both nonexistent and foreign-owned IDs (anti-enumeration).
 */
export async function GET(_request: Request, context: RouteContext) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const { sessionId } = await context.params;
  if (!isValidUuid(sessionId)) {
    return NextResponse.json(
      { error: "Chat session not found." },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const result = await getChatSessionWithMessages(sessionUser.id, sessionId, 120);
    if (!result) {
      return NextResponse.json(
        { error: "Chat session not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        session: {
          id: result.session.id,
          workspaceId: result.session.workspaceId,
          title: result.session.title,
          pinned: result.session.pinned,
          modelUsed: result.session.modelUsed,
          messageCount: result.session.messageCount,
          createdAt: result.session.createdAt,
          updatedAt: result.session.updatedAt,
        },
        messages: result.messages,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("[chat/sessions/:id GET] failed", error);
    return NextResponse.json(
      { error: "Failed to load chat history." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

/**
 * PATCH /api/dashboard/chat/sessions/[sessionId]
 * Renames `title` and/or toggles `pinned` on a strictly RLS-owned Chat Session.
 */
export async function PATCH(request: Request, context: RouteContext) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const { sessionId } = await context.params;
  if (!isValidUuid(sessionId)) {
    return NextResponse.json(
      { error: "Chat session not found." },
      { status: 404, headers: NO_STORE_HEADERS }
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
  const hasTitle = Object.prototype.hasOwnProperty.call(input, "title");
  const hasPinned = Object.prototype.hasOwnProperty.call(input, "pinned");

  if (!hasTitle && !hasPinned) {
    return NextResponse.json(
      { error: "Provide at least one updatable field (`title` or `pinned`)." },
      { status: 422, headers: NO_STORE_HEADERS }
    );
  }

  let nextTitle: string | undefined;
  if (hasTitle) {
    if (typeof input.title !== "string" || !input.title.trim()) {
      return NextResponse.json(
        { error: "Title must be a non-empty string." },
        { status: 422, headers: NO_STORE_HEADERS }
      );
    }
    nextTitle = input.title.trim().slice(0, 160);
  }

  let nextPinned: boolean | undefined;
  if (hasPinned) {
    if (typeof input.pinned !== "boolean") {
      return NextResponse.json(
        { error: "Pinned must be a boolean." },
        { status: 422, headers: NO_STORE_HEADERS }
      );
    }
    nextPinned = input.pinned;
  }

  try {
    const updated = await updateChatSession({
      userId: sessionUser.id,
      sessionId,
      title: nextTitle,
      pinned: nextPinned,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Chat session not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { session: updated },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("[chat/sessions/:id PATCH] failed", error);
    return NextResponse.json(
      { error: "Failed to update chat session." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

/**
 * DELETE /api/dashboard/chat/sessions/[sessionId]
 * Permanently deletes a strictly RLS-owned Chat Session and its Chat Messages.
 */
export async function DELETE(_request: Request, context: RouteContext) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const { sessionId } = await context.params;
  if (!isValidUuid(sessionId)) {
    return NextResponse.json(
      { error: "Chat session not found." },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const result = await deleteChatSession(sessionUser.id, sessionId);
    if (!result.deleted) {
      return NextResponse.json(
        { error: "Chat session not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const apiKey = (process.env.GEMINI_API_KEY || "").trim();
    const safeInteractionIds = result.interactionIds
      .filter((id) => /^[A-Za-z0-9._-]{4,200}$/.test(id))
      .slice(0, 50);

    if (apiKey && safeInteractionIds.length > 0) {
      after(async () => {
        await Promise.allSettled(
          safeInteractionIds.map((id) =>
            fetch(
              `https://generativelanguage.googleapis.com/v1/interactions/${encodeURIComponent(id)}`,
              {
                method: "DELETE",
                headers: { "x-goog-api-key": apiKey },
                signal: AbortSignal.timeout(4_000),
              }
            )
          )
        );
      });
    }

    return NextResponse.json(
      { deleted: true, sessionId },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("[chat/sessions/:id DELETE] failed", error);
    return NextResponse.json(
      { error: "Failed to delete chat session." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
