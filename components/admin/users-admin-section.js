import Link from "next/link";

import { AdminSectionShell } from "@/components/admin/admin-section-shell";
import { appRoutes } from "@/lib/routes";
import { formatDate } from "@/lib/utils";

function SubscriptionBadge({ status }) {
  const className =
    status === "active"
      ? "border-emerald-300/30 bg-emerald-400/10 text-emerald-100"
      : "border-slate-300/20 bg-white/[0.04] text-slate-300";

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${className}`}
    >
      {status ?? "inactive"}
    </span>
  );
}

export function UsersAdminSection({
  users,
  selectedUserId,
  selectedUser,
  selectedUserScores,
}) {
  return (
    <AdminSectionShell
      id="users"
      eyebrow="Users"
      title="Audit user accounts and scores"
      description="Review active accounts, inspect subscription state, and drill into an individual user's profile and stored scores."
    >
      {users.length ? (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
          <div className="overflow-hidden rounded-[28px] border border-white/10">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/10 text-left text-sm text-slate-200">
                <thead className="bg-slate-950/50 text-xs uppercase tracking-[0.2em] text-slate-400">
                  <tr>
                    <th className="px-4 py-4 font-medium">Name</th>
                    <th className="px-4 py-4 font-medium">Email</th>
                    <th className="px-4 py-4 font-medium">Plan</th>
                    <th className="px-4 py-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 bg-white/[0.03]">
                  {users.map((user) => {
                    const href = {
                      pathname: appRoutes.admin,
                      query: { userId: user.id },
                      hash: "users",
                    };
                    const isSelected = selectedUserId === user.id;
                    const cellClassName = isSelected
                      ? "bg-cyan-400/10 text-white"
                      : "text-slate-200 transition hover:bg-white/[0.03]";

                    return (
                      <tr key={user.id}>
                        <td className={`px-4 py-4 ${cellClassName}`}>
                          <Link href={href} className="block">
                            <p className="font-semibold text-white">
                              {user.full_name || "Unnamed user"}
                            </p>
                          </Link>
                        </td>
                        <td className={`px-4 py-4 ${cellClassName}`}>
                          <Link href={href} className="block">
                            {user.email || "No email"}
                          </Link>
                        </td>
                        <td className={`px-4 py-4 ${cellClassName}`}>
                          <Link href={href} className="block">
                            {user.subscription_plan || "No plan"}
                          </Link>
                        </td>
                        <td className={`px-4 py-4 ${cellClassName}`}>
                          <Link href={href} className="block">
                            <SubscriptionBadge status={user.subscription_status} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-5">
            {selectedUser ? (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-400">
                    Selected User
                  </p>
                  <h3 className="mt-3 text-2xl font-semibold text-white">
                    {selectedUser.full_name || "Unnamed user"}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    {selectedUser.email || "No email on file"}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="text-sm text-slate-400">Role</p>
                    <p className="mt-2 text-lg font-semibold capitalize text-white">
                      {selectedUser.role || "user"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="text-sm text-slate-400">Joined</p>
                    <p className="mt-2 text-lg font-semibold text-white">
                      {selectedUser.created_at
                        ? formatDate(selectedUser.created_at)
                        : "Unknown"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="text-sm text-slate-400">Subscription plan</p>
                    <p className="mt-2 text-lg font-semibold text-white">
                      {selectedUser.subscription_plan || "No plan"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="text-sm text-slate-400">Subscription status</p>
                    <div className="mt-2">
                      <SubscriptionBadge status={selectedUser.subscription_status} />
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.25em] text-slate-400">
                    Stored Scores
                  </p>

                  {selectedUserScores.length ? (
                    <ul className="mt-4 space-y-3">
                      {selectedUserScores.map((score) => (
                        <li
                          key={score.id}
                          className="rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-4"
                        >
                          <p className="text-lg font-semibold text-white">
                            Score {score.score}
                          </p>
                          <p className="mt-1 text-sm text-slate-400">
                            Played on {formatDate(score.played_on, { timeZone: "UTC" })}
                          </p>
                          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">
                            Added {formatDate(score.created_at)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="mt-4 rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-8 text-sm leading-6 text-slate-400">
                      This user has not stored any scores yet.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-8 text-sm leading-6 text-slate-400">
                Select a user from the table to review their profile details and latest
                scores.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-8 text-sm leading-6 text-slate-400">
          No user profiles are available yet.
        </div>
      )}
    </AdminSectionShell>
  );
}
