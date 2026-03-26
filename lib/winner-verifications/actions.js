"use server";

import { revalidatePath } from "next/cache";

import { appRoutes } from "@/lib/routes";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  buildWinnerVerificationPath,
  formatWinnerVerificationFileUrl,
  getWinnerVerificationBucket,
} from "@/lib/winner-verifications";

function buildState(error, success) {
  return {
    error,
    success,
  };
}

export async function submitWinnerVerificationAction(_previousState, formData) {
  const drawIdValue = formData.get("draw_id");
  const drawId = typeof drawIdValue === "string" ? drawIdValue.trim() : "";
  const file = formData.get("verification_file");

  if (!drawId) {
    return buildState("Draw could not be identified.", "");
  }

  if (!(file instanceof File) || file.size === 0) {
    return buildState("Please upload a screenshot before submitting.", "");
  }

  if (!file.type.startsWith("image/")) {
    return buildState("Please upload an image file for verification.", "");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return buildState("You must be logged in to verify a win.", "");
  }

  const { data: drawEntry, error: drawEntryError } = await supabase
    .from("draw_entries")
    .select("draw_id, user_id")
    .eq("draw_id", drawId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (drawEntryError) {
    return buildState(drawEntryError.message, "");
  }

  if (!drawEntry) {
    return buildState("No winning draw entry was found for this account.", "");
  }

  const admin = createAdminClient();
  const objectPath = buildWinnerVerificationPath(user.id, drawId, file.name);
  const { error: uploadError } = await admin.storage
    .from(getWinnerVerificationBucket())
    .upload(objectPath, file, {
      upsert: true,
      contentType: file.type,
    });

  if (uploadError) {
    return buildState(uploadError.message, "");
  }

  const { error: verificationError } = await admin
    .from("winner_verifications")
    .upsert(
      {
        user_id: user.id,
        draw_id: drawId,
        file_url: formatWinnerVerificationFileUrl(objectPath),
        status: "pending",
        payout_status: "unpaid",
      },
      {
        onConflict: "user_id,draw_id",
      },
    );

  if (verificationError) {
    return buildState(verificationError.message, "");
  }

  revalidatePath(appRoutes.dashboard);
  revalidatePath(`${appRoutes.dashboardVerifyBase}/${drawId}`);
  revalidatePath(appRoutes.admin);

  return buildState("", "Verification submitted successfully.");
}
