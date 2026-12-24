import { NextResponse } from "next/server";
import { bulkProjectsSchema } from "@/lib/validation";
import { handleApiError, isEditorRole, requireApiAuth } from "@/lib/api-helpers";
import { bulkUpdateDesigns } from "@/lib/services/project-service";

export async function POST(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;
  if (!isEditorRole(ctx.role)) {
    return NextResponse.json({ status: "error", message: "Permission denied." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = bulkProjectsSchema.parse(body);
    const affected = await bulkUpdateDesigns(ctx.workspace.id, parsed.ids, parsed.action);
    return NextResponse.json({ status: "success", affected });
  } catch (err) {
    return handleApiError(err);
  }
}
