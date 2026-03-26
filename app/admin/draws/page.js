import { redirect } from "next/navigation";

import { appRoutes } from "@/lib/routes";

export default function LegacyAdminDrawsPage() {
  redirect(`${appRoutes.admin}#draws`);
}
