"use client";

import { useActionState } from "react";

import { SubmitButton } from "@/components/ui/submit-button";
import { submitWinnerVerificationAction } from "@/lib/winner-verifications/actions";

export function WinnerVerificationForm({ drawId }) {
  const [state, formAction] = useActionState(submitWinnerVerificationAction, {
    error: "",
    success: "",
  });

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <input type="hidden" name="draw_id" value={drawId} />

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

      <label className="block space-y-2">
        <span className="text-sm font-medium text-slate-200">Screenshot</span>
        <input
          name="verification_file"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/jpg"
          required
          className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-100 outline-none transition file:mr-4 file:rounded-xl file:border-0 file:bg-cyan-400 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-950 hover:file:bg-cyan-300 focus:border-cyan-300/70 focus:bg-white/[0.06]"
        />
      </label>

      <SubmitButton
        pendingLabel="Submitting..."
        className="inline-flex rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-cyan-400/70"
      >
        Submit Verification
      </SubmitButton>
    </form>
  );
}
