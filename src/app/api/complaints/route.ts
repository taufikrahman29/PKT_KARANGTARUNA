import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { checkRateLimit, getClientIp, hashIp, recordAuditLog, sanitizeText } from "@/lib/security";
import { COMPLAINT_CATEGORIES } from "@/lib/constants";

const COMPLAINT_ADMINS = {
  admin1: {
    label: "ADMIN 1",
    name: "Ridwan Nur Rohman",
    displayPhone: "085320048332",
    waInternational: "6285320048332",
  },
  admin2: {
    label: "ADMIN 2",
    name: "Felipe Armando Siboro",
    displayPhone: "0895632180100",
    waInternational: "62895632180100",
  },
} as const;

async function generateUniqueComplaintTicket(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `PGD-${year}-`;

  const existing = await prisma.complaint.findMany({
    where: { ticketNumber: { startsWith: prefix } },
    select: { ticketNumber: true },
  });

  let maxSeq = 0;
  for (const row of existing) {
    const tail = row.ticketNumber.slice(prefix.length);
    const num = parseInt(tail, 10);
    if (!Number.isNaN(num) && num > maxSeq) {
      maxSeq = num;
    }
  }

  let candidateSeq = maxSeq + 1;
  while (true) {
    const candidate = `${prefix}${String(candidateSeq).padStart(4, "0")}`;
    const clash = await prisma.complaint.findUnique({
      where: { ticketNumber: candidate },
      select: { id: true },
    });
    if (!clash) return candidate;
    candidateSeq += 1;
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("mode");
  const villageId = searchParams.get("villageId");
  const category = searchParams.get("category");
  const status = searchParams.get("status");
  const includeArchived = searchParams.get("archived") === "true";

  // Public stats never expose identities or confidential content
  const [total, waiting, inProgress, resolved] = await Promise.all([
    prisma.complaint.count({ where: { isArchived: false } }),
    prisma.complaint.count({ where: { isArchived: false, status: "MENUNGGU_VERIFIKASI" } }),
    prisma.complaint.count({
      where: {
        isArchived: false,
        status: { in: ["DITERIMA", "SEDANG_DITINDAKLANJUTI", "DALAM_KOORDINASI"] },
      },
    }),
    prisma.complaint.count({ where: { isArchived: false, status: "SELESAI" } }),
  ]);

  if (mode !== "admin") {
    const villages = await prisma.village.findMany({ orderBy: { name: "asc" } });
    return NextResponse.json({
      stats: { total, waiting, inProgress, resolved },
      villages,
    });
  }

  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "complaint:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const canReadConfidential = hasPermission(user, "complaint:read_confidential");

  const where: Record<string, unknown> = {
    isArchived: includeArchived,
  };
  if (!canReadConfidential) {
    where.privacyMode = "TERBUKA";
  }
  if (villageId) where.villageId = villageId;
  if (category) where.category = category;
  if (status) where.status = status;

  const complaints = await prisma.complaint.findMany({
    where,
    include: {
      village: true,
      history: { orderBy: { createdAt: "desc" } },
      responses: {
        include: { responder: { select: { id: true, fullName: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    stats: { total, waiting, inProgress, resolved },
    complaints,
  });
}

const createComplaintSchema = z.object({
  reporterName: z.string().min(2, "Nama lengkap wajib diisi (minimal 2 karakter)").max(100),
  description: z.string().min(10, "Isi pengaduan minimal 10 karakter").max(3000),
  targetAdminId: z.enum(["admin1", "admin2"], {
    error: "Silakan pilih salah satu Admin Pengaduan (Admin 1 atau Admin 2)",
  }),
  reporterWhatsapp: z.string().max(25).optional(),
  villageId: z.string().optional(),
  category: z.enum(COMPLAINT_CATEGORIES).optional(),
  title: z.string().max(180).optional(),
  incidentLocation: z.string().max(200).optional(),
  photoUrl: z.string().nullable().optional(),
  documentUrl: z.string().nullable().optional(),
  privacyMode: z.enum(["TERBUKA", "RAHASIA"]).optional().default("RAHASIA"),
  honeypot: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`complaint:${ip}`, 8, 5 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Batas pengiriman pengaduan tercapai. Silakan tunggu ${limit.retryAfterSec} detik.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createComplaintSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pengaduan tidak valid." },
        { status: 400 }
      );
    }

    if (parsed.data.honeypot && parsed.data.honeypot.trim().length > 0) {
      return NextResponse.json({ error: "Pengiriman terdeteksi sebagai spam." }, { status: 400 });
    }

    const adminInfo = COMPLAINT_ADMINS[parsed.data.targetAdminId];

    // Resolve village (use provided or fallback to Desa Cikancung / first village)
    let village = parsed.data.villageId
      ? await prisma.village.findUnique({ where: { id: parsed.data.villageId } })
      : null;
    if (!village) {
      village = await prisma.village.findFirst({ orderBy: { name: "asc" } });
    }
    if (!village) {
      return NextResponse.json({ error: "Data wilayah desa belum tersedia." }, { status: 500 });
    }

    const cleanDesc = sanitizeText(parsed.data.description);
    const derivedTitle =
      parsed.data.title && parsed.data.title.trim().length >= 3
        ? sanitizeText(parsed.data.title)
        : cleanDesc.length > 75
        ? `${cleanDesc.slice(0, 72)}...`
        : cleanDesc;

    const ticketNumber = await generateUniqueComplaintTicket();

    const complaint = await prisma.complaint.create({
      data: {
        ticketNumber,
        reporterName: sanitizeText(parsed.data.reporterName),
        reporterWhatsapp: parsed.data.reporterWhatsapp?.trim()
          ? sanitizeText(parsed.data.reporterWhatsapp)
          : "Konfirmasi via WhatsApp Admin",
        villageId: village.id,
        category: parsed.data.category || "Pelayanan Publik",
        title: derivedTitle,
        description: cleanDesc,
        incidentLocation: parsed.data.incidentLocation?.trim()
          ? sanitizeText(parsed.data.incidentLocation)
          : "Kecamatan Cikancung",
        photoUrl: parsed.data.photoUrl || null,
        documentUrl: parsed.data.documentUrl || null,
        privacyMode: "RAHASIA", // Always protected from public display
        targetAdminLabel: adminInfo.label,
        targetAdminName: adminInfo.name,
        targetAdminWa: adminInfo.waInternational,
        status: "MENUNGGU_VERIFIKASI",
        ipHash: hashIp(ip),
        history: {
          create: {
            status: "MENUNGGU_VERIFIKASI",
            note: `Laporan berhasil diterima sistem dan ditujukan ke ${adminInfo.label} (${adminInfo.name}).`,
            changedBy: "Sistem",
          },
        },
      },
      include: { village: true },
    });

    await prisma.notification.create({
      data: {
        title: `Pengaduan Baru: ${complaint.ticketNumber}`,
        message: `Ditujukan kepada ${adminInfo.label} (${adminInfo.name}) • ${village.name}.`,
        type: "COMPLAINT",
        linkUrl: "/dashboard/pengaduan",
      },
    });

    await recordAuditLog({
      action: "CREATE",
      entity: "Complaint",
      entityId: complaint.id,
      details: `Pengaduan baru ${complaint.ticketNumber} -> ${adminInfo.label}`,
      ipAddress: ip,
    });

    return NextResponse.json(
      {
        ticket: {
          ticketNumber: complaint.ticketNumber,
          createdAt: complaint.createdAt,
          category: complaint.category,
          villageName: complaint.village.name,
          status: complaint.status,
          targetAdmin: {
            label: adminInfo.label,
            name: adminInfo.name,
            displayPhone: adminInfo.displayPhone,
            waInternational: adminInfo.waInternational,
          },
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create complaint error:", err);
    return NextResponse.json({ error: "Gagal mengirim pengaduan." }, { status: 500 });
  }
}
