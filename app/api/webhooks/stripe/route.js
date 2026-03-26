import Stripe from "stripe";

import { updateProfileSubscription } from "@/lib/billing/profile-subscriptions";
import { stripe } from "@/lib/stripe/server";

export async function POST(request) {
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return new Response("Missing Stripe signature.", { status: 400 });
  }

  try {
    const payload = await request.text();
    const event = stripe.webhooks.constructEvent(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    );

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const userId = session.metadata?.user_id;
        const planId = session.metadata?.plan_id ?? null;
        const customerId =
          typeof session.customer === "string" ? session.customer : null;

        if (userId) {
          let subscriptionEndDate = null;

          if (typeof session.subscription === "string") {
            const subscription = await stripe.subscriptions.retrieve(
              session.subscription,
            );

            subscriptionEndDate =
              subscription.current_period_end != null
                ? new Date(subscription.current_period_end * 1000).toISOString()
                : null;
          }

          await updateProfileSubscription(userId, {
            stripe_customer_id: customerId,
            subscription_status: "active",
            subscription_plan: planId,
            subscription_end_date: subscriptionEndDate,
          });
        }

        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object;
        const customerId =
          typeof subscription.customer === "string" ? subscription.customer : null;

        if (customerId) {
          await updateProfileSubscriptionByCustomerId(customerId, {
            subscription_status: "inactive",
            subscription_end_date: null,
          });
        }

        break;
      }

      default:
        break;
    }

    return new Response("ok", { status: 200 });
  } catch (error) {
    const message =
      error instanceof Stripe.errors.StripeSignatureVerificationError
        ? error.message
        : error instanceof Error
          ? error.message
          : "Webhook handler failed.";

    return new Response(message, { status: 400 });
  }
}

async function updateProfileSubscriptionByCustomerId(customerId, values) {
  await updateProfileSubscription(customerId, values, {
    lookupColumn: "stripe_customer_id",
  });
}
