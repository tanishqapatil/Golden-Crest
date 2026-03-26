import { SubmitButton } from "@/components/ui/submit-button";
import { publishCurrentDrawAction } from "@/lib/draw-actions";
import { getDrawDate } from "@/lib/draw";
import { formatDate } from "@/lib/utils";

export function PublishDrawCard({ draftDraw }) {
  const draftDate = draftDraw
    ? formatDate(getDrawDate(draftDraw.month, draftDraw.year), { timeZone: "UTC" })
    : formatDate(getDrawDate(new Date().getUTCMonth() + 1, new Date().getUTCFullYear()), {
        timeZone: "UTC",
      });

  return (
    <section className="rounded-[32px] border border-white/10 bg-slate-900/75 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur">
      <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300">
        Publish Draw
      </p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white">
        {draftDraw ? "Next draft ready" : "No draft found yet"}
      </h2>
      <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
        {draftDraw
          ? `Draft period: ${draftDate}. Publishing will generate winning numbers, calculate matches for active subscribers, and create pending winnings.`
          : "Publishing will create the current month draft automatically, then run the draw logic and store the results."}
      </p>

      {draftDraw ? (
        <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/45 p-5 text-sm text-slate-300">
          Jackpot rollover available: ${Number(draftDraw.jackpot_rollover ?? 0).toFixed(0)}
        </div>
      ) : null}

      <form action={publishCurrentDrawAction} className="mt-8">
        <SubmitButton
          pendingLabel="Publishing..."
          className="inline-flex rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-cyan-400/70"
        >
          Publish Next Draw
        </SubmitButton>
      </form>
    </section>
  );
}
