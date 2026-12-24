import { NextResponse } from "next/server";
import { createCheckoutSchema } from "@/lib/validation";
import { handleApiError, requireApiAuth } from "@/lib/api-helpers";
import { getAppBaseUrl } from "@/lib/stripe";
import { createCheckoutSessionForWorkspace } from "@/lib/services/billing-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  if (ctx.role !== "owner") {
    return NextResponse.json(
      { status: "error", message: "Only workspace owners can manage billing and upgrades." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createCheckoutSchema.parse(body);
    const result = await createCheckoutSessionForWorkspace({
      workspace: ctx.workspace,
      user: ctx.user,
      planTier: parsed.plan_tier,
      billingCycle: parsed.billing_cycle,
      origin: getAppBaseUrl(req),
    });

    return NextResponse.json({
      status: "success",
      url: result.url,
      mode: result.mode,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
