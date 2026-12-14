import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthUI } from "@/components/ui/auth-ui";
import { AuthGate, type AuthSearchParams } from "../auth-gate";

export const metadata: Metadata = {
  title: "Sign in — Jovix AI",
  description: "Sign in to your Jovix workspace to open your dashboards and AI copilot.",
};

export default function SignInPage({
  searchParams,
}: {
  searchParams: AuthSearchParams;
}) {
  return (
    <Suspense fallback={<AuthUI initialMode="sign-in" />}>
      <AuthGate mode="sign-in" searchParams={searchParams} />
    </Suspense>
  );
}
