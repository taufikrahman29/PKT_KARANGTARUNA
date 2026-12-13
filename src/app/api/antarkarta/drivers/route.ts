import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { getClientIp, recordAuditLog, sanitizeText } from "@/lib/security";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "antarkarta:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const drivers = await prisma.driver.findMany({
    include: {
      _count: { select: { orders: true } },
    },
    orderBy: { fullName: "asc" },
  });

  return NextResponse.json({ drivers });
}

const driverSchema = z.object({
  fullName: z.string().min(2).max(100),
  whatsapp: z.string().min(8).max(25),
  vehicleType: z.string().min(2).max(40).default("Motor"),
  plateNumber: z.string().max(30).nullable().optional(),
  area: z.string().max(120).default("Kecamatan Cikancung"),
  status: z.enum(["TERSEDIA", "BERTUGAS", "NONAKTIF"]).default("TERSEDIA"),
  photoUrl: z.string().nullable().optional(),
  isActive: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "antarkarta:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const body = await req.json();
  const parsed = driverSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data driver tidak valid." }, { status: 400 });
  }

  const driver = await prisma.driver.create({
    data: {
      fullName: sanitizeText(parsed.data.fullName),
      whatsapp: sanitizeText(parsed.data.whatsapp),
      vehicleType: sanitizeText(parsed.data.vehicleType),
      plateNumber: parsed.data.plateNumber ? sanitizeText(parsed.data.plateNumber) : null,
      area: sanitizeText(parsed.data.area),
      status: parsed.data.status,
      photoUrl: parsed.data.photoUrl || "/images/avatar-placeholder.svg",
      isActive: parsed.data.isActive,
    },
  });

  await recordAuditLog({
    userId: user.id,
    action: "CREATE",
    entity: "Driver",
    entityId: driver.id,
    details: `Menambahkan driver: ${driver.fullName}`,
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ driver }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "antarkarta:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "ID driver wajib diisi." }, { status: 400 });

  const updated = await prisma.driver.update({
    where: { id: body.id },
    data: {
      fullName: body.fullName ? sanitizeText(String(body.fullName)) : undefined,
      whatsapp: body.whatsapp ? sanitizeText(String(body.whatsapp)) : undefined,
      vehicleType: body.vehicleType ? sanitizeText(String(body.vehicleType)) : undefined,
      plateNumber: body.plateNumber !== undefined ? sanitizeText(String(body.plateNumber)) : undefined,
      area: body.area ? sanitizeText(String(body.area)) : undefined,
      status: body.status || undefined,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
    },
  });

  return NextResponse.json({ driver: updated });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "antarkarta:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });

  await prisma.driver.delete({ where: { id } });
  return NextResponse.json({ success: true });
}

