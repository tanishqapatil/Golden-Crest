import { NextResponse } from "next/server";

import { getPlanById } from "@/lib/billing/plans";
import { createCheckoutSession } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request) {
  try {
    const body = await request.json();
    const planId = typeof body?.planId === "string" ? body.planId : "";
    const plan = getPlanById(planId);

    if (!plan) {
      return NextResponse.json({ error: "Invalid subscription plan." }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "You must be logged in." }, { status: 401 });
    }

    const session = await createCheckoutSession({
      userId: user.id,
      email: user.email ?? "",
      plan,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to create Stripe Checkout session.",
      },
      { status: 500 },
    );
  }
}
