export default function SessionLoading() {
  return (
    <main className="min-h-screen bg-[#f7f7f4] p-6 text-[#1c1d1a]">
      <section className="mx-auto grid w-full max-w-7xl gap-6">
        <div className="h-20 animate-pulse rounded-lg bg-[#e2e2db]" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(320px,3fr)]">
          <div className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              <SkeletonMetric />
              <SkeletonMetric />
              <SkeletonMetric />
              <SkeletonMetric />
              <SkeletonMetric />
            </div>
            <div className="h-40 animate-pulse rounded-lg bg-[#e2e2db]" />
            <div className="grid gap-4 xl:grid-cols-2">
              <div className="h-64 animate-pulse rounded-lg bg-[#e2e2db]" />
              <div className="h-64 animate-pulse rounded-lg bg-[#e2e2db]" />
            </div>
          </div>
          <div className="h-[620px] animate-pulse rounded-lg bg-[#e2e2db]" />
        </div>
      </section>
    </main>
  );
}

function SkeletonMetric() {
  return <div className="h-28 animate-pulse rounded-lg bg-[#e2e2db]" />;
}
