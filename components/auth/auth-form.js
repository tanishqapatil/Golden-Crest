"use client";

import Link from "next/link";

import { InputField } from "@/components/ui/input-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useAuthFormState } from "@/hooks/use-auth-form-state";

export function AuthForm({
  action,
  title,
  description,
  submitLabel,
  switchLabel,
  switchHref,
  fields,
  eyebrow,
}) {
  const [state, formAction] = useAuthFormState(action);

  return (
    <div className="grid w-full items-stretch gap-8 py-6 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="rounded-[32px] border border-white/10 bg-white/[0.06] p-8 shadow-2xl shadow-sky-950/30 backdrop-blur xl:p-10">
        <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300">
          {eyebrow}
        </p>
        <h1 className="mt-6 max-w-lg text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">
          {description}
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-5">
            <p className="text-3xl font-semibold text-white">3 core routes</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Auth and dashboard flows are separated cleanly with App Router
              route groups.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-5">
            <p className="text-3xl font-semibold text-white">Reusable UI</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Shared form fields, navigation, and dashboard sections keep the
              codebase easier to extend.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-[32px] border border-white/10 bg-slate-950/80 p-8 shadow-2xl shadow-slate-950/50 backdrop-blur xl:p-10">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-slate-400">
            Secure Access
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-white">
            Continue to your workspace
          </h2>
        </div>

        <form className="mt-8 space-y-4" action={formAction}>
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

          {fields.map((field) => (
            <InputField
              key={field.id}
              defaultValue={state.values?.[field.id] ?? ""}
              {...field}
            />
          ))}

          <SubmitButton
            pendingLabel="Working..."
            className="mt-2 inline-flex w-full items-center justify-center rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-cyan-400/70"
          >
            {submitLabel}
          </SubmitButton>
        </form>

        <p className="mt-6 text-sm leading-6 text-slate-400">
          {switchLabel}{" "}
          <Link
            href={switchHref}
            className="font-medium text-cyan-300 transition hover:text-cyan-200"
          >
            Switch here
          </Link>
        </p>
      </section>
    </div>
  );
}
