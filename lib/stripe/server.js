import Stripe from "stripe";

import { appRoutes } from "@/lib/routes";
import { getStripePriceId } from "@/lib/billing/plans";

function getStripeSecretKey() {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error("Missing STRIPE_SECRET_KEY.");
  }

  return secretKey;
}

function getSiteUrl() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!siteUrl) {
    throw new Error("Missing NEXT_PUBLIC_SITE_URL.");
  }

  return siteUrl;
}

export const stripe = new Stripe(getStripeSecretKey());

export async function createCheckoutSession({ userId, email, plan }) {
  const siteUrl = getSiteUrl();

  return stripe.checkout.sessions.create({
    mode: "subscription",
    customer_email: email || undefined,
    success_url: `${siteUrl}${appRoutes.dashboard}?checkout=success`,
    cancel_url: `${siteUrl}${appRoutes.subscribe}?checkout=cancelled`,
    line_items: [
      {
        price: getStripePriceId(plan),
        quantity: 1,
      },
    ],
    metadata: {
      user_id: userId,
      plan_id: plan.id,
    },
    subscription_data: {
      metadata: {
        user_id: userId,
        plan_id: plan.id,
      },
    },
  });
}
