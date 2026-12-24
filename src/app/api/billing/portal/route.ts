import { NextResponse } from "next/server";
import { handleApiError, requireApiAuth } from "@/lib/api-helpers";
import { getAppBaseUrl } from "@/lib/stripe";
import { createBillingPortalSessionForWorkspace } from "@/lib/services/billing-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  if (ctx.role !== "owner") {
    return NextResponse.json(
      { status: "error", message: "Only workspace owners can open the billing portal." },
      { status: 403 }
    );
  }

  try {
    const url = await createBillingPortalSessionForWorkspace({
      workspace: ctx.workspace,
      origin: getAppBaseUrl(req),
    });
    return NextResponse.json({ status: "success", url });
  } catch (err) {
    return handleApiError(err);
  }
}
