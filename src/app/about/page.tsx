import { getSessionUser } from "@/lib/auth";
import { toUserDTO } from "@/lib/services/auth-service";
import { SiteShell } from "@/components/site/SiteShell";
import { AboutClient } from "@/components/site/AboutClient";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const user = await getSessionUser();
  const userDto = user ? toUserDTO(user) : null;

  return (
    <SiteShell currentUser={userDto}>
      <AboutClient currentUser={userDto} />
    </SiteShell>
  );
}
