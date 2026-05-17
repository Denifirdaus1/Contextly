export function DashboardSkeleton() {
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <SkeletonMetric />
        <SkeletonMetric />
        <SkeletonMetric />
        <SkeletonMetric />
        <SkeletonMetric />
      </div>

      <SkeletonSummary />

      <div className="grid gap-4 xl:grid-cols-2">
        <SkeletonPanel />
        <SkeletonPanel />
        <SkeletonPanel />
        <SkeletonPanel />
      </div>
    </div>
  );
}

function SkeletonMetric() {
  return (
    <div className="rounded-lg border border-[#d8d8d0] bg-white p-5 shadow-sm">
      <div className="h-5 w-5 animate-pulse rounded bg-[#e2e2db]" />
      <div className="mt-4 h-3 w-20 animate-pulse rounded bg-[#e2e2db]" />
      <div className="mt-3 h-7 w-12 animate-pulse rounded bg-[#d6d8d1]" />
    </div>
  );
}

function SkeletonSummary() {
  return (
    <div className="rounded-lg border border-[#d8d8d0] bg-white p-5 shadow-sm">
      <div className="h-5 w-32 animate-pulse rounded bg-[#d6d8d1]" />
      <div className="mt-4 grid gap-2">
        <div className="h-3 w-full animate-pulse rounded bg-[#eeeeea]" />
        <div className="h-3 w-11/12 animate-pulse rounded bg-[#eeeeea]" />
        <div className="h-3 w-9/12 animate-pulse rounded bg-[#eeeeea]" />
      </div>
    </div>
  );
}

function SkeletonPanel() {
  return (
    <div className="rounded-lg border border-[#d8d8d0] bg-white p-5 shadow-sm">
      <div className="h-5 w-32 animate-pulse rounded bg-[#d6d8d1]" />
      <div className="mt-5 grid gap-3">
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="rounded-md border border-[#e2e2db] bg-[#fbfbf8] p-3">
      <div className="h-3 w-2/3 animate-pulse rounded bg-[#e2e2db]" />
      <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-[#eeeeea]" />
    </div>
  );
}
