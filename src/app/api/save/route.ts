import { NextResponse } from "next/server";
import { saveDesignSchema } from "@/lib/validation";
import { handleApiError, isEditorRole, requireApiAuth } from "@/lib/api-helpers";
import { canvasDataTooLarge, saveDesign, toDesignDTO } from "@/lib/services/project-service";

export async function POST(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;
  if (!isEditorRole(ctx.role)) {
    return NextResponse.json({ status: "error", message: "Read-only viewers cannot save designs." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = saveDesignSchema.parse(body);

    if (canvasDataTooLarge(parsed.canvas_data)) {
      return NextResponse.json({ status: "error", message: "Canvas data too large." }, { status: 413 });
    }

    const design = await saveDesign({
      workspace: ctx.workspace,
      user: ctx.user,
      title: parsed.title,
      canvasData: parsed.canvas_data,
      designId: parsed.design_id,
      width: parsed.width,
      height: parsed.height,
      thumbnail: parsed.thumbnail,
      category: parsed.category,
      description: parsed.description,
    });

    return NextResponse.json({
      status: "success",
      message: "Saved to workspace",
      id: design.id,
      version: design.version,
      updated_at: design.updatedAt.toISOString(),
      design: toDesignDTO(design, false),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
