import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { logoutAction } from "@/lib/auth/actions";
import { getDashboardProfile, preloadDashboardData } from "@/lib/dashboard/data";
import { appRoutes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { getInitials } from "@/lib/utils";

export const metadata = {
  title: "Dashboard | Workspace Portal",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(appRoutes.login);
  }

  preloadDashboardData(user.id);

  const profile = await getDashboardProfile(user.id);

  const name =
    profile?.full_name || user.user_metadata?.full_name || user.email || "User";
  const email = profile?.email || user.email || "";

  return (
    <DashboardShell
      logoutAction={logoutAction}
      userId={user.id}
      user={{
        name,
        email,
        role: "Authenticated User",
        initials: getInitials(name),
        createdAt: profile?.created_at ?? null,
        subscriptionStatus: profile?.subscription_status ?? "inactive",
        subscriptionPlan: profile?.subscription_plan ?? null,
        subscriptionEndDate: profile?.subscription_end_date ?? null,
      }}
    />
  );
}
