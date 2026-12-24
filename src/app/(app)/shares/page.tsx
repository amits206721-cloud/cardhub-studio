import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getActiveWorkspace } from "@/lib/services/auth-service";
import { listDesigns, toDesignDTO } from "@/lib/services/project-service";
import { SharesClient } from "@/components/shares/SharesClient";

export const dynamic = "force-dynamic";

export default async function SharesPage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login");

  const workspace = await getActiveWorkspace(user);
  const designs = (await listDesigns(workspace.id)).map((d) => toDesignDTO(d, false));

  return <SharesClient workspaceName={workspace.name} initialDesigns={designs} />;
}
