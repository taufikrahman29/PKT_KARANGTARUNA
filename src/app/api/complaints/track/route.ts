import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`track:${ip}`, 30, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan pelacakan. Coba lagi sebentar." },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(req.url);
  const ticket = searchParams.get("ticket")?.trim().toUpperCase();
  if (!ticket) {
    return NextResponse.json({ error: "Nomor tiket wajib diisi." }, { status: 400 });
  }

  const complaint = await prisma.complaint.findUnique({
    where: { ticketNumber: ticket },
    include: {
      village: { select: { name: true } },
      history: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!complaint) {
    return NextResponse.json({ error: "Nomor tiket tidak ditemukan." }, { status: 404 });
  }

  // Strict privacy protection: NEVER expose reporter name, phone, location, or complaint text publicly
  return NextResponse.json({
    ticket: {
      ticketNumber: complaint.ticketNumber,
      createdAt: complaint.createdAt,
      updatedAt: complaint.updatedAt,
      category: complaint.category,
      villageName: complaint.village.name,
      targetAdminLabel: complaint.targetAdminLabel || "Petugas Pengaduan",
      targetAdminName: complaint.targetAdminName || "Tim Pengaduan Kecamatan",
      status: complaint.status,
      rejectionReason: complaint.rejectionReason,
      title: "Laporan Masyarakat (Privasi Pelapor Dilindungi)",
      incidentLocation: "Dirahasiakan",
      history: complaint.history.map((h) => ({
        id: h.id,
        status: h.status,
        note: h.note,
        createdAt: h.createdAt,
      })),
    },
  });
}
