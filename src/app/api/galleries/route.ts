import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { getClientIp, recordAuditLog, sanitizeText, slugify } from "@/lib/security";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const villageSlug = searchParams.get("village");
  const scope = searchParams.get("scope");

  const user = await getCurrentUser();
  const where: Record<string, unknown> = {};

  if (scope === "admin" && user && hasPermission(user, "gallery:manage_all")) {
    // all statuses
  } else if (scope === "unit" && user && user.villageUnitId) {
    where.villageUnitId = user.villageUnitId;
  } else {
    where.status = "APPROVED";
  }

  if (category) where.category = category;
  if (villageSlug) where.villageUnit = { slug: villageSlug };

  const galleries = await prisma.gallery.findMany({
    where,
    include: {
      villageUnit: { select: { id: true, name: true, slug: true } },
      items: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: [{ eventDate: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ galleries });
}

const createGallerySchema = z.object({
  title: z.string().min(3).max(160),
  category: z.string().min(2),
  description: z.string().max(600).optional(),
  eventDate: z.string().optional(),
  villageUnitId: z.string().nullable().optional(),
  items: z
    .array(
      z.object({
        mediaType: z.enum(["PHOTO", "VIDEO"]).default("PHOTO"),
        url: z.string().min(1),
        caption: z.string().max(200).optional(),
      })
    )
    .min(1, "Minimal 1 foto atau video"),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  const canManageAll = hasPermission(user, "gallery:manage_all");
  const canManageUnit = hasPermission(user, "gallery:manage_unit") && Boolean(user.villageUnitId);

  if (!canManageAll && !canManageUnit) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = createGallerySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data galeri tidak valid." }, { status: 400 });
    }

    const assignedUnitId = canManageAll ? parsed.data.villageUnitId || null : user.villageUnitId;
    const status = canManageAll ? "APPROVED" : "PENDING";
    const slug = `${slugify(parsed.data.title) || "galeri"}-${Date.now().toString(36)}`;

    const gallery = await prisma.gallery.create({
      data: {
        title: sanitizeText(parsed.data.title),
        slug,
        category: sanitizeText(parsed.data.category),
        description: parsed.data.description ? sanitizeText(parsed.data.description) : null,
        coverUrl: parsed.data.items[0]?.url || "/images/demo-activity-1.svg",
        eventDate: parsed.data.eventDate ? new Date(parsed.data.eventDate) : new Date(),
        villageUnitId: assignedUnitId,
        status,
        items: {
          create: parsed.data.items.map((item, idx) => ({
            mediaType: item.mediaType,
            url: item.url,
            caption: item.caption ? sanitizeText(item.caption) : null,
            sortOrder: idx + 1,
          })),
        },
      },
      include: { items: true, villageUnit: true },
    });

    await recordAuditLog({
      userId: user.id,
      action: "CREATE",
      entity: "Gallery",
      entityId: gallery.id,
      details: `Membuat album galeri (${status}): ${gallery.title}`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ gallery }, { status: 201 });
  } catch (err) {
    console.error("Create gallery error:", err);
    return NextResponse.json({ error: "Gagal menyimpan galeri." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "gallery:manage_all")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const body = await req.json();
  if (!body.id || !body.status) return NextResponse.json({ error: "Data tidak lengkap." }, { status: 400 });

  const updated = await prisma.gallery.update({
    where: { id: body.id },
    data: { status: body.status },
  });
  return NextResponse.json({ gallery: updated });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });

  const existing = await prisma.gallery.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Album tidak ditemukan." }, { status: 404 });

  const canManageAll = hasPermission(user, "gallery:manage_all");
  const isOwnerUnit = hasPermission(user, "gallery:manage_unit") && user.villageUnitId === existing.villageUnitId;

  if (!canManageAll && !isOwnerUnit) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  await prisma.gallery.delete({ where: { id } });
  return NextResponse.json({ success: true });
}

