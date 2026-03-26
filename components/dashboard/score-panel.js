import { ScoreEntryForm } from "@/components/scores/score-entry-form";
import { ScoreList } from "@/components/scores/score-list";
import { getDashboardScores } from "@/lib/dashboard/data";

export async function ScorePanel() {
  const scores = await getDashboardScores();

  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-400">
          Score Panel
        </p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white">
          Enter and review scores
        </h2>
      </div>
      <div className="grid gap-6">
        <ScoreEntryForm embedded />
        <ScoreList embedded scores={scores} />
      </div>
    </section>
  );
}
