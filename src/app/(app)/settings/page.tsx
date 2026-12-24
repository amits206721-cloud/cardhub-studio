import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getActiveWorkspace, toUserDTO, toWorkspaceDTO } from "@/lib/services/auth-service";
import {
  getWorkspaceMembers,
  getWorkspaceUsage,
  toMemberDTO,
} from "@/lib/services/workspace-service";
import { SettingsClient } from "@/components/settings/SettingsClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login");

  const workspace = await getActiveWorkspace(user);
  const [usage, members] = await Promise.all([
    getWorkspaceUsage(workspace),
    getWorkspaceMembers(workspace.id),
  ]);

  return (
    <SettingsClient
      user={toUserDTO(user)}
      workspace={toWorkspaceDTO({ ...workspace, members })}
      initialUsage={usage}
      initialMembers={members.map(toMemberDTO)}
    />
  );
}
