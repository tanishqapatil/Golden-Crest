import { DashboardPanelLoading } from "@/components/dashboard/dashboard-panel-loading";

export default function DashboardLoading() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <section className="rounded-[32px] border border-white/10 bg-slate-900/75 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <div className="h-4 w-28 animate-pulse rounded bg-cyan-400/20" />
            <div className="h-10 w-72 animate-pulse rounded bg-white/10" />
            <div className="h-4 w-full animate-pulse rounded bg-white/10" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-white/10" />
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 animate-pulse rounded-2xl bg-cyan-400/30" />
              <div className="space-y-2">
                <div className="h-4 w-32 animate-pulse rounded bg-white/10" />
                <div className="h-4 w-24 animate-pulse rounded bg-white/10" />
                <div className="h-4 w-40 animate-pulse rounded bg-white/10" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="grid gap-6 lg:grid-cols-2">
        <DashboardPanelLoading title="Subscription Status" />
        <DashboardPanelLoading title="Score Panel" />
        <DashboardPanelLoading title="Charity Panel" />
        <DashboardPanelLoading title="Winnings Overview" />
      </main>
    </div>
  );
}
