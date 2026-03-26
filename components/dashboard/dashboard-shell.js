import { Suspense } from "react";

import { CharityPanel } from "@/components/dashboard/charity-panel";
import { DashboardPanelLoading } from "@/components/dashboard/dashboard-panel-loading";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { MonthlyDrawPanel } from "@/components/dashboard/monthly-draw-panel";
import { ScorePanel } from "@/components/dashboard/score-panel";
import { SubscriptionStatus } from "@/components/dashboard/subscription-status";
import { WinningsOverview } from "@/components/dashboard/winnings-overview";

export function DashboardShell({
  user,
  logoutAction,
  userId,
}) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <DashboardHeader user={user} logoutAction={logoutAction} />

      <main className="grid gap-6 lg:grid-cols-2">
        <Suspense fallback={<DashboardPanelLoading title="Subscription Status" />}>
          <SubscriptionStatus userId={userId} />
        </Suspense>

        <Suspense fallback={<DashboardPanelLoading title="Score Panel" />}>
          <ScorePanel />
        </Suspense>

        <Suspense fallback={<DashboardPanelLoading title="Monthly Draw" />}>
          <MonthlyDrawPanel />
        </Suspense>

        <Suspense fallback={<DashboardPanelLoading title="Charity Panel" />}>
          <CharityPanel userId={userId} />
        </Suspense>

        <Suspense fallback={<DashboardPanelLoading title="Winnings Overview" />}>
          <WinningsOverview userId={userId} />
        </Suspense>
      </main>
    </div>
  );
}
