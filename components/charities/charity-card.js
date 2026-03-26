import Link from "next/link";

import { appRoutes } from "@/lib/routes";

export function CharityCard({ charity }) {
  return (
    <article className="overflow-hidden rounded-[32px] border border-white/10 bg-slate-900/75 shadow-2xl shadow-slate-950/40 backdrop-blur">
      {charity.image_url ? (
        <div className="h-56 overflow-hidden border-b border-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={charity.image_url}
            alt={charity.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      ) : (
        <div className="flex h-56 items-center justify-center border-b border-white/10 bg-slate-950/60 px-6 text-center text-sm font-medium uppercase tracking-[0.3em] text-slate-500">
          Charity
        </div>
      )}

      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight text-white">
            {charity.name}
          </h2>
          {charity.featured ? (
            <span className="rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-emerald-200">
              Featured
            </span>
          ) : null}
        </div>

        <p className="mt-4 line-clamp-4 text-sm leading-7 text-slate-300">
          {charity.description}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`${appRoutes.charities}/${charity.id}`}
            className="inline-flex rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            View Charity
          </Link>
          {charity.website ? (
            <a
              href={charity.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-300/40 hover:bg-cyan-400/10 hover:text-white"
            >
              Website
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
