import { NextResponse } from "next/server";
import { inviteMemberSchema } from "@/lib/validation";
import { handleApiError, requireApiAuth } from "@/lib/api-helpers";
import { addMemberByEmail, getWorkspaceUsage, toMemberDTO } from "@/lib/services/workspace-service";

export async function POST(req: Request) {
  const ctx = await requireApiAuth();
  if (ctx instanceof NextResponse) return ctx;
  if (ctx.role !== "owner") {
    return NextResponse.json(
      { status: "error", message: "Only workspace owners can manage team members." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = inviteMemberSchema.parse(body);
    const member = await addMemberByEmail(ctx.workspace, parsed.email, parsed.role);
    const usage = await getWorkspaceUsage(ctx.workspace);
    return NextResponse.json(
      {
        status: "success",
        message: "Member added",
        member: toMemberDTO(member),
        usage,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
