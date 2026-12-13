import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { getClientIp, recordAuditLog, sanitizeText } from "@/lib/security";

export async function GET() {
  const legal = await prisma.legalDocument.findUnique({
    where: { id: "sk-paw-2026" },
  });
  return NextResponse.json({ legal });
}

const legalSchema = z.object({
  skNumber: z.string().min(3).max(120).optional(),
  title: z.string().min(5).max(300).optional(),
  period: z.string().min(3).max(40).optional(),
  statusLabel: z.string().min(2).max(100).optional(),
  etapkanDate: z.string().min(2).max(60).optional(),
  signatoryName: z.string().min(2).max(120).optional(),
  signatoryRole: z.string().min(2).max(180).optional(),
  mainPdfUrl: z.string().nullable().optional(),
  lampiran1Url: z.string().nullable().optional(),
  lampiran2Url: z.string().nullable().optional(),
  lampiran3Url: z.string().nullable().optional(),
});

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "org:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = legalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data legalitas SK tidak valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.legalDocument.upsert({
      where: { id: "sk-paw-2026" },
      update: {
        skNumber: parsed.data.skNumber ? sanitizeText(parsed.data.skNumber) : undefined,
        title: parsed.data.title ? sanitizeText(parsed.data.title) : undefined,
        period: parsed.data.period ? sanitizeText(parsed.data.period) : undefined,
        statusLabel: parsed.data.statusLabel ? sanitizeText(parsed.data.statusLabel) : undefined,
        etapkanDate: parsed.data.etapkanDate ? sanitizeText(parsed.data.etapkanDate) : undefined,
        signatoryName: parsed.data.signatoryName ? sanitizeText(parsed.data.signatoryName) : undefined,
        signatoryRole: parsed.data.signatoryRole ? sanitizeText(parsed.data.signatoryRole) : undefined,
        mainPdfUrl: parsed.data.mainPdfUrl !== undefined ? parsed.data.mainPdfUrl : undefined,
        lampiran1Url: parsed.data.lampiran1Url !== undefined ? parsed.data.lampiran1Url : undefined,
        lampiran2Url: parsed.data.lampiran2Url !== undefined ? parsed.data.lampiran2Url : undefined,
        lampiran3Url: parsed.data.lampiran3Url !== undefined ? parsed.data.lampiran3Url : undefined,
      },
      create: {
        id: "sk-paw-2026",
        skNumber: parsed.data.skNumber ? sanitizeText(parsed.data.skNumber) : "01.016/KEP/PKT-KEC-CKC/X/2026",
        title: parsed.data.title ? sanitizeText(parsed.data.title) : "Penetapan Pengurus Karang Taruna Kecamatan Cikancung Pergantian Antar Waktu (PAW).",
        period: parsed.data.period ? sanitizeText(parsed.data.period) : "2025–2030",
        statusLabel: parsed.data.statusLabel ? sanitizeText(parsed.data.statusLabel) : "Pergantian Antar Waktu (PAW)",
        etapkanDate: parsed.data.etapkanDate ? sanitizeText(parsed.data.etapkanDate) : "Oktober 2026",
        signatoryName: parsed.data.signatoryName ? sanitizeText(parsed.data.signatoryName) : "Ridwan Nur Rohman",
        signatoryRole: parsed.data.signatoryRole ? sanitizeText(parsed.data.signatoryRole) : "Ketua Pengurus Karang Taruna Kecamatan Cikancung",
        mainPdfUrl: parsed.data.mainPdfUrl || null,
        lampiran1Url: parsed.data.lampiran1Url || null,
        lampiran2Url: parsed.data.lampiran2Url || null,
        lampiran3Url: parsed.data.lampiran3Url || null,
      },
    });

    await recordAuditLog({
      userId: user.id,
      action: "UPDATE",
      entity: "LegalDocument",
      entityId: "sk-paw-2026",
      details: `Memperbarui dokumen SK PAW (${updated.skNumber})`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ legal: updated });
  } catch (err) {
    console.error("Update legal error:", err);
    return NextResponse.json({ error: "Gagal menyimpan dokumen SK." }, { status: 500 });
  }
}

