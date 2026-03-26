export function DashboardPanelLoading({ title }) {
  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-500">
        Loading
      </p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white">
        {title}
      </h2>
      <div className="mt-6 space-y-3">
        <div className="h-4 w-2/3 animate-pulse rounded bg-white/10" />
        <div className="h-4 w-full animate-pulse rounded bg-white/10" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-white/10" />
        <div className="h-24 animate-pulse rounded-2xl bg-white/[0.05]" />
      </div>
    </section>
  );
}
