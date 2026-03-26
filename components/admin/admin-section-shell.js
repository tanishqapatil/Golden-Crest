export function AdminSectionShell({
  id,
  eyebrow,
  title,
  description,
  children,
}) {
  return (
    <section
      id={id}
      className="rounded-[32px] border border-white/10 bg-slate-900/75 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur scroll-mt-8"
    >
      <div className="max-w-3xl">
        <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300">
          {eyebrow}
        </p>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white">
          {title}
        </h2>
        {description ? (
          <p className="mt-4 text-base leading-7 text-slate-300">{description}</p>
        ) : null}
      </div>

      <div className="mt-8">{children}</div>
    </section>
  );
}
