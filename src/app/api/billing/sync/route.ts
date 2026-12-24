import { NextResponse } from "next/server";
import { syncCheckoutSchema } from "@/lib/validation";
import { handleApiError, requireApiAuth } from "@/lib/api-helpers";
import { toWorkspaceDTO } from "@/lib/services/auth-service";
import { getWorkspaceUsage } from "@/lib/services/workspace-service";
import { syncCheckoutSessionById, toBillingSummary } from "@/lib/services/billing-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  if (ctx.role !== "owner") {
    return NextResponse.json(
      { status: "error", message: "Only workspace owners can sync billing." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = syncCheckoutSchema.parse(body);
    const updated = await syncCheckoutSessionById(parsed.session_id, ctx.workspace);
    const usage = await getWorkspaceUsage(updated);

    return NextResponse.json({
      status: "success",
      workspace: toWorkspaceDTO(updated),
      billing: toBillingSummary(updated),
      usage,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
