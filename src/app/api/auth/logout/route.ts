import { NextResponse } from "next/server";
import { clearSession } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";

export async function POST() {
  try {
    await clearSession();
    return NextResponse.json({ status: "success" });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function GET(req: Request) {
  await clearSession();
  return NextResponse.redirect(new URL("/", req.url));
}
