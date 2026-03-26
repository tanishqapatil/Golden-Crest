export function DashboardSection({
  title,
  description,
  eyebrow,
  stats = [],
  items = [],
  accentClass = "",
}) {
  return (
    <section
      className={`rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-xl shadow-slate-950/30 backdrop-blur ${accentClass}`}
    >
      <div className="flex flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-400">
          {eyebrow}
        </p>
        <h2 className="text-2xl font-semibold tracking-tight text-white">
          {title}
        </h2>
        <p className="max-w-2xl text-sm leading-6 text-slate-300">
          {description}
        </p>
      </div>

      {!!stats.length && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-slate-950/45 p-4"
            >
              <p className="text-sm text-slate-400">{stat.label}</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {!!items.length && (
        <ul className="mt-6 space-y-3">
          {items.map((item) => (
            <li
              key={item}
              className="rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-3 text-sm leading-6 text-slate-200"
            >
              {item}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
