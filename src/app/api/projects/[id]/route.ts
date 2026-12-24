import { NextResponse } from "next/server";
import { patchProjectSchema } from "@/lib/validation";
import { handleApiError, isEditorRole, requireApiAuth } from "@/lib/api-helpers";
import { deleteDesign, getDesignForWorkspace, toDesignDTO, updateDesignMeta } from "@/lib/services/project-service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, context: RouteContext) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  const { id } = await context.params;
  const projectId = Number(id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return NextResponse.json({ status: "error", message: "Invalid project id." }, { status: 400 });
  }

  const design = await getDesignForWorkspace(projectId, ctx.workspace.id);
  if (!design) {
    return NextResponse.json({ status: "error", message: "Project not found." }, { status: 404 });
  }

  return NextResponse.json({ status: "success", project: toDesignDTO(design, true) });
}

export async function PATCH(req: Request, context: RouteContext) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;
  if (!isEditorRole(ctx.role)) {
    return NextResponse.json({ status: "error", message: "Permission denied." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const projectId = Number(id);
    if (!Number.isInteger(projectId) || projectId <= 0) {
      return NextResponse.json({ status: "error", message: "Invalid project id." }, { status: 400 });
    }

    const design = await getDesignForWorkspace(projectId, ctx.workspace.id);
    if (!design) {
      return NextResponse.json({ status: "error", message: "Project not found." }, { status: 404 });
    }

    const body = await req.json();
    const parsed = patchProjectSchema.parse(body);
    const updated = await updateDesignMeta(design, parsed);

    return NextResponse.json({
      status: "success",
      message: "Project updated",
      project: toDesignDTO(updated, false),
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
    const projectId = Number(id);
    if (!Number.isInteger(projectId) || projectId <= 0) {
      return NextResponse.json({ status: "error", message: "Invalid project id." }, { status: 400 });
    }

    const design = await getDesignForWorkspace(projectId, ctx.workspace.id);
    if (!design) {
      return NextResponse.json({ status: "error", message: "Project not found." }, { status: 404 });
    }

    await deleteDesign(design.id);
    return NextResponse.json({ status: "success", message: "Project deleted" });
  } catch (err) {
    return handleApiError(err);
  }
}
