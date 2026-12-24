import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { RegisterClient } from "@/components/auth/RegisterClient";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  return <RegisterClient />;
}
