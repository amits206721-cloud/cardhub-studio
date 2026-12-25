import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspace, parseBrandKit } from "@/lib/services/auth-service";
import { getDesignForWorkspace, toDesignDTO } from "@/lib/services/project-service";
import { listTemplates, toTemplateDTO } from "@/lib/services/template-service";
import { safeJsonParse } from "@/lib/utils";
import { StudioEditor } from "@/components/editor/StudioEditor";

export const dynamic = "force-dynamic";

export default async function EditorPage({
  searchParams,
}: {
  searchParams: Promise<{
    id?: string;
    templateId?: string;
    w?: string;
    h?: string;
    category?: string;
  }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login");

  const workspace = await getActiveWorkspace(user);
  const brandKit = parseBrandKit(workspace.brandKitJson);
  const [params, templatesRaw] = await Promise.all([
    searchParams,
    listTemplates({ workspaceId: workspace.id }),
  ]);
  const initialTemplates = templatesRaw.map((t) => toTemplateDTO(t, false));

  let designId: number | null = null;
  let initialCanvas: Record<string, unknown> | null = null;
  let title = "Untitled Invitation";
  let width = Math.min(2000, Math.max(200, Number(params.w) || 500));
  let height = Math.min(2000, Math.max(200, Number(params.h) || 700));
  let category = (params.category || "General").trim();
  let designMeta = null;

  if (params.id) {
    const parsedId = Number(params.id);
    if (!Number.isInteger(parsedId) || parsedId <= 0) notFound();
    const design = await getDesignForWorkspace(parsedId, workspace.id);
    if (!design) notFound();
    designId = design.id;
    title = design.title;
    width = design.width || 500;
    height = design.height || 700;
    category = design.category || "General";
    initialCanvas = safeJsonParse<Record<string, unknown>>(design.canvasData, {
      version: "5.3.1",
      objects: [],
      background: "#faf6f0",
    });
    designMeta = toDesignDTO(design, false);
  } else if (params.templateId) {
    const tplId = Number(params.templateId);
    if (!Number.isInteger(tplId) || tplId <= 0) notFound();
    const tpl = await prisma.template.findFirst({
      where: {
        id: tplId,
        OR: [{ workspaceId: null }, { workspaceId: workspace.id }],
      },
    });
    if (!tpl) notFound();
    title = tpl.name;
    width = tpl.width || 500;
    height = tpl.height || 700;
    category = tpl.category || "General";
    initialCanvas = safeJsonParse<Record<string, unknown>>(tpl.canvasData, {
      version: "5.3.1",
      objects: [],
      background: "#faf6f0",
    });
  }

  return (
    <StudioEditor
      workspaceName={workspace.name}
      brandKit={brandKit}
      initialDesignId={designId}
      initialDesignMeta={designMeta}
      initialTitle={title}
      initialCategory={category}
      canvasWidth={width}
      canvasHeight={height}
      initialCanvasData={initialCanvas}
      initialTemplates={initialTemplates}
    />
  );
}
