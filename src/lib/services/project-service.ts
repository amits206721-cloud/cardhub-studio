import crypto from "crypto";
import type { Design, User, Workspace } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { MAX_CANVAS_DATA_BYTES } from "@/lib/config";
import { safeJsonParse } from "@/lib/utils";
import { getWorkspaceUsage } from "@/lib/services/workspace-service";
import type { DesignDTO } from "@/types";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function canvasDataTooLarge(canvasData: Record<string, unknown>): boolean {
  return Buffer.byteLength(JSON.stringify(canvasData), "utf8") > MAX_CANVAS_DATA_BYTES;
}

export function toDesignDTO(design: Design, includeCanvas = false): DesignDTO {
  const payload: DesignDTO = {
    id: design.id,
    workspace_id: design.workspaceId,
    owner_id: design.ownerId,
    title: design.title,
    description: design.description,
    category: design.category,
    width: design.width,
    height: design.height,
    thumbnail: design.thumbnail,
    is_favorite: Boolean(design.isFavorite),
    is_public: Boolean(design.isPublic),
    allow_remix: Boolean(design.allowRemix),
    share_token: design.isPublic ? design.shareToken : null,
    view_count: design.viewCount,
    version: design.version,
    created_at: design.createdAt ? design.createdAt.toISOString() : null,
    updated_at: design.updatedAt ? design.updatedAt.toISOString() : null,
  };
  if (includeCanvas) {
    payload.canvas_data = safeJsonParse<Record<string, unknown>>(design.canvasData, {
      version: "5.3.1",
      objects: [],
    });
  }
  return payload;
}

export async function listDesigns(
  workspaceId: number,
  options: {
    search?: string;
    category?: string;
    favorite?: boolean;
    sort?: string;
  } = {}
): Promise<Design[]> {
  const { search = "", category = "", favorite = false, sort = "updated" } = options;

  const where: Record<string, unknown> = { workspaceId };
  if (favorite) {
    where.isFavorite = true;
  }
  if (category && category.toLowerCase() !== "all") {
    // SQLite LIKE is case-insensitive for ASCII
    const designs = await prisma.design.findMany({
      where: {
        workspaceId,
        ...(favorite ? { isFavorite: true } : {}),
      },
      orderBy:
        sort === "title"
          ? { title: "asc" }
          : sort === "created"
          ? [{ createdAt: "desc" }, { id: "desc" }]
          : [{ updatedAt: "desc" }, { id: "desc" }],
    });
    const catLower = category.trim().toLowerCase();
    const searchLower = search.trim().toLowerCase();
    return designs.filter((d) => {
      if ((d.category || "").toLowerCase() !== catLower) return false;
      if (!searchLower) return true;
      return (
        d.title.toLowerCase().includes(searchLower) ||
        d.description.toLowerCase().includes(searchLower) ||
        d.category.toLowerCase().includes(searchLower)
      );
    });
  }

  const all = await prisma.design.findMany({
    where,
    orderBy:
      sort === "title"
        ? { title: "asc" }
        : sort === "created"
        ? [{ createdAt: "desc" }, { id: "desc" }]
        : [{ updatedAt: "desc" }, { id: "desc" }],
  });

  if (!search.trim()) return all;
  const needle = search.trim().toLowerCase();
  return all.filter(
    (d) =>
      d.title.toLowerCase().includes(needle) ||
      d.description.toLowerCase().includes(needle) ||
      d.category.toLowerCase().includes(needle)
  );
}

export async function getDesignForWorkspace(designId: number, workspaceId: number): Promise<Design | null> {
  return prisma.design.findFirst({
    where: { id: designId, workspaceId },
  });
}

export async function saveDesign(params: {
  workspace: Workspace;
  user: User;
  title: string;
  canvasData: Record<string, unknown>;
  designId?: number | null;
  width?: number;
  height?: number;
  thumbnail?: string | null;
  category?: string;
  description?: string;
}): Promise<Design> {
  const cleanTitle = (params.title || "Untitled Invitation").trim().slice(0, 160) || "Untitled Invitation";

  if (params.designId) {
    const existing = await getDesignForWorkspace(params.designId, params.workspace.id);
    if (!existing) {
      throw new HttpError(404, "Design not found in active workspace.");
    }
    return prisma.design.update({
      where: { id: existing.id },
      data: {
        title: cleanTitle,
        canvasData: JSON.stringify(params.canvasData),
        width: Math.round(params.width || existing.width || 500),
        height: Math.round(params.height || existing.height || 700),
        version: existing.version + 1,
        ...(params.thumbnail !== undefined ? { thumbnail: params.thumbnail } : {}),
        ...(params.category !== undefined ? { category: params.category.trim().slice(0, 64) || "General" } : {}),
        ...(params.description !== undefined ? { description: params.description.trim() } : {}),
      },
    });
  }

  const usage = await getWorkspaceUsage(params.workspace);
  if (usage.projects >= usage.max_projects) {
    throw new HttpError(
      403,
      `Project limit (${usage.max_projects}) reached for your ${usage.plan_name} plan.`
    );
  }

  return prisma.design.create({
    data: {
      workspaceId: params.workspace.id,
      ownerId: params.user.id,
      title: cleanTitle,
      description: (params.description || "").trim(),
      category: (params.category || "General").trim().slice(0, 64) || "General",
      width: Math.round(params.width || 500),
      height: Math.round(params.height || 700),
      thumbnail: params.thumbnail ?? null,
      canvasData: JSON.stringify(params.canvasData),
    },
  });
}

export async function updateDesignMeta(
  design: Design,
  data: {
    title?: string;
    description?: string;
    category?: string;
    is_favorite?: boolean;
  }
): Promise<Design> {
  const updateData: Record<string, unknown> = {};

  if (data.title !== undefined) {
    const clean = data.title.trim();
    if (!clean) throw new HttpError(400, "Title cannot be empty.");
    updateData.title = clean.slice(0, 160);
  }
  if (data.description !== undefined) {
    updateData.description = data.description.trim();
  }
  if (data.category !== undefined) {
    updateData.category = data.category.trim().slice(0, 64) || "General";
  }
  if (data.is_favorite !== undefined) {
    updateData.isFavorite = Boolean(data.is_favorite);
  }

  if (Object.keys(updateData).length === 0) {
    throw new HttpError(400, "No valid fields supplied.");
  }

  return prisma.design.update({
    where: { id: design.id },
    data: updateData,
  });
}

export async function duplicateDesign(design: Design, workspace: Workspace, user: User): Promise<Design> {
  const usage = await getWorkspaceUsage(workspace);
  if (usage.projects >= usage.max_projects) {
    throw new HttpError(
      403,
      `Project limit (${usage.max_projects}) reached for your ${usage.plan_name} plan.`
    );
  }

  return prisma.design.create({
    data: {
      workspaceId: workspace.id,
      ownerId: user.id,
      title: `${design.title} (Copy)`.slice(0, 160),
      description: design.description,
      category: design.category,
      width: design.width,
      height: design.height,
      thumbnail: design.thumbnail,
      canvasData: design.canvasData,
      isFavorite: false,
    },
  });
}

export async function deleteDesign(designId: number): Promise<void> {
  await prisma.design.delete({ where: { id: designId } });
}

export async function bulkUpdateDesigns(
  workspaceId: number,
  projectIds: number[],
  action: "favorite" | "unfavorite" | "delete"
): Promise<number> {
  if (projectIds.length === 0) return 0;

  if (action === "favorite") {
    const res = await prisma.design.updateMany({
      where: { workspaceId, id: { in: projectIds } },
      data: { isFavorite: true },
    });
    return res.count;
  }
  if (action === "unfavorite") {
    const res = await prisma.design.updateMany({
      where: { workspaceId, id: { in: projectIds } },
      data: { isFavorite: false },
    });
    return res.count;
  }
  const res = await prisma.design.deleteMany({
    where: { workspaceId, id: { in: projectIds } },
  });
  return res.count;
}

export async function toggleShare(
  design: Design,
  options: { isPublic?: boolean; allowRemix?: boolean; regenerate?: boolean }
): Promise<Design> {
  const nextIsPublic = options.isPublic !== undefined ? Boolean(options.isPublic) : design.isPublic;
  const nextAllowRemix = options.allowRemix !== undefined ? Boolean(options.allowRemix) : design.allowRemix;
  let nextToken = design.shareToken;

  if (options.regenerate) {
    nextToken = crypto.randomBytes(9).toString("base64url");
  } else if (nextIsPublic && !nextToken) {
    nextToken = crypto.randomBytes(9).toString("base64url");
  }

  return prisma.design.update({
    where: { id: design.id },
    data: {
      isPublic: nextIsPublic,
      allowRemix: nextAllowRemix,
      shareToken: nextToken,
    },
  });
}

export async function remixSharedDesign(
  shareToken: string,
  workspace: Workspace,
  user: User
): Promise<Design> {
  const source = await prisma.design.findFirst({
    where: { shareToken, isPublic: true },
  });
  if (!source) {
    throw new HttpError(404, "Shared design is unavailable.");
  }
  if (!source.allowRemix) {
    throw new HttpError(403, "The author has disabled remixing for this design.");
  }

  const usage = await getWorkspaceUsage(workspace);
  if (usage.projects >= usage.max_projects) {
    throw new HttpError(
      403,
      `Project limit (${usage.max_projects}) reached for your ${usage.plan_name} plan.`
    );
  }

  return prisma.design.create({
    data: {
      workspaceId: workspace.id,
      ownerId: user.id,
      title: `${source.title} (Remix)`.slice(0, 160),
      description: source.description,
      category: source.category,
      width: source.width,
      height: source.height,
      thumbnail: source.thumbnail,
      canvasData: source.canvasData,
    },
  });
}
