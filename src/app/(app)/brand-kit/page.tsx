import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getActiveWorkspace, parseBrandKit } from "@/lib/services/auth-service";
import { BrandKitClient } from "@/components/brand-kit/BrandKitClient";

export const dynamic = "force-dynamic";

export default async function BrandKitPage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login");

  const workspace = await getActiveWorkspace(user);
  return <BrandKitClient initialKit={parseBrandKit(workspace.brandKitJson)} />;
}
