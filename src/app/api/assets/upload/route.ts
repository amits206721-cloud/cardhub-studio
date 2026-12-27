import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError, requireApiAuth } from "@/lib/api-helpers";

const uploadSchema = z.object({
  filename: z.string().trim().max(120).optional().default("upload.png"),
  dataUrl: z.string().min(10).max(7_000_000),
});

const WORKER_URL =
  process.env.CLOUDFLARE_AI_WORKER_URL?.trim() ||
  "https://cardhub-ai.amits206721.workers.dev";

export async function POST(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  try {
    const body = await req.json();
    const parsed = uploadSchema.parse(body);

    const upstream = await fetch(`${WORKER_URL}/assets/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed),
    });

    const data = await upstream.json().catch(() => null);
    if (!upstream.ok || !data?.url) {
      return NextResponse.json(
        { status: "error", message: data?.message || "Asset upload failed." },
        { status: upstream.status >= 400 ? upstream.status : 502 }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    return handleApiError(err);
  }
}
