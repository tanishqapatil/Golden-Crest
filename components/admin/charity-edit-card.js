"use client";

import { useActionState } from "react";

import { SubmitButton } from "@/components/ui/submit-button";
import {
  deleteCharityAction,
  updateCharityAction,
} from "@/lib/admin/actions";

export function CharityEditCard({ charity }) {
  const [state, formAction] = useActionState(updateCharityAction, {
    error: "",
    success: "",
    values: {
      name: charity.name,
      description: charity.description,
      image_url: charity.image_url,
      website: charity.website,
      featured: charity.featured,
    },
  });

  return (
    <article className="rounded-[28px] border border-white/10 bg-slate-950/45 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-white">{charity.name}</h3>
          <p className="mt-2 text-sm text-slate-400">
            Update the directory copy, media, website, and featured state.
          </p>
        </div>
        {charity.featured ? (
          <span className="rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-100">
            Featured
          </span>
        ) : null}
      </div>

      <form action={formAction} className="mt-5 space-y-4">
        <input type="hidden" name="charity_id" value={charity.id} />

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
            className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-300/70 focus:bg-white/[0.06]"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-200">Description</span>
          <textarea
            name="description"
            required
            rows={4}
            defaultValue={state.values.description}
            className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-300/70 focus:bg-white/[0.06]"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-200">Image URL</span>
          <input
            name="image_url"
            required
            defaultValue={state.values.image_url}
            className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-300/70 focus:bg-white/[0.06]"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-200">Website</span>
          <input
            name="website"
            required
            defaultValue={state.values.website}
            className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-300/70 focus:bg-white/[0.06]"
          />
        </label>

        <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-200">
          <input
            name="featured"
            type="checkbox"
            defaultChecked={state.values.featured}
            className="h-4 w-4 rounded border-white/20 bg-slate-950 text-cyan-300"
          />
          Featured charity
        </label>

        <div className="flex flex-wrap gap-3">
          <SubmitButton
            pendingLabel="Saving..."
            className="inline-flex rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-cyan-400/70"
          >
            Save Changes
          </SubmitButton>
        </div>
      </form>

      <form action={deleteCharityAction} className="mt-4">
        <input type="hidden" name="charity_id" value={charity.id} />
        <SubmitButton
          pendingLabel="Deleting..."
          className="inline-flex rounded-2xl border border-rose-300/30 bg-rose-500/10 px-5 py-3 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-70"
        >
          Delete Charity
        </SubmitButton>
      </form>
    </article>
  );
}
