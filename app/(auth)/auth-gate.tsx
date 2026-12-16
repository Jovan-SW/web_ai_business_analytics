import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedSessionUser } from "@/lib/neon/rls";
import { syncAuthenticatedUser } from "@/lib/neon/user-sync";
import { AuthUI, type AuthMode } from "@/components/ui/auth-ui";

export type AuthSearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

const DEFAULT_AUTH_REDIRECT = "/onboarding";

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function safeRedirect(value: string | undefined): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/sign-in") ||
    value.startsWith("/sign-up")
  ) {
    return DEFAULT_AUTH_REDIRECT;
  }
  return value;
}

/**
 * Request-time gate for the auth pages: a visitor who already has a Neon Auth
 * session is sent on to their destination instead of seeing the form again.
 * Rendered inside <Suspense> because it reads cookies and searchParams.
 */
export async function AuthGate({
  mode,
  searchParams,
}: {
  mode: AuthMode;
  searchParams: AuthSearchParams;
}) {
  const params = await searchParams;
  const redirectTo = safeRedirect(firstParam(params.redirectTo));
  const initialEmail = firstParam(params.email) ?? "";

  await connection();
  const sessionUser = await getAuthenticatedSessionUser();

  if (sessionUser) {
    let destination = redirectTo;
    try {
      const syncedProfile = await syncAuthenticatedUser(sessionUser);
      if (
        redirectTo === DEFAULT_AUTH_REDIRECT &&
        syncedProfile.onboardingCompleted
      ) {
        destination = "/dashboard";
      }
    } catch (error) {
      console.error("[auth-gate] profile sync warning", error);
    }
    redirect(destination);
  }

  return (
    <AuthUI
      initialMode={mode}
      initialEmail={initialEmail}
      redirectTo={redirectTo}
    />
  );
}
