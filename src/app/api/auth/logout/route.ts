import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, SESSION_COOKIE_NAME } from "@/lib/auth";
import { getClientIp, recordAuditLog } from "@/lib/security";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (user) {
    await recordAuditLog({
      userId: user.id,
      action: "LOGOUT",
      entity: "User",
      entityId: user.id,
      details: "Logout dari sistem",
      ipAddress: getClientIp(req),
    });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

