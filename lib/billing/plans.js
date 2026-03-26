export const subscriptionPlans = [
  {
    id: "monthly",
    label: "Monthly",
    name: "Monthly Plan",
    priceDisplay: "$19",
    subtext: "per month",
    isBestValue: false,
    priceEnvKey: "STRIPE_PRICE_MONTHLY",
    features: [
      "Full access to premium workspace tools",
      "Monthly billing with cancel-anytime flexibility",
      "Stripe-hosted secure checkout",
    ],
  },
  {
    id: "yearly",
    label: "Yearly",
    name: "Yearly Plan",
    priceDisplay: "$190",
    subtext: "per year",
    isBestValue: true,
    priceEnvKey: "STRIPE_PRICE_YEARLY",
    features: [
      "Everything in Monthly, billed annually",
      "Best value for long-term teams",
      "Priority access to subscriber-only features",
    ],
  },
];

export function getPlanById(planId) {
  return subscriptionPlans.find((plan) => plan.id === planId) ?? null;
}

export function getStripePriceId(plan) {
  const priceId = process.env[plan.priceEnvKey];

  if (!priceId) {
    throw new Error(`Missing Stripe price configuration for ${plan.id}.`);
  }

  return priceId;
}
