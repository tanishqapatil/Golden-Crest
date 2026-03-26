"use server";

import { revalidatePath } from "next/cache";

import { previewDraw, publishDrawForMonth } from "@/lib/draw";
import { appRoutes } from "@/lib/routes";
import { createAdminClient } from "@/lib/supabase/admin";

function getStringValue(formData, key) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function parseInteger(value, label) {
  const number = Number(value);

  if (!Number.isInteger(number)) {
    throw new Error(`${label} must be a whole number.`);
  }

  return number;
}

function parseUrl(value, label) {
  try {
    const url = new URL(value);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error();
    }

    return url.toString();
  } catch {
    throw new Error(`${label} must be a valid URL.`);
  }
}

function buildFormState(error, success, values) {
  return {
    error,
    success,
    values,
  };
}

function buildDrawState(error, success, values, preview = null) {
  return {
    error,
    success,
    values,
    preview,
  };
}

function parseWinningNumbersString(value) {
  const numbers = value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => parseInteger(item, "Winning number"));

  if (numbers.length !== 5) {
    throw new Error("Preview data is incomplete. Generate a new preview before publishing.");
  }

  return numbers;
}

export async function handleDrawAdminAction(previousState, formData) {
  const intent = getStringValue(formData, "intent");
  const monthValue = getStringValue(formData, "month");
  const yearValue = getStringValue(formData, "year");
  const values = {
    month: monthValue,
    year: yearValue,
  };

  if (!monthValue || !yearValue) {
    return buildDrawState("Month and year are required.", "", values);
  }

  let month;
  let year;

  try {
    month = parseInteger(monthValue, "Month");
    year = parseInteger(yearValue, "Year");
  } catch (error) {
    return buildDrawState(error.message, "", values);
  }

  if (intent === "publish") {
    const winningNumbersValue = getStringValue(formData, "winning_numbers");

    try {
      await publishDrawForMonth(month, year, parseWinningNumbersString(winningNumbersValue));

      revalidatePath(appRoutes.admin);
      revalidatePath(appRoutes.dashboard);

      return buildDrawState(
        "",
        "Draw published successfully.",
        values,
        null,
      );
    } catch (error) {
      return buildDrawState(error.message, "", values, previousState?.preview ?? null);
    }
  }

  try {
    const preview = await previewDraw(month, year);

    return buildDrawState(
      "",
      "Preview ready. Review the results before publishing.",
      values,
      preview,
    );
  } catch (error) {
    return buildDrawState(error.message, "", values, null);
  }
}

export async function createCharityAction(_previousState, formData) {
  const name = getStringValue(formData, "name");
  const description = getStringValue(formData, "description");
  const imageUrl = getStringValue(formData, "image_url");
  const website = getStringValue(formData, "website");
  const featured = formData.get("featured") === "on";
  const values = {
    name,
    description,
    image_url: imageUrl,
    website,
    featured,
  };

  if (!name || !description || !imageUrl || !website) {
    return buildFormState("All charity fields are required.", "", values);
  }

  try {
    const admin = createAdminClient();

    const { error } = await admin.from("charities").insert({
      name,
      description,
      image_url: parseUrl(imageUrl, "Image URL"),
      website: parseUrl(website, "Website"),
      featured,
    });

    if (error) {
      throw new Error(error.message);
    }

    revalidatePath(appRoutes.admin);
    revalidatePath(appRoutes.charities);
    revalidatePath(appRoutes.dashboard);

    return buildFormState("", "Charity added successfully.", {
      name: "",
      description: "",
      image_url: "",
      website: "",
      featured: false,
    });
  } catch (error) {
    return buildFormState(error.message, "", values);
  }
}

export async function updateCharityAction(_previousState, formData) {
  const charityId = getStringValue(formData, "charity_id");
  const name = getStringValue(formData, "name");
  const description = getStringValue(formData, "description");
  const imageUrl = getStringValue(formData, "image_url");
  const website = getStringValue(formData, "website");
  const featured = formData.get("featured") === "on";
  const values = {
    name,
    description,
    image_url: imageUrl,
    website,
    featured,
  };

  if (!charityId) {
    return buildFormState("Charity could not be identified.", "", values);
  }

  if (!name || !description || !imageUrl || !website) {
    return buildFormState("All charity fields are required.", "", values);
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("charities")
      .update({
        name,
        description,
        image_url: parseUrl(imageUrl, "Image URL"),
        website: parseUrl(website, "Website"),
        featured,
      })
      .eq("id", charityId);

    if (error) {
      throw new Error(error.message);
    }

    revalidatePath(appRoutes.admin);
    revalidatePath(appRoutes.charities);
    revalidatePath(appRoutes.dashboard);

    return buildFormState("", "Charity updated successfully.", values);
  } catch (error) {
    return buildFormState(error.message, "", values);
  }
}

export async function deleteCharityAction(formData) {
  const charityId = getStringValue(formData, "charity_id");

  if (!charityId) {
    return;
  }

  const admin = createAdminClient();
  await admin.from("charities").delete().eq("id", charityId);

  revalidatePath(appRoutes.admin);
  revalidatePath(appRoutes.charities);
  revalidatePath(appRoutes.dashboard);
}

export async function markPayoutCompleteAction(formData) {
  const drawEntryId = getStringValue(formData, "draw_entry_id");
  const drawId = getStringValue(formData, "draw_id");
  const userId = getStringValue(formData, "user_id");

  if (!drawEntryId || !drawId || !userId) {
    return;
  }

  const admin = createAdminClient();
  const { data: verification } = await admin
    .from("winner_verifications")
    .select("status")
    .eq("draw_id", drawId)
    .eq("user_id", userId)
    .maybeSingle();

  if (verification?.status !== "approved") {
    return;
  }

  await admin
    .from("draw_entries")
    .update({ payout_status: "paid" })
    .eq("id", drawEntryId);

  await admin
    .from("winner_verifications")
    .update({ payout_status: "paid" })
    .eq("draw_id", drawId)
    .eq("user_id", userId);

  await admin
    .from("winnings")
    .update({ payment_status: "paid" })
    .eq("draw_id", drawId)
    .eq("user_id", userId);

  revalidatePath(appRoutes.admin);
  revalidatePath(appRoutes.dashboard);
}

export async function reviewWinnerVerificationAction(formData) {
  const drawId = getStringValue(formData, "draw_id");
  const userId = getStringValue(formData, "user_id");
  const nextStatus = getStringValue(formData, "status");

  if (!drawId || !userId || !["approved", "rejected"].includes(nextStatus)) {
    return;
  }

  const admin = createAdminClient();
  await admin
    .from("winner_verifications")
    .update({
      status: nextStatus,
      payout_status: "unpaid",
    })
    .eq("draw_id", drawId)
    .eq("user_id", userId);

  if (nextStatus === "rejected") {
    await admin
      .from("draw_entries")
      .update({ payout_status: "pending" })
      .eq("draw_id", drawId)
      .eq("user_id", userId);

    await admin
      .from("winnings")
      .update({ payment_status: "pending" })
      .eq("draw_id", drawId)
      .eq("user_id", userId);
  }

  revalidatePath(appRoutes.admin);
  revalidatePath(appRoutes.dashboard);
  revalidatePath(`${appRoutes.dashboardVerifyBase}/${drawId}`);
}
