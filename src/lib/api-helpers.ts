import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getActiveWorkspace } from "@/lib/services/auth-service";
import { getUserRole } from "@/lib/services/workspace-service";
import { HttpError } from "@/lib/services/project-service";
import type { MemberRole } from "@/types";
import type { User, Workspace } from "@prisma/client";

export interface AuthContext {
  user: User;
  workspace: Workspace;
  role: MemberRole;
}

export async function requireApiAuth(): Promise<AuthContext | NextResponse> {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ status: "error", message: "Authentication required." }, { status: 401 });
  }
  const workspace = await getActiveWorkspace(user);
  const role = (await getUserRole(user.id, workspace.id)) ?? "viewer";
  return { user, workspace, role };
}

export function isEditorRole(role: MemberRole): boolean {
  return role === "owner" || role === "editor";
}

export function handleApiError(err: unknown): NextResponse {
  if (err instanceof HttpError) {
    return NextResponse.json({ status: "error", message: err.message }, { status: err.status });
  }
  if (err instanceof ZodError) {
    const message = err.issues[0]?.message || "Invalid request payload.";
    return NextResponse.json({ status: "error", message }, { status: 400 });
  }
  console.error("[CardHub API Error]", err);
  const message = err instanceof Error ? err.message : "Unexpected server error.";
  return NextResponse.json({ status: "error", message }, { status: 500 });
}

export function getOrigin(req: Request): string {
  const url = new URL(req.url);
  const forwardedHost = req.headers.get("x-forwarded-host");
  const forwardedProto = req.headers.get("x-forwarded-proto") || "http";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return url.origin;
}
