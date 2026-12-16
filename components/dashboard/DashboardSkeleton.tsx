export function DashboardSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading Jovix AI dashboard"
      className="min-h-dvh bg-[#F7F5F0] text-[#18221E]"
    >
      {/* Desktop dock skeleton */}
      <div
        aria-hidden="true"
        className="fixed left-5 top-1/2 hidden h-[340px] w-[58px] -translate-y-1/2 rounded-full bg-[#18221E]/12 lg:block"
      />

      <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-5 sm:px-6 sm:pt-6 lg:pb-12 lg:pl-[92px] lg:pr-8">
        {/* Top bar skeleton */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="h-3.5 w-32 animate-pulse rounded-full bg-[#18221E]/10" />
            <div className="h-8 w-52 animate-pulse rounded-xl bg-[#18221E]/12" />
          </div>
          <div className="hidden h-11 w-80 animate-pulse rounded-full bg-white/80 md:block" />
          <div className="flex items-center gap-2">
            <div className="h-10 w-24 animate-pulse rounded-full bg-white/80" />
            <div className="h-10 w-28 animate-pulse rounded-full bg-white/80" />
          </div>
        </div>

        {/* Action toolbar skeleton */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="h-10 w-64 animate-pulse rounded-full bg-[#18221E]/8" />
          <div className="flex gap-2">
            <div className="h-10 w-28 animate-pulse rounded-full bg-white/80" />
            <div className="h-10 w-28 animate-pulse rounded-full bg-[#134E4A]/20" />
          </div>
        </div>

        {/* 4 KPI tiles */}
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="h-[154px] animate-pulse rounded-[22px] bg-[#134E4A]/85" />
            <div className="h-[154px] animate-pulse rounded-[22px] bg-[#E6F0EE]" />
            <div className="h-[154px] animate-pulse rounded-[22px] bg-[#EFECE6]" />
            <div className="h-[154px] animate-pulse rounded-[22px] bg-[#FEF3C7]/85" />
          </div>

          {/* Gauge + Chart */}
          <div className="col-span-12 h-[356px] animate-pulse rounded-[22px] bg-[#141E1A]/90 lg:col-span-4" />
          <div className="col-span-12 h-[356px] animate-pulse rounded-[22px] border border-[#18221E]/8 bg-white/80 lg:col-span-8" />

          {/* Bottom Explorer + Donut */}
          <div className="col-span-12 h-[310px] animate-pulse rounded-[22px] border border-[#18221E]/8 bg-white/80 lg:col-span-7" />
          <div className="col-span-12 h-[310px] animate-pulse rounded-[22px] border border-[#18221E]/8 bg-white/80 lg:col-span-5" />
        </div>
      </div>
    </div>
  );
}
