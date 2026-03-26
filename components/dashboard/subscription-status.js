import Link from "next/link";

import { getDashboardProfile } from "@/lib/dashboard/data";
import { appRoutes } from "@/lib/routes";
import { formatDate } from "@/lib/utils";

export async function SubscriptionStatus({ userId }) {
  const profile = await getDashboardProfile(userId);

  const status = profile?.subscription_status ?? "inactive";
  const planName = profile?.subscription_plan ?? null;
  const renewalDate = profile?.subscription_end_date ?? null;

  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-400">
        Subscription Status
      </p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white">
        Billing overview
      </h2>

      {!planName && !renewalDate ? (
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-8 text-sm leading-6 text-slate-400">
            No subscription data is available yet.
          </div>
          <Link
            href={appRoutes.subscribe}
            className="inline-flex rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            View Plans
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
              <p className="text-sm text-slate-400">Plan</p>
              <p className="mt-2 text-lg font-semibold text-white">
                {planName ?? "Not set"}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
              <p className="text-sm text-slate-400">Status</p>
              <p className="mt-2 text-lg font-semibold capitalize text-white">
                {status}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
              <p className="text-sm text-slate-400">Renewal</p>
              <p className="mt-2 text-lg font-semibold text-white">
                {renewalDate ? formatDate(renewalDate) : "Not scheduled"}
              </p>
            </div>
          </div>

          <Link
            href={appRoutes.subscribe}
            className="inline-flex rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-300/40 hover:bg-cyan-400/10 hover:text-white"
          >
            Manage Subscription
          </Link>
        </div>
      )}
    </section>
  );
}
