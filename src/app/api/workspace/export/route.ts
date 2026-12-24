import { NextResponse } from "next/server";
import { handleApiError, requireApiAuth } from "@/lib/api-helpers";
import { toWorkspaceDTO } from "@/lib/services/auth-service";
import { listDesigns, toDesignDTO } from "@/lib/services/project-service";
import { getWorkspaceUsage } from "@/lib/services/workspace-service";
import { sanitizeFilename } from "@/lib/utils";

export async function GET() {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;

  try {
    const [designs, usage] = await Promise.all([
      listDesigns(ctx.workspace.id),
      getWorkspaceUsage(ctx.workspace),
    ]);
    const payload = {
      workspace: toWorkspaceDTO(ctx.workspace),
      usage,
      designs: designs.map((d) => toDesignDTO(d, true)),
      exported_at: new Date().toISOString(),
    };
    const safeSlug = sanitizeFilename(ctx.workspace.slug || "workspace");
    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${safeSlug}-backup.json"`,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
