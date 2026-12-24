import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-helpers";
import { toBillingSummary } from "@/lib/services/billing-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  return NextResponse.json({
    status: "success",
    billing: toBillingSummary(ctx.workspace),
  });
}
