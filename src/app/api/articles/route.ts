import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { getClientIp, recordAuditLog, sanitizeText, slugify } from "@/lib/security";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const categorySlug = searchParams.get("category");
  const villageSlug = searchParams.get("village");
  const q = searchParams.get("q")?.trim();
  const status = searchParams.get("status");
  const scope = searchParams.get("scope"); // "admin" | "unit" | "public"
  const limit = Math.min(Number(searchParams.get("limit") || 50), 100);

  const user = await getCurrentUser();
  const where: Record<string, unknown> = {};

  if (scope === "admin" && user && hasPermission(user, "news:manage_all")) {
    if (status) where.status = status;
  } else if (scope === "unit" && user && user.villageUnitId) {
    where.villageUnitId = user.villageUnitId;
    if (status) where.status = status;
  } else {
    where.status = "APPROVED";
  }

  if (categorySlug) {
    where.category = { slug: categorySlug };
  }
  if (villageSlug) {
    where.villageUnit = { slug: villageSlug };
  }
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { excerpt: { contains: q } },
      { content: { contains: q } },
    ];
  }

  const [articles, categories] = await Promise.all([
    prisma.article.findMany({
      where,
      include: {
        category: true,
        villageUnit: { select: { id: true, name: true, slug: true } },
        author: { select: { id: true, fullName: true } },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: limit,
    }),
    prisma.articleCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json({ articles, categories });
}

const createArticleSchema = z.object({
  title: z.string().min(5, "Judul minimal 5 karakter").max(200),
  excerpt: z.string().max(400).optional(),
  content: z.string().min(20, "Deskripsi/isi berita minimal 20 karakter"),
  categoryId: z.string().min(1, "Kategori wajib dipilih"),
  coverImageUrl: z.string().nullable().optional(),
  galleryImages: z.array(z.string()).optional(),
  videoUrl: z.string().nullable().optional(),
  location: z.string().max(150).optional(),
  eventDate: z.string().optional(),
  uploaderName: z.string().max(100).optional(),
  villageUnitId: z.string().nullable().optional(),
  isFeatured: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  const canManageAll = hasPermission(user, "news:manage_all");
  const canManageUnit = hasPermission(user, "news:manage_unit") && Boolean(user.villageUnitId);

  if (!canManageAll && !canManageUnit) {
    return NextResponse.json({ error: "Anda tidak memiliki izin membuat berita." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = createArticleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data berita tidak valid." }, { status: 400 });
    }

    const baseSlug = slugify(parsed.data.title) || "berita";
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;

    // Unit Desa posts MUST go through moderation (PENDING). Kecamatan/Super Admin auto-approved.
    const assignedUnitId = canManageAll ? parsed.data.villageUnitId || null : user.villageUnitId;
    const initialStatus = canManageAll ? "APPROVED" : "PENDING";

    const article = await prisma.article.create({
      data: {
        title: sanitizeText(parsed.data.title),
        slug: uniqueSlug,
        excerpt: parsed.data.excerpt ? sanitizeText(parsed.data.excerpt) : sanitizeText(parsed.data.content.slice(0, 180)),
        content: sanitizeText(parsed.data.content),
        coverImageUrl: parsed.data.coverImageUrl || "/images/demo-activity-1.svg",
        galleryJson: parsed.data.galleryImages ? JSON.stringify(parsed.data.galleryImages) : null,
        videoUrl: parsed.data.videoUrl || null,
        location: parsed.data.location ? sanitizeText(parsed.data.location) : null,
        eventDate: parsed.data.eventDate ? new Date(parsed.data.eventDate) : null,
        uploaderName: parsed.data.uploaderName ? sanitizeText(parsed.data.uploaderName) : user.fullName,
        categoryId: parsed.data.categoryId,
        authorId: user.id,
        villageUnitId: assignedUnitId,
        status: initialStatus,
        publishedAt: initialStatus === "APPROVED" ? new Date() : null,
        isFeatured: canManageAll ? Boolean(parsed.data.isFeatured) : false,
      },
      include: { category: true, villageUnit: true },
    });

    if (initialStatus === "PENDING") {
      await prisma.notification.create({
        data: {
          title: "Publikasi Unit Desa Menunggu Persetujuan",
          message: `${user.villageUnit?.name || user.fullName} mengunggah berita "${article.title}".`,
          type: "MODERATION",
          linkUrl: "/dashboard/berita",
        },
      });
    }

    await recordAuditLog({
      userId: user.id,
      action: "CREATE",
      entity: "Article",
      entityId: article.id,
      details: `Mengunggah berita (${initialStatus}): ${article.title}`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ article }, { status: 201 });
  } catch (err) {
    console.error("Create article error:", err);
    return NextResponse.json({ error: "Gagal menyimpan berita." }, { status: 500 });
  }
}

