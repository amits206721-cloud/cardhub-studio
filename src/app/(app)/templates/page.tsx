import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getActiveWorkspace } from "@/lib/services/auth-service";
import { listTemplates, toTemplateDTO } from "@/lib/services/template-service";
import { TemplatesClient } from "@/components/templates/TemplatesClient";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login");

  const workspace = await getActiveWorkspace(user);
  const templates = (await listTemplates({ workspaceId: workspace.id })).map((t) =>
    toTemplateDTO(t, false)
  );
  const categories = Array.from(new Set(templates.map((t) => t.category).filter(Boolean))).sort();

  return <TemplatesClient initialTemplates={templates} categories={categories} />;
}
