import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { getClientIp, recordAuditLog, sanitizeText } from "@/lib/security";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const villageUnitId = searchParams.get("villageUnitId");
  const includeInactive = searchParams.get("includeInactive") === "true";

  const user = await getCurrentUser();
  const canViewInactive =
    includeInactive &&
    user &&
    (hasPermission(user, "org:manage") ||
      (hasPermission(user, "unit:manage_own") && user.villageUnitId === villageUnitId));

  const [positions, departments, members] = await Promise.all([
    prisma.organizationPosition.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.organizationDepartment.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.organizationMember.findMany({
      where: {
        villageUnitId: villageUnitId ? villageUnitId : null,
        ...(canViewInactive ? {} : { isActive: true }),
      },
      include: {
        position: true,
        department: true,
      },
      orderBy: [{ position: { tierLevel: "asc" } }, { hierarchyOrder: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  return NextResponse.json({ positions, departments, members });
}

const memberSchema = z.object({
  fullName: z.string().min(2, "Nama lengkap wajib diisi").max(120),
  academicTitle: z.string().max(60).nullable().optional(),
  photoUrl: z.string().nullable().optional(),
  positionId: z.string().min(1, "Jabatan wajib dipilih"),
  departmentId: z.string().nullable().optional(),
  villageUnitId: z.string().nullable().optional(),
  taskDescription: z.string().max(1000).nullable().optional(),
  period: z.string().min(2).max(40).default("2024 - 2029"),
  hierarchyOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  isDemo: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  try {
    const body = await req.json();

    // Handle creating a new Department or Position if type is specified
    if (body.actionType === "CREATE_DEPARTMENT") {
      if (!hasPermission(user, "org:manage")) {
        return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
      }
      const dept = await prisma.organizationDepartment.create({
        data: {
          name: sanitizeText(String(body.name || "")),
          description: body.description ? sanitizeText(String(body.description)) : null,
          sortOrder: Number(body.sortOrder || 99),
        },
      });
      return NextResponse.json({ department: dept }, { status: 201 });
    }

    if (body.actionType === "CREATE_POSITION") {
      if (!hasPermission(user, "org:manage")) {
        return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
      }
      const pos = await prisma.organizationPosition.create({
        data: {
          name: sanitizeText(String(body.name || "")),
          tierLevel: Number(body.tierLevel || 5),
          sortOrder: Number(body.sortOrder || 99),
          description: body.description ? sanitizeText(String(body.description)) : null,
        },
      });
      return NextResponse.json({ position: pos }, { status: 201 });
    }

    const parsed = memberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data pengurus tidak valid." }, { status: 400 });
    }

    const targetUnitId = parsed.data.villageUnitId || null;
    const canManageKecamatan = hasPermission(user, "org:manage");
    const canManageOwnUnit = hasPermission(user, "unit:manage_own") && user.villageUnitId && targetUnitId === user.villageUnitId;

    if (!canManageKecamatan && !canManageOwnUnit) {
      return NextResponse.json({ error: "Anda tidak memiliki izin mengelola struktur ini." }, { status: 403 });
    }

    const created = await prisma.organizationMember.create({
      data: {
        fullName: sanitizeText(parsed.data.fullName),
        academicTitle: parsed.data.academicTitle ? sanitizeText(parsed.data.academicTitle) : null,
        photoUrl: parsed.data.photoUrl || "/images/avatar-placeholder.svg",
        positionId: parsed.data.positionId,
        departmentId: parsed.data.departmentId || null,
        villageUnitId: targetUnitId,
        taskDescription: parsed.data.taskDescription ? sanitizeText(parsed.data.taskDescription) : null,
        period: sanitizeText(parsed.data.period),
        hierarchyOrder: parsed.data.hierarchyOrder,
        isActive: parsed.data.isActive,
        isDemo: parsed.data.isDemo,
      },
      include: { position: true, department: true },
    });

    await recordAuditLog({
      userId: user.id,
      action: "CREATE",
      entity: "OrganizationMember",
      entityId: created.id,
      details: `Menambahkan pengurus: ${created.fullName}`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ member: created }, { status: 201 });
  } catch (err) {
    console.error("Create member error:", err);
    return NextResponse.json({ error: "Gagal menyimpan data pengurus." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  try {
    const body = await req.json();
    if (body.actionType === "UPDATE_DEPARTMENT") {
      if (!hasPermission(user, "org:manage")) {
        return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
      }
      const dept = await prisma.organizationDepartment.update({
        where: { id: String(body.id) },
        data: {
          name: body.name ? sanitizeText(String(body.name)) : undefined,
          description: body.description !== undefined ? sanitizeText(String(body.description)) : undefined,
          sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
        },
      });
      return NextResponse.json({ department: dept });
    }

    const { id, ...rest } = body;
    if (!id) return NextResponse.json({ error: "ID pengurus wajib diisi." }, { status: 400 });

    const existing = await prisma.organizationMember.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Pengurus tidak ditemukan." }, { status: 404 });

    const canManageKecamatan = hasPermission(user, "org:manage");
    const canManageOwnUnit = hasPermission(user, "unit:manage_own") && user.villageUnitId && existing.villageUnitId === user.villageUnitId;

    if (!canManageKecamatan && !canManageOwnUnit) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const parsed = memberSchema.partial().safeParse(rest);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data tidak valid." }, { status: 400 });
    }

    const updated = await prisma.organizationMember.update({
      where: { id },
      data: {
        ...parsed.data,
        fullName: parsed.data.fullName ? sanitizeText(parsed.data.fullName) : undefined,
        academicTitle:
          parsed.data.academicTitle !== undefined
            ? parsed.data.academicTitle
              ? sanitizeText(parsed.data.academicTitle)
              : null
            : undefined,
        taskDescription:
          parsed.data.taskDescription !== undefined
            ? parsed.data.taskDescription
              ? sanitizeText(parsed.data.taskDescription)
              : null
            : undefined,
      },
      include: { position: true, department: true },
    });

    await recordAuditLog({
      userId: user.id,
      action: "UPDATE",
      entity: "OrganizationMember",
      entityId: updated.id,
      details: `Memperbarui pengurus: ${updated.fullName}`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ member: updated });
  } catch (err) {
    console.error("Update member error:", err);
    return NextResponse.json({ error: "Gagal memperbarui pengurus." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });

  const existing = await prisma.organizationMember.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Pengurus tidak ditemukan." }, { status: 404 });

  const canManageKecamatan = hasPermission(user, "org:manage");
  const canManageOwnUnit = hasPermission(user, "unit:manage_own") && user.villageUnitId && existing.villageUnitId === user.villageUnitId;

  if (!canManageKecamatan && !canManageOwnUnit) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  await prisma.organizationMember.delete({ where: { id } });
  await recordAuditLog({
    userId: user.id,
    action: "DELETE",
    entity: "OrganizationMember",
    entityId: id,
    details: `Menghapus pengurus: ${existing.fullName}`,
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ success: true });
}

