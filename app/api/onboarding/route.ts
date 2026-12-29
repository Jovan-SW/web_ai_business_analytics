import { revalidatePath } from "next/cache";
import { after, NextResponse } from "next/server";
import { getAuthenticatedSessionUser, isValidUuid } from "@/lib/neon/rls";
import {
  getOnboardingState,
  getWorkspaceSaveContext,
  MetricOverrideConflictError,
  saveOnboardingWorkspace,
} from "@/lib/neon/user-sync";
import { prepareWorkspaceAiAnalysis } from "@/lib/neon/ai-jobs";
import {
  hasAnyGuidedWorkspaceInput,
  validateOnboardingPayload,
} from "@/lib/onboarding/schema";

export const maxDuration = 60;

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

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
    return NextResponse.json(state, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("[api/onboarding] GET failed", error);
    return NextResponse.json(
      { error: "Unable to load your onboarding workspace." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const rawDraftId =
    body && typeof body === "object" && "draftWorkspaceId" in body
      ? (body as { draftWorkspaceId?: unknown }).draftWorkspaceId
      : null;
  const draftId =
    typeof rawDraftId === "string" && isValidUuid(rawDraftId.trim())
      ? rawDraftId.trim()
      : null;

  let saveCtx = {
    targetWorkspaceId: null as string | null,
    isExistingActive: false,
    uploadedCount: 0,
  };
  try {
    saveCtx = await getWorkspaceSaveContext(sessionUser.id, draftId);
  } catch (error) {
    console.error("[api/onboarding] failed resolving workspace save context", error);
  }

  const validation = validateOnboardingPayload(body, {
    hasUploadedDocuments: saveCtx.uploadedCount > 0,
    isExistingWorkspace: saveCtx.isExistingActive,
  });

  if (!validation.ok) {
    return NextResponse.json(
      {
        error: validation.message,
        fieldErrors: validation.fieldErrors,
      },
      { status: 422 }
    );
  }

  // Upgrade mode to 'hybrid' automatically when user provides both docs and narrative/structured context
  const hasGuidedInput = hasAnyGuidedWorkspaceInput(validation.data);
  const effectiveMode =
    saveCtx.uploadedCount > 0 && hasGuidedInput
      ? "hybrid"
      : saveCtx.uploadedCount === 0 && validation.data.onboardingMode === "document"
        ? "guided"
        : validation.data.onboardingMode;

  try {
    const saved = await saveOnboardingWorkspace(sessionUser, {
      ...validation.data,
      draftWorkspaceId: saveCtx.targetWorkspaceId,
      onboardingMode: effectiveMode,
    });

    // Queue fresh AI reading when inputs changed (or no job exists yet) and dispatch non-blocking via after()
    let latestJob = saved.latestJob;
    if (saved.workspace?.id && (saved.inputsChanged || !latestJob)) {
      try {
        const prepared = await prepareWorkspaceAiAnalysis(
          sessionUser,
          saved.workspace.id,
          saveCtx.isExistingActive && saved.inputsChanged ? "update" : "onboarding"
        );
        latestJob = prepared.job;
        if (prepared.dispatch) {
          const dispatchFn = prepared.dispatch;
          after(async () => {
            try {
              await dispatchFn();
            } catch (dispatchErr) {
              console.error("[api/onboarding] background AI dispatch warning", dispatchErr);
            }
          });
        }
      } catch (aiErr) {
        console.error("[api/onboarding] AI queue warning", aiErr);
      }
    }

    revalidatePath("/dashboard");
    revalidatePath("/onboarding");

    return NextResponse.json(
      {
        profile: saved.profile,
        workspace: saved.workspace,
        dataSources: saved.dataSources,
        latestJob,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof MetricOverrideConflictError) {
      return NextResponse.json(
        {
          error:
            "Another dashboard update just completed simultaneously. Please click Save again.",
        },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }
    console.error("[api/onboarding] POST failed", error);
    return NextResponse.json(
      { error: "We could not save your business profile. Please try again." },
      { status: 500 }
    );
  }
}
