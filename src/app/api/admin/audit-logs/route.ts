import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "system:admin")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const logs = await prisma.auditLog.findMany({
    include: {
      user: { select: { username: true, fullName: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ logs });
}

