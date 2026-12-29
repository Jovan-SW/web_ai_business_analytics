import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { OnboardingSkeleton } from "@/components/onboarding/OnboardingSkeleton";
import { OnboardingGate } from "./onboarding-gate";

const onboardingFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-onboarding-sans",
});

export const metadata: Metadata = {
  title: "Workspace Onboarding — Jovix AI",
  description:
    "Upload your business PDF or fill in guided business details to prepare your interactive Jovix AI dashboard.",
  robots: { index: false, follow: false },
};

export default function OnboardingPage() {
  return (
    <div className={`${onboardingFont.variable} ${onboardingFont.className}`}>
      <Suspense fallback={<OnboardingSkeleton />}>
        <OnboardingGate />
      </Suspense>
    </div>
  );
}
