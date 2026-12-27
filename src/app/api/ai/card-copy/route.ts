import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError, requireApiAuth } from "@/lib/api-helpers";

const aiPromptSchema = z.object({
  prompt: z.string().trim().min(2, "Describe your card idea first.").max(300),
  category: z.string().trim().max(40).optional().default("General"),
});

const WORKER_URL =
  process.env.CLOUDFLARE_AI_WORKER_URL?.trim() ||
  "https://cardhub-ai.amits206721.workers.dev";

export async function POST(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  try {
    const body = await req.json();
    const parsed = aiPromptSchema.parse(body);

    const upstream = await fetch(`${WORKER_URL}/ai/card-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: parsed.prompt,
        category: parsed.category,
      }),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { status: "error", message: "Cloudflare AI service is temporarily unavailable." },
        { status: 502 }
      );
    }

    const data = await upstream.json();
    return NextResponse.json(data);
  } catch (err) {
    return handleApiError(err);
  }
}
