import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthUI } from "@/components/ui/auth-ui";
import { AuthGate, type AuthSearchParams } from "../auth-gate";

export const metadata: Metadata = {
  title: "Create your account — Jovix AI",
  description: "Create a Jovix account to turn your business data into live dashboards.",
};

export default function SignUpPage({
  searchParams,
}: {
  searchParams: AuthSearchParams;
}) {
  return (
    <Suspense fallback={<AuthUI initialMode="sign-up" />}>
      <AuthGate mode="sign-up" searchParams={searchParams} />
    </Suspense>
  );
}
