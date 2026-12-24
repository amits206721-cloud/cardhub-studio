import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/validation";
import { getActiveWorkspace, registerUser, toUserDTO, toWorkspaceDTO } from "@/lib/services/auth-service";
import { createSession, setSessionCookie } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`register:${ip}`, 8, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { status: "error", message: `Too many registration attempts. Please retry in ${limit.retryAfterSec}s.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = registerSchema.parse(body);
    const user = await registerUser({
      email: parsed.email,
      fullName: parsed.full_name,
      password: parsed.password,
      workspaceName: parsed.workspace_name,
    });
    const workspace = await getActiveWorkspace(user);
    const { token, expiresAt } = await createSession(user.id, true);
    await setSessionCookie(token, expiresAt);

    return NextResponse.json(
      {
        status: "success",
        user: toUserDTO(user),
        workspace: toWorkspaceDTO(workspace),
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && (err.message.includes("already exists") || err.message.includes("valid"))) {
      return NextResponse.json({ status: "error", message: err.message }, { status: 400 });
    }
    return handleApiError(err);
  }
}
