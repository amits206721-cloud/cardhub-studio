import type { User, Workspace, WorkspaceMember } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DEFAULT_BRAND_KIT, PLAN_TIERS } from "@/lib/config";
import {
  createPersonalWorkspace,
  parseBrandKit,
  toUserDTO,
  toWorkspaceDTO,
} from "@/lib/services/auth-service";
import { HttpError } from "@/lib/services/project-service";
import type { BrandKit, MemberRole, PlanTierKey, WorkspaceDTO, WorkspaceMemberDTO, WorkspaceUsageDTO } from "@/types";

export function toMemberDTO(member: WorkspaceMember & { user: User }): WorkspaceMemberDTO {
  return {
    id: member.id,
    workspace_id: member.workspaceId,
    user_id: member.userId,
    role: (member.role as MemberRole) || "editor",
    joined_at: member.joinedAt ? member.joinedAt.toISOString() : null,
    user: member.user ? toUserDTO(member.user) : null,
  };
}

export async function getUserWorkspaces(user: User): Promise<WorkspaceDTO[]> {
  const memberships = await prisma.workspaceMember.findMany({
    where: { userId: user.id },
    orderBy: { id: "asc" },
    include: { workspace: { include: { members: true } } },
  });

  return memberships.map((m) => ({
    ...toWorkspaceDTO(m.workspace),
    role: m.role as MemberRole,
    is_active: m.workspaceId === user.activeWorkspaceId,
  }));
}

export async function getUserRole(userId: number, workspaceId: number): Promise<MemberRole | null> {
  const member = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId } },
  });
  return (member?.role as MemberRole) ?? null;
}

export async function createWorkspace(user: User, name: string, planTier: PlanTierKey = "free"): Promise<Workspace> {
  const cleanName = (name || "").trim();
  if (!cleanName) throw new HttpError(400, "Workspace name cannot be empty.");
  const tier = planTier in PLAN_TIERS ? planTier : "free";
  return createPersonalWorkspace(user, cleanName, tier);
}

export async function switchWorkspace(user: User, workspaceId: number): Promise<Workspace> {
  const membership = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId: user.id } },
    include: { workspace: { include: { members: true } } },
  });
  if (!membership) {
    throw new HttpError(403, "You do not have access to this workspace.");
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { activeWorkspaceId: membership.workspaceId },
  });
  return membership.workspace;
}

export async function getWorkspaceUsage(workspace: Workspace): Promise<WorkspaceUsageDTO> {
  const tierKey = (workspace.planTier in PLAN_TIERS ? workspace.planTier : "free") as PlanTierKey;
  const tier = PLAN_TIERS[tierKey];

  const [designs, templatesCount, membersCount] = await Promise.all([
    prisma.design.findMany({
      where: { workspaceId: workspace.id },
      select: { isPublic: true, viewCount: true, canvasData: true, thumbnail: true },
    }),
    prisma.template.count({ where: { workspaceId: workspace.id } }),
    prisma.workspaceMember.count({ where: { workspaceId: workspace.id } }),
  ]);

  let publicShares = 0;
  let totalViews = 0;
  let totalBytes = 0;

  for (const d of designs) {
    if (d.isPublic) publicShares++;
    totalViews += d.viewCount || 0;
    totalBytes += Buffer.byteLength(d.canvasData || "", "utf8");
    if (d.thumbnail) totalBytes += Buffer.byteLength(d.thumbnail, "utf8");
  }

  return {
    plan_tier: workspace.planTier,
    plan_name: tier.name,
    plan_price: tier.price,
    projects: designs.length,
    max_projects: tier.max_projects,
    templates: templatesCount,
    max_templates: tier.max_templates,
    public_shares: publicShares,
    total_views: totalViews,
    members: membersCount,
    max_members: tier.max_members,
    storage_mb: Number((totalBytes / (1024 * 1024)).toFixed(2)),
    max_storage_mb: tier.max_storage_mb,
  };
}

export async function updateWorkspace(
  workspace: Workspace,
  updates: {
    name?: string;
    planTier?: string;
    brandKit?: Partial<BrandKit>;
  }
): Promise<Workspace> {
  const data: Record<string, unknown> = {};

  if (updates.name !== undefined) {
    const clean = updates.name.trim();
    if (!clean) throw new HttpError(400, "Workspace name cannot be empty.");
    data.name = clean.slice(0, 120);
  }

  if (updates.planTier !== undefined) {
    if (!(updates.planTier in PLAN_TIERS)) {
      throw new HttpError(400, "Invalid plan tier.");
    }
    data.planTier = updates.planTier;
  }

  if (updates.brandKit && typeof updates.brandKit === "object") {
    const current = parseBrandKit(workspace.brandKitJson);
    const merged: BrandKit = { ...current };
    (Object.keys(DEFAULT_BRAND_KIT) as Array<keyof BrandKit>).forEach((key) => {
      if (updates.brandKit && updates.brandKit[key] !== undefined && updates.brandKit[key] !== null) {
        merged[key] = String(updates.brandKit[key]).trim().slice(0, 120);
      }
    });
    data.brandKitJson = JSON.stringify(merged);
  }

  return prisma.workspace.update({
    where: { id: workspace.id },
    data,
    include: { members: true },
  });
}

export async function addMemberByEmail(
  workspace: Workspace,
  emailRaw: string,
  roleRaw: "editor" | "viewer" = "editor"
): Promise<WorkspaceMember & { user: User }> {
  const usage = await getWorkspaceUsage(workspace);
  const email = (emailRaw || "").trim().toLowerCase();
  const targetUser = await prisma.user.findUnique({ where: { email } });
  if (!targetUser) {
    throw new HttpError(400, "No CardHub account found with that email.");
  }

  const existing = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId: workspace.id, userId: targetUser.id } },
  });
  if (existing) {
    return prisma.workspaceMember.update({
      where: { id: existing.id },
      data: { role: roleRaw },
      include: { user: true },
    });
  }

  if (usage.members >= usage.max_members) {
    throw new HttpError(400, `Workspace member limit (${usage.max_members}) reached for your plan.`);
  }

  return prisma.workspaceMember.create({
    data: {
      workspaceId: workspace.id,
      userId: targetUser.id,
      role: roleRaw,
    },
    include: { user: true },
  });
}

export async function updateMemberRole(
  workspace: Workspace,
  memberId: number,
  role: "editor" | "viewer"
): Promise<WorkspaceMember & { user: User }> {
  const member = await prisma.workspaceMember.findFirst({
    where: { id: memberId, workspaceId: workspace.id },
  });
  if (!member) throw new HttpError(404, "Member not found.");
  if (member.userId === workspace.ownerId) {
    throw new HttpError(400, "The workspace owner's role cannot be changed.");
  }
  return prisma.workspaceMember.update({
    where: { id: member.id },
    data: { role },
    include: { user: true },
  });
}

export async function removeMember(workspace: Workspace, memberId: number): Promise<void> {
  const member = await prisma.workspaceMember.findFirst({
    where: { id: memberId, workspaceId: workspace.id },
  });
  if (!member) throw new HttpError(404, "Member not found.");
  if (member.userId === workspace.ownerId) {
    throw new HttpError(400, "The workspace owner cannot be removed.");
  }
  await prisma.workspaceMember.delete({ where: { id: member.id } });
}

export async function getWorkspaceMembers(workspaceId: number): Promise<Array<WorkspaceMember & { user: User }>> {
  return prisma.workspaceMember.findMany({
    where: { workspaceId },
    orderBy: { id: "asc" },
    include: { user: true },
  });
}
