import { NextResponse } from "next/server";
import { getAuthenticatedSessionUser } from "@/lib/neon/rls";
import { syncAuthenticatedUser } from "@/lib/neon/user-sync";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

/**
 * Ensures the signed-in Neon Auth user (email/password or Google OAuth)
 * is uniquely stored in `public.user_profiles` under Row-Level Security.
 */
export async function POST() {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const profile = await syncAuthenticatedUser(sessionUser);
    return NextResponse.json({ profile }, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("[api/auth/sync] sync failed", error);
    return NextResponse.json(
      { error: "Unable to synchronize account profile right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
