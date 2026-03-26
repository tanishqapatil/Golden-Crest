import { SubmitButton } from "@/components/ui/submit-button";

export function DashboardHeader({ user, logoutAction }) {
  const isActiveSubscriber = user.subscriptionStatus === "active";

  return (
    <header className="rounded-[32px] border border-white/10 bg-slate-900/75 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur md:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300">
            Dashboard
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white md:text-4xl">
            Team workspace overview
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-300">
            Monitor delivery, activity, and priorities from one modular page
            composed of reusable dashboard sections.
          </p>
        </div>

        <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400 text-lg font-semibold text-slate-950">
              {user.initials}
            </div>
            <div>
              <p className="font-semibold text-white">{user.name}</p>
              <p className="text-sm text-slate-400">{user.role}</p>
              <p className="text-sm text-slate-500">{user.email}</p>
              {user.createdAt ? (
                <p className="text-xs uppercase tracking-[0.2em] text-slate-600">
                  Joined {new Date(user.createdAt).toLocaleDateString()}
                </p>
              ) : null}
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Subscription {isActiveSubscriber ? "active" : "inactive"}
                {user.subscriptionPlan ? ` · ${user.subscriptionPlan}` : ""}
              </p>
            </div>
          </div>

          <form action={logoutAction}>
            <SubmitButton
              pendingLabel="Logging out..."
              className="inline-flex items-center justify-center rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-300/40 hover:bg-cyan-400/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              Logout
            </SubmitButton>
          </form>
        </div>
      </div>
    </header>
  );
}
