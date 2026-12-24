import { NextResponse } from "next/server";
import { createWorkspaceSchema } from "@/lib/validation";
import { handleApiError, requireApiAuth } from "@/lib/api-helpers";
import { toWorkspaceDTO } from "@/lib/services/auth-service";
import { createWorkspace, getUserWorkspaces } from "@/lib/services/workspace-service";

export async function GET() {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  try {
    const workspaces = await getUserWorkspaces(ctx.user);
    return NextResponse.json({ status: "success", workspaces });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  try {
    const body = await req.json();
    const parsed = createWorkspaceSchema.parse(body);
    // New workspaces always start on Starter; upgrades happen through Stripe Checkout webhooks.
    const ws = await createWorkspace(ctx.user, parsed.name, "free");
    return NextResponse.json(
      { status: "success", workspace: toWorkspaceDTO(ws) },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
