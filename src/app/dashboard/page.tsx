import React from "react";
import Link from "next/link";
import {
  Newspaper,
  Users,
  MapPin,
  Calendar,
  ShieldAlert,
  Truck,
  Eye,
  Bell,
  ArrowRight,
  Building2,
  Network,
  BarChart3,
  Images,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardHomePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [
    profile,
    totalArticles,
    pendingArticles,
    totalMembers,
    totalUnits,
    totalEvents,
    totalComplaints,
    unprocessedComplaints,
    resolvedComplaints,
    totalOrders,
    activeOrders,
    revenueAgg,
    notifications,
  ] = await Promise.all([
    prisma.organizationProfile.findUnique({ where: { id: "main" }, select: { visitorCount: true } }),
    prisma.article.count({ where: { status: "APPROVED" } }),
    prisma.article.count({ where: { status: "PENDING" } }),
    prisma.organizationMember.count({ where: { villageUnitId: null, isActive: true } }),
    prisma.villageUnit.count({ where: { isActive: true } }),
    prisma.event.count({ where: { status: "APPROVED" } }),
    prisma.complaint.count({ where: { isArchived: false } }),
    prisma.complaint.count({
      where: { isArchived: false, status: { in: ["MENUNGGU_VERIFIKASI", "DITERIMA"] } },
    }),
    prisma.complaint.count({ where: { isArchived: false, status: "SELESAI" } }),
    prisma.deliveryOrder.count(),
    prisma.deliveryOrder.count({
      where: { status: { in: ["MENUNGGU", "DITERIMA", "DRIVER_DITUGASKAN", "DALAM_PENGANTARAN"] } },
    }),
    prisma.deliveryTransaction.aggregate({
      where: { paymentStatus: "LUNAS" },
      _sum: { amountPaid: true },
    }),
    prisma.notification.findMany({
      where: { OR: [{ userId: user.id }, { userId: null }] },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const resolvedPct =
    totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 100;

  const menuUtama = [
    {
      label: "Pengaduan",
      href: "/dashboard/pengaduan",
      icon: ShieldAlert,
      primary: true,
      badge: unprocessedComplaints > 0 ? `${unprocessedComplaints}` : null,
      show: hasPermission(user, "complaint:manage"),
    },
    {
      label: "Berita",
      href: "/dashboard/berita",
      icon: Newspaper,
      primary: false,
      badge: pendingArticles > 0 ? "NEW" : null,
      show: hasPermission(user, "news:manage_all"),
    },
    {
      label: "ANTAR KARTA",
      href: "/dashboard/antar-karta",
      icon: Truck,
      primary: false,
      badge: activeOrders > 0 ? `${activeOrders}` : null,
      show: hasPermission(user, "antarkarta:manage"),
    },
    {
      label: "Struktur PAW",
      href: "/dashboard/struktur",
      icon: Network,
      primary: false,
      badge: null,
      show: hasPermission(user, "org:manage"),
    },
    {
      label: "Profil Org",
      href: "/dashboard/profil",
      icon: Building2,
      primary: false,
      badge: null,
      show: hasPermission(user, "org:manage"),
    },
    {
      label: user.role.code === "ADMIN_UNIT_DESA" ? "Unit Saya" : "9 Unit Desa",
      href: "/dashboard/unit-desa",
      icon: MapPin,
      primary: false,
      badge: null,
      show: hasPermission(user, "unit:manage_all") || hasPermission(user, "unit:manage_own"),
    },
    {
      label: "Galeri",
      href: "/dashboard/galeri",
      icon: Images,
      primary: false,
      badge: null,
      show: hasPermission(user, "gallery:manage_all"),
    },
    {
      label: "Laporan",
      href: "/dashboard/laporan",
      icon: BarChart3,
      primary: false,
      badge: null,
      show: hasPermission(user, "reports:view") || user.role.code === "ADMIN_UNIT_DESA",
    },
  ].filter((m) => m.show);

  return (
    <div className="space-y-8">
      {/* Curved Blue Header + Overlapping Dark Navy Progress Card */}
      <div className="bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#1E40AF] text-white rounded-3xl p-6 sm:p-8 shadow-md space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src="/images/logo-karta.png"
              alt="Logo"
              className="w-12 h-12 rounded-full bg-white p-1 object-contain shadow-md"
            />
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold">Halo {user.fullName},</h1>
              <p className="text-xs sm:text-sm text-blue-100 font-medium">
                {user.role.name}
                {user.villageUnit ? ` • ${user.villageUnit.name}` : " • Karang Taruna Kec. Cikancung"}
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/pengaturan"
            className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
            title="Notifikasi & Pengaturan"
          >
            <Bell className="w-5 h-5" />
          </Link>
        </div>

        {/* Dark Navy Progress Card with Overlapping Bright Blue Pill CTA */}
        <div className="relative bg-gradient-to-br from-[#07142B] to-[#0E2447] rounded-3xl p-6 border border-white/10 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-full border-[6px] border-emerald-400 bg-[#0D2142] flex items-center justify-center shrink-0">
                <span className="text-lg font-extrabold text-white">{resolvedPct}%</span>
              </div>
              <div className="space-y-1.5">
                <div className="text-xs text-blue-200 font-semibold">
                  Ringkasan Operasional Portal
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-white">
                  <span className="text-emerald-400">{resolvedComplaints}</span> dari{" "}
                  {totalComplaints} Pengaduan Selesai
                </div>
                <div className="w-48 h-2 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-400"
                    style={{ width: `${Math.max(resolvedPct, 15)}%` }}
                  />
                </div>
              </div>
            </div>

            <Link
              href={hasPermission(user, "complaint:manage") ? "/dashboard/pengaduan" : "/dashboard/unit-desa"}
              className="self-start sm:self-end inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:from-[#60A5FA] hover:to-[#3B82F6] text-white font-extrabold text-xs shadow-lg transition-all"
            >
              Kelola Sekarang
              <span className="w-5 h-5 rounded-full bg-[#07142B] flex items-center justify-center">
                <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Menu Utama 4x2 Icon Tile Grid */}
      <section className="space-y-3">
        <h2 className="text-base font-extrabold text-[#0A1931] dark:text-white">Menu Utama</h2>
        <div className="grid grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {menuUtama.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col items-center text-center gap-2"
              >
                <div
                  className={`relative w-full aspect-square max-w-[78px] rounded-2xl flex items-center justify-center shadow-sm transition-transform group-hover:-translate-y-0.5 ${
                    item.primary
                      ? "bg-[#0A1931] text-white shadow-md"
                      : "bg-[#DBEAFE] text-[#1D4ED8] hover:bg-[#BFDBFE]"
                  }`}
                >
                  <Icon className="w-6 h-6" />
                  {item.badge && (
                    <span
                      className={`absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold ${
                        item.badge === "NEW" ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-bold text-[#0A1931] dark:text-slate-200 leading-tight">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Module Summary Cards (Dark Navy + Blue Cards matching Reference) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#0A1931] dark:text-white">
            Statistik Modul
          </h2>
          <Link href="/dashboard/laporan" className="text-xs font-bold text-[#2563EB] hover:underline">
            Lihat Semua
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: "Berita Tayang",
              sub: `${pendingArticles} Menunggu Moderasi`,
              val: totalArticles,
              dark: true,
              icon: Newspaper,
            },
            {
              title: "ANTAR KARTA",
              sub: `Rp${(revenueAgg._sum.amountPaid || 0).toLocaleString("id-ID")} Pendapatan`,
              val: totalOrders,
              dark: false,
              icon: Truck,
            },
            {
              title: "Pengurus PAW",
              sub: `${totalUnits} Unit Desa Terhubung`,
              val: totalMembers,
              dark: true,
              icon: Users,
            },
            {
              title: "Pengunjung",
              sub: `${totalEvents} Agenda Aktif`,
              val: profile?.visitorCount || 0,
              dark: false,
              icon: Eye,
            },
          ].map((c) => (
            <div
              key={c.title}
              className={`rounded-2xl p-5 text-white shadow-md flex flex-col justify-between ${
                c.dark
                  ? "bg-gradient-to-br from-[#07142B] to-[#0F2A54]"
                  : "bg-gradient-to-br from-[#1D4ED8] to-[#2563EB]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold">{c.title}</span>
                <c.icon className="w-4 h-4 text-blue-200" />
              </div>
              <div className="text-2xl font-extrabold mt-2">{c.val}</div>
              <div className="text-[11px] text-blue-100/90 mt-1">*{c.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Aktivitas Harian / Notifikasi */}
      <section className="space-y-3">
        <h2 className="text-base font-extrabold text-[#0A1931] dark:text-white">
          Aktivitas Terbaru
        </h2>
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs divide-y divide-slate-100">
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">Belum ada aktivitas terbaru.</p>
          ) : (
            notifications.map((n) => (
              <Link
                key={n.id}
                href={n.linkUrl || "/dashboard"}
                className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-xl transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#0A1931] dark:text-white truncate">
                    {n.title}
                  </div>
                  <p className="text-xs text-slate-500 truncate">{n.message}</p>
                </div>
                <span className="text-[11px] font-semibold text-[#2563EB] shrink-0">
                  {new Date(n.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
