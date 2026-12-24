import crypto from "crypto";
import type { User, Workspace } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { AVATAR_PALETTE, DEFAULT_BRAND_KIT } from "@/lib/config";
import { getInitials, safeJsonParse, slugify } from "@/lib/utils";
import { hashPassword, verifyPassword } from "@/lib/auth";
import type { BrandKit, UserDTO, WorkspaceDTO } from "@/types";

export function toUserDTO(user: User): UserDTO {
  return {
    id: user.id,
    email: user.email,
    full_name: user.fullName,
    initials: getInitials(user.fullName),
    avatar_color: user.avatarColor,
    is_demo: user.isDemo,
    active_workspace_id: user.activeWorkspaceId,
    created_at: user.createdAt ? user.createdAt.toISOString() : null,
  };
}

export function parseBrandKit(raw: string | null | undefined): BrandKit {
  const loaded = safeJsonParse<Partial<BrandKit>>(raw, {});
  return { ...DEFAULT_BRAND_KIT, ...(loaded && typeof loaded === "object" ? loaded : {}) };
}

export function toWorkspaceDTO(ws: Workspace & { members?: unknown[] }): WorkspaceDTO {
  return {
    id: ws.id,
    name: ws.name,
    slug: ws.slug,
    owner_id: ws.ownerId,
    plan_tier: ws.planTier,
    brand_kit: parseBrandKit(ws.brandKitJson),
    member_count: Array.isArray(ws.members) ? ws.members.length : 1,
    created_at: ws.createdAt ? ws.createdAt.toISOString() : null,
    billing_cycle:
      ws.billingCycle === "monthly" || ws.billingCycle === "annual" ? ws.billingCycle : null,
    subscription_status: ws.subscriptionStatus || "free",
    current_period_end: ws.currentPeriodEnd ? ws.currentPeriodEnd.toISOString() : null,
    cancel_at_period_end: Boolean(ws.cancelAtPeriodEnd),
    has_stripe_customer: Boolean(ws.stripeCustomerId),
  };
}

export async function createPersonalWorkspace(
  user: User,
  workspaceName?: string | null,
  planTier = "free"
): Promise<Workspace> {
  const firstWord = user.fullName.trim().split(/\s+/)[0] || "Creator";
  const name = (workspaceName?.trim() || `${firstWord}'s Studio`).slice(0, 120);

  const ws = await prisma.workspace.create({
    data: {
      name,
      slug: slugify(name),
      ownerId: user.id,
      planTier,
      brandKitJson: JSON.stringify({ ...DEFAULT_BRAND_KIT, brand_name: name }),
    },
  });

  await prisma.workspaceMember.create({
    data: {
      workspaceId: ws.id,
      userId: user.id,
      role: "owner",
    },
  });

  await prisma.user.update({
    where: { id: user.id },
    data: { activeWorkspaceId: ws.id },
  });

  return ws;
}

export async function registerUser(input: {
  email: string;
  fullName: string;
  password: string;
  workspaceName?: string;
}): Promise<User> {
  const email = input.email.trim().toLowerCase();
  const fullName = input.fullName.trim();

  if (!email || !email.includes("@")) {
    throw new Error("Please enter a valid email address.");
  }
  if (!fullName) {
    throw new Error("Please enter your full name.");
  }
  if (!input.password || input.password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new Error("An account with that email already exists.");
  }

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      email,
      fullName: fullName.slice(0, 120),
      passwordHash,
      avatarColor: AVATAR_PALETTE[email.length % AVATAR_PALETTE.length],
      isDemo: false,
    },
  });

  const ws = await createPersonalWorkspace(user, input.workspaceName || null, "free");
  return { ...user, activeWorkspaceId: ws.id };
}

export async function authenticateUser(emailRaw: string, password: string): Promise<User | null> {
  const email = (emailRaw || "").trim().toLowerCase();
  if (!email || !password) return null;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return null;
  const valid = await verifyPassword(password, user.passwordHash);
  return valid ? user : null;
}

export async function getOrCreateDemoUser(): Promise<User> {
  const demoEmail = "demo@cardhub.studio";
  let user = await prisma.user.findUnique({ where: { email: demoEmail } });

  if (!user) {
    const passwordHash = await hashPassword(crypto.randomBytes(24).toString("base64url"));
    user = await prisma.user.create({
      data: {
        email: demoEmail,
        fullName: "Alex Rivera (Demo)",
        passwordHash,
        avatarColor: "#B45309",
        isDemo: true,
      },
    });

    const ws = await createPersonalWorkspace(user, "Atelier Rivera Studio", "pro");
    await prisma.workspace.update({
      where: { id: ws.id },
      data: {
        brandKitJson: JSON.stringify({
          brand_name: "Atelier Rivera",
          tagline: "Bespoke invitations & launch visuals",
          primary_color: "#B45309",
          secondary_color: "#9F1239",
          accent_color: "#0F766E",
          background_color: "#FAF6F0",
          ink_color: "#1C1917",
          heading_font: "Playfair Display",
          body_font: "Plus Jakarta Sans",
        }),
      },
    });
    user = { ...user, activeWorkspaceId: ws.id };
  }

  // Ensure demo workspace always has inviting starter sample cards if empty
  const activeWs = await getActiveWorkspace(user);
  const designCount = await prisma.design.count({ where: { workspaceId: activeWs.id } });
  if (designCount === 0) {
    const starterTemplates = await prisma.template.findMany({
      where: { workspaceId: null },
      orderBy: { id: "asc" },
      take: 3,
    });
    for (let idx = 0; idx < starterTemplates.length; idx++) {
      const tpl = starterTemplates[idx];
      await prisma.design.create({
        data: {
          workspaceId: activeWs.id,
          ownerId: user.id,
          title: idx === 0 ? `${tpl.name} Draft` : idx === 1 ? "Autumn Soirée Invite" : "VIP Launch Pass",
          description: "Starter sample design ready to edit, preview in 3D, share, or export.",
          category: tpl.category,
          width: tpl.width,
          height: tpl.height,
          thumbnail: tpl.thumbnail,
          canvasData: tpl.canvasData,
          isFavorite: idx === 0,
          isPublic: idx === 0,
          allowRemix: true,
          shareToken: idx === 0 ? crypto.randomBytes(9).toString("base64url") : null,
          viewCount: idx === 0 ? 42 : 0,
        },
      });
    }
  }

  return user;
}

export async function getActiveWorkspace(user: User): Promise<Workspace> {
  if (user.activeWorkspaceId) {
    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: user.activeWorkspaceId,
          userId: user.id,
        },
      },
      include: { workspace: { include: { members: true } } },
    });
    if (membership) return membership.workspace;
  }

  const firstMembership = await prisma.workspaceMember.findFirst({
    where: { userId: user.id },
    orderBy: { id: "asc" },
    include: { workspace: { include: { members: true } } },
  });

  if (firstMembership) {
    await prisma.user.update({
      where: { id: user.id },
      data: { activeWorkspaceId: firstMembership.workspaceId },
    });
    return firstMembership.workspace;
  }

  return createPersonalWorkspace(user);
}
