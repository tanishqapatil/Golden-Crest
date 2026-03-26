import { CharitiesAdminSection } from "@/components/admin/charities-admin-section";
import { DrawsAdminSection } from "@/components/admin/draws-admin-section";
import { UsersAdminSection } from "@/components/admin/users-admin-section";
import { WinnersAdminSection } from "@/components/admin/winners-admin-section";
import { getDrawMonthYear } from "@/lib/draw";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getWinnerVerificationBucket,
  getWinnerVerificationObjectPath,
} from "@/lib/winner-verifications";

export const metadata = {
  title: "Admin | Workspace Portal",
};

function unwrapData(result, fallback = []) {
  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data ?? fallback;
}

export default async function AdminPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const selectedUserId =
    typeof resolvedSearchParams?.userId === "string"
      ? resolvedSearchParams.userId
      : "";
  const admin = createAdminClient();

  const [
    profilesResult,
    charitiesResult,
    drawsResult,
    winnerEntriesResult,
    verificationsResult,
  ] =
    await Promise.all([
      admin
        .from("profiles")
        .select(
          "id, full_name, email, role, created_at, subscription_plan, subscription_status, subscription_end_date",
        )
        .order("created_at", { ascending: false }),
      admin
        .from("charities")
        .select("id, name, description, image_url, website, featured")
        .order("featured", { ascending: false })
        .order("name", { ascending: true }),
      admin
        .from("draws")
        .select("id, month, year, status, winning_numbers, jackpot_rollover, created_at")
        .order("year", { ascending: false })
        .order("month", { ascending: false }),
      admin
        .from("draw_entries")
        .select(
          "id, draw_id, user_id, match_count, prize_amount, payout_status, matched_numbers, created_at",
        )
        .order("created_at", { ascending: false }),
      admin
        .from("winner_verifications")
        .select(
          "id, user_id, draw_id, file_url, status, payout_status, created_at, updated_at",
        )
        .order("created_at", { ascending: false }),
    ]);

  const users = unwrapData(profilesResult);
  const charities = unwrapData(charitiesResult);
  const draws = unwrapData(drawsResult);
  const winnerEntries = unwrapData(winnerEntriesResult);
  const verifications = unwrapData(verificationsResult);

  let selectedUser = null;
  let selectedUserScores = [];

  if (selectedUserId) {
    selectedUser = users.find((user) => user.id === selectedUserId) ?? null;

    if (selectedUser) {
      const scoresResult = await admin
        .from("scores")
        .select("id, score, played_on, created_at")
        .eq("user_id", selectedUserId)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(5);

      selectedUserScores = unwrapData(scoresResult);
    }
  }

  const winnerCountsByDraw = winnerEntries.reduce((accumulator, entry) => {
    if (!accumulator[entry.draw_id]) {
      accumulator[entry.draw_id] = {
        3: 0,
        4: 0,
        5: 0,
      };
    }

    accumulator[entry.draw_id][entry.match_count] += 1;
    return accumulator;
  }, {});

  const drawMap = new Map(draws.map((draw) => [draw.id, draw]));
  const userMap = new Map(users.map((user) => [user.id, user]));
  const verificationMap = new Map(
    verifications.map((verification) => [
      `${verification.user_id}:${verification.draw_id}`,
      verification,
    ]),
  );
  const publishedDraws = draws
    .filter((draw) => draw.status === "published")
    .map((draw) => ({
      ...draw,
      winnerCounts: winnerCountsByDraw[draw.id] ?? { 3: 0, 4: 0, 5: 0 },
    }));

  const winners = await Promise.all(
    winnerEntries.map(async (entry) => {
      const user = userMap.get(entry.user_id);
      const draw = drawMap.get(entry.draw_id) ?? null;
      const verification =
        verificationMap.get(`${entry.user_id}:${entry.draw_id}`) ?? null;
      let verificationImageUrl = "";

      if (verification?.file_url) {
        const { data } = await admin.storage
          .from(getWinnerVerificationBucket())
          .createSignedUrl(getWinnerVerificationObjectPath(verification.file_url), 60 * 60);

        verificationImageUrl = data?.signedUrl ?? "";
      }

      return {
        ...entry,
        userName: user?.full_name ?? "",
        userEmail: user?.email ?? "",
        draw,
        verification,
        verificationImageUrl,
      };
    }),
  );

  const { month, year } = getDrawMonthYear();

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-[32px] border border-white/10 bg-slate-900/75 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur">
        <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300">
          Platform Admin
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
          Control users, draws, charities, and payouts
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
          This workspace gives admins a single place to review account activity,
          publish monthly draws, manage the charity catalog, and track winner payouts.
        </p>
      </section>

      <UsersAdminSection
        users={users}
        selectedUserId={selectedUserId}
        selectedUser={selectedUser}
        selectedUserScores={selectedUserScores}
      />

      <DrawsAdminSection
        initialMonth={month}
        initialYear={year}
        pastDraws={publishedDraws}
      />

      <CharitiesAdminSection charities={charities} />

      <WinnersAdminSection winners={winners} />
    </div>
  );
}
