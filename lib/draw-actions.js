"use server";

import { revalidatePath } from "next/cache";

import { appRoutes } from "@/lib/routes";
import { publishCurrentMonthDraw } from "@/lib/draw";

export async function publishCurrentDrawAction() {
  await publishCurrentMonthDraw();

  revalidatePath(appRoutes.dashboard);
  revalidatePath(appRoutes.admin);
  revalidatePath(appRoutes.adminDraws);
}
