import { Suspense } from "react";
import type { Metadata } from "next";
import { DashboardGate } from "./dashboard-gate";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";

export const metadata: Metadata = {
  title: "AI Dashboard | Jovix AI",
  description:
    "Interactive executive KPI dashboard, AI-extracted metrics with citations, and periodic business report tracking.",
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardGate />
    </Suspense>
  );
}
