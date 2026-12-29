import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  applyAiCallbackUpdate,
  validateInternalCallbackBody,
  verifyInternalCallbackSecret,
} from "@/lib/neon/ai-jobs";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

/**
 * Internal webhook invoked by Python FastAPI (`services/ai-engine`) to report
 * progress and deliver structured AI extraction results into Neon Postgres under RLS.
 */
export async function POST(request: Request) {
  const secretHeader = request.headers.get("x-internal-secret");
  if (!verifyInternalCallbackSecret(secretHeader)) {
    return NextResponse.json(
      { error: "Unauthorized internal callback." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Callback payload must be valid JSON." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = validateInternalCallbackBody(body);
  if (!parsed) {
    return NextResponse.json(
      { error: "Invalid callback payload schema." },
      { status: 422, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const outcome = await applyAiCallbackUpdate(parsed);
    if (!outcome.found) {
      return NextResponse.json(
        { error: "Ingestion job not found for user/workspace." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    if (outcome.updated) {
      revalidatePath("/dashboard");
      revalidatePath("/onboarding");
    }

    return NextResponse.json(
      { ok: true, updated: outcome.updated },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("[api/internal/ai/callback] update failed", error);
    return NextResponse.json(
      { error: "Unable to persist AI callback result." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
