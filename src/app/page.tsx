import { getSessionUser } from "@/lib/auth";
import { toUserDTO } from "@/lib/services/auth-service";
import { listTemplates, toTemplateDTO } from "@/lib/services/template-service";
import { LandingClient } from "@/components/landing/LandingClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, templatesRaw] = await Promise.all([
    getSessionUser(),
    listTemplates({ workspaceId: null }),
  ]);

  const templates = templatesRaw.map((t) => toTemplateDTO(t, false));
  return <LandingClient templates={templates} currentUser={user ? toUserDTO(user) : null} />;
}
