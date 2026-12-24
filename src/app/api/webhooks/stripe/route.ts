import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { handleStripeWebhookEvent } from "@/lib/services/billing-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET is not configured." },
      { status: 503 }
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }

  const rawBody = await req.text();
  let event;

  try {
    event = getStripe().webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid webhook signature";
    console.error("[Stripe Webhook Signature Failed]", message);
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  try {
    const result = await handleStripeWebhookEvent(event);
    return NextResponse.json({ received: true, handled: result.handled });
  } catch (err) {
    console.error("[Stripe Webhook Error]", event.type, err);
    return NextResponse.json({ error: "Webhook handler failed." }, { status: 500 });
  }
}
