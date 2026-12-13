import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { getClientIp, recordAuditLog, sanitizeText } from "@/lib/security";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "complaint:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { id } = await context.params;
  const existing = await prisma.complaint.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });

  if (existing.privacyMode === "RAHASIA" && !hasPermission(user, "complaint:read_confidential")) {
    return NextResponse.json({ error: "Anda tidak memiliki izin mengakses laporan rahasia." }, { status: 403 });
  }

  try {
    const body = await req.json();

    if (body.status && body.status === "TIDAK_DAPAT_DITINDAKLANJUTI" && !body.rejectionReason) {
      return NextResponse.json(
        { error: "Alasan wajib diisi apabila status Tidak Dapat Ditindaklanjuti." },
        { status: 400 }
      );
    }

    const updated = await prisma.complaint.update({
      where: { id },
      data: {
        status: body.status || undefined,
        rejectionReason: body.rejectionReason !== undefined ? sanitizeText(String(body.rejectionReason)) : undefined,
        isArchived: body.isArchived !== undefined ? Boolean(body.isArchived) : undefined,
      },
    });

    if (body.status && body.status !== existing.status) {
      await prisma.complaintStatusHistory.create({
        data: {
          complaintId: id,
          status: body.status,
          note: body.statusNote
            ? sanitizeText(String(body.statusNote))
            : body.rejectionReason
            ? sanitizeText(String(body.rejectionReason))
            : `Status diubah menjadi ${body.status}`,
          changedBy: user.fullName,
        },
      });
    }

    if (body.responseMessage && String(body.responseMessage).trim().length > 0) {
      await prisma.complaintResponse.create({
        data: {
          complaintId: id,
          responderId: user.id,
          message: sanitizeText(String(body.responseMessage)),
          evidenceUrl: body.evidenceUrl || null,
          isPublic: body.isPublic !== undefined ? Boolean(body.isPublic) : true,
        },
      });
    }

    await recordAuditLog({
      userId: user.id,
      action: "UPDATE",
      entity: "Complaint",
      entityId: id,
      details: `Tindak lanjut pengaduan ${existing.ticketNumber} (${updated.status})`,
      ipAddress: getClientIp(req),
    });

    const full = await prisma.complaint.findUnique({
      where: { id },
      include: {
        village: true,
        history: { orderBy: { createdAt: "desc" } },
        responses: {
          include: { responder: { select: { id: true, fullName: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return NextResponse.json({ complaint: full });
  } catch (err) {
    console.error("Update complaint error:", err);
    return NextResponse.json({ error: "Gagal memperbarui laporan." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "complaint:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { id } = await context.params;
  await prisma.complaint.delete({ where: { id } });

  await recordAuditLog({
    userId: user.id,
    action: "DELETE",
    entity: "Complaint",
    entityId: id,
    details: "Menghapus pengaduan",
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ success: true });
}

