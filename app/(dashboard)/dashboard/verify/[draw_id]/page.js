import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { WinnerVerificationForm } from "@/components/verifications/winner-verification-form";
import { appRoutes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

function VerificationStatusMessage({ verification }) {
  if (!verification) {
    return (
      <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-6 text-sm leading-6 text-slate-400">
        Upload a screenshot of your winning result to start the review process.
      </div>
    );
  }

  if (verification.status === "pending") {
    return (
      <div className="mt-6 rounded-2xl border border-amber-300/30 bg-amber-400/10 px-5 py-6 text-sm leading-6 text-amber-100">
        Your verification is pending review. You will see a payout update on your
        dashboard after an admin decision.
      </div>
    );
  }

  if (verification.status === "approved") {
    return (
      <div className="mt-6 rounded-2xl border border-emerald-300/30 bg-emerald-400/10 px-5 py-6 text-sm leading-6 text-emerald-100">
        Verification approved. Current payout status:{" "}
        {verification.payout_status === "paid" ? "Paid" : "Pending payment"}.
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-2xl border border-rose-300/30 bg-rose-500/10 px-5 py-6 text-sm leading-6 text-rose-100">
      Your previous verification was rejected. Upload a new screenshot to submit the
      win again.
    </div>
  );
}

export default async function VerifyWinnerPage({ params }) {
  const resolvedParams = await params;
  const drawId = resolvedParams?.draw_id;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(appRoutes.login);
  }

  const [{ data: drawEntry, error: drawEntryError }, { data: verification }] =
    await Promise.all([
      supabase
        .from("draw_entries")
        .select(
          "draw_id, match_count, prize_amount, matched_numbers, payout_status, draws(month, year, winning_numbers)",
        )
        .eq("draw_id", drawId)
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("winner_verifications")
        .select("status, payout_status, created_at")
        .eq("draw_id", drawId)
        .eq("user_id", user.id)
        .maybeSingle(),
    ]);

  if (drawEntryError) {
    throw new Error(drawEntryError.message);
  }

  if (!drawEntry) {
    notFound();
  }

  const draw = drawEntry.draws;
  const canSubmit = !verification || verification.status === "rejected";

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-6 py-8">
      <section className="rounded-[32px] border border-white/10 bg-slate-900/75 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur">
        <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300">
          Winner Verification
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
          Verify your win
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
          Submit a screenshot for admin review before payout is released for this
          draw.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-5">
            <p className="text-sm text-slate-400">Draw</p>
            <p className="mt-2 text-xl font-semibold text-white">
              {draw
                ? formatDate(new Date(Date.UTC(draw.year, draw.month - 1, 1)), {
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                  })
                : "Unknown draw"}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Winning numbers: {draw?.winning_numbers?.join(", ") || "Not available"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-5">
            <p className="text-sm text-slate-400">Prize</p>
            <p className="mt-2 text-xl font-semibold text-white">
              {formatCurrency(drawEntry.prize_amount)}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Match count: {drawEntry.match_count}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/45 p-5">
          <p className="text-sm text-slate-400">Matched numbers</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(drawEntry.matched_numbers ?? []).length ? (
              drawEntry.matched_numbers.map((number) => (
                <span
                  key={number}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-400/10 text-sm font-semibold text-cyan-100"
                >
                  {number}
                </span>
              ))
            ) : (
              <p className="text-sm text-slate-400">Matched numbers are not available.</p>
            )}
          </div>
        </div>

        <VerificationStatusMessage verification={verification} />

        {canSubmit ? <WinnerVerificationForm drawId={drawId} /> : null}

        <div className="mt-8">
          <Link
            href={appRoutes.dashboard}
            className="inline-flex rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-300/40 hover:bg-cyan-400/10 hover:text-white"
          >
            Back to Dashboard
          </Link>
        </div>
      </section>
    </div>
  );
}
