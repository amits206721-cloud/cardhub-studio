import { NextResponse } from "next/server";
import { handleApiError, requireApiAuth } from "@/lib/api-helpers";
import { listTemplates, toTemplateDTO } from "@/lib/services/template-service";

export async function GET(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  try {
    const url = new URL(req.url);
    const search = url.searchParams.get("search") || "";
    const category = url.searchParams.get("category") || "";
    const items = await listTemplates({ workspaceId: ctx.workspace.id, category, search });
    return NextResponse.json({
      status: "success",
      count: items.length,
      templates: items.map((t) => toTemplateDTO(t, false)),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
