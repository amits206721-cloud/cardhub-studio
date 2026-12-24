import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getActiveWorkspace, toUserDTO, toWorkspaceDTO } from "@/lib/services/auth-service";
import {
  getUserRole,
  getWorkspaceMembers,
  getWorkspaceUsage,
  toMemberDTO,
} from "@/lib/services/workspace-service";
import { toBillingSummary } from "@/lib/services/billing-service";
import { SettingsClient } from "@/components/settings/SettingsClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login");

  const workspace = await getActiveWorkspace(user);
  const [usage, members, role] = await Promise.all([
    getWorkspaceUsage(workspace),
    getWorkspaceMembers(workspace.id),
    getUserRole(user.id, workspace.id),
  ]);

  return (
    <SettingsClient
      user={toUserDTO(user)}
      workspace={toWorkspaceDTO({ ...workspace, members })}
      initialUsage={usage}
      initialMembers={members.map(toMemberDTO)}
      initialBilling={toBillingSummary(workspace)}
      userRole={role || "viewer"}
    />
  );
}
