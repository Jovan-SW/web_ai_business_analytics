import { NextResponse } from "next/server";
import { getAuthenticatedSessionUser } from "@/lib/neon/rls";
import {
  countWorkspaceDocuments,
  getOnboardingState,
  saveOnboardingWorkspace,
} from "@/lib/neon/user-sync";
import { startWorkspaceAiAnalysis } from "@/lib/neon/ai-jobs";
import {
  hasDetailedProfileData,
  validateOnboardingPayload,
} from "@/lib/onboarding/schema";

export async function GET() {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const state = await getOnboardingState(sessionUser);
    return NextResponse.json(state, { status: 200 });
  } catch (error) {
    console.error("[api/onboarding] GET failed", error);
    return NextResponse.json(
      { error: "Unable to load your onboarding workspace." },
      { status: 500 }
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

  const draftId =
    body && typeof body === "object" && "draftWorkspaceId" in body
      ? String((body as { draftWorkspaceId?: unknown }).draftWorkspaceId ?? "")
      : null;

  let uploadedCount = 0;
  try {
    uploadedCount = await countWorkspaceDocuments(sessionUser.id, draftId || null);
  } catch (error) {
    console.error("[api/onboarding] failed counting workspace docs", error);
  }

  const validation = validateOnboardingPayload(body, {
    hasUploadedDocuments: uploadedCount > 0,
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
  const hasNarrative = Boolean(
    validation.data.businessStory ||
      validation.data.monthlyRevenue !== null ||
      validation.data.primaryGoal ||
      hasDetailedProfileData(validation.data.detailedProfile)
  );
  const effectiveMode =
    uploadedCount > 0 && hasNarrative
      ? "hybrid"
      : validation.data.onboardingMode;

  try {
    const saved = await saveOnboardingWorkspace(sessionUser, {
      ...validation.data,
      onboardingMode: effectiveMode,
    });

    // Automatically trigger Python FastAPI AI reading for uploaded docs + written context
    let latestJob = saved.latestJob;
    if (saved.workspace?.id) {
      try {
        latestJob = await startWorkspaceAiAnalysis(
          sessionUser,
          saved.workspace.id,
          "onboarding"
        );
      } catch (aiErr) {
        console.error("[api/onboarding] AI dispatch warning", aiErr);
      }
    }

    return NextResponse.json({ ...saved, latestJob }, { status: 200 });
  } catch (error) {
    console.error("[api/onboarding] POST failed", error);
    return NextResponse.json(
      { error: "We could not save your business profile. Please try again." },
      { status: 500 }
    );
  }
}
