"use client";

import { useActionState } from "react";

import { AdminSectionShell } from "@/components/admin/admin-section-shell";
import { SubmitButton } from "@/components/ui/submit-button";
import { handleDrawAdminAction } from "@/lib/admin/actions";
import { getDrawDate } from "@/lib/draw";
import { formatCurrency, formatDate } from "@/lib/utils";

function DrawStatusBadge({ status }) {
  const className =
    status === "published"
      ? "border-emerald-300/30 bg-emerald-400/10 text-emerald-100"
      : "border-amber-300/30 bg-amber-400/10 text-amber-100";

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${className}`}
    >
      {status}
    </span>
  );
}

export function DrawsAdminSection({
  initialMonth,
  initialYear,
  pastDraws,
}) {
  const [state, formAction] = useActionState(handleDrawAdminAction, {
    error: "",
    success: "",
    values: {
      month: String(initialMonth),
      year: String(initialYear),
    },
    preview: null,
  });

  return (
    <AdminSectionShell
      id="draws"
      eyebrow="Draws"
      title="Run and review monthly draws"
      description="Preview winning numbers before publishing, then review published history and winner counts."
    >
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
        <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-5">
          <form action={formAction} className="space-y-4">
            <input type="hidden" name="intent" value="preview" />

            {state.error ? (
              <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {state.error}
              </div>
            ) : null}

            {state.success ? (
              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
                {state.success}
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <label htmlFor="draw-month" className="block space-y-2">
                <span className="text-sm font-medium text-slate-200">Month</span>
                <input
                  id="draw-month"
                  name="month"
                  type="number"
                  min="1"
                  max="12"
                  required
                  defaultValue={state.values.month}
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-300/70 focus:bg-white/[0.06]"
                />
              </label>

              <label htmlFor="draw-year" className="block space-y-2">
                <span className="text-sm font-medium text-slate-200">Year</span>
                <input
                  id="draw-year"
                  name="year"
                  type="number"
                  min="2024"
                  required
                  defaultValue={state.values.year}
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-300/70 focus:bg-white/[0.06]"
                />
              </label>
            </div>

            <SubmitButton
              pendingLabel="Generating preview..."
              className="inline-flex rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-cyan-400/70"
            >
              Preview Draw
            </SubmitButton>
          </form>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-400">
            Result Preview
          </p>

          {state.preview ? (
            <div className="mt-4 space-y-5">
              <div>
                <p className="text-lg font-semibold text-white">
                  {formatDate(getDrawDate(state.preview.month, state.preview.year), {
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  Active subscribers checked: {state.preview.subscriberCount}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {state.preview.winningNumbers.map((number) => (
                  <span
                    key={number}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-400/10 text-sm font-semibold text-cyan-100"
                  >
                    {number}
                  </span>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="text-sm text-slate-400">Prize pool</p>
                  <p className="mt-2 text-xl font-semibold text-white">
                    {formatCurrency(state.preview.totalPool)}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="text-sm text-slate-400">Total winners</p>
                  <p className="mt-2 text-xl font-semibold text-white">
                    {state.preview.winnersCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="text-sm text-slate-400">Next rollover</p>
                  <p className="mt-2 text-xl font-semibold text-white">
                    {formatCurrency(state.preview.rolloverAmount)}
                  </p>
                </div>
              </div>

              <ul className="space-y-3">
                {state.preview.tierSummary.map((tier) => (
                  <li
                    key={tier.matchCount}
                    className="rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-4 text-sm text-slate-200"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="font-semibold text-white">{tier.matchCount}-match tier</p>
                      <p className="text-slate-400">{tier.winnersCount} winners</p>
                    </div>
                    <p className="mt-2 text-slate-400">
                      Tier pool: {formatCurrency(tier.tierPool)}
                    </p>
                    <p className="mt-1 text-slate-500">
                      Prize per winner:{" "}
                      {tier.winnersCount > 0
                        ? formatCurrency(tier.prizePerWinner)
                        : "No payout"}
                    </p>
                  </li>
                ))}
              </ul>

              <form action={formAction}>
                <input type="hidden" name="intent" value="publish" />
                <input type="hidden" name="month" value={state.values.month} />
                <input type="hidden" name="year" value={state.values.year} />
                <input
                  type="hidden"
                  name="winning_numbers"
                  value={state.preview.winningNumbers.join(",")}
                />
                <SubmitButton
                  pendingLabel="Publishing draw..."
                  className="inline-flex rounded-2xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-emerald-400/70"
                >
                  Confirm Publish
                </SubmitButton>
              </form>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-8 text-sm leading-6 text-slate-400">
              Generate a preview to inspect the winning numbers and payout breakdown
              before publishing the draw.
            </div>
          )}
        </div>
      </div>

      <div className="mt-8">
        <p className="text-sm font-medium uppercase tracking-[0.25em] text-slate-400">
          Past Draws
        </p>

        {pastDraws.length ? (
          <div className="mt-4 overflow-hidden rounded-[28px] border border-white/10">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/10 text-left text-sm text-slate-200">
                <thead className="bg-slate-950/50 text-xs uppercase tracking-[0.2em] text-slate-400">
                  <tr>
                    <th className="px-4 py-4 font-medium">Draw</th>
                    <th className="px-4 py-4 font-medium">Status</th>
                    <th className="px-4 py-4 font-medium">Winning numbers</th>
                    <th className="px-4 py-4 font-medium">Winner counts</th>
                    <th className="px-4 py-4 font-medium">Rollover</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 bg-white/[0.03]">
                  {pastDraws.map((draw) => (
                    <tr key={draw.id} className="align-top">
                      <td className="px-4 py-4">
                        <p className="font-semibold text-white">
                          {formatDate(getDrawDate(draw.month, draw.year), {
                            month: "long",
                            year: "numeric",
                            timeZone: "UTC",
                          })}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <DrawStatusBadge status={draw.status} />
                      </td>
                      <td className="px-4 py-4 text-slate-300">
                        {draw.winning_numbers?.length
                          ? draw.winning_numbers.join(", ")
                          : "Not published"}
                      </td>
                      <td className="px-4 py-4 text-slate-300">
                        5-match: {draw.winnerCounts[5]} | 4-match: {draw.winnerCounts[4]} |
                        3-match: {draw.winnerCounts[3]}
                      </td>
                      <td className="px-4 py-4 text-slate-300">
                        {formatCurrency(draw.jackpot_rollover ?? 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-8 text-sm leading-6 text-slate-400">
            No draws have been published yet.
          </div>
        )}
      </div>
    </AdminSectionShell>
  );
}
