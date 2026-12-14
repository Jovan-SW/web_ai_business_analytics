import { redirect } from "next/navigation";
import { auth } from "@/lib/neon/auth-server";
import { AuthUI, type AuthMode } from "@/components/ui/auth-ui";

export type AuthSearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function safeRedirect(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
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

  let isSignedIn = false;
  try {
    const { data: session } = await auth.getSession();
    isSignedIn = Boolean(session?.user);
  } catch {
    isSignedIn = false;
  }

  if (isSignedIn) redirect(redirectTo);

  return (
    <AuthUI
      initialMode={mode}
      initialEmail={initialEmail}
      redirectTo={redirectTo}
    />
  );
}
