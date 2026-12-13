import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { getClientIp, recordAuditLog, sanitizeText } from "@/lib/security";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const article = await prisma.article.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: {
      category: true,
      villageUnit: { include: { village: true } },
      author: { select: { id: true, fullName: true } },
    },
  });

  if (!article) {
    return NextResponse.json({ error: "Artikel tidak ditemukan." }, { status: 404 });
  }

  if (article.status !== "APPROVED") {
    const user = await getCurrentUser();
    const allowed =
      user &&
      (hasPermission(user, "news:manage_all") ||
        (user.villageUnitId && article.villageUnitId === user.villageUnitId));
    if (!allowed) {
      return NextResponse.json({ error: "Artikel belum dipublikasikan." }, { status: 403 });
    }
  } else {
    await prisma.article.update({
      where: { id: article.id },
      data: { viewCount: { increment: 1 } },
    });
  }

  return NextResponse.json({ article });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  const { id } = await context.params;
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Artikel tidak ditemukan." }, { status: 404 });

  const canManageAll = hasPermission(user, "news:manage_all");
  const isOwnerUnit =
    hasPermission(user, "news:manage_unit") &&
    Boolean(user.villageUnitId) &&
    existing.villageUnitId === user.villageUnitId;

  if (!canManageAll && !isOwnerUnit) {
    return NextResponse.json({ error: "Anda hanya dapat mengelola artikel milik unit Anda sendiri." }, { status: 403 });
  }

  try {
    const body = await req.json();

    // Moderation action (only Admin Kecamatan / Super Admin)
    if (body.moderationStatus) {
      if (!canManageAll) {
        return NextResponse.json({ error: "Hanya Admin Kecamatan yang dapat menyetujui publikasi." }, { status: 403 });
      }
      const nextStatus = String(body.moderationStatus);
      if (!["APPROVED", "REVISION", "REJECTED", "PENDING"].includes(nextStatus)) {
        return NextResponse.json({ error: "Status moderasi tidak valid." }, { status: 400 });
      }

      const moderated = await prisma.article.update({
        where: { id },
        data: {
          status: nextStatus,
          moderationNote: body.moderationNote ? sanitizeText(String(body.moderationNote)) : null,
          moderatedById: user.id,
          moderatedAt: new Date(),
          publishedAt: nextStatus === "APPROVED" ? existing.publishedAt || new Date() : existing.publishedAt,
        },
        include: { category: true, villageUnit: true },
      });

      await prisma.notification.create({
        data: {
          userId: existing.authorId,
          title: `Status Berita: ${nextStatus}`,
          message: `Berita "${existing.title}" telah diperiksa: ${nextStatus}${body.moderationNote ? ` (${body.moderationNote})` : ""}.`,
          type: "MODERATION",
          linkUrl: "/dashboard/unit-desa",
        },
      });

      await recordAuditLog({
        userId: user.id,
        action: "MODERATE",
        entity: "Article",
        entityId: id,
        details: `Moderasi berita ke ${nextStatus}`,
        ipAddress: getClientIp(req),
      });

      return NextResponse.json({ article: moderated });
    }

    // Content update
    const updated = await prisma.article.update({
      where: { id },
      data: {
        title: body.title ? sanitizeText(String(body.title)) : undefined,
        excerpt: body.excerpt !== undefined ? sanitizeText(String(body.excerpt)) : undefined,
        content: body.content ? sanitizeText(String(body.content)) : undefined,
        categoryId: body.categoryId || undefined,
        coverImageUrl: body.coverImageUrl !== undefined ? body.coverImageUrl : undefined,
        galleryJson: body.galleryImages ? JSON.stringify(body.galleryImages) : undefined,
        videoUrl: body.videoUrl !== undefined ? body.videoUrl : undefined,
        location: body.location !== undefined ? sanitizeText(String(body.location)) : undefined,
        eventDate: body.eventDate ? new Date(body.eventDate) : undefined,
        isFeatured: canManageAll && body.isFeatured !== undefined ? Boolean(body.isFeatured) : undefined,
        // If unit desa edits their article after revision, resubmit to PENDING
        status: !canManageAll ? "PENDING" : body.status || undefined,
      },
      include: { category: true, villageUnit: true },
    });

    await recordAuditLog({
      userId: user.id,
      action: "UPDATE",
      entity: "Article",
      entityId: id,
      details: `Memperbarui berita: ${updated.title}`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ article: updated });
  } catch (err) {
    console.error("Update article error:", err);
    return NextResponse.json({ error: "Gagal memperbarui artikel." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  const { id } = await context.params;
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Artikel tidak ditemukan." }, { status: 404 });

  const canManageAll = hasPermission(user, "news:manage_all");
  const isOwnerUnit =
    hasPermission(user, "news:manage_unit") &&
    Boolean(user.villageUnitId) &&
    existing.villageUnitId === user.villageUnitId;

  if (!canManageAll && !isOwnerUnit) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  await prisma.article.delete({ where: { id } });
  await recordAuditLog({
    userId: user.id,
    action: "DELETE",
    entity: "Article",
    entityId: id,
    details: `Menghapus artikel: ${existing.title}`,
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ success: true });
}

