import Link from "next/link";

import { getDashboardDrawData, getDashboardWinningsData } from "@/lib/dashboard/data";
import { getDrawDate } from "@/lib/draw";
import { appRoutes } from "@/lib/routes";
import { formatCurrency, formatDate } from "@/lib/utils";

const MOCK_PRIZE_BY_MATCH = {
  3: 50,
  4: 250,
  5: 1000,
};

function getVerificationState(entry, verification) {
  if (!entry) {
    return {
      label: "No win recorded",
      tone: "border-white/10 bg-white/[0.04] text-slate-300",
      showVerifyLink: false,
    };
  }

  if (!verification) {
    return {
      label: "Verification required",
      tone: "border-cyan-300/30 bg-cyan-400/10 text-cyan-100",
      showVerifyLink: true,
    };
  }

  if (verification.status === "pending") {
    return {
      label: "Verification pending",
      tone: "border-amber-300/30 bg-amber-400/10 text-amber-100",
      showVerifyLink: false,
    };
  }

  if (verification.status === "rejected") {
    return {
      label: "Verification rejected",
      tone: "border-rose-300/30 bg-rose-500/10 text-rose-100",
      showVerifyLink: true,
    };
  }

  if (verification.payout_status === "paid") {
    return {
      label: "Paid",
      tone: "border-emerald-300/30 bg-emerald-400/10 text-emerald-100",
      showVerifyLink: false,
    };
  }

  return {
    label: "Pending payment",
    tone: "border-amber-300/30 bg-amber-400/10 text-amber-100",
    showVerifyLink: false,
  };
}

function getMockPrizeAmount(matchCount) {
  return MOCK_PRIZE_BY_MATCH[matchCount] ?? 0;
}

export async function WinningsOverview({ userId }) {
  const [{ upcomingDraw, publishedDraws }, { wins, userEntries, verifications }] =
    await Promise.all([getDashboardDrawData(), getDashboardWinningsData(userId)]);

  const totalAmount = wins.reduce((sum, win) => sum + Number(win.amount ?? 0), 0);
  const totalMatches = userEntries.reduce(
    (sum, entry) => sum + Number(entry.match_count ?? 0),
    0,
  );
  const totalMockWinnings = userEntries.reduce(
    (sum, entry) => sum + getMockPrizeAmount(entry.match_count),
    0,
  );
  const userEntriesByDraw = new Map(userEntries.map((entry) => [entry.draw_id, entry]));
  const verificationsByDraw = new Map(
    verifications.map((verification) => [verification.draw_id, verification]),
  );
  const drawsNeedingVerification = userEntries.filter((entry) => {
    const verification = verificationsByDraw.get(entry.draw_id);
    return !verification || verification.status === "rejected";
  });

  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-400">
        Winnings Overview
      </p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white">
        Wins and payments
      </h2>

      <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/45 p-5">
        <p className="text-sm text-slate-400">Total amount won</p>
        <p className="mt-2 text-3xl font-semibold text-white">
          {formatCurrency(totalAmount)}
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-5">
          <p className="text-sm text-slate-400">Total matches</p>
          <p className="mt-2 text-3xl font-semibold text-white">{totalMatches}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-5">
          <p className="text-sm text-slate-400">Mock winnings amount</p>
          <p className="mt-2 text-3xl font-semibold text-white">
            {formatCurrency(totalMockWinnings)}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-cyan-300/20 bg-cyan-400/10 p-5">
        <p className="text-sm font-medium text-cyan-50">
          Play more to increase your chances
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/45 p-5">
        <p className="text-sm text-slate-400">Upcoming draw date</p>
        <p className="mt-2 text-lg font-semibold text-white">
          {upcomingDraw
            ? formatDate(getDrawDate(upcomingDraw.month, upcomingDraw.year), {
                timeZone: "UTC",
              })
            : "No upcoming draw scheduled"}
        </p>
        <p className="mt-2 text-sm text-slate-500">
          {upcomingDraw
            ? `Current jackpot rollover: ${formatCurrency(upcomingDraw.jackpot_rollover ?? 0)}`
            : "Publish a new draft to schedule the next monthly draw."}
        </p>
      </div>

      {drawsNeedingVerification.length ? (
        <div className="mt-6 rounded-2xl border border-cyan-300/30 bg-cyan-400/10 p-5">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-100">
            Verify your win
          </p>
          <ul className="mt-3 space-y-3 text-sm text-cyan-50">
            {drawsNeedingVerification.map((entry) => (
              <li key={entry.draw_id} className="flex flex-wrap items-center justify-between gap-3">
                <span>
                  Match {entry.match_count} for {formatCurrency(entry.prize_amount)}
                </span>
                <Link
                  href={`${appRoutes.dashboardVerifyBase}/${entry.draw_id}`}
                  className="inline-flex rounded-2xl bg-cyan-300 px-4 py-2 font-semibold text-slate-950 transition hover:bg-cyan-200"
                >
                  Verify this win
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {wins.length ? (
        <ul className="mt-6 space-y-3">
          {wins.map((win) => {
            const verification = win.draw_id
              ? verificationsByDraw.get(win.draw_id)
              : null;
            const state = getVerificationState(
              win.draw_id ? userEntriesByDraw.get(win.draw_id) : null,
              verification,
            );

            return (
              <li
                key={win.id}
                className="flex flex-col gap-3 rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-lg font-semibold text-white">
                    {formatCurrency(win.amount)}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Won on {formatDate(win.won_on, { timeZone: "UTC" })}
                  </p>
                  {state.showVerifyLink && win.draw_id ? (
                    <Link
                      href={`${appRoutes.dashboardVerifyBase}/${win.draw_id}`}
                      className="mt-2 inline-flex text-sm font-medium text-cyan-300 transition hover:text-cyan-200"
                    >
                      Verify your win
                    </Link>
                  ) : null}
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${state.tone}`}
                >
                  {state.label}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-8 text-sm leading-6 text-slate-400">
          No winnings have been recorded yet.
        </div>
      )}

      <div className="mt-6">
        <p className="text-sm font-medium uppercase tracking-[0.25em] text-slate-400">
          Past Draw Results
        </p>

        {publishedDraws.length ? (
          <ul className="mt-4 space-y-3">
            {publishedDraws.map((draw) => {
              const userEntry = userEntriesByDraw.get(draw.id);
              const verification = verificationsByDraw.get(draw.id);
              const state = getVerificationState(userEntry, verification);

              return (
                <li
                  key={draw.id}
                  className="rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-4 text-sm leading-6 text-slate-200"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">
                        {formatDate(getDrawDate(draw.month, draw.year), {
                          month: "long",
                          year: "numeric",
                          timeZone: "UTC",
                        })}
                      </p>
                      <p className="mt-1 text-slate-400">
                        Winning numbers: {draw.winning_numbers?.join(", ") || "Not available"}
                      </p>
                      <p className="mt-1 text-slate-500">
                        {userEntry
                          ? `You matched ${userEntry.match_count} and won ${formatCurrency(
                              userEntry.prize_amount,
                            )}.`
                          : "No winning entry recorded for your account."}
                      </p>
                      {userEntry?.matched_numbers?.length ? (
                        <p className="mt-1 text-slate-500">
                          Matched numbers: {userEntry.matched_numbers.join(", ")}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-col items-start gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${state.tone}`}
                      >
                        {state.label}
                      </span>
                      {state.showVerifyLink && userEntry ? (
                        <Link
                          href={`${appRoutes.dashboardVerifyBase}/${draw.id}`}
                          className="inline-flex rounded-2xl border border-cyan-300/30 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-100 transition hover:bg-cyan-400/10"
                        >
                          Verify your win
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-8 text-sm leading-6 text-slate-400">
            No past draw results have been published yet.
          </div>
        )}
      </div>
    </section>
  );
}
