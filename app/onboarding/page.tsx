import type { Metadata } from "next";
import { Suspense } from "react";
import { OnboardingSkeleton } from "@/components/onboarding/OnboardingSkeleton";
import { OnboardingGate } from "./onboarding-gate";

export const metadata: Metadata = {
  title: "Workspace Onboarding — Jovix AI",
  description:
    "Upload your business PDF or fill in guided business details to prepare your interactive Jovix AI dashboard.",
};

export default function OnboardingPage() {
  return (
    <Suspense fallback={<OnboardingSkeleton />}>
      <OnboardingGate />
    </Suspense>
  );
}
