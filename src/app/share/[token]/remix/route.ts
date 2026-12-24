import { NextResponse } from "next/server";
import { createSession, getSessionUser, setSessionCookie } from "@/lib/auth";
import { getActiveWorkspace, getOrCreateDemoUser } from "@/lib/services/auth-service";
import { HttpError, remixSharedDesign } from "@/lib/services/project-service";

type RouteContext = { params: Promise<{ token: string }> };

async function handleRemix(req: Request, context: RouteContext) {
  const { token } = await context.params;
  let user = await getSessionUser();
  if (!user) {
    user = await getOrCreateDemoUser();
    const session = await createSession(user.id, true);
    await setSessionCookie(session.token, session.expiresAt);
  }
  const workspace = await getActiveWorkspace(user);
  try {
    const remixed = await remixSharedDesign(token, workspace, user);
    return NextResponse.redirect(new URL(`/editor?id=${remixed.id}`, req.url));
  } catch (err) {
    if (err instanceof HttpError && err.status === 404) {
      return NextResponse.json({ status: "error", message: "Shared design not found." }, { status: 404 });
    }
    return NextResponse.redirect(new URL(`/share/${token}`, req.url));
  }
}

export async function POST(req: Request, context: RouteContext) {
  return handleRemix(req, context);
}

export async function GET(req: Request, context: RouteContext) {
  return handleRemix(req, context);
}
