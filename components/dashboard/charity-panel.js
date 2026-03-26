import { CharitySelectionPanel } from "@/components/dashboard/charity-selection-panel";
import { getDashboardCharityData } from "@/lib/dashboard/data";

export async function CharityPanel({ userId }) {
  const { charities, currentContribution } = await getDashboardCharityData(userId);

  return (
    <CharitySelectionPanel
      key={currentContribution?.charity_id ?? "no-charity-selection"}
      charities={charities}
      currentContribution={
        currentContribution
          ? {
              charity_id: currentContribution.charity_id,
              charity_name: currentContribution.charities?.name ?? "Selected charity",
              percentage: currentContribution.percentage,
            }
          : null
      }
      featuredCharities={charities.filter((charity) => charity.featured)}
    />
  );
}
