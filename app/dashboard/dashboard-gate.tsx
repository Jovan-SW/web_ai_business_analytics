import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedSessionUser } from "@/lib/neon/rls";
import { getOnboardingState } from "@/lib/neon/user-sync";
import { JovixAiDashboard } from "@/components/ui/jovix-ai-dashboard";

/**
 * Request-time Server Component gate for `/dashboard`.
 * Verifies Neon Auth session, loads the RLS-isolated workspace & AI analysis,
 * and redirects unconfigured users cleanly to `/onboarding`.
 * Wrapped in <Suspense> by `app/dashboard/page.tsx` for Next.js 16 `cacheComponents`.
 */
export async function DashboardGate() {
  await connection();
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    redirect("/sign-in?redirectTo=/dashboard");
  }

  const state = await getOnboardingState(sessionUser);
  if (!state.workspace || state.workspace.status !== "active") {
    redirect("/onboarding");
  }

  return (
    <JovixAiDashboard
      initialState={{
        profile: state.profile,
        workspace: state.workspace,
        dataSources: state.dataSources,
        latestJob: state.latestJob,
      }}
    />
  );
}
