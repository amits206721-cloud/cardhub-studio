import type { Template, User, Workspace } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_TEMPLATE_HEIGHT,
  DEFAULT_TEMPLATE_WIDTH,
  makeTemplateCanvas,
  makeTemplateThumbnail,
  STARTER_TEMPLATES,
} from "@/lib/templates";
import { safeJsonParse } from "@/lib/utils";
import { getWorkspaceUsage } from "@/lib/services/workspace-service";
import { HttpError } from "@/lib/services/project-service";
import type { TemplateDTO } from "@/types";

export function toTemplateDTO(tpl: Template, includeCanvas = false): TemplateDTO {
  const payload: TemplateDTO = {
    id: tpl.id,
    workspace_id: tpl.workspaceId,
    name: tpl.name,
    category: tpl.category,
    description: tpl.description,
    width: tpl.width,
    height: tpl.height,
    thumbnail: tpl.thumbnail,
    is_featured: Boolean(tpl.isFeatured),
    is_public: Boolean(tpl.isPublic),
    created_at: tpl.createdAt ? tpl.createdAt.toISOString() : null,
  };
  if (includeCanvas) {
    payload.canvas_data = safeJsonParse<Record<string, unknown>>(tpl.canvasData, {
      version: "5.3.1",
      objects: [],
    });
  }
  return payload;
}

export async function seedStarterTemplates(): Promise<number> {
  let added = 0;
  const existingList = await prisma.template.findMany({
    where: { workspaceId: null },
  });
  for (const tpl of STARTER_TEMPLATES) {
    const existing = existingList.find(
      (item) => item.name.toLowerCase() === tpl.name.toLowerCase()
    );
    const width = tpl.width || DEFAULT_TEMPLATE_WIDTH;
    const height = tpl.height || DEFAULT_TEMPLATE_HEIGHT;
    const canvasData = JSON.stringify(makeTemplateCanvas(tpl));
    const thumbnail = makeTemplateThumbnail(tpl);

    if (existing) {
      await prisma.template.update({
        where: { id: existing.id },
        data: {
          category: tpl.category,
          description: tpl.description,
          width,
          height,
          thumbnail,
          canvasData,
          isFeatured: true,
          isPublic: true,
        },
      });
    } else {
      await prisma.template.create({
        data: {
          workspaceId: null,
          name: tpl.name,
          category: tpl.category,
          description: tpl.description,
          width,
          height,
          thumbnail,
          canvasData,
          isFeatured: true,
          isPublic: true,
        },
      });
      added++;
    }
  }
  return added;
}

export async function listTemplates(options: {
  workspaceId?: number | null;
  category?: string;
  search?: string;
} = {}): Promise<Template[]> {
  const { workspaceId = null, category = "", search = "" } = options;

  const items = await prisma.template.findMany({
    where:
      workspaceId !== null
        ? { OR: [{ workspaceId: null }, { workspaceId }] }
        : { workspaceId: null, isPublic: true },
    orderBy: [{ workspaceId: "desc" }, { id: "asc" }],
  });

  const catLower = category.trim().toLowerCase();
  const needle = search.trim().toLowerCase();

  return items.filter((tpl) => {
    if (catLower && catLower !== "all" && (tpl.category || "").toLowerCase() !== catLower) {
      return false;
    }
    if (!needle) return true;
    return (
      tpl.name.toLowerCase().includes(needle) ||
      tpl.category.toLowerCase().includes(needle) ||
      tpl.description.toLowerCase().includes(needle)
    );
  });
}

export async function saveWorkspaceTemplate(params: {
  workspace: Workspace;
  user: User;
  name: string;
  category: string;
  thumbnail: string;
  canvasData: Record<string, unknown>;
  width?: number;
  height?: number;
  description?: string;
}): Promise<Template> {
  const usage = await getWorkspaceUsage(params.workspace);
  if (usage.templates >= usage.max_templates) {
    throw new HttpError(
      403,
      `Custom template limit (${usage.max_templates}) reached for your ${usage.plan_name} plan.`
    );
  }

  return prisma.template.create({
    data: {
      workspaceId: params.workspace.id,
      createdById: params.user.id,
      name: (params.name || "Untitled Template").trim().slice(0, 160),
      category: (params.category || "Custom").trim().slice(0, 64),
      description: (params.description || "Saved from CardHub Studio").trim(),
      width: Math.round(params.width || 500),
      height: Math.round(params.height || 700),
      thumbnail: params.thumbnail,
      canvasData: JSON.stringify(params.canvasData),
      isFeatured: false,
      isPublic: false,
    },
  });
}

export async function deleteWorkspaceTemplate(workspace: Workspace, templateId: number): Promise<void> {
  const tpl = await prisma.template.findFirst({
    where: { id: templateId, workspaceId: workspace.id },
  });
  if (!tpl) {
    throw new HttpError(404, "Custom template not found in this workspace.");
  }
  await prisma.template.delete({ where: { id: tpl.id } });
}
