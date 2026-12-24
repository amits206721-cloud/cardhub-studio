import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-helpers";
import { toUserDTO, toWorkspaceDTO } from "@/lib/services/auth-service";

export async function GET() {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  return NextResponse.json({
    status: "success",
    user: toUserDTO(ctx.user),
    workspace: toWorkspaceDTO(ctx.workspace),
    role: ctx.role,
  });
}
