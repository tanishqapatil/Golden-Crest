import { CharityDirectory } from "@/components/charities/charity-directory";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Charities | Workspace Portal",
};

export default async function CharitiesPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const search =
    typeof resolvedSearchParams?.search === "string"
      ? resolvedSearchParams.search.trim()
      : "";
  const supabase = await createClient();
  let charitiesQuery = supabase
    .from("charities")
    .select("id, name, description");

  if (search) {
    charitiesQuery = charitiesQuery.ilike("name", `%${search}%`);
  }

  const { data } = await charitiesQuery.order("name", {
    ascending: true,
  });

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-8">
      <section className="rounded-[32px] border border-white/10 bg-slate-900/75 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur">
        <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300">
          Charity Directory
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
          Discover supported charities
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
          Browse the available charities, search by name, and choose one from
          your dashboard whenever you are ready to contribute.
        </p>
      </section>

      <CharityDirectory data={data ?? []} initialSearch={search} />
    </div>
  );
}
