import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Megaphone,
  Truck,
  Users,
  MapPin,
  Calendar,
  Newspaper,
  Images,
  Building2,
  Mail,
  Phone,
  MessageCircle,
  User,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { VisitorTracker } from "@/components/VisitorTracker";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    profile,
    latestArticles,
    units,
    topMembers,
    galleries,
    events,
    totalMembers,
    totalArticles,
    totalComplaints,
    resolvedComplaints,
    totalOrders,
  ] = await Promise.all([
    prisma.organizationProfile.findUnique({ where: { id: "main" } }),
    prisma.article.findMany({
      where: { status: "APPROVED" },
      include: { category: true, villageUnit: { select: { name: true, slug: true } } },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 3,
    }),
    prisma.villageUnit.findMany({
      include: {
        village: true,
        _count: { select: { articles: { where: { status: "APPROVED" } } } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.organizationMember.findMany({
      where: { villageUnitId: null, isActive: true },
      include: { position: true, department: true },
      orderBy: [{ position: { tierLevel: "asc" } }, { position: { sortOrder: "asc" } }, { hierarchyOrder: "asc" }],
      take: 4,
    }),
    prisma.gallery.findMany({
      where: { status: "APPROVED" },
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 2,
    }),
    prisma.event.findMany({
      where: { status: "APPROVED", eventDate: { gte: new Date(Date.now() - 86400000) } },
      orderBy: { eventDate: "asc" },
      take: 3,
    }),
    prisma.organizationMember.count({ where: { villageUnitId: null, isActive: true } }),
    prisma.article.count({ where: { status: "APPROVED" } }),
    prisma.complaint.count({ where: { isArchived: false } }),
    prisma.complaint.count({ where: { isArchived: false, status: "SELESAI" } }),
    prisma.deliveryOrder.count(),
  ]);

  const waAdmin = (profile?.whatsappAdmin || "6281200000000").replace(/[^0-9]/g, "");

  const menuUtama = [
    { href: "/berita", label: "Berita", icon: Newspaper, primary: true, badge: `${totalArticles}` },
    { href: "/antar-karta", label: "ANTAR KARTA", icon: Truck, primary: false, badge: "NEW" },
    { href: "/pengaduan", label: "Pengaduan", icon: Megaphone, primary: false, badge: totalComplaints > 0 ? `${totalComplaints}` : null },
    { href: "/unit-desa", label: "9 Unit Desa", icon: MapPin, primary: false, badge: null },
    { href: "/struktur", label: "Struktur", icon: Users, primary: false, badge: null },
    { href: "/agenda", label: "Agenda", icon: Calendar, primary: false, badge: null },
    { href: "/galeri", label: "Galeri", icon: Images, primary: false, badge: null },
    { href: "/tentang", label: "Tentang Kami", icon: Building2, primary: false, badge: null },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F6FC]">
      <VisitorTracker />
      <Navbar logoUrl={profile?.logoUrl} />

      <main className="flex-1">
        {/* HERO BANNER MATCHING IMAGE 1 DESIGN */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#062C7A] via-[#0F49BD] to-[#1D6CE8] text-white rounded-b-[36px] sm:rounded-b-[48px] pt-6 sm:pt-9 pb-10 sm:pb-14 px-4 sm:px-6 shadow-lg">
          {/* Subtle decorative silhouette & glow */}
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-sky-400/20 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-72 h-72 opacity-15 pointer-events-none">
            <svg viewBox="0 0 300 220" fill="none" className="w-full h-full">
              <circle cx="110" cy="70" r="18" fill="#FFFFFF" />
              <path d="M84 140 C84 106 96 92 110 92 C124 92 136 106 136 140 Z" fill="#FFFFFF" />
              <circle cx="170" cy="58" r="20" fill="#FFFFFF" />
              <path d="M140 140 C140 100 154 84 170 84 C186 84 200 100 200 140 Z" fill="#FFFFFF" />
              <circle cx="228" cy="76" r="16" fill="#FFFFFF" />
              <path d="M204 140 C204 110 215 98 228 98 C241 98 252 110 252 140 Z" fill="#FFFFFF" />
            </svg>
          </div>

          <div className="max-w-5xl mx-auto space-y-6 relative z-10">
            {/* Top Brand Strip */}
            <div className="flex items-center gap-4">
              <img
                src={profile?.logoUrl || "/images/logo-karta.png"}
                alt="Logo Karang Taruna Kecamatan Cikancung"
                className="w-12 h-12 sm:w-14 sm:h-14 object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)] shrink-0"
              />
              <div className="w-0.5 h-11 bg-white/50 shrink-0" />
              <div className="min-w-0">
                <h1 className="text-base sm:text-2xl font-extrabold tracking-tight leading-tight text-white">
                  {profile?.heroTitle || "Karang Taruna Kecamatan Cikancung"}
                </h1>
                <p className="text-[11px] sm:text-xs text-blue-100 font-semibold italic mt-0.5">
                  &ldquo;{profile?.tagline || "KARANG TARUNA HADIR, PEMUDA BERGERAK, MASYARAKAT BERDAYA."}&rdquo;
                </p>
              </div>
            </div>

            {/* Inner White Rounded Hero Card (Sambutan Ketua) */}
            <div className="bg-white rounded-[28px] shadow-[0_22px_55px_rgba(4,18,56,0.35)] overflow-hidden text-slate-900">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                {/* Left: Portrait Photo + Curved Dark Blue & Gold Banner */}
                <div className="lg:col-span-5 relative bg-gradient-to-b from-[#EFF6FF] via-[#E0EDFF] to-[#C7DFFE] flex flex-col justify-end items-center pt-6 overflow-hidden min-h-[290px] sm:min-h-[340px]">
                  <img
                    src={profile?.chairpersonPhoto || "/images/ketua-ridwan.png"}
                    alt={profile?.chairpersonName || "Ridwan Nur Rohman"}
                    className="w-60 sm:w-68 lg:w-72 max-h-[320px] object-contain object-bottom relative z-10 drop-shadow-[0_10px_20px_rgba(7,43,115,0.22)]"
                  />

                  {/* Bottom Curved Navy + Gold Ribbon */}
                  <div className="relative z-20 w-full bg-gradient-to-r from-[#062B75] via-[#0B3C9E] to-[#1454C4] text-white px-5 py-3.5 border-t-4 border-amber-400 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-xs font-bold leading-snug">
                      Pemuda Bergerak
                      <span className="block text-blue-100 font-medium">
                        untuk Cikancung Lebih Baik
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Sambutan Ketua Content */}
                <div className="lg:col-span-7 p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-5 bg-white">
                  <div className="space-y-4">
                    <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0D6EFD] text-white text-[11px] font-extrabold uppercase tracking-wider shadow-xs">
                      <User className="w-3.5 h-3.5" />
                      SAMBUTAN KETUA
                    </span>

                    <div className="space-y-1.5">
                      <h2 className="text-2xl sm:text-3xl font-extrabold italic text-[#072B73] dark:text-white leading-tight">
                        Membangun Pemuda,
                        <br />
                        Menguatkan Kebersamaan.
                      </h2>
                      <svg
                        viewBox="0 0 220 12"
                        fill="none"
                        className="w-44 h-2.5 text-[#0D6EFD]"
                      >
                        <path
                          d="M2 9 C60 2 150 2 218 7"
                          stroke="currentColor"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                      {profile?.chairpersonWelcome}
                    </p>
                  </div>

                  <div className="space-y-4 pt-1">
                    <div className="border-l-4 border-[#0D6EFD] pl-3.5 space-y-0.5">
                      <div className="text-xs sm:text-sm font-extrabold text-[#072B73] dark:text-white">
                        {profile?.chairpersonName || "Ridwan Nur Rohman"}
                      </div>
                      <div className="text-[11px] font-bold text-slate-500">
                        {profile?.chairpersonTitle || "Ketua Karang Taruna Kec. Cikancung"}
                      </div>
                      <div className="text-[11px] italic text-slate-500">
                        {profile?.subTagline || "Dari Pemuda, Oleh Pemuda, Untuk Masyarakat."}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <Link
                        href="/tentang"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0D6EFD] to-[#1D4ED8] hover:from-blue-500 hover:to-[#0D6EFD] text-white font-extrabold text-xs shadow-md transition-all"
                      >
                        Baca Selengkapnya
                        <span className="w-5 h-5 rounded-full bg-white text-[#0D6EFD] flex items-center justify-center">
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </Link>
                      <Link
                        href="/berita"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-blue-50 hover:bg-blue-100 text-[#072B73] dark:text-blue-200 font-bold text-xs transition-colors"
                      >
                        Jelajahi Kegiatan
                      </Link>
                      <Link
                        href="/pengaduan"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-slate-200 hover:border-blue-400 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors"
                      >
                        Pengaduan
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Strip with Dots & Slanted Accent */}
              <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0D6EFD]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-200" />
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-200" />
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-3.5 bg-[#0D6EFD] -skew-x-18 rounded-xs" />
                  <span className="w-1.5 h-3.5 bg-[#0D6EFD] -skew-x-18 rounded-xs" />
                  <span className="w-1.5 h-3.5 bg-[#0D6EFD] -skew-x-18 rounded-xs" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
          {/* MENU UTAMA (4-COL / 8-COL APP TILES) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-extrabold text-[#0A1931] dark:text-white">
                Menu Utama
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                Dari Pemuda, Oleh Pemuda, Untuk Masyarakat
              </span>
            </div>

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
                      <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                      {item.badge && (
                        <span
                          className={`absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold shadow-xs ${
                            item.badge === "NEW"
                              ? "bg-emerald-500 text-white"
                              : "bg-rose-500 text-white"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] sm:text-xs font-bold text-[#0A1931] dark:text-slate-200 leading-tight">
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* PROGRAM UNGGULAN (DARK NAVY & BLUE GRADIENT CARDS LIKE REFERENCE) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-extrabold text-[#0A1931] dark:text-white">
                Program &amp; Layanan Unggulan
              </h2>
              <Link href="/antar-karta" className="text-xs font-bold text-[#2563EB] hover:underline">
                Lihat Semua
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  title: "ANTAR KARTA",
                  sub: "Dekat, Cepat, Bersahabat",
                  href: "/antar-karta",
                  dark: true,
                },
                {
                  title: "Pengaduan Warga",
                  sub: `${totalComplaints} Laporan Terdata`,
                  href: "/pengaduan",
                  dark: false,
                },
                {
                  title: "9 Unit Desa",
                  sub: "Publikasi Terintegrasi",
                  href: "/unit-desa",
                  dark: true,
                },
                {
                  title: "Struktur PAW",
                  sub: "Masa Bakti 2025–2030",
                  href: "/struktur",
                  dark: false,
                },
              ].map((card) => (
                <Link
                  key={card.title}
                  href={card.href}
                  className={`rounded-2xl p-5 text-white shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between min-h-[116px] ${
                    card.dark
                      ? "bg-gradient-to-br from-[#07142B] to-[#0F2A54]"
                      : "bg-gradient-to-br from-[#1D4ED8] to-[#2563EB]"
                  }`}
                >
                  <div>
                    <h3 className="text-base font-extrabold">{card.title}</h3>
                    <p className="text-xs text-blue-100/90 mt-0.5">*{card.sub}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[11px] font-bold text-blue-200">
                    <span>Buka Layanan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* PUBLIKASI TERKINI (BERITA KECAMATAN & JARINGAN 9 UNIT DESA) */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-[#0A1931] dark:text-white">
                Berita &amp; Publikasi Terkini (Kecamatan &amp; 9 Desa)
              </h2>
              <Link href="/berita" className="text-xs font-bold text-[#2563EB] hover:underline">
                Lihat Semua
              </Link>
            </div>

            {/* Jaringan 9 Unit Desa terpadu dalam Publikasi Terkini */}
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/berita"
                className="px-3 py-1.5 rounded-full bg-[#0A1931] text-white text-xs font-bold"
              >
                Semua Publikasi
              </Link>
              {units.map((u) => (
                <Link
                  key={u.id}
                  href={`/unit-desa/${u.slug}`}
                  className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-blue-500 text-slate-700 hover:text-[#1D4ED8] text-xs font-semibold transition-colors"
                >
                  {u.village.name} ({u._count.articles})
                </Link>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {latestArticles.map((article) => (
                <Link
                  key={article.id}
                  href={`/berita/${article.slug}`}
                  className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
                >
                  <img
                    src={article.coverImageUrl || "/images/demo-activity-1.svg"}
                    alt={article.title}
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-bold text-[#2563EB] mb-1">
                        {article.category.name}
                        {article.villageUnit ? ` • ${article.villageUnit.name}` : " • Kecamatan"}
                      </div>
                      <h3 className="font-bold text-[#0A1931] dark:text-white text-sm line-clamp-2 group-hover:text-[#2563EB]">
                        {article.title}
                      </h3>
                    </div>
                    <div className="mt-3 text-[11px] text-slate-400">
                      {new Date(article.publishedAt || article.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* STATISTIK ORGANISASI + PROFIL SINGKAT */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                Statistik Organisasi
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Unit Desa", value: units.length },
                  { label: "Pengurus Aktif", value: totalMembers },
                  { label: "Publikasi", value: totalArticles },
                  { label: "Order ANTAR KARTA", value: totalOrders },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl bg-[#F1F6FC] p-3.5 text-center">
                    <div className="text-2xl font-extrabold text-[#0A1931] dark:text-white">{s.value}</div>
                    <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500">
                Aspirasi Masyarakat: <strong>{resolvedComplaints}</strong> selesai dari <strong>{totalComplaints}</strong> laporan masuk.
              </p>
            </div>

            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                  Profil Singkat Organisasi
                </span>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {profile?.shortProfile}
                </p>
              </div>
              <Link
                href="/tentang"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2563EB] hover:underline"
              >
                Baca Visi, Misi &amp; Program Kerja <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>

          {/* STRUKTUR ORGANISASI RINGKAS + GALERI & AGENDA */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#0A1931] dark:text-white">
                  Pengurus Inti
                </h2>
                <Link href="/struktur" className="text-xs font-bold text-[#2563EB] hover:underline">
                  Lihat Semua
                </Link>
              </div>
              <div className="space-y-2.5">
                {topMembers.map((m) => (
                  <Link
                    key={m.id}
                    href="/struktur"
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F1F6FC] hover:bg-blue-100/70 transition-colors"
                  >
                    <img
                      src={m.photoUrl || "/images/avatar-placeholder.svg"}
                      alt={m.fullName}
                      className="w-10 h-10 rounded-full object-cover border border-white shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#0A1931] dark:text-white truncate">
                        {m.fullName}
                      </div>
                      <div className="text-[11px] font-semibold text-[#2563EB]">
                        {m.position.name}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#0A1931] dark:text-white">
                  Galeri Dokumentasi
                </h2>
                <Link href="/galeri" className="text-xs font-bold text-[#2563EB] hover:underline">
                  Lihat Semua
                </Link>
              </div>
              <div className="space-y-3">
                {galleries.map((g) => (
                  <Link
                    key={g.id}
                    href="/galeri"
                    className="flex items-center gap-3 p-2 rounded-xl bg-[#F1F6FC] hover:bg-blue-100/70 transition-colors"
                  >
                    <img
                      src={g.coverUrl || "/images/demo-activity-2.svg"}
                      alt={g.title}
                      className="w-14 h-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-[#0A1931] dark:text-white line-clamp-1">
                        {g.title}
                      </h3>
                      <p className="text-[11px] text-slate-500">{g.items.length} Dokumentasi</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#0A1931] dark:text-white">
                  Agenda Kegiatan
                </h2>
                <Link href="/agenda" className="text-xs font-bold text-[#2563EB] hover:underline">
                  Kalender
                </Link>
              </div>
              <div className="space-y-2.5">
                {events.map((ev) => (
                  <Link
                    key={ev.id}
                    href="/agenda"
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F1F6FC] hover:bg-blue-100/70 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#0A1931] text-white flex flex-col items-center justify-center shrink-0">
                      <span className="text-[9px] uppercase">
                        {new Date(ev.eventDate).toLocaleDateString("id-ID", { month: "short" })}
                      </span>
                      <span className="text-xs font-extrabold leading-none">
                        {new Date(ev.eventDate).getDate()}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-[#0A1931] dark:text-white line-clamp-1">
                        {ev.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 truncate">{ev.location}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* KONTAK RINGKAS */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-extrabold text-[#0A1931] dark:text-white">
                Sekretariat Karang Taruna Kecamatan Cikancung
              </h2>
              <p className="text-xs text-slate-500">{profile?.address}</p>
              <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-1">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-[#2563EB]" /> {profile?.email}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-[#2563EB]" /> {profile?.phone}
                </span>
              </div>
            </div>
            <a
              href={`https://wa.me/${waAdmin}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0A1931] hover:bg-[#2563EB] text-white font-bold text-xs transition-colors shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Admin
            </a>
          </section>
        </div>
      </main>

      <Footer profile={profile} />
      <FloatingWhatsApp phone={profile?.whatsappAdmin} />
    </div>
  );
}
