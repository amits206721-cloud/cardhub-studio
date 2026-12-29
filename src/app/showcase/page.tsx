import { getSessionUser } from "@/lib/auth";
import { toUserDTO } from "@/lib/services/auth-service";
import { listTemplates, toTemplateDTO } from "@/lib/services/template-service";
import { SiteShell } from "@/components/site/SiteShell";
import { ShowcaseGalleryClient } from "@/components/site/ShowcaseGalleryClient";

export const dynamic = "force-dynamic";

export default async function ShowcasePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const [user, templatesRaw, params] = await Promise.all([
    getSessionUser(),
    listTemplates({ workspaceId: null }),
    searchParams,
  ]);
  const userDto = user ? toUserDTO(user) : null;
  const templates = templatesRaw.map((t) => toTemplateDTO(t, false));

  return (
    <SiteShell currentUser={userDto}>
      <ShowcaseGalleryClient
        templates={templates}
        currentUser={userDto}
        initialCategory={params.category || "all"}
        initialQuery={params.q || ""}
      />
    </SiteShell>
  );
}
