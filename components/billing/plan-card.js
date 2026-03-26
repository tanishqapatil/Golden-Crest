"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PlanCard({ plan }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleCheckout() {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ planId: plan.id }),
      });

      const data = await response.json();

      if (!response.ok || !data.url) {
        setError(data.error || "Unable to start checkout.");
        return;
      }

      router.push(data.url);
    } catch {
      setError("Unable to start checkout.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <article className="rounded-[32px] border border-white/10 bg-slate-900/75 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300">
            {plan.label}
          </p>
          <h2 className="mt-4 text-3xl font-semibold text-white">{plan.name}</h2>
        </div>

        {plan.isBestValue ? (
          <span className="rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-emerald-200">
            Best Value
          </span>
        ) : null}
      </div>

      <p className="mt-6 text-5xl font-semibold tracking-tight text-white">
        {plan.priceDisplay}
      </p>
      <p className="mt-2 text-sm text-slate-400">{plan.subtext}</p>

      <ul className="mt-8 space-y-3">
        {plan.features.map((feature) => (
          <li
            key={feature}
            className="rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-3 text-sm leading-6 text-slate-200"
          >
            {feature}
          </li>
        ))}
      </ul>

      {error ? (
        <p className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          {error}
        </p>
      ) : null}

      <button
        type="button"
        onClick={handleCheckout}
        disabled={isLoading}
        className="mt-8 inline-flex w-full items-center justify-center rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-cyan-400/70"
      >
        {isLoading ? "Redirecting..." : `Choose ${plan.name}`}
      </button>
    </article>
  );
}
