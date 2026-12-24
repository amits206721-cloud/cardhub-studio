import { NextResponse } from "next/server";
import { createProjectSchema } from "@/lib/validation";
import { handleApiError, isEditorRole, requireApiAuth } from "@/lib/api-helpers";
import { canvasDataTooLarge, listDesigns, saveDesign, toDesignDTO } from "@/lib/services/project-service";

export async function GET(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  try {
    const url = new URL(req.url);
    const search = url.searchParams.get("search") || "";
    const category = url.searchParams.get("category") || "";
    const favorite = url.searchParams.get("favorite") === "1";
    const sort = url.searchParams.get("sort") || "updated";

    const projects = await listDesigns(ctx.workspace.id, { search, category, favorite, sort });
    return NextResponse.json({
      status: "success",
      count: projects.length,
      projects: projects.map((p) => toDesignDTO(p, false)),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;
  if (!isEditorRole(ctx.role)) {
    return NextResponse.json({ status: "error", message: "Read-only viewers cannot create projects." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = createProjectSchema.parse(body);

    if (canvasDataTooLarge(parsed.canvas_data)) {
      return NextResponse.json({ status: "error", message: "Canvas data too large." }, { status: 413 });
    }

    const design = await saveDesign({
      workspace: ctx.workspace,
      user: ctx.user,
      title: parsed.title,
      canvasData: parsed.canvas_data,
      width: parsed.width,
      height: parsed.height,
      thumbnail: parsed.thumbnail,
      category: parsed.category,
      description: parsed.description,
    });

    return NextResponse.json(
      {
        status: "success",
        message: "Project created",
        id: design.id,
        project: toDesignDTO(design, false),
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
