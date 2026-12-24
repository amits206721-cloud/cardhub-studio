import { NextResponse } from "next/server";
import { getActiveWorkspace, getOrCreateDemoUser, toUserDTO, toWorkspaceDTO } from "@/lib/services/auth-service";
import { createSession, setSessionCookie } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";

function safeNextPath(nextRaw: string | null): string {
  if (!nextRaw || !nextRaw.startsWith("/") || nextRaw.startsWith("//")) {
    return "/dashboard";
  }
  return nextRaw;
}

export async function GET(req: Request) {
  try {
    const user = await getOrCreateDemoUser();
    await getActiveWorkspace(user);
    const { token, expiresAt } = await createSession(user.id, true);
    await setSessionCookie(token, expiresAt);

    const url = new URL(req.url);
    const nextPath = safeNextPath(url.searchParams.get("next"));
    return NextResponse.redirect(new URL(nextPath, req.url));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST() {
  try {
    const user = await getOrCreateDemoUser();
    const workspace = await getActiveWorkspace(user);
    const { token, expiresAt } = await createSession(user.id, true);
    await setSessionCookie(token, expiresAt);

    return NextResponse.json({
      status: "success",
      user: toUserDTO(user),
      workspace: toWorkspaceDTO(workspace),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
