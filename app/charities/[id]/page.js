import Link from "next/link";
import { notFound } from "next/navigation";

import { CharityImage } from "@/components/charities/charity-image";
import { appRoutes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: charity } = await supabase
    .from("charities")
    .select("name")
    .eq("id", id)
    .maybeSingle();

  return {
    title: charity ? `${charity.name} | Charities` : "Charity | Workspace Portal",
  };
}

export default async function CharityDetailPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: charity } = await supabase
    .from("charities")
    .select("id, name, description, image_url, website, featured")
    .eq("id", id)
    .maybeSingle();

  if (!charity) {
    notFound();
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={appRoutes.charities}
          className="inline-flex rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-300/40 hover:bg-cyan-400/10 hover:text-white"
        >
          Back to Directory
        </Link>
        {charity.featured ? (
          <span className="rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-emerald-200">
            Featured
          </span>
        ) : null}
      </div>

      <section className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <CharityImage
          src={charity.image_url}
          alt={charity.name}
          className="min-h-[320px] rounded-[32px]"
        />

        <div className="rounded-[32px] border border-white/10 bg-slate-900/75 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur">
          <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300">
            Charity
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
            {charity.name}
          </h1>
          <p className="mt-6 text-base leading-8 text-slate-300">
            {charity.description}
          </p>
          <a
            href={charity.website}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Visit Website
          </a>
        </div>
      </section>
    </div>
  );
}
