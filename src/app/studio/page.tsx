import { getSessionUser } from "@/lib/auth";
import { toUserDTO } from "@/lib/services/auth-service";
import { listTemplates, toTemplateDTO } from "@/lib/services/template-service";
import { SiteShell } from "@/components/site/SiteShell";
import { StudioShowcaseClient } from "@/components/site/StudioShowcaseClient";

export const dynamic = "force-dynamic";

export default async function StudioPage() {
  const [user, templatesRaw] = await Promise.all([
    getSessionUser(),
    listTemplates({ workspaceId: null }),
  ]);
  const userDto = user ? toUserDTO(user) : null;
  const templates = templatesRaw.map((t) => toTemplateDTO(t, false));

  return (
    <SiteShell currentUser={userDto}>
      <StudioShowcaseClient templates={templates} currentUser={userDto} />
    </SiteShell>
  );
}
