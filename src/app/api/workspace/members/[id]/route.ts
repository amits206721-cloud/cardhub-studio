import { NextResponse } from "next/server";
import { updateMemberRoleSchema } from "@/lib/validation";
import { handleApiError, requireApiAuth } from "@/lib/api-helpers";
import {
  getWorkspaceUsage,
  removeMember,
  toMemberDTO,
  updateMemberRole,
} from "@/lib/services/workspace-service";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, context: RouteContext) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;
  if (ctx.role !== "owner") {
    return NextResponse.json(
      { status: "error", message: "Only workspace owners can update roles." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const memberId = Number(id);
    if (!Number.isInteger(memberId) || memberId <= 0) {
      return NextResponse.json({ status: "error", message: "Invalid member id." }, { status: 400 });
    }
    const body = await req.json();
    const parsed = updateMemberRoleSchema.parse(body);
    const member = await updateMemberRole(ctx.workspace, memberId, parsed.role);
    return NextResponse.json({ status: "success", member: toMemberDTO(member) });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;
  if (ctx.role !== "owner") {
    return NextResponse.json(
      { status: "error", message: "Only workspace owners can remove members." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const memberId = Number(id);
    if (!Number.isInteger(memberId) || memberId <= 0) {
      return NextResponse.json({ status: "error", message: "Invalid member id." }, { status: 400 });
    }
    await removeMember(ctx.workspace, memberId);
    const usage = await getWorkspaceUsage(ctx.workspace);
    return NextResponse.json({
      status: "success",
      message: "Member removed",
      usage,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
