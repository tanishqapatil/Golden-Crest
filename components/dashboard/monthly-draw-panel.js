import { getDashboardDrawData, getDashboardScores } from "@/lib/dashboard/data";
import { countMatches, getDrawDate, getMatchedNumbers } from "@/lib/draw";
import { formatDate } from "@/lib/utils";

function NumberBall({ value }) {
  return (
    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-400/10 text-base font-semibold text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.12)]">
      {value}
    </span>
  );
}

export async function MonthlyDrawPanel() {
  const [{ latestPublishedDraw, upcomingDraw }, userScores] = await Promise.all([
    getDashboardDrawData(),
    getDashboardScores(),
  ]);

  const winningNumbers = latestPublishedDraw?.winning_numbers ?? [];
  const currentScores = userScores.map((entry) => entry.score);
  const matchedNumbers = latestPublishedDraw
    ? getMatchedNumbers(currentScores, winningNumbers)
    : [];
  const matchCount = latestPublishedDraw ? countMatches(currentScores, winningNumbers) : 0;

  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-400">
        Monthly Draw
      </p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white">
        Latest winning numbers
      </h2>

      {latestPublishedDraw ? (
        <>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            {formatDate(getDrawDate(latestPublishedDraw.month, latestPublishedDraw.year), {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            })}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {winningNumbers.map((number) => (
              <NumberBall key={number} value={number} />
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/45 p-5">
            <p className="text-sm text-slate-400">Your result</p>
            {currentScores.length ? (
              <>
                <p className="mt-2 text-lg font-semibold text-white">
                  You matched {matchCount} {matchCount === 1 ? "number" : "numbers"}
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  Your scores: {currentScores.join(", ")}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {matchedNumbers.length
                    ? `Matched numbers: ${matchedNumbers.join(", ")}`
                    : "No matches in this draw."}
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-slate-400">
                Add scores to compare them with the monthly draw.
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-8 text-sm leading-6 text-slate-400">
          No monthly draw has been published yet.
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/45 p-5">
        <p className="text-sm text-slate-400">Next scheduled draw</p>
        <p className="mt-2 text-lg font-semibold text-white">
          {upcomingDraw
            ? formatDate(getDrawDate(upcomingDraw.month, upcomingDraw.year), {
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })
            : "Not scheduled"}
        </p>
      </div>
    </section>
  );
}
