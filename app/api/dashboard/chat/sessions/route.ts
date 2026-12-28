import { NextResponse } from "next/server";
import { getAuthenticatedSessionUser, isValidUuid } from "@/lib/neon/rls";
import { getOnboardingState } from "@/lib/neon/user-sync";
import {
  createChatSession,
  listChatSessions,
} from "@/lib/neon/chat-store";
import { deriveDashboardData } from "@/lib/dashboard/derive-dashboard";
import { buildCopilotContextDigest } from "@/lib/copilot/context-digest";
import { buildPersonalizedStarterPrompts } from "@/lib/copilot/starter-prompts";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

/**
 * GET /api/dashboard/chat/sessions?workspaceId=<uuid>
 * Returns strictly RLS-isolated Chat Sessions for the authenticated user's active
 * Workspace alongside personalized business-grounded Suggested Prompts.
 */
export async function GET(request: Request) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const url = new URL(request.url);
  const requestedWorkspaceId = url.searchParams.get("workspaceId")?.trim() || null;
  if (requestedWorkspaceId && !isValidUuid(requestedWorkspaceId)) {
    return NextResponse.json(
      { error: "Invalid workspaceId." },
      { status: 422, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const state = await getOnboardingState(sessionUser);
    if (!state.workspace) {
      return NextResponse.json(
        { error: "Workspace not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    // Strict anti-IDOR workspace match
    if (requestedWorkspaceId && requestedWorkspaceId !== state.workspace.id) {
      return NextResponse.json(
        { error: "Workspace not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const derived = deriveDashboardData({
      profile: state.profile,
      workspace: state.workspace,
      dataSources: state.dataSources,
      latestJob: state.latestJob,
    });

    const { dashboardSync } = buildCopilotContextDigest({
      derived,
      workspace: state.workspace,
      dataSources: state.dataSources,
      latestJob: state.latestJob,
      enrichedAnalysis:
        state.latestJob?.resultPayload ?? state.workspace.aiAnalysis ?? null,
    });

    const sessions = await listChatSessions(sessionUser.id, state.workspace.id, 50);
    const starterPrompts = buildPersonalizedStarterPrompts(derived);

    return NextResponse.json(
      {
        workspaceId: state.workspace.id,
        sessions,
        starterPrompts,
        dashboardSync,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("[chat/sessions GET] failed", error);
    return NextResponse.json(
      { error: "Failed to load chat sessions." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

/**
 * POST /api/dashboard/chat/sessions
 * Explicitly creates a new RLS-isolated Chat Session for the user's active Workspace.
 */
export async function POST(request: Request) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  let body: Record<string, unknown> = {};
  try {
    const raw = await request.text();
    if (raw.trim()) {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return NextResponse.json(
          { error: "Invalid JSON payload." },
          { status: 422, headers: NO_STORE_HEADERS }
        );
      }
      body = parsed as Record<string, unknown>;
    }
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const requestedWorkspaceId =
    typeof body.workspaceId === "string" ? body.workspaceId.trim() : null;
  if (requestedWorkspaceId && !isValidUuid(requestedWorkspaceId)) {
    return NextResponse.json(
      { error: "Invalid workspaceId." },
      { status: 422, headers: NO_STORE_HEADERS }
    );
  }

  const title =
    typeof body.title === "string" ? body.title.trim().slice(0, 160) : undefined;

  try {
    const state = await getOnboardingState(sessionUser);
    if (!state.workspace) {
      return NextResponse.json(
        { error: "Workspace not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    if (requestedWorkspaceId && requestedWorkspaceId !== state.workspace.id) {
      return NextResponse.json(
        { error: "Workspace not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const derived = deriveDashboardData({
      profile: state.profile,
      workspace: state.workspace,
      dataSources: state.dataSources,
      latestJob: state.latestJob,
    });
    const { contextVersionHash } = buildCopilotContextDigest({
      derived,
      workspace: state.workspace,
      dataSources: state.dataSources,
      latestJob: state.latestJob,
      enrichedAnalysis:
        state.latestJob?.resultPayload ?? state.workspace.aiAnalysis ?? null,
    });

    const created = await createChatSession({
      userId: sessionUser.id,
      workspaceId: state.workspace.id,
      title: title || "New Conversation",
      contextVersionHash,
    });

    return NextResponse.json(
      {
        session: {
          id: created.id,
          workspaceId: created.workspaceId,
          title: created.title,
          pinned: created.pinned,
          modelUsed: created.modelUsed,
          messageCount: created.messageCount,
          createdAt: created.createdAt,
          updatedAt: created.updatedAt,
          lastPreview: null,
        },
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("[chat/sessions POST] failed", error);
    return NextResponse.json(
      { error: "Failed to create chat session." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
