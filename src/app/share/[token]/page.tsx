import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { ShareViewerClient } from "@/components/share/ShareViewerClient";

export const dynamic = "force-dynamic";

export default async function SharePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const design = await prisma.design.findFirst({
    where: { shareToken: token, isPublic: true },
    include: { workspace: true },
  });

  if (!design) {
    notFound();
  }

  const updated = await prisma.design.update({
    where: { id: design.id },
    data: { viewCount: { increment: 1 } },
  });

  const canvasData = safeJsonParse<Record<string, unknown>>(design.canvasData, {
    version: "5.3.1",
    objects: [],
    background: "#faf6f0",
  });

  return (
    <ShareViewerClient
      title={design.title}
      description={design.description}
      category={design.category}
      width={design.width || 500}
      height={design.height || 700}
      shareToken={token}
      allowRemix={design.allowRemix}
      viewCount={updated.viewCount}
      workspaceName={design.workspace?.name || "CardHub Studio"}
      canvasData={canvasData}
    />
  );
}
