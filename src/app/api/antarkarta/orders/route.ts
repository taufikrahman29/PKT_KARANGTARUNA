import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { calculateAntarKartaTariff } from "@/lib/antarkarta";
import { checkRateLimit, getClientIp, recordAuditLog, sanitizeText } from "@/lib/security";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "antarkarta:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;

  const [orders, customers, drivers, profile] = await Promise.all([
    prisma.deliveryOrder.findMany({
      where,
      include: {
        customer: true,
        driver: true,
        transaction: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.findMany({
      include: { _count: { select: { orders: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.driver.findMany({ orderBy: { fullName: "asc" } }),
    prisma.organizationProfile.findUnique({
      where: { id: "main" },
      select: {
        antarBaseRatePer3Km: true,
        antarFreeWeightKg: true,
        antarExtraPerKg: true,
        whatsappAntarKarta: true,
        antarPoskoInfo: true,
      },
    }),
  ]);

  const totalRevenue = orders
    .filter((o) => o.status === "SELESAI" || o.transaction?.paymentStatus === "LUNAS")
    .reduce((sum, o) => sum + (o.transaction?.amountPaid ?? o.totalServiceFee), 0);

  return NextResponse.json({
    orders,
    customers,
    drivers,
    tariffConfig: profile,
    stats: {
      totalOrders: orders.length,
      activeOrders: orders.filter((o) =>
        ["MENUNGGU", "DITERIMA", "DRIVER_DITUGASKAN", "DALAM_PENGANTARAN"].includes(o.status)
      ).length,
      completedOrders: orders.filter((o) => o.status === "SELESAI").length,
      totalRevenue,
    },
  });
}

const createOrderSchema = z.object({
  customerName: z.string().min(2, "Nama pelanggan wajib diisi").max(100),
  customerWhatsapp: z.string().min(8, "Nomor WhatsApp wajib diisi").max(25),
  serviceType: z.enum(["ANTAR_BARANG", "JASA_BELI_BARANG", "ANTAR_DOKUMEN"]),
  pickupAddress: z.string().min(4, "Alamat penjemputan wajib diisi").max(300),
  destinationAddress: z.string().min(4, "Alamat tujuan wajib diisi").max(300),
  distanceKm: z.number().min(0.1, "Jarak minimal 0.1 KM").max(200),
  weightKg: z.number().min(0.1, "Berat minimal 0.1 KG").max(500),
  itemDescription: z.string().min(2, "Deskripsi barang wajib diisi").max(500),
  estimatedItemPrice: z.number().int().min(0).optional().default(0),
  notes: z.string().max(400).optional(),
  orderSource: z.enum(["WEBSITE", "WHATSAPP", "POSKO"]).optional().default("WEBSITE"),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`order:${ip}`, 15, 5 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Terlalu banyak pesanan. Silakan tunggu sebentar." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse({
      ...body,
      distanceKm: Number(body.distanceKm),
      weightKg: Number(body.weightKg),
      estimatedItemPrice: Number(body.estimatedItemPrice || 0),
    });

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data pesanan tidak valid." }, { status: 400 });
    }

    const profile = await prisma.organizationProfile.findUnique({ where: { id: "main" } });
    const calc = calculateAntarKartaTariff(parsed.data.distanceKm, parsed.data.weightKg, {
      baseRatePer3Km: profile?.antarBaseRatePer3Km ?? 10000,
      freeWeightKg: profile?.antarFreeWeightKg ?? 10,
      extraPerKg: profile?.antarExtraPerKg ?? 2000,
    });

    const cleanWa = sanitizeText(parsed.data.customerWhatsapp).replace(/\s+/g, "");
    const customer = await prisma.customer.upsert({
      where: { whatsapp: cleanWa },
      update: {
        name: sanitizeText(parsed.data.customerName),
        address: sanitizeText(parsed.data.pickupAddress),
      },
      create: {
        name: sanitizeText(parsed.data.customerName),
        whatsapp: cleanWa,
        address: sanitizeText(parsed.data.pickupAddress),
      },
    });

    const count = await prisma.deliveryOrder.count();
    const now = new Date();
    const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
    const orderCode = `AK-${ym}-${String(count + 1).padStart(4, "0")}`;

    const order = await prisma.deliveryOrder.create({
      data: {
        orderCode,
        customerId: customer.id,
        serviceType: parsed.data.serviceType,
        pickupAddress: sanitizeText(parsed.data.pickupAddress),
        destinationAddress: sanitizeText(parsed.data.destinationAddress),
        distanceKm: parsed.data.distanceKm,
        weightKg: parsed.data.weightKg,
        itemDescription: sanitizeText(parsed.data.itemDescription),
        estimatedItemPrice: parsed.data.estimatedItemPrice,
        distanceFee: calc.distanceFee,
        weightFee: calc.weightFee,
        totalServiceFee: calc.totalServiceFee,
        notes: parsed.data.notes ? sanitizeText(parsed.data.notes) : null,
        orderSource: parsed.data.orderSource,
        status: "MENUNGGU",
      },
      include: { customer: true },
    });

    await prisma.notification.create({
      data: {
        title: `Pesanan ANTAR KARTA Baru: ${order.orderCode}`,
        message: `${customer.name} (${parsed.data.serviceType}) - Biaya jasa Rp${calc.totalServiceFee.toLocaleString("id-ID")}`,
        type: "ORDER",
        linkUrl: "/dashboard/antar-karta",
      },
    });

    await recordAuditLog({
      action: "CREATE",
      entity: "DeliveryOrder",
      entityId: order.id,
      details: `Pesanan ${order.orderCode} via ${order.orderSource}`,
      ipAddress: ip,
    });

    return NextResponse.json({ order, calculation: calc }, { status: 201 });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json({ error: "Gagal membuat pesanan ANTAR KARTA." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "antarkarta:manage")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await req.json();
    if (!body.id) return NextResponse.json({ error: "ID pesanan wajib diisi." }, { status: 400 });

    const existing = await prisma.deliveryOrder.findUnique({ where: { id: body.id } });
    if (!existing) return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });

    let nextStatus = body.status || existing.status;
    if (body.driverId && nextStatus === "MENUNGGU") {
      nextStatus = "DRIVER_DITUGASKAN";
    }

    const updated = await prisma.deliveryOrder.update({
      where: { id: body.id },
      data: {
        status: nextStatus,
        driverId: body.driverId !== undefined ? body.driverId || null : undefined,
        notes: body.notes !== undefined ? sanitizeText(String(body.notes)) : undefined,
      },
      include: { customer: true, driver: true, transaction: true },
    });

    // Update driver availability status
    if (body.driverId) {
      await prisma.driver.update({
        where: { id: body.driverId },
        data: { status: nextStatus === "SELESAI" || nextStatus === "DIBATALKAN" ? "TERSEDIA" : "BERTUGAS" },
      });
    }

    // Record/update transaction when paymentStatus provided or order completed
    if (body.paymentStatus || nextStatus === "SELESAI") {
      const payStatus = body.paymentStatus || (nextStatus === "SELESAI" ? "LUNAS" : "BELUM_LUNAS");
      await prisma.deliveryTransaction.upsert({
        where: { orderId: updated.id },
        update: {
          amountPaid: body.amountPaid !== undefined ? Number(body.amountPaid) : updated.totalServiceFee,
          paymentMethod: body.paymentMethod || "TUNAI",
          paymentStatus: payStatus,
          paidAt: payStatus === "LUNAS" ? new Date() : null,
          recordedBy: user.fullName,
        },
        create: {
          orderId: updated.id,
          amountPaid: body.amountPaid !== undefined ? Number(body.amountPaid) : updated.totalServiceFee,
          paymentMethod: body.paymentMethod || "TUNAI",
          paymentStatus: payStatus,
          paidAt: payStatus === "LUNAS" ? new Date() : null,
          recordedBy: user.fullName,
        },
      });
    }

    await recordAuditLog({
      userId: user.id,
      action: "UPDATE",
      entity: "DeliveryOrder",
      entityId: updated.id,
      details: `Update pesanan ${updated.orderCode} -> ${nextStatus}`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error("Update order error:", err);
    return NextResponse.json({ error: "Gagal memperbarui pesanan." }, { status: 500 });
  }
}

