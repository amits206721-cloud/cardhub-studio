import Stripe from "stripe";
import type { BillingCycle, BillingMode, PlanTierKey } from "@/types";

let stripeClient: Stripe | null = null;

export function getBillingMode(): BillingMode {
  const key = process.env.STRIPE_SECRET_KEY?.trim() || "";
  if (!key) return "unconfigured";
  if (key.startsWith("sk_test_") || key.startsWith("rk_test_")) return "test";
  return "live";
}

export function getStripePriceMap(): Record<"pro" | "team", Record<BillingCycle, string>> {
  return {
    pro: {
      monthly: process.env.STRIPE_PRICE_PRO_MONTHLY?.trim() || "",
      annual: process.env.STRIPE_PRICE_PRO_ANNUAL?.trim() || "",
    },
    team: {
      monthly: process.env.STRIPE_PRICE_TEAM_MONTHLY?.trim() || "",
      annual: process.env.STRIPE_PRICE_TEAM_ANNUAL?.trim() || "",
    },
  };
}

export function isStripeConfigured(): boolean {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return false;
  const prices = getStripePriceMap();
  return Boolean(
    prices.pro.monthly && prices.pro.annual && prices.team.monthly && prices.team.annual
  );
}

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    throw new Error("Stripe is not configured. Add STRIPE_SECRET_KEY to environment variables.");
  }
  if (!stripeClient) {
    stripeClient = new Stripe(key, {
      typescript: true,
      appInfo: {
        name: "CardHub Studio",
        version: "1.0.0",
      },
    });
  }
  return stripeClient;
}

export function getStripePriceId(planTier: "pro" | "team", cycle: BillingCycle): string {
  const priceId = getStripePriceMap()[planTier][cycle];
  if (!priceId) {
    throw new Error(
      `Stripe Price ID missing for ${planTier} (${cycle}). Configure STRIPE_PRICE_${planTier.toUpperCase()}_${cycle.toUpperCase()}.`
    );
  }
  return priceId;
}

export function resolvePlanFromPriceId(
  priceId: string | null | undefined
): { planTier: PlanTierKey; billingCycle: BillingCycle } | null {
  if (!priceId) return null;
  const prices = getStripePriceMap();
  for (const tier of ["pro", "team"] as const) {
    for (const cycle of ["monthly", "annual"] as const) {
      if (prices[tier][cycle] && prices[tier][cycle] === priceId) {
        return { planTier: tier, billingCycle: cycle };
      }
    }
  }
  return null;
}

export function getAppBaseUrl(req?: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl) return envUrl.replace(/\/$/, "");
  if (req) {
    const origin = req.headers.get("origin");
    if (origin && (origin.startsWith("https://") || origin.startsWith("http://localhost"))) {
      return origin.replace(/\/$/, "");
    }
    const url = new URL(req.url);
    return `${url.protocol}//${url.host}`;
  }
  return "http://localhost:3000";
}
