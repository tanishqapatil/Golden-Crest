"use server";

import { revalidatePath } from "next/cache";

import { appRoutes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

function getStringValue(formData, key) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function buildState(error, success, values) {
  return {
    error,
    success,
    values,
  };
}

export async function saveCharityContributionAction(_previousState, formData) {
  const charityId = getStringValue(formData, "charity_id");
  const percentageValue = getStringValue(formData, "percentage");
  const values = {
    charity_id: charityId,
    percentage: percentageValue || "10",
  };

  if (!charityId) {
    return buildState("Please select a charity.", "", values);
  }

  const percentage = Number(percentageValue);

  if (!Number.isInteger(percentage) || percentage < 10) {
    return buildState(
      "Contribution percentage must be a whole number of at least 10.",
      "",
      values,
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return buildState("You must be logged in to save a charity selection.", "", values);
  }

  const { data: charity } = await supabase
    .from("charities")
    .select("id")
    .eq("id", charityId)
    .maybeSingle();

  if (!charity) {
    return buildState("Selected charity could not be found.", "", values);
  }

  const { error } = await supabase.from("charity_contributions").upsert(
    {
      user_id: user.id,
      charity_id: charityId,
      percentage,
    },
    {
      onConflict: "user_id",
    },
  );

  if (error) {
    return buildState(error.message, "", values);
  }

  revalidatePath(appRoutes.dashboard);

  return buildState("", "Charity contribution updated successfully.", values);
}
