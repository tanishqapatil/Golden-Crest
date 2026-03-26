import { redirect } from "next/navigation";

import { PlanCard } from "@/components/billing/plan-card";
import { appRoutes } from "@/lib/routes";
import { subscriptionPlans } from "@/lib/billing/plans";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Subscribe | Workspace Portal",
};

export default async function SubscribePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(appRoutes.login);
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8">
      <section className="rounded-[32px] border border-white/10 bg-slate-900/75 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur">
        <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300">
          Billing
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
          Choose your subscription
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
          Pick a billing cycle and continue to Stripe Checkout to activate your
          subscription.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        {subscriptionPlans.map((plan) => (
          <PlanCard key={plan.id} plan={plan} />
        ))}
      </section>
    </div>
  );
}
