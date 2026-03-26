import { createAdminClient } from "@/lib/supabase/admin";
import { sendDrawResultEmail } from "@/lib/email";

type DrawStatus = "draft" | "published";
type MatchTier = 3 | 4 | 5;

type DrawRow = {
  id: string;
  month: number;
  year: number;
  status: DrawStatus;
  winning_numbers: number[];
  jackpot_rollover: number;
};

type ScoreRow = {
  user_id: string;
  score: number;
};

type DrawWinner = {
  userId: string;
  matchCount: MatchTier;
  prizeAmount: number;
  matchedNumbers: number[];
};

type TierSummary = {
  matchCount: MatchTier;
  winnersCount: number;
  tierPool: number;
  prizePerWinner: number;
};

const MATCH_TIERS: MatchTier[] = [5, 4, 3];
const TIER_SPLITS: Record<MatchTier, number> = {
  5: 0.4,
  4: 0.35,
  3: 0.25,
};

function getBasePrizePool() {
  const value = Number(process.env.MONTHLY_DRAW_PRIZE_POOL ?? "1000");

  if (!Number.isFinite(value) || value <= 0) {
    throw new Error("MONTHLY_DRAW_PRIZE_POOL must be a positive number.");
  }

  return value;
}

function roundCurrency(value: number) {
  return Math.round(value * 100) / 100;
}

function getInteger(value: number, label: string) {
  if (!Number.isInteger(value)) {
    throw new Error(`${label} must be a whole number.`);
  }

  return value;
}

function validateMonthYear(month: number, year: number) {
  getInteger(month, "Month");
  getInteger(year, "Year");

  if (month < 1 || month > 12) {
    throw new Error("Month must be between 1 and 12.");
  }

  if (year < 2024) {
    throw new Error("Year must be 2024 or later.");
  }
}

export function generateWinningNumbers() {
  const numbers = new Set<number>();

  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1);
  }

  return Array.from(numbers).sort((a, b) => a - b);
}

export function normalizeWinningNumbers(numbers: number[]) {
  const normalized = numbers
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value))
    .sort((a, b) => a - b);

  const uniqueNumbers = Array.from(new Set(normalized));

  if (uniqueNumbers.length !== 5) {
    throw new Error("A draw must contain exactly 5 unique winning numbers.");
  }

  const invalidNumber = uniqueNumbers.find((value) => value < 1 || value > 45);

  if (invalidNumber) {
    throw new Error("Winning numbers must be between 1 and 45.");
  }

  return uniqueNumbers;
}

export function countMatches(userScores: number[], winningNumbers: number[]) {
  return getMatchedNumbers(userScores, winningNumbers).length;
}

export function getMatchedNumbers(userScores: number[], winningNumbers: number[]) {
  const winningSet = new Set(winningNumbers);
  const uniqueUserScores = Array.from(new Set(userScores));

  return uniqueUserScores.filter((score) => winningSet.has(score)).sort((a, b) => a - b);
}

export function getDrawMonthYear(date = new Date()) {
  return {
    month: date.getUTCMonth() + 1,
    year: date.getUTCFullYear(),
  };
}

export function getNextMonthYear(month: number, year: number) {
  if (month === 12) {
    return { month: 1, year: year + 1 };
  }

  return { month: month + 1, year };
}

export function getDrawDate(month: number, year: number) {
  return new Date(Date.UTC(year, month - 1, 1));
}

async function getDrawByMonthYear(month: number, year: number) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("draws")
    .select("id, month, year, status, winning_numbers, jackpot_rollover")
    .eq("month", month)
    .eq("year", year)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as DrawRow | null) ?? null;
}

async function getDrawById(drawId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("draws")
    .select("id, month, year, status, winning_numbers, jackpot_rollover")
    .eq("id", drawId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as DrawRow | null) ?? null;
}

async function getDraftContext(month: number, year: number) {
  validateMonthYear(month, year);

  const existingDraw = await getDrawByMonthYear(month, year);

  if (existingDraw && existingDraw.status !== "draft") {
    throw new Error("This draw has already been published.");
  }

  return (
    existingDraw ?? {
      id: "",
      month,
      year,
      status: "draft" as DrawStatus,
      winning_numbers: [],
      jackpot_rollover: 0,
    }
  );
}

async function ensureDraftDraw(month: number, year: number, jackpotRollover = 0) {
  const existingDraw = await getDraftContext(month, year);

  if (existingDraw.id) {
    return existingDraw;
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("draws")
    .insert({
      month,
      year,
      status: "draft",
      jackpot_rollover: jackpotRollover,
    })
    .select("id, month, year, status, winning_numbers, jackpot_rollover")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to create draft draw.");
  }

  return data as DrawRow;
}

async function getEarliestDraftDraw() {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("draws")
    .select("id, month, year, status, winning_numbers, jackpot_rollover")
    .eq("status", "draft")
    .order("year", { ascending: true })
    .order("month", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as DrawRow | null) ?? null;
}

async function createOrUpdateNextDraft(month: number, year: number, rolloverAmount: number) {
  const admin = createAdminClient();
  const { month: nextMonth, year: nextYear } = getNextMonthYear(month, year);
  const { data, error } = await admin
    .from("draws")
    .select("id, status, jackpot_rollover")
    .eq("month", nextMonth)
    .eq("year", nextYear)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (data) {
    if (data.status !== "draft") {
      throw new Error("The next draw is already published and cannot accept rollover.");
    }

    const { error: updateError } = await admin
      .from("draws")
      .update({
        jackpot_rollover: Number(data.jackpot_rollover ?? 0) + rolloverAmount,
      })
      .eq("id", data.id);

    if (updateError) {
      throw new Error(updateError.message);
    }

    return;
  }

  const { error: insertError } = await admin.from("draws").insert({
    month: nextMonth,
    year: nextYear,
    status: "draft",
    jackpot_rollover: rolloverAmount,
  });

  if (insertError) {
    throw new Error(insertError.message);
  }
}

function groupScoresByUser(scores: ScoreRow[]) {
  const groupedScores = new Map<string, number[]>();

  scores.forEach((scoreRow) => {
    const currentScores = groupedScores.get(scoreRow.user_id) ?? [];
    currentScores.push(scoreRow.score);
    groupedScores.set(scoreRow.user_id, currentScores);
  });

  return groupedScores;
}

function calculateWinners(scores: ScoreRow[], winningNumbers: number[], totalPool: number) {
  const groupedScores = groupScoresByUser(scores);
  const winnersByTier = new Map<MatchTier, string[]>(
    MATCH_TIERS.map((tier) => [tier, []]),
  );

  groupedScores.forEach((userScores, userId) => {
    const matchedNumbers = getMatchedNumbers(userScores, winningNumbers);
    const matchCount = matchedNumbers.length;

    if (matchCount === 3 || matchCount === 4 || matchCount === 5) {
      winnersByTier.get(matchCount)?.push(userId);
      groupedScores.set(userId, matchedNumbers);
    }
  });

  const winners: DrawWinner[] = [];
  const tierSummary: TierSummary[] = [];
  let rolloverAmount = 0;

  MATCH_TIERS.forEach((tier) => {
    const tierWinners = winnersByTier.get(tier) ?? [];
    const tierPool = roundCurrency(totalPool * TIER_SPLITS[tier]);

    if (tier === 5 && tierWinners.length === 0) {
      rolloverAmount = Math.round(tierPool);
    }

    const prizePerWinner =
      tierWinners.length > 0 ? roundCurrency(tierPool / tierWinners.length) : 0;

    tierSummary.push({
      matchCount: tier,
      winnersCount: tierWinners.length,
      tierPool,
      prizePerWinner,
    });

    if (tierWinners.length === 0) {
      return;
    }

    tierWinners.forEach((userId) => {
      winners.push({
        userId,
        matchCount: tier,
        prizeAmount: prizePerWinner,
        matchedNumbers: groupedScores.get(userId) ?? [],
      });
    });
  });

  return {
    winners,
    rolloverAmount,
    tierSummary,
  };
}

async function getSubscriberScoreSnapshot() {
  const admin = createAdminClient();
  const { data: subscribers, error: subscriberError } = await admin
    .from("profiles")
    .select("id, full_name, email")
    .eq("subscription_status", "active");

  if (subscriberError) {
    throw new Error(subscriberError.message);
  }

  const subscriberIds = (subscribers ?? []).map((subscriber) => subscriber.id);
  let scores: ScoreRow[] = [];

  if (subscriberIds.length > 0) {
    const { data: scoreRows, error: scoreError } = await admin
      .from("scores")
      .select("user_id, score")
      .in("user_id", subscriberIds);

    if (scoreError) {
      throw new Error(scoreError.message);
    }

    scores = (scoreRows ?? []) as ScoreRow[];
  }

  return {
    subscriberCount: subscriberIds.length,
    subscribers: subscribers ?? [],
    scores,
  };
}

async function finalizeDrawPublication(draw: DrawRow, winningNumbers: number[]) {
  const admin = createAdminClient();
  const normalizedWinningNumbers = normalizeWinningNumbers(winningNumbers);
  const { subscriberCount, subscribers, scores } = await getSubscriberScoreSnapshot();
  const totalPool = getBasePrizePool() + Number(draw.jackpot_rollover ?? 0);
  const { winners, rolloverAmount, tierSummary } = calculateWinners(
    scores,
    normalizedWinningNumbers,
    totalPool,
  );

  const { error: updateDrawError } = await admin
    .from("draws")
    .update({
      status: "published",
      winning_numbers: normalizedWinningNumbers,
    })
    .eq("id", draw.id);

  if (updateDrawError) {
    throw new Error(updateDrawError.message);
  }

  if (winners.length > 0) {
    const drawDate = getDrawDate(draw.month, draw.year).toISOString().slice(0, 10);
    const drawEntries = winners.map((winner) => ({
      draw_id: draw.id,
      user_id: winner.userId,
      match_count: winner.matchCount,
      prize_amount: winner.prizeAmount,
      matched_numbers: winner.matchedNumbers,
      payout_status: "pending",
    }));

    const winnings = winners.map((winner) => ({
      draw_id: draw.id,
      user_id: winner.userId,
      amount: winner.prizeAmount,
      payment_status: "pending",
      won_on: drawDate,
    }));

    const { error: entryError } = await admin.from("draw_entries").insert(drawEntries);

    if (entryError) {
      throw new Error(entryError.message);
    }

    const { error: winningsError } = await admin.from("winnings").insert(winnings);

    if (winningsError) {
      throw new Error(winningsError.message);
    }
  }

  const winnersByUserId = new Map(winners.map((winner) => [winner.userId, winner]));
  const drawLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(getDrawDate(draw.month, draw.year));

  const emailResults = await Promise.allSettled(
    subscribers
      .filter((subscriber) => subscriber.email)
      .map((subscriber) => {
        const winner = winnersByUserId.get(subscriber.id);

        return sendDrawResultEmail({
          email: subscriber.email,
          fullName: subscriber.full_name,
          drawLabel,
          winningNumbers: normalizedWinningNumbers,
          matchCount: winner?.matchCount ?? 0,
          prizeAmount: Number(winner?.prizeAmount ?? 0),
        });
      }),
  );

  emailResults.forEach((result) => {
    if (result.status === "rejected") {
      console.error("Unable to send draw result email", result.reason);
    }
  });

  await createOrUpdateNextDraft(draw.month, draw.year, rolloverAmount);

  return {
    drawId: draw.id,
    month: draw.month,
    year: draw.year,
    winningNumbers: normalizedWinningNumbers,
    winnersCount: winners.length,
    rolloverAmount,
    totalPool,
    subscriberCount,
    tierSummary,
  };
}

export async function previewDraw(month: number, year: number, winningNumbers?: number[]) {
  const draft = await getDraftContext(month, year);
  const numbers = winningNumbers ? normalizeWinningNumbers(winningNumbers) : generateWinningNumbers();
  const { subscriberCount, scores } = await getSubscriberScoreSnapshot();
  const totalPool = getBasePrizePool() + Number(draft.jackpot_rollover ?? 0);
  const { winners, rolloverAmount, tierSummary } = calculateWinners(scores, numbers, totalPool);

  return {
    drawId: draft.id,
    month: draft.month,
    year: draft.year,
    jackpotRollover: Number(draft.jackpot_rollover ?? 0),
    winningNumbers: numbers,
    winnersCount: winners.length,
    rolloverAmount,
    totalPool,
    subscriberCount,
    tierSummary,
  };
}

export async function publishDraw(drawId: string, winningNumbers?: number[]) {
  const draw = await getDrawById(drawId);

  if (!draw) {
    throw new Error("Draw could not be found.");
  }

  if (draw.status !== "draft") {
    throw new Error("Only draft draws can be published.");
  }

  return finalizeDrawPublication(draw, winningNumbers ?? generateWinningNumbers());
}

export async function publishDrawForMonth(
  month: number,
  year: number,
  winningNumbers: number[],
) {
  const draftContext = await getDraftContext(month, year);
  const draw = draftContext.id
    ? draftContext
    : await ensureDraftDraw(month, year, Number(draftContext.jackpot_rollover ?? 0));

  return finalizeDrawPublication(draw, winningNumbers);
}

export async function publishCurrentMonthDraw() {
  const existingDraft = await getEarliestDraftDraw();

  if (existingDraft) {
    return publishDraw(existingDraft.id);
  }

  const { month, year } = getDrawMonthYear();
  const draftDraw = await ensureDraftDraw(month, year);
  return publishDraw(draftDraw.id);
}
