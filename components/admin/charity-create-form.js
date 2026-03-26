"use client";

import { useActionState } from "react";

import { SubmitButton } from "@/components/ui/submit-button";
import { createCharityAction } from "@/lib/admin/actions";

export function CharityCreateForm() {
  const [state, formAction] = useActionState(createCharityAction, {
    error: "",
    success: "",
    values: {
      name: "",
      description: "",
      image_url: "",
      website: "",
      featured: false,
    },
  });

  return (
    <form action={formAction} className="space-y-4 rounded-[28px] border border-white/10 bg-slate-950/45 p-5">
      <div>
        <p className="text-lg font-semibold text-white">Add charity</p>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Create a new charity record for the public directory and dashboard selection.
        </p>
      </div>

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
        <span className="text-sm font-medium text-slate-200">Name</span>
        <input
          name="name"
          required
          defaultValue={state.values.name}
          className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/70 focus:bg-white/[0.06]"
        />
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium text-slate-200">Description</span>
        <textarea
          name="description"
          required
          rows={4}
          defaultValue={state.values.description}
          className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/70 focus:bg-white/[0.06]"
        />
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium text-slate-200">Image URL</span>
        <input
          name="image_url"
          required
          defaultValue={state.values.image_url}
          className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/70 focus:bg-white/[0.06]"
        />
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium text-slate-200">Website</span>
        <input
          name="website"
          required
          defaultValue={state.values.website}
          className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/70 focus:bg-white/[0.06]"
        />
      </label>

      <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-200">
        <input
          name="featured"
          type="checkbox"
          defaultChecked={state.values.featured}
          className="h-4 w-4 rounded border-white/20 bg-slate-950 text-cyan-300"
        />
        Mark as featured
      </label>

      <SubmitButton
        pendingLabel="Adding charity..."
        className="inline-flex rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-cyan-400/70"
      >
        Add Charity
      </SubmitButton>
    </form>
  );
}
