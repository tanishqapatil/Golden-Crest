import { SubmitButton } from "@/components/ui/submit-button";

import { deleteScoreAction } from "@/lib/scores/actions";
import { formatDate } from "@/lib/utils";

export function ScoreList({ scores = [], embedded = false }) {
  const scoreEntries = Array.isArray(scores) ? scores : [];
  const containerClassName = embedded
    ? ""
    : "rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-xl shadow-slate-950/30 backdrop-blur";

  return (
    <section className={containerClassName}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-400">
            Latest Scores
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white">
            Your 5 most recent entries
          </h2>
        </div>
        <p className="text-sm text-slate-400">{scoreEntries.length}/5 stored</p>
      </div>

      {scoreEntries.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-8 text-center text-sm leading-6 text-slate-400">
          No scores have been added yet.
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {scoreEntries.map((score) => (
            <li
              key={score.id}
              className="flex flex-col gap-4 rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 min-w-12 items-center justify-center rounded-2xl bg-cyan-400 px-4 text-lg font-semibold text-slate-950">
                  {score.score}
                </div>
                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
                    Played Date
                  </p>
                  <p className="mt-1 text-base text-slate-200">
                    {formatDate(score.played_on, { timeZone: "UTC" })}
                  </p>
                </div>
              </div>

              <form action={deleteScoreAction}>
                <input type="hidden" name="score_id" value={score.id} />
                <SubmitButton
                  pendingLabel="Deleting..."
                  className="inline-flex items-center justify-center rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-rose-300/40 hover:bg-rose-400/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-70"
                >
                  Delete
                </SubmitButton>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
