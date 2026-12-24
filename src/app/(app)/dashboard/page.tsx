import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getActiveWorkspace, toUserDTO, toWorkspaceDTO } from "@/lib/services/auth-service";
import { listDesigns, toDesignDTO } from "@/lib/services/project-service";
import { listTemplates, toTemplateDTO } from "@/lib/services/template-service";
import { getWorkspaceUsage } from "@/lib/services/workspace-service";
import { DesignsClient } from "@/components/dashboard/DesignsClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login");

  const workspace = await getActiveWorkspace(user);
  const [designs, templates, usage] = await Promise.all([
    listDesigns(workspace.id),
    listTemplates({ workspaceId: workspace.id }),
    getWorkspaceUsage(workspace),
  ]);

  const categories = Array.from(
    new Set([...templates.map((t) => t.category), ...designs.map((d) => d.category)].filter(Boolean))
  ).sort();

  return (
    <DesignsClient
      user={toUserDTO(user)}
      workspace={toWorkspaceDTO(workspace)}
      initialDesigns={designs.map((d) => toDesignDTO(d, false))}
      recommendedTemplates={templates.slice(0, 8).map((t) => toTemplateDTO(t, false))}
      templateCount={templates.length}
      categories={categories}
      usage={usage}
    />
  );
}
