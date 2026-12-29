import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAuthenticatedSessionUser, isValidUuid } from "@/lib/neon/rls";
import { getOnboardingState } from "@/lib/neon/user-sync";
import {
  AiEmptyContextError,
  AiRateLimitError,
  getLatestIngestionJob,
  startWorkspaceAiAnalysis,
} from "@/lib/neon/ai-jobs";

export const maxDuration = 60;

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

/**
 * GET /api/onboarding/analysis
 * Returns the authenticated user's latest AI ingestion job status and persisted AI analysis.
 */
export async function GET() {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const state = await getOnboardingState(sessionUser);
    const workspaceId = state.workspace?.id ?? null;
    const job = workspaceId
      ? await getLatestIngestionJob(sessionUser.id, workspaceId)
      : null;

    return NextResponse.json(
      {
        workspace: state.workspace,
        dataSources: state.dataSources,
        job,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("[api/onboarding/analysis] GET failed", error);
    return NextResponse.json(
      { error: "Unable to load AI analysis status." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

/**
 * POST /api/onboarding/analysis
 * Manually triggers (or re-runs) the Python FastAPI AI reader for the user's workspace.
 */
export async function POST(request: Request) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  let requestedWorkspaceId: string | null = null;
  try {
    const body = (await request.json()) as { workspaceId?: unknown } | null;
    if (body && typeof body.workspaceId === "string" && isValidUuid(body.workspaceId)) {
      requestedWorkspaceId = body.workspaceId;
    }
  } catch {
    // Empty body is fine; fall back to user's latest workspace
  }

  try {
    const state = await getOnboardingState(sessionUser);
    const targetWorkspaceId = requestedWorkspaceId || state.workspace?.id || null;

    if (!targetWorkspaceId) {
      return NextResponse.json(
        { error: "Save your business profile first before running AI analysis." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const job = await startWorkspaceAiAnalysis(
      sessionUser,
      targetWorkspaceId,
      "reanalyze"
    );

    revalidatePath("/dashboard");
    revalidatePath("/onboarding");

    return NextResponse.json({ job }, { status: 202, headers: NO_STORE_HEADERS });
  } catch (error) {
    if (error instanceof AiEmptyContextError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (error instanceof AiRateLimitError) {
      return NextResponse.json(
        { error: error.message },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            "Retry-After": String(error.retryAfterSeconds),
          },
        }
      );
    }
    console.error("[api/onboarding/analysis] POST failed", error);
    return NextResponse.json(
      { error: "Unable to start AI analysis right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
