import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, isEditorRole, requireApiAuth } from "@/lib/api-helpers";
import { deleteWorkspaceTemplate, toTemplateDTO } from "@/lib/services/template-service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, context: RouteContext) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  try {
    const { id } = await context.params;
    const templateId = Number(id);
    if (!Number.isInteger(templateId) || templateId <= 0) {
      return NextResponse.json({ status: "error", message: "Invalid template id." }, { status: 400 });
    }
    const tpl = await prisma.template.findFirst({
      where: {
        id: templateId,
        OR: [{ workspaceId: null }, { workspaceId: ctx.workspace.id }],
      },
    });
    if (!tpl) {
      return NextResponse.json({ status: "error", message: "Template not found." }, { status: 404 });
    }
    return NextResponse.json({
      status: "success",
      template: toTemplateDTO(tpl, true),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;
  if (!isEditorRole(ctx.role)) {
    return NextResponse.json({ status: "error", message: "Permission denied." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const templateId = Number(id);
    if (!Number.isInteger(templateId) || templateId <= 0) {
      return NextResponse.json({ status: "error", message: "Invalid template id." }, { status: 400 });
    }
    await deleteWorkspaceTemplate(ctx.workspace, templateId);
    return NextResponse.json({ status: "success", message: "Custom template deleted" });
  } catch (err) {
    return handleApiError(err);
  }
}
