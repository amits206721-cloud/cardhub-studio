import { NextResponse } from "next/server";
import { handleApiError, isEditorRole, requireApiAuth } from "@/lib/api-helpers";
import { duplicateDesign, getDesignForWorkspace, toDesignDTO } from "@/lib/services/project-service";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_req: Request, context: RouteContext) {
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

    const copy = await duplicateDesign(design, ctx.workspace, ctx.user);
    return NextResponse.json(
      {
        status: "success",
        message: "Project duplicated",
        id: copy.id,
        project: toDesignDTO(copy, false),
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
