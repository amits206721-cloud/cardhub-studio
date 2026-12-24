import { getSessionUser } from "@/lib/auth";
import { getActiveWorkspace, toUserDTO } from "@/lib/services/auth-service";
import { getBillingMode, isStripeConfigured } from "@/lib/stripe";
import { SiteShell } from "@/components/site/SiteShell";
import { PricingClient } from "@/components/site/PricingClient";
import type { PlanTierKey } from "@/types";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const user = await getSessionUser();
  const userDto = user ? toUserDTO(user) : null;
  let currentPlan: PlanTierKey | null = null;
  if (user) {
    const ws = await getActiveWorkspace(user);
    currentPlan = (ws.planTier === "pro" || ws.planTier === "team" ? ws.planTier : "free") as PlanTierKey;
  }

  return (
    <SiteShell currentUser={userDto}>
      <PricingClient
        currentUser={userDto}
        currentPlan={currentPlan}
        billingMode={getBillingMode()}
        stripeConfigured={isStripeConfigured()}
      />
    </SiteShell>
  );
}
