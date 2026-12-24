import { NextResponse } from "next/server";
import { patchWorkspaceSchema } from "@/lib/validation";
import { handleApiError, isEditorRole, requireApiAuth } from "@/lib/api-helpers";
import { toWorkspaceDTO } from "@/lib/services/auth-service";
import {
  getWorkspaceMembers,
  getWorkspaceUsage,
  toMemberDTO,
  updateWorkspace,
} from "@/lib/services/workspace-service";

export async function GET() {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  try {
    const [usage, members] = await Promise.all([
      getWorkspaceUsage(ctx.workspace),
      getWorkspaceMembers(ctx.workspace.id),
    ]);
    return NextResponse.json({
      status: "success",
      workspace: toWorkspaceDTO({ ...ctx.workspace, members }),
      usage,
      members: members.map(toMemberDTO),
      role: ctx.role,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;
  if (!isEditorRole(ctx.role)) {
    return NextResponse.json({ status: "error", message: "Permission denied." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = patchWorkspaceSchema.parse(body);

    if ((parsed.name !== undefined || parsed.plan_tier !== undefined) && ctx.role !== "owner") {
      return NextResponse.json(
        { status: "error", message: "Only workspace owners can change plan or workspace name." },
        { status: 403 }
      );
    }

    const updated = await updateWorkspace(ctx.workspace, {
      name: parsed.name,
      planTier: parsed.plan_tier,
      brandKit: parsed.brand_kit,
    });
    const usage = await getWorkspaceUsage(updated);

    return NextResponse.json({
      status: "success",
      message: "Workspace updated",
      workspace: toWorkspaceDTO(updated),
      usage,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
