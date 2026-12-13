import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { getClientIp, recordAuditLog, sanitizeText, slugify } from "@/lib/security";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");
  const villageSlug = searchParams.get("village");

  const user = await getCurrentUser();
  const where: Record<string, unknown> = {};

  if (scope === "admin" && user && hasPermission(user, "event:manage_all")) {
    // all events
  } else if (scope === "unit" && user && user.villageUnitId) {
    where.villageUnitId = user.villageUnitId;
  } else {
    where.status = "APPROVED";
  }

  if (villageSlug) {
    where.villageUnit = { slug: villageSlug };
  }

  const events = await prisma.event.findMany({
    where,
    include: {
      villageUnit: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { eventDate: "asc" },
  });

  return NextResponse.json({ events });
}

const createEventSchema = z.object({
  title: z.string().min(3).max(180),
  description: z.string().min(10).max(2000),
  eventDate: z.string().min(1),
  timeRange: z.string().max(60).optional(),
  location: z.string().min(2).max(160),
  organizer: z.string().min(2).max(160),
  category: z.string().max(80).optional(),
  villageUnitId: z.string().nullable().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  const canManageAll = hasPermission(user, "event:manage_all");
  const canManageUnit = hasPermission(user, "event:manage_unit") && Boolean(user.villageUnitId);

  if (!canManageAll && !canManageUnit) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data agenda tidak valid." }, { status: 400 });
    }

    const status = canManageAll ? "APPROVED" : "PENDING";
    const assignedUnitId = canManageAll ? parsed.data.villageUnitId || null : user.villageUnitId;
    const slug = `${slugify(parsed.data.title) || "agenda"}-${Date.now().toString(36)}`;

    const event = await prisma.event.create({
      data: {
        title: sanitizeText(parsed.data.title),
        slug,
        description: sanitizeText(parsed.data.description),
        eventDate: new Date(parsed.data.eventDate),
        timeRange: parsed.data.timeRange ? sanitizeText(parsed.data.timeRange) : null,
        location: sanitizeText(parsed.data.location),
        organizer: sanitizeText(parsed.data.organizer),
        category: parsed.data.category ? sanitizeText(parsed.data.category) : null,
        villageUnitId: assignedUnitId,
        creatorId: user.id,
        status,
      },
      include: { villageUnit: true },
    });

    await recordAuditLog({
      userId: user.id,
      action: "CREATE",
      entity: "Event",
      entityId: event.id,
      details: `Membuat agenda (${status}): ${event.title}`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    console.error("Create event error:", err);
    return NextResponse.json({ error: "Gagal menyimpan agenda." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });

  const existing = await prisma.event.findUnique({ where: { id: body.id } });
  if (!existing) return NextResponse.json({ error: "Agenda tidak ditemukan." }, { status: 404 });

  const canManageAll = hasPermission(user, "event:manage_all");
  const isOwnerUnit = hasPermission(user, "event:manage_unit") && user.villageUnitId === existing.villageUnitId;

  if (!canManageAll && !isOwnerUnit) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const updated = await prisma.event.update({
    where: { id: existing.id },
    data: {
      title: body.title ? sanitizeText(String(body.title)) : undefined,
      description: body.description ? sanitizeText(String(body.description)) : undefined,
      eventDate: body.eventDate ? new Date(body.eventDate) : undefined,
      timeRange: body.timeRange !== undefined ? sanitizeText(String(body.timeRange)) : undefined,
      location: body.location ? sanitizeText(String(body.location)) : undefined,
      organizer: body.organizer ? sanitizeText(String(body.organizer)) : undefined,
      status: canManageAll && body.status ? body.status : !canManageAll ? "PENDING" : undefined,
      moderationNote: canManageAll && body.moderationNote !== undefined ? sanitizeText(String(body.moderationNote)) : undefined,
      moderatedById: canManageAll && body.status ? user.id : undefined,
    },
  });

  return NextResponse.json({ event: updated });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });

  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Agenda tidak ditemukan." }, { status: 404 });

  const canManageAll = hasPermission(user, "event:manage_all");
  const isOwnerUnit = hasPermission(user, "event:manage_unit") && user.villageUnitId === existing.villageUnitId;

  if (!canManageAll && !isOwnerUnit) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  await prisma.event.delete({ where: { id } });
  return NextResponse.json({ success: true });
}

