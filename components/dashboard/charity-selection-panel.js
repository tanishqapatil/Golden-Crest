"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { SubmitButton } from "@/components/ui/submit-button";
import { saveCharityContributionAction } from "@/lib/charities/actions";
import { appRoutes } from "@/lib/routes";

export function CharitySelectionPanel({
  charities,
  currentContribution,
  featuredCharities,
}) {
  const [state, formAction] = useActionState(saveCharityContributionAction, {
    error: "",
    success: "",
    values: {
      charity_id: currentContribution?.charity_id ?? "",
      percentage: String(currentContribution?.percentage ?? 10),
    },
  });
  const initialCharityId = currentContribution?.charity_id ?? "";
  const [selectedCharityId, setSelectedCharityId] = useState(
    state.values.charity_id || initialCharityId,
  );

  function handleCharityChange(event) {
    setSelectedCharityId(event.target.value);
  }

  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-400">
        Charity Selection
      </p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white">
        Choose where your contribution goes
      </h2>
      <p className="mt-3 text-sm leading-6 text-slate-300">
        Pick a charity and set your contribution percentage. You can update your
        selection at any time from this dashboard.
      </p>

      {featuredCharities.length > 0 ? (
        <div className="mt-6 flex flex-wrap gap-2">
          {featuredCharities.map((charity) => (
            <span
              key={charity.id}
              className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-100"
            >
              {charity.name}
            </span>
          ))}
        </div>
      ) : null}

      {currentContribution ? (
        <div className="mt-6 rounded-2xl border border-cyan-300/20 bg-cyan-400/10 px-4 py-4 text-sm leading-6 text-cyan-100">
          Current selection: {currentContribution.charity_name} at{" "}
          {currentContribution.percentage}%.
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-4 py-6 text-sm leading-6 text-slate-400">
          No charity has been selected yet. Choose one below and set a
          contribution percentage to get started.
        </div>
      )}

      {charities.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-4 py-6 text-sm leading-6 text-slate-400">
          No charities are available yet. Add charity records to the database to
          enable selection from the dashboard.
        </div>
      ) : null}

      <form action={formAction} className="mt-6 space-y-4">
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

        <label htmlFor="charity_id" className="block space-y-2">
          <span className="text-sm font-medium text-slate-200">Charity</span>
          <select
            id="charity_id"
            name="charity_id"
            required
            disabled={charities.length === 0}
            value={selectedCharityId}
            onChange={handleCharityChange}
            className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-300/70 focus:bg-white/[0.06]"
          >
            <option value="" disabled className="bg-slate-900 text-slate-400">
              Select a charity
            </option>
            {charities.map((charity) => (
              <option
                key={charity.id}
                value={charity.id}
                className="bg-slate-900 text-slate-100"
              >
                {charity.name}
              </option>
            ))}
          </select>
        </label>

        <label htmlFor="percentage" className="block space-y-2">
          <span className="text-sm font-medium text-slate-200">
            Contribution percentage
          </span>
          <input
            id="percentage"
            name="percentage"
            type="number"
            min="10"
            required
            disabled={charities.length === 0}
            defaultValue={state.values.percentage}
            className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-300/70 focus:bg-white/[0.06]"
          />
        </label>

        <SubmitButton
          disabled={charities.length === 0}
          pendingLabel="Saving..."
          className="inline-flex w-full items-center justify-center rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-cyan-400/70"
        >
          Save Charity Selection
        </SubmitButton>
      </form>

      <div className="mt-6">
        <Link
          href={appRoutes.charities}
          className="inline-flex rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-300/40 hover:bg-cyan-400/10 hover:text-white"
        >
          Browse Charity Directory
        </Link>
      </div>
    </section>
  );
}
