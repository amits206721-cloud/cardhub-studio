import { NextResponse } from "next/server";
import { shareProjectSchema } from "@/lib/validation";
import { getOrigin, handleApiError, isEditorRole, requireApiAuth } from "@/lib/api-helpers";
import { getDesignForWorkspace, toggleShare } from "@/lib/services/project-service";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: Request, context: RouteContext) {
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
    const parsed = shareProjectSchema.parse(body);
    const updated = await toggleShare(design, {
      isPublic: parsed.is_public,
      allowRemix: parsed.allow_remix,
      regenerate: parsed.regenerate,
    });

    const origin = getOrigin(req);
    const shareUrl =
      updated.isPublic && updated.shareToken ? `${origin}/share/${updated.shareToken}` : null;

    return NextResponse.json({
      status: "success",
      is_public: updated.isPublic,
      allow_remix: updated.allowRemix,
      share_token: updated.isPublic ? updated.shareToken : null,
      share_url: shareUrl,
      view_count: updated.viewCount,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
