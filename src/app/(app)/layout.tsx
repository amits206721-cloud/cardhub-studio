import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getActiveWorkspace, toUserDTO, toWorkspaceDTO } from "@/lib/services/auth-service";
import { listDesigns, toDesignDTO } from "@/lib/services/project-service";
import { listTemplates, toTemplateDTO } from "@/lib/services/template-service";
import { getUserRole, getUserWorkspaces, getWorkspaceUsage } from "@/lib/services/workspace-service";
import { WorkspaceShell } from "@/components/app-shell/WorkspaceShell";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/auth/login");
  }

  const workspace = await getActiveWorkspace(user);
  const [workspaces, usage, role, designs, templates] = await Promise.all([
    getUserWorkspaces(user),
    getWorkspaceUsage(workspace),
    getUserRole(user.id, workspace.id),
    listDesigns(workspace.id),
    listTemplates({ workspaceId: workspace.id }),
  ]);

  return (
    <WorkspaceShell
      user={toUserDTO(user)}
      workspace={toWorkspaceDTO(workspace)}
      workspaces={workspaces}
      usage={usage}
      role={role ?? "editor"}
      designCount={designs.length}
      templateCount={templates.length}
      spotlightDesigns={designs.slice(0, 12).map((d) => toDesignDTO(d, false))}
      spotlightTemplates={templates.slice(0, 12).map((t) => toTemplateDTO(t, false))}
    >
      {children}
    </WorkspaceShell>
  );
}
