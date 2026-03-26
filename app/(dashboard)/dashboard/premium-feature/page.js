import Link from "next/link";
import { redirect } from "next/navigation";

import { appRoutes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Premium Feature | Workspace Portal",
};

export default async function PremiumFeaturePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(appRoutes.login);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_status")
    .eq("id", user.id)
    .maybeSingle();

  const isActiveSubscriber = profile?.subscription_status === "active";

  if (!isActiveSubscriber) {
    return (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-3xl items-center justify-center px-6">
        <div className="w-full rounded-[32px] border border-white/10 bg-slate-900/75 p-8 text-center shadow-2xl shadow-slate-950/40 backdrop-blur">
          <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300">
            Subscription Required
          </p>
          <h1 className="mt-4 text-3xl font-semibold text-white">
            You need an active subscription
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-300">
            This feature is available to paying subscribers only.
          </p>
          <Link
            href={appRoutes.subscribe}
            className="mt-8 inline-flex rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Go to Subscribe
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-4xl flex-col gap-6 px-6 py-8">
      <section className="rounded-[32px] border border-white/10 bg-slate-900/75 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur">
        <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300">
          Premium Feature
        </p>
        <h1 className="mt-4 text-3xl font-semibold text-white">
          Subscriber-only workspace insights
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
          Your subscription is active, so this feature route is available. Use
          this page as the base for gated analytics, exports, or premium tools.
        </p>
      </section>
    </div>
  );
}
