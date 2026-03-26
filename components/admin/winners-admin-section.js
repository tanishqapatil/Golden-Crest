import { AdminSectionShell } from "@/components/admin/admin-section-shell";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  markPayoutCompleteAction,
  reviewWinnerVerificationAction,
} from "@/lib/admin/actions";
import { getDrawDate } from "@/lib/draw";
import { formatCurrency, formatDate } from "@/lib/utils";

function VerificationBadge({ verification }) {
  if (!verification) {
    return (
      <span className="rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-100">
        Awaiting upload
      </span>
    );
  }

  const className =
    verification.status === "approved"
      ? "border-emerald-300/30 bg-emerald-400/10 text-emerald-100"
      : verification.status === "rejected"
        ? "border-rose-300/30 bg-rose-500/10 text-rose-100"
        : "border-amber-300/30 bg-amber-400/10 text-amber-100";

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${className}`}
    >
      {verification.status}
    </span>
  );
}

function PayoutBadge({ verification }) {
  if (!verification || verification.status !== "approved") {
    return (
      <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
        Not ready
      </span>
    );
  }

  const className =
    verification.payout_status === "paid"
      ? "border-emerald-300/30 bg-emerald-400/10 text-emerald-100"
      : "border-amber-300/30 bg-amber-400/10 text-amber-100";

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${className}`}
    >
      {verification.payout_status === "paid" ? "Paid" : "Pending payment"}
    </span>
  );
}

export function WinnersAdminSection({ winners }) {
  return (
    <AdminSectionShell
      id="winners"
      eyebrow="Winners"
      title="Track winners and payout progress"
      description="Review uploaded winner screenshots, approve or reject verifications, and manually mark approved payouts as paid."
    >
      {winners.length ? (
        <div className="overflow-hidden rounded-[28px] border border-white/10">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10 text-left text-sm text-slate-200">
              <thead className="bg-slate-950/50 text-xs uppercase tracking-[0.2em] text-slate-400">
                <tr>
                  <th className="px-4 py-4 font-medium">User</th>
                  <th className="px-4 py-4 font-medium">Draw</th>
                  <th className="px-4 py-4 font-medium">Match and prize</th>
                  <th className="px-4 py-4 font-medium">Verification</th>
                  <th className="px-4 py-4 font-medium">Payout</th>
                  <th className="px-4 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 bg-white/[0.03]">
                {winners.map((winner) => (
                  <tr key={winner.id} className="align-top">
                    <td className="px-4 py-4">
                      <p className="font-semibold text-white">
                        {winner.userName || "Unknown user"}
                      </p>
                      <p className="mt-1 text-slate-400">{winner.userEmail || "No email"}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-white">
                        {winner.draw
                          ? formatDate(getDrawDate(winner.draw.month, winner.draw.year), {
                              month: "long",
                              year: "numeric",
                              timeZone: "UTC",
                            })
                          : "Unknown draw"}
                      </p>
                      <p className="mt-1 text-slate-400">
                        {winner.draw?.winning_numbers?.length
                          ? `Numbers: ${winner.draw.winning_numbers.join(", ")}`
                          : "Winning numbers unavailable"}
                      </p>
                      {winner.matched_numbers?.length ? (
                        <p className="mt-1 text-slate-500">
                          Matched: {winner.matched_numbers.join(", ")}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-white">
                        {winner.match_count} matches
                      </p>
                      <p className="mt-1 text-slate-400">
                        {formatCurrency(winner.prize_amount)}
                      </p>
                      <p className="mt-1 text-slate-500">
                        Recorded {formatDate(winner.created_at)}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col items-start gap-3">
                        <VerificationBadge verification={winner.verification} />
                        {winner.verificationImageUrl ? (
                          <a
                            href={winner.verificationImageUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex rounded-2xl border border-white/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200 transition hover:border-cyan-300/40 hover:bg-cyan-400/10 hover:text-white"
                          >
                            View screenshot
                          </a>
                        ) : (
                          <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
                            No upload yet
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <PayoutBadge verification={winner.verification} />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col items-start gap-3">
                        {winner.verification?.status === "pending" ? (
                          <>
                            <form action={reviewWinnerVerificationAction}>
                              <input type="hidden" name="draw_id" value={winner.draw_id} />
                              <input type="hidden" name="user_id" value={winner.user_id} />
                              <input type="hidden" name="status" value="approved" />
                              <SubmitButton
                                pendingLabel="Updating..."
                                className="inline-flex rounded-2xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-emerald-400/70"
                              >
                                Approve
                              </SubmitButton>
                            </form>
                            <form action={reviewWinnerVerificationAction}>
                              <input type="hidden" name="draw_id" value={winner.draw_id} />
                              <input type="hidden" name="user_id" value={winner.user_id} />
                              <input type="hidden" name="status" value="rejected" />
                              <SubmitButton
                                pendingLabel="Updating..."
                                className="inline-flex rounded-2xl border border-rose-300/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-70"
                              >
                                Reject
                              </SubmitButton>
                            </form>
                          </>
                        ) : null}

                        {winner.verification?.status === "approved" &&
                        winner.verification?.payout_status !== "paid" ? (
                          <form action={markPayoutCompleteAction}>
                            <input type="hidden" name="draw_entry_id" value={winner.id} />
                            <input type="hidden" name="draw_id" value={winner.draw_id} />
                            <input type="hidden" name="user_id" value={winner.user_id} />
                            <SubmitButton
                              pendingLabel="Updating..."
                              className="inline-flex rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-cyan-400/70"
                            >
                              Mark Paid
                            </SubmitButton>
                          </form>
                        ) : null}

                        {!winner.verification ? (
                          <p className="text-sm text-slate-400">Waiting for user upload</p>
                        ) : null}

                        {winner.verification?.status === "rejected" ? (
                          <p className="text-sm text-slate-400">
                            Waiting for the user to submit a new screenshot.
                          </p>
                        ) : null}

                        {winner.verification?.status === "approved" &&
                        winner.verification?.payout_status === "paid" ? (
                          <p className="text-sm text-slate-400">Payout completed</p>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-8 text-sm leading-6 text-slate-400">
          No winning entries have been recorded yet.
        </div>
      )}
    </AdminSectionShell>
  );
}
