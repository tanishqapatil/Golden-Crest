"use server";

import { revalidatePath } from "next/cache";

import { appRoutes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

function buildState(error, success, values, refreshToken = 0) {
  return {
    error,
    success,
    values,
    refreshToken,
  };
}

function getStringValue(formData, key) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createScoreAction(prevState, formData) {
  const values = {
    score: getStringValue(formData, "score"),
    played_on: getStringValue(formData, "played_on"),
  };

  if (!values.score || !values.played_on) {
    return buildState("All fields are required.", "", values, prevState?.refreshToken ?? 0);
  }

  const score = Number(values.score);

  if (!Number.isInteger(score) || score < 1 || score > 45) {
    return buildState(
      "Score must be a whole number between 1 and 45.",
      "",
      values,
      prevState?.refreshToken ?? 0,
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return buildState(
      "User not authenticated.",
      "",
      values,
      prevState?.refreshToken ?? 0,
    );
  }

  const { error: insertError } = await supabase.from("scores").insert([
    {
      user_id: user.id,
      score,
      played_on: values.played_on,
    },
  ]);

  if (insertError) {
    console.error(insertError);
    return buildState("Failed to save score.", "", values, prevState?.refreshToken ?? 0);
  }

  revalidatePath(appRoutes.dashboard);
  revalidatePath(appRoutes.scores);

  return buildState(
    "",
    "Score saved successfully!",
    {
      score: "",
      played_on: "",
    },
    Date.now(),
  );
}

export async function deleteScoreAction(formData) {
  const scoreId = getStringValue(formData, "score_id");

  if (!scoreId) {
    return;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  const { error } = await supabase
    .from("scores")
    .delete()
    .eq("id", scoreId)
    .eq("user_id", user.id);

  if (error) {
    console.error(error);
    return;
  }

  revalidatePath(appRoutes.dashboard);
  revalidatePath(appRoutes.scores);
}
