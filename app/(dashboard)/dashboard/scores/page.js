import { redirect } from "next/navigation";

import { ScoreEntryForm } from "@/components/scores/score-entry-form";
import { ScoreList } from "@/components/scores/score-list";
import { getDashboardScores } from "@/lib/dashboard/data";
import { appRoutes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Scores | Workspace Portal",
};

export default async function ScoresPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(appRoutes.login);
  }

  const scores = await getDashboardScores();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8">
      <section className="rounded-[32px] border border-white/10 bg-slate-900/75 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur">
        <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300">
          Score Entry
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
          Track your latest five scores
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
          Submit a score from 1 to 45 with the date played. When a sixth score
          is added, the oldest saved score is removed automatically on the
          server.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <ScoreEntryForm />
        <ScoreList scores={scores} />
      </div>
    </div>
  );
}
