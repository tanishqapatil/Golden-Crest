import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

async function getDashboardContext(userId) {
  const supabase = await createClient();

  if (typeof userId === "string" && userId.trim()) {
    return {
      supabase,
      userId,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return {
    supabase,
    userId: user?.id ?? null,
  };
}

export const getDashboardProfile = cache(async (userId) => {
  const { supabase, userId: resolvedUserId } = await getDashboardContext(userId);

  if (!resolvedUserId) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "full_name, email, created_at, subscription_status, subscription_plan, subscription_end_date",
    )
    .eq("id", resolvedUserId)
    .maybeSingle();

  return profile ?? null;
});

export const getDashboardScores = cache(async (userId) => {
  const { supabase, userId: resolvedUserId } = await getDashboardContext(userId);

  if (!resolvedUserId) {
    return [];
  }

  const { data: scores } = await supabase
    .from("scores")
    .select("id, score, played_on, created_at")
    .eq("user_id", resolvedUserId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(5);

  return scores ?? [];
});

export const getDashboardCharityData = cache(async (userId) => {
  const { supabase, userId: resolvedUserId } = await getDashboardContext(userId);

  if (!resolvedUserId) {
    return {
      charities: [],
      currentContribution: null,
    };
  }

  const [{ data: charities }, { data: currentContribution }] = await Promise.all([
    supabase
      .from("charities")
      .select("id, name, featured")
      .order("featured", { ascending: false })
      .order("name", { ascending: true }),
    supabase
      .from("charity_contributions")
      .select("charity_id, percentage, charities(name)")
      .eq("user_id", resolvedUserId)
      .maybeSingle(),
  ]);

  return {
    charities: charities ?? [],
    currentContribution: currentContribution ?? null,
  };
});

export const getDashboardDrawData = cache(async () => {
  const supabase = await createClient();
  const [{ data: upcomingDraw }, { data: publishedDraws }] = await Promise.all([
    supabase
      .from("draws")
      .select("id, month, year, jackpot_rollover")
      .eq("status", "draft")
      .order("year", { ascending: true })
      .order("month", { ascending: true })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("draws")
      .select("id, month, year, winning_numbers, jackpot_rollover")
      .eq("status", "published")
      .order("year", { ascending: false })
      .order("month", { ascending: false })
      .limit(5),
  ]);

  const publishedList = publishedDraws ?? [];

  return {
    upcomingDraw: upcomingDraw ?? null,
    publishedDraws: publishedList,
    latestPublishedDraw: publishedList[0] ?? null,
  };
});

export const getDashboardWinningsData = cache(async (userId) => {
  const { supabase, userId: resolvedUserId } = await getDashboardContext(userId);

  if (!resolvedUserId) {
    return {
      wins: [],
      userEntries: [],
      verifications: [],
    };
  }

  const [{ data: wins }, { data: userEntries }, { data: verifications }] = await Promise.all([
    supabase
      .from("winnings")
      .select("id, draw_id, amount, payment_status, won_on, created_at")
      .eq("user_id", resolvedUserId)
      .order("won_on", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("draw_entries")
      .select("draw_id, match_count, prize_amount, matched_numbers")
      .eq("user_id", resolvedUserId),
    supabase
      .from("winner_verifications")
      .select("draw_id, status, payout_status")
      .eq("user_id", resolvedUserId),
  ]);

  return {
    wins: wins ?? [],
    userEntries: userEntries ?? [],
    verifications: verifications ?? [],
  };
});

export function preloadDashboardData(userId) {
  void Promise.all([
    getDashboardProfile(userId),
    getDashboardScores(userId),
    getDashboardCharityData(userId),
    getDashboardDrawData(),
    getDashboardWinningsData(userId),
  ]).catch(() => null);
}
