import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { getClientIp, recordAuditLog } from "@/lib/security";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "settings:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const [
    profile,
    villages,
    units,
    positions,
    departments,
    members,
    articles,
    galleries,
    events,
    complaints,
    orders,
    drivers,
  ] = await Promise.all([
    prisma.organizationProfile.findUnique({ where: { id: "main" } }),
    prisma.village.findMany(),
    prisma.villageUnit.findMany(),
    prisma.organizationPosition.findMany(),
    prisma.organizationDepartment.findMany(),
    prisma.organizationMember.findMany(),
    prisma.article.findMany(),
    prisma.gallery.findMany({ include: { items: true } }),
    prisma.event.findMany(),
    prisma.complaint.findMany({ include: { history: true, responses: true } }),
    prisma.deliveryOrder.findMany({ include: { customer: true, transaction: true } }),
    prisma.driver.findMany(),
  ]);

  await recordAuditLog({
    userId: user.id,
    action: "BACKUP",
    entity: "Database",
    details: "Mengunduh backup JSON database portal",
    ipAddress: getClientIp(req),
  });

  const payload = {
    exportedAt: new Date().toISOString(),
    exportedBy: user.username,
    data: {
      profile,
      villages,
      units,
      positions,
      departments,
      members,
      articles,
      galleries,
      events,
      complaints,
      orders,
      drivers,
    },
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="backup-karta-cikancung-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}

