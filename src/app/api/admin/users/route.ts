import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { getClientIp, recordAuditLog, sanitizeText } from "@/lib/security";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "users:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const [users, roles, units] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        phone: true,
        isActive: true,
        roleId: true,
        role: true,
        villageUnitId: true,
        villageUnit: { select: { id: true, name: true, slug: true } },
        lastLoginAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
    prisma.villageUnit.findMany({ select: { id: true, name: true, slug: true }, orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json({ users, roles, units });
}

const createUserSchema = z.object({
  username: z.string().min(4).max(32).regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().email(),
  fullName: z.string().min(2).max(100),
  phone: z.string().max(25).optional(),
  password: z.string().min(8).max(100),
  roleId: z.string().min(1),
  villageUnitId: z.string().nullable().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "users:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data pengguna tidak valid." }, { status: 400 });
    }

    const exists = await prisma.user.findFirst({
      where: {
        OR: [{ username: parsed.data.username.toLowerCase() }, { email: parsed.data.email.toLowerCase() }],
      },
    });
    if (exists) {
      return NextResponse.json({ error: "Username atau email sudah digunakan." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const created = await prisma.user.create({
      data: {
        username: parsed.data.username.toLowerCase(),
        email: parsed.data.email.toLowerCase(),
        fullName: sanitizeText(parsed.data.fullName),
        phone: parsed.data.phone ? sanitizeText(parsed.data.phone) : null,
        passwordHash,
        roleId: parsed.data.roleId,
        villageUnitId: parsed.data.villageUnitId || null,
      },
      include: { role: true, villageUnit: true },
    });

    await recordAuditLog({
      userId: user.id,
      action: "CREATE",
      entity: "User",
      entityId: created.id,
      details: `Membuat pengguna ${created.username} (${created.role.name})`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    console.error("Create user error:", err);
    return NextResponse.json({ error: "Gagal membuat pengguna." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "users:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });

  const data: Record<string, unknown> = {};
  if (body.fullName) data.fullName = sanitizeText(String(body.fullName));
  if (body.phone !== undefined) data.phone = body.phone ? sanitizeText(String(body.phone)) : null;
  if (body.roleId) data.roleId = body.roleId;
  if (body.villageUnitId !== undefined) data.villageUnitId = body.villageUnitId || null;
  if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);
  if (body.password && String(body.password).length >= 8) {
    data.passwordHash = await bcrypt.hash(String(body.password), 10);
  }

  const updated = await prisma.user.update({
    where: { id: body.id },
    data,
    include: { role: true, villageUnit: true },
  });

  await recordAuditLog({
    userId: user.id,
    action: "UPDATE",
    entity: "User",
    entityId: updated.id,
    details: `Memperbarui pengguna ${updated.username}`,
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ user: updated });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "users:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });
  if (id === user.id) return NextResponse.json({ error: "Tidak dapat menghapus akun sendiri." }, { status: 400 });

  await prisma.user.delete({ where: { id } });
  await recordAuditLog({
    userId: user.id,
    action: "DELETE",
    entity: "User",
    entityId: id,
    details: "Menghapus pengguna",
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ success: true });
}

