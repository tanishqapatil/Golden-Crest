"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { SubmitButton } from "@/components/ui/submit-button";
import { createScoreAction } from "@/lib/scores/actions";

const initialState = {
  error: "",
  success: "",
  values: {
    score: "",
    played_on: "",
  },
  refreshToken: 0,
};

export function ScoreEntryFormContent({ formAction, state, embedded = false }) {
  const containerClassName = embedded
    ? ""
    : "rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-xl shadow-slate-950/30 backdrop-blur";
  const formKey = state.refreshToken ? `score-form-${state.refreshToken}` : "score-form";

  return (
    <section className={containerClassName}>
      <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-400">
        Add Score
      </p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white">
        Enter your next result
      </h2>
      <p className="mt-3 text-sm leading-6 text-slate-300">
        Scores must be between 1 and 45. Both the score and played date are
        required before saving.
      </p>

      <form key={formKey} action={formAction} className="mt-8 space-y-4">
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

        <label htmlFor="score" className="block space-y-2">
          <span className="text-sm font-medium text-slate-200">Score</span>
          <input
            id="score"
            name="score"
            type="number"
            min="1"
            max="45"
            required
            defaultValue={state.values.score}
            placeholder="Enter a score between 1 and 45"
            className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/70 focus:bg-white/[0.06]"
          />
        </label>

        <label htmlFor="played_on" className="block space-y-2">
          <span className="text-sm font-medium text-slate-200">Played on</span>
          <input
            id="played_on"
            name="played_on"
            type="date"
            required
            defaultValue={state.values.played_on}
            className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-300/70 focus:bg-white/[0.06]"
          />
        </label>

        <SubmitButton
          pendingLabel="Saving..."
          className="inline-flex w-full items-center justify-center rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-cyan-400/70"
        >
          Save Score
        </SubmitButton>
      </form>

      <p className="mt-4 text-xs uppercase tracking-[0.2em] text-slate-500">
        Maximum stored scores: 5
      </p>
    </section>
  );
}

export function ScoreEntryForm({ embedded = false }) {
  const router = useRouter();
  const [state, formAction] = useActionState(createScoreAction, initialState);

  useEffect(() => {
    if (!state.success || !state.refreshToken) {
      return;
    }

    router.refresh();
  }, [router, state.refreshToken, state.success]);

  return (
    <ScoreEntryFormContent
      embedded={embedded}
      formAction={formAction}
      state={state}
    />
  );
}
