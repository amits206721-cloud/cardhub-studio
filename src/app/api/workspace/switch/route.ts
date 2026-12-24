import { NextResponse } from "next/server";
import { switchWorkspaceSchema } from "@/lib/validation";
import { handleApiError, requireApiAuth } from "@/lib/api-helpers";
import { toWorkspaceDTO } from "@/lib/services/auth-service";
import { switchWorkspace } from "@/lib/services/workspace-service";

export async function POST(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  try {
    const body = await req.json();
    const parsed = switchWorkspaceSchema.parse(body);
    const ws = await switchWorkspace(ctx.user, parsed.workspace_id);
    return NextResponse.json({ status: "success", workspace: toWorkspaceDTO(ws) });
  } catch (err) {
    return handleApiError(err);
  }
}
