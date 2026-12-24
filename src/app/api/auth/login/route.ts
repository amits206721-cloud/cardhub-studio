import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation";
import { authenticateUser, getActiveWorkspace, toUserDTO, toWorkspaceDTO } from "@/lib/services/auth-service";
import { createSession, setSessionCookie } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`login:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { status: "error", message: `Too many sign-in attempts. Please retry in ${limit.retryAfterSec}s.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.parse(body);
    const user = await authenticateUser(parsed.email, parsed.password);
    if (!user) {
      return NextResponse.json({ status: "error", message: "Invalid email or password." }, { status: 401 });
    }
    const workspace = await getActiveWorkspace(user);
    const { token, expiresAt } = await createSession(user.id, parsed.remember);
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
