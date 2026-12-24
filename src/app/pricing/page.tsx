import { getSessionUser } from "@/lib/auth";
import { toUserDTO } from "@/lib/services/auth-service";
import { SiteShell } from "@/components/site/SiteShell";
import { PricingClient } from "@/components/site/PricingClient";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const user = await getSessionUser();
  const userDto = user ? toUserDTO(user) : null;

  return (
    <SiteShell currentUser={userDto}>
      <PricingClient currentUser={userDto} />
    </SiteShell>
  );
}
