import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedSessionUser } from "@/lib/neon/rls";
import { getOnboardingState } from "@/lib/neon/user-sync";
import { OnboardingStudio } from "@/components/onboarding/OnboardingStudio";

/**
 * Request-time Server Component gate for `/onboarding`.
 * Verifies the Neon Auth session, syncs the authenticated user (email or Google)
 * into `public.user_profiles` under strict RLS, and loads their isolated workspace.
 * Wrapped in <Suspense> by `app/onboarding/page.tsx` for Next.js 16 `cacheComponents`.
 */
export async function OnboardingGate() {
  await connection();
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    redirect("/sign-in?redirectTo=/onboarding");
  }

  const initialState = await getOnboardingState(sessionUser);

  return <OnboardingStudio initialState={initialState} />;
}
