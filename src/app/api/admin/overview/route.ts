import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role.code === "PENGUNJUNG") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const [
    profile,
    totalArticles,
    pendingArticles,
    totalMembers,
    totalUnits,
    totalEvents,
    pendingEvents,
    totalComplaints,
    unprocessedComplaints,
    totalOrders,
    activeOrders,
    completedOrders,
    revenueAgg,
    notifications,
    complaintsByVillage,
    complaintsByCategory,
    articlesByUnit,
  ] = await Promise.all([
    prisma.organizationProfile.findUnique({ where: { id: "main" }, select: { visitorCount: true } }),
    prisma.article.count({ where: { status: "APPROVED" } }),
    prisma.article.count({ where: { status: "PENDING" } }),
    prisma.organizationMember.count({ where: { villageUnitId: null, isActive: true } }),
    prisma.villageUnit.count({ where: { isActive: true } }),
    prisma.event.count({ where: { status: "APPROVED" } }),
    prisma.event.count({ where: { status: "PENDING" } }),
    prisma.complaint.count({ where: { isArchived: false } }),
    prisma.complaint.count({
      where: { isArchived: false, status: { in: ["MENUNGGU_VERIFIKASI", "DITERIMA"] } },
    }),
    prisma.deliveryOrder.count(),
    prisma.deliveryOrder.count({
      where: { status: { in: ["MENUNGGU", "DITERIMA", "DRIVER_DITUGASKAN", "DALAM_PENGANTARAN"] } },
    }),
    prisma.deliveryOrder.count({ where: { status: "SELESAI" } }),
    prisma.deliveryTransaction.aggregate({
      where: { paymentStatus: "LUNAS" },
      _sum: { amountPaid: true },
    }),
    prisma.notification.findMany({
      where: { OR: [{ userId: user.id }, { userId: null }] },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
    hasPermission(user, "reports:view") || hasPermission(user, "complaint:manage")
      ? prisma.village.findMany({
          include: { _count: { select: { complaints: true } } },
          orderBy: { name: "asc" },
        })
      : Promise.resolve([]),
    hasPermission(user, "reports:view") || hasPermission(user, "complaint:manage")
      ? prisma.complaint.groupBy({
          by: ["category"],
          _count: { id: true },
        })
      : Promise.resolve([]),
    prisma.villageUnit.findMany({
      include: {
        _count: {
          select: {
            articles: true,
            events: true,
            galleries: true,
          },
        },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return NextResponse.json({
    metrics: {
      totalArticles,
      pendingArticles,
      totalMembers,
      totalUnits,
      totalEvents,
      pendingEvents,
      totalComplaints,
      unprocessedComplaints,
      totalOrders,
      activeOrders,
      completedOrders,
      totalRevenue: revenueAgg._sum.amountPaid || 0,
      visitorCount: profile?.visitorCount || 0,
    },
    notifications,
    reports: {
      complaintsByVillage,
      complaintsByCategory,
      articlesByUnit,
    },
  });
}

