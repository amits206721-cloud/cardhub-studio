import { NextResponse } from "next/server";
import { saveTemplateSchema } from "@/lib/validation";
import { handleApiError, isEditorRole, requireApiAuth } from "@/lib/api-helpers";
import { canvasDataTooLarge } from "@/lib/services/project-service";
import { saveWorkspaceTemplate, toTemplateDTO } from "@/lib/services/template-service";

export async function POST(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;
  if (!isEditorRole(ctx.role)) {
    return NextResponse.json({ status: "error", message: "Read-only viewers cannot save templates." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = saveTemplateSchema.parse(body);

    if (canvasDataTooLarge(parsed.canvas_data)) {
      return NextResponse.json({ status: "error", message: "Canvas data too large." }, { status: 413 });
    }

    const tpl = await saveWorkspaceTemplate({
      workspace: ctx.workspace,
      user: ctx.user,
      name: parsed.name,
      category: parsed.category,
      thumbnail: parsed.thumbnail,
      canvasData: parsed.canvas_data,
      width: parsed.width,
      height: parsed.height,
      description: parsed.description,
    });

    return NextResponse.json(
      { status: "success", id: tpl.id, template: toTemplateDTO(tpl, false) },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
