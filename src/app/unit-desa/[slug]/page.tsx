import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Phone, Mail, Award, Briefcase, Calendar, Newspaper, Images, ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { OrgChartSection } from "@/components/OrgChartSection";

export const dynamic = "force-dynamic";

export default async function UnitDesaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [profile, unit] = await Promise.all([
    prisma.organizationProfile.findUnique({ where: { id: "main" } }),
    prisma.villageUnit.findUnique({
      where: { slug },
      include: {
        village: true,
        members: {
          where: { isActive: true },
          include: { position: true, department: true },
          orderBy: [{ position: { tierLevel: "asc" } }, { hierarchyOrder: "asc" }],
        },
        articles: {
          where: { status: "APPROVED" },
          include: { category: true },
          orderBy: { publishedAt: "desc" },
        },
        galleries: {
          where: { status: "APPROVED" },
          include: { items: true },
          orderBy: { createdAt: "desc" },
        },
        events: {
          where: { status: "APPROVED" },
          orderBy: { eventDate: "asc" },
        },
      },
    }),
  ]);

  if (!unit) notFound();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar logoUrl={profile?.logoUrl} />
      <main className="flex-1">
        <section className="bg-gradient-to-r from-[#0B2545] to-[#1E3A8A] text-white py-12 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">
            <Link
              href="/unit-desa"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-200 hover:text-white mb-4"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke 9 Unit Desa
            </Link>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <img
                src={unit.logoUrl || "/images/logo-karta.png"}
                alt={unit.name}
                className="w-20 h-20 rounded-2xl bg-white p-1.5 object-contain shadow-lg"
              />
              <div>
                <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-blue-300">
                  <MapPin className="w-3.5 h-3.5" /> {unit.village.name}, Kec. Cikancung
                </span>
                <h1 className="text-2xl sm:text-4xl font-extrabold mt-1">{unit.name}</h1>
                <div className="flex flex-wrap gap-4 text-xs text-blue-100 mt-2">
                  {unit.chairperson && <span>Ketua Unit: {unit.chairperson}</span>}
                  {unit.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" /> {unit.phone}
                    </span>
                  )}
                  {unit.email && (
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" /> {unit.email}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
          {/* Profil, Program Kerja, Prestasi */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-base font-extrabold text-[#0B2545] mb-3">Profil Karang Taruna Unit</h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {unit.profileText || "Belum ada deskripsi profil."}
              </p>
              {unit.address && (
                <p className="text-xs text-slate-500 mt-4 pt-3 border-t border-slate-100">
                  Alamat Sekretariat: {unit.address}
                </p>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-base font-extrabold text-[#0B2545] mb-3 flex items-center gap-2">
                <Briefcase className="w-4 h-4" /> Program Kerja Unit
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {unit.workPrograms || "Belum ada daftar program kerja."}
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-base font-extrabold text-[#0B2545] mb-3 flex items-center gap-2">
                <Award className="w-4 h-4" /> Prestasi &amp; Penghargaan
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {unit.achievements || "Belum ada catatan prestasi."}
              </p>
            </div>
          </div>

          {/* Struktur Pengurus Unit */}
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">Struktur Pengurus {unit.name}</h2>
            <OrgChartSection members={unit.members} title={`Struktur Pengurus ${unit.name}`} compact />
          </section>

          {/* Berita Kegiatan Unit */}
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-[#0B2545]" /> Berita Kegiatan Unit ({unit.articles.length})
            </h2>
            {unit.articles.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
                Belum ada berita yang disetujui untuk unit desa ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {unit.articles.map((a) => (
                  <Link
                    key={a.id}
                    href={`/berita/${a.slug}`}
                    className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all"
                  >
                    <img
                      src={a.coverImageUrl || "/images/demo-activity-2.svg"}
                      alt={a.title}
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-5">
                      <span className="text-[11px] font-bold text-blue-700">{a.category.name}</span>
                      <h3 className="font-bold text-slate-900 text-sm mt-1 line-clamp-2">{a.title}</h3>
                      <p className="text-xs text-slate-600 mt-2 line-clamp-2">{a.excerpt}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Galeri & Agenda Unit */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <section className="space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <Images className="w-5 h-5 text-[#0B2545]" /> Galeri Unit ({unit.galleries.length})
              </h2>
              {unit.galleries.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
                  Belum ada dokumentasi galeri unit ini.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {unit.galleries.map((g) => (
                    <Link
                      key={g.id}
                      href="/galeri"
                      className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"
                    >
                      <img
                        src={g.coverUrl || "/images/demo-activity-1.svg"}
                        alt={g.title}
                        className="w-full h-36 object-cover"
                      />
                      <div className="p-3">
                        <h3 className="text-xs font-bold text-slate-900 line-clamp-1">{g.title}</h3>
                        <p className="text-[11px] text-slate-500">{g.items.length} Item</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#0B2545]" /> Agenda Unit ({unit.events.length})
              </h2>
              {unit.events.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
                  Belum ada agenda mendatang untuk unit ini.
                </div>
              ) : (
                <div className="space-y-3">
                  {unit.events.map((ev) => (
                    <div key={ev.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                      <h3 className="font-bold text-slate-900 text-sm">{ev.title}</h3>
                      <p className="text-xs text-blue-700 font-semibold mt-1">
                        {new Date(ev.eventDate).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}{" "}
                        • {ev.timeRange || ""}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">{ev.location}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
      <Footer profile={profile} />
      <FloatingWhatsApp phone={profile?.whatsappAdmin} />
    </div>
  );
}

