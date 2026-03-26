"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function CharityDirectory({ data = [], initialSearch = "" }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(initialSearch);
  const [charities, setCharities] = useState(data);

  useEffect(() => {
    setQuery(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    setCharities(data);
  }, [data]);

  useEffect(() => {
    if (query === initialSearch) {
      return undefined;
    }

    const timeoutId = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      const trimmedQuery = query.trim();

      if (trimmedQuery) {
        params.set("search", trimmedQuery);
      } else {
        params.delete("search");
      }

      const nextUrl = params.toString()
        ? `${pathname}?${params.toString()}`
        : pathname;

      startTransition(() => {
        router.replace(nextUrl);
      });
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [initialSearch, pathname, query, router, searchParams]);

  return (
    <section className="space-y-6">
      <div className="rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
        <label htmlFor="charity-search" className="block space-y-2">
          <span className="text-sm font-medium text-slate-200">Search</span>
          <input
            id="charity-search"
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search charities by name"
            className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/70 focus:bg-white/[0.06]"
          />
        </label>
        {isPending ? (
          <p className="mt-3 text-sm text-slate-400">Updating results...</p>
        ) : null}
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {charities.map((charity) => (
          <div
            key={charity.id}
            className="rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-xl shadow-slate-950/30 backdrop-blur"
          >
            <h3 className="text-2xl font-semibold tracking-tight text-white">
              {charity.name}
            </h3>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              {charity.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
