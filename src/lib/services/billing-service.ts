import type Stripe from "stripe";
import type { User, Workspace } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  getBillingMode,
  getStripe,
  getStripePriceId,
  isStripeConfigured,
  resolvePlanFromPriceId,
} from "@/lib/stripe";
import { HttpError } from "@/lib/services/project-service";
import type { BillingCycle, BillingSummaryDTO, PlanTierKey } from "@/types";

export function toBillingSummary(workspace: Workspace): BillingSummaryDTO {
  const planTier = (
    workspace.planTier === "pro" || workspace.planTier === "team" ? workspace.planTier : "free"
  ) as PlanTierKey;

  return {
    configured: isStripeConfigured(),
    mode: getBillingMode(),
    plan_tier: planTier,
    billing_cycle:
      workspace.billingCycle === "monthly" || workspace.billingCycle === "annual"
        ? workspace.billingCycle
        : null,
    subscription_status: workspace.subscriptionStatus || "free",
    current_period_end: workspace.currentPeriodEnd
      ? workspace.currentPeriodEnd.toISOString()
      : null,
    cancel_at_period_end: Boolean(workspace.cancelAtPeriodEnd),
    has_customer: Boolean(workspace.stripeCustomerId),
  };
}

function extractCustomerId(
  customer: string | Stripe.Customer | Stripe.DeletedCustomer | null | undefined
): string | null {
  if (!customer) return null;
  return typeof customer === "string" ? customer : customer.id;
}

function extractSubscriptionId(
  sub: string | Stripe.Subscription | null | undefined
): string | null {
  if (!sub) return null;
  return typeof sub === "string" ? sub : sub.id;
}

export async function ensureStripeCustomer(workspace: Workspace, user: User): Promise<string> {
  if (workspace.stripeCustomerId) return workspace.stripeCustomerId;

  const stripe = getStripe();
  const customer = await stripe.customers.create({
    email: user.email,
    name: `${workspace.name} (${user.fullName})`,
    metadata: {
      workspaceId: String(workspace.id),
      ownerUserId: String(user.id),
    },
  });

  await prisma.workspace.update({
    where: { id: workspace.id },
    data: { stripeCustomerId: customer.id },
  });

  return customer.id;
}

export async function createCheckoutSessionForWorkspace(input: {
  workspace: Workspace;
  user: User;
  planTier: "pro" | "team";
  billingCycle: BillingCycle;
  origin: string;
}): Promise<{ url: string; mode: "checkout" | "portal" }> {
  if (input.user.isDemo) {
    throw new HttpError(
      403,
      "Please create a free CardHub account before starting a subscription checkout."
    );
  }
  if (!isStripeConfigured()) {
    throw new HttpError(
      503,
      "Stripe checkout is not configured yet. Add your Stripe test API and Price IDs to Vercel environment variables."
    );
  }

  const stripe = getStripe();

  // Avoid creating a second duplicate subscription — route existing subscribers to the Billing Portal.
  if (
    input.workspace.stripeCustomerId &&
    input.workspace.stripeSubscriptionId &&
    (input.workspace.subscriptionStatus === "active" ||
      input.workspace.subscriptionStatus === "trialing" ||
      input.workspace.subscriptionStatus === "past_due")
  ) {
    const portal = await stripe.billingPortal.sessions.create({
      customer: input.workspace.stripeCustomerId,
      return_url: `${input.origin}/settings`,
    });
    return { url: portal.url, mode: "portal" };
  }

  const customerId = await ensureStripeCustomer(input.workspace, input.user);
  const priceId = getStripePriceId(input.planTier, input.billingCycle);

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    client_reference_id: String(input.workspace.id),
    line_items: [{ price: priceId, quantity: 1 }],
    allow_promotion_codes: true,
    billing_address_collection: "auto",
    customer_update: { address: "auto" },
    metadata: {
      workspaceId: String(input.workspace.id),
      planTier: input.planTier,
      billingCycle: input.billingCycle,
    },
    subscription_data: {
      metadata: {
        workspaceId: String(input.workspace.id),
        planTier: input.planTier,
        billingCycle: input.billingCycle,
      },
    },
    success_url: `${input.origin}/settings?billing=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${input.origin}/settings?billing=canceled`,
  });

  if (!session.url) {
    throw new HttpError(502, "Stripe did not return a checkout URL.");
  }

  return { url: session.url, mode: "checkout" };
}

export async function createBillingPortalSessionForWorkspace(input: {
  workspace: Workspace;
  origin: string;
}): Promise<string> {
  if (!isStripeConfigured() && !process.env.STRIPE_SECRET_KEY?.trim()) {
    throw new HttpError(503, "Stripe is not configured yet.");
  }
  if (!input.workspace.stripeCustomerId) {
    throw new HttpError(400, "No Stripe billing account exists for this workspace yet.");
  }

  const stripe = getStripe();
  const portal = await stripe.billingPortal.sessions.create({
    customer: input.workspace.stripeCustomerId,
    return_url: `${input.origin}/settings`,
  });
  return portal.url;
}

export async function syncWorkspaceFromSubscription(
  subscription: Stripe.Subscription,
  fallbackWorkspaceId?: number
): Promise<Workspace | null> {
  const customerId = extractCustomerId(subscription.customer);
  const metaWsId = Number(subscription.metadata?.workspaceId || fallbackWorkspaceId || 0);

  let workspace =
    (await prisma.workspace.findFirst({
      where: {
        OR: [
          { stripeSubscriptionId: subscription.id },
          ...(customerId ? [{ stripeCustomerId: customerId }] : []),
          ...(metaWsId > 0 ? [{ id: metaWsId }] : []),
        ],
      },
    })) ?? null;

  if (!workspace) return null;

  const firstItem = subscription.items.data[0];
  const priceId = firstItem?.price?.id || null;
  const periodEndUnix = firstItem?.current_period_end ?? null;
  const resolved = resolvePlanFromPriceId(priceId);

  const metaTier = subscription.metadata?.planTier;
  const metaCycle = subscription.metadata?.billingCycle;

  const keepPaidTier =
    subscription.status === "active" ||
    subscription.status === "trialing" ||
    subscription.status === "past_due";

  const derivedTier: PlanTierKey = keepPaidTier
    ? resolved?.planTier ||
      (metaTier === "pro" || metaTier === "team" ? metaTier : "free")
    : "free";

  const derivedCycle: BillingCycle | null = keepPaidTier
    ? resolved?.billingCycle ||
      (metaCycle === "monthly" || metaCycle === "annual"
        ? metaCycle
        : firstItem?.price?.recurring?.interval === "year"
        ? "annual"
        : firstItem?.price?.recurring?.interval === "month"
        ? "monthly"
        : null)
    : null;

  const mappedStatus =
    subscription.status === "canceled" || subscription.status === "incomplete_expired"
      ? "free"
      : subscription.status;

  workspace = await prisma.workspace.update({
    where: { id: workspace.id },
    data: {
      planTier: derivedTier,
      stripeCustomerId: customerId || workspace.stripeCustomerId,
      stripeSubscriptionId:
        subscription.status === "canceled" ? null : subscription.id,
      stripePriceId: subscription.status === "canceled" ? null : priceId,
      billingCycle: derivedCycle,
      subscriptionStatus: mappedStatus,
      currentPeriodEnd:
        typeof periodEndUnix === "number" ? new Date(periodEndUnix * 1000) : null,
      cancelAtPeriodEnd: Boolean(subscription.cancel_at_period_end),
    },
  });

  return workspace;
}

export async function syncCheckoutSessionById(
  sessionId: string,
  workspace: Workspace
): Promise<Workspace> {
  if (!isStripeConfigured()) {
    throw new HttpError(503, "Stripe is not configured yet.");
  }
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["subscription"],
  });

  const sessionWsId = session.metadata?.workspaceId || session.client_reference_id;
  if (sessionWsId !== String(workspace.id)) {
    throw new HttpError(403, "This checkout session does not belong to the active workspace.");
  }

  if (session.subscription) {
    const sub =
      typeof session.subscription === "string"
        ? await stripe.subscriptions.retrieve(session.subscription)
        : session.subscription;
    const synced = await syncWorkspaceFromSubscription(sub, workspace.id);
    if (synced) return synced;
  }

  const fresh = await prisma.workspace.findUnique({ where: { id: workspace.id } });
  return fresh ?? workspace;
}

export async function handleStripeWebhookEvent(event: Stripe.Event): Promise<{ handled: boolean }> {
  try {
    await prisma.billingEvent.create({
      data: {
        id: event.id,
        type: event.type,
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { handled: false };
    }
    throw err;
  }

  try {
    const stripe = getStripe();

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const wsId = Number(session.metadata?.workspaceId || session.client_reference_id || 0);
        const subId = extractSubscriptionId(session.subscription);
        if (subId) {
          const subscription = await stripe.subscriptions.retrieve(subId);
          await syncWorkspaceFromSubscription(subscription, wsId || undefined);
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await syncWorkspaceFromSubscription(subscription);
        break;
      }

      case "invoice.paid":
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const subId = extractSubscriptionId(
          invoice.parent?.subscription_details?.subscription ?? null
        );
        if (subId) {
          const subscription = await stripe.subscriptions.retrieve(subId);
          await syncWorkspaceFromSubscription(subscription);
        }
        break;
      }

      default:
        break;
    }

    return { handled: true };
  } catch (err) {
    // Allow Stripe retries to re-process failed events cleanly.
    await prisma.billingEvent.delete({ where: { id: event.id } }).catch(() => {});
    throw err;
  }
}
