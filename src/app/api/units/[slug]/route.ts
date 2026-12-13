import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { getClientIp, recordAuditLog, sanitizeText } from "@/lib/security";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const unit = await prisma.villageUnit.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
    include: {
      village: true,
      members: {
        where: { isActive: true },
        include: { position: true, department: true },
        orderBy: [{ position: { tierLevel: "asc" } }, { hierarchyOrder: "asc" }],
      },
      articles: {
        where: { status: "APPROVED" },
        include: { category: true },
        orderBy: { publishedAt: "desc" },
      },
      galleries: {
        where: { status: "APPROVED" },
        include: { items: true },
        orderBy: { createdAt: "desc" },
      },
      events: {
        where: { status: "APPROVED" },
        orderBy: { eventDate: "asc" },
      },
    },
  });

  if (!unit) return NextResponse.json({ error: "Unit desa tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ unit });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  const { slug } = await context.params;
  const unit = await prisma.villageUnit.findFirst({ where: { OR: [{ slug }, { id: slug }] } });
  if (!unit) return NextResponse.json({ error: "Unit desa tidak ditemukan." }, { status: 404 });

  const canManageAll = hasPermission(user, "unit:manage_all");
  const isOwnUnit = hasPermission(user, "unit:manage_own") && user.villageUnitId === unit.id;

  if (!canManageAll && !isOwnUnit) {
    return NextResponse.json({ error: "Anda hanya dapat mengelola profil unit desa Anda sendiri." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const updated = await prisma.villageUnit.update({
      where: { id: unit.id },
      data: {
        chairperson: body.chairperson !== undefined ? sanitizeText(String(body.chairperson)) : undefined,
        phone: body.phone !== undefined ? sanitizeText(String(body.phone)) : undefined,
        email: body.email !== undefined ? sanitizeText(String(body.email)) : undefined,
        address: body.address !== undefined ? sanitizeText(String(body.address)) : undefined,
        logoUrl: body.logoUrl !== undefined ? body.logoUrl : undefined,
        bannerUrl: body.bannerUrl !== undefined ? body.bannerUrl : undefined,
        profileText: body.profileText !== undefined ? sanitizeText(String(body.profileText)) : undefined,
        workPrograms: body.workPrograms !== undefined ? sanitizeText(String(body.workPrograms)) : undefined,
        achievements: body.achievements !== undefined ? sanitizeText(String(body.achievements)) : undefined,
      },
    });

    await recordAuditLog({
      userId: user.id,
      action: "UPDATE",
      entity: "VillageUnit",
      entityId: unit.id,
      details: `Memperbarui profil ${unit.name}`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ unit: updated });
  } catch (err) {
    console.error("Update unit error:", err);
    return NextResponse.json({ error: "Gagal memperbarui profil unit desa." }, { status: 500 });
  }
}

