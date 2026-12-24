import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const templateCount = await prisma.template.count();
    return NextResponse.json({
      status: "ok",
      version: "1.0.0",
      launch: "public-free",
      db: "connected",
      templates: templateCount,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[CardHub Health Check Error]", err);
    return NextResponse.json(
      { status: "error", version: "1.0.0", db: "unavailable" },
      { status: 503 }
    );
  }
}
