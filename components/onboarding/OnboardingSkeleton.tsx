export function OnboardingSkeleton() {
  return (
    <div className="min-h-dvh bg-[#F7F5F0] text-[#18221E]">
      {/* Top Bar Skeleton */}
      <header className="sticky top-0 z-30 border-b border-[#18221E]/10 bg-[#F7F5F0]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="h-7 w-20 animate-pulse rounded-md bg-[#18221E]/10" />
            <div className="hidden h-5 w-32 animate-pulse rounded-full bg-[#18221E]/8 sm:block" />
          </div>
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-36 animate-pulse rounded-full bg-[#18221E]/8" />
            <div className="h-10 w-24 animate-pulse rounded-xl bg-[#18221E]/10" />
          </div>
        </div>
      </header>

      {/* Main Content Skeleton */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-8 space-y-3">
          <div className="h-4 w-40 animate-pulse rounded bg-[#134E4A]/15" />
          <div className="h-9 w-80 max-w-full animate-pulse rounded-lg bg-[#18221E]/10" />
          <div className="h-5 w-[520px] max-w-full animate-pulse rounded bg-[#18221E]/8" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7 xl:col-span-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="h-32 animate-pulse rounded-2xl border border-[#18221E]/10 bg-white" />
              <div className="h-32 animate-pulse rounded-2xl border border-[#18221E]/10 bg-white" />
            </div>
            <div className="h-[420px] animate-pulse rounded-2xl border border-[#18221E]/10 bg-white" />
          </div>
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="h-[460px] animate-pulse rounded-3xl bg-[#111815]/90" />
          </div>
        </div>
      </main>
    </div>
  );
}
