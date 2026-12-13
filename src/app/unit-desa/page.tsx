import React from "react";
import Link from "next/link";
import { MapPin, ArrowRight, Newspaper, Users, Calendar } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";

export const dynamic = "force-dynamic";

export default async function UnitDesaIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; desa?: string; kategori?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const desa = params.desa || "";
  const kategori = params.kategori || "";

  const [profile, units, categories, unitArticles] = await Promise.all([
    prisma.organizationProfile.findUnique({ where: { id: "main" } }),
    prisma.villageUnit.findMany({
      include: {
        village: true,
        _count: {
          select: {
            articles: { where: { status: "APPROVED" } },
            members: { where: { isActive: true } },
            events: { where: { status: "APPROVED" } },
          },
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.articleCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.article.findMany({
      where: {
        status: "APPROVED",
        villageUnitId: { not: null },
        ...(desa ? { villageUnit: { slug: desa } } : {}),
        ...(kategori ? { category: { slug: kategori } } : {}),
        ...(q
          ? {
              OR: [{ title: { contains: q } }, { excerpt: { contains: q } }],
            }
          : {}),
      },
      include: {
        category: true,
        villageUnit: { select: { name: true, slug: true } },
      },
      orderBy: { publishedAt: "desc" },
      take: 12,
    }),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar logoUrl={profile?.logoUrl} />
      <main className="flex-1">
        <section className="bg-[#0B2545] text-white py-12 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-300">
              9 Desa Kecamatan Cikancung
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
              PORTAL KARANG TARUNA UNIT DESA
            </h1>
            <p className="text-sm text-blue-100/90 mt-2 max-w-2xl">
              Pusat informasi, profil, struktur pengurus, galeri, agenda, dan publikasi kegiatan mandiri dari sembilan Karang Taruna Unit Desa se-Kecamatan Cikancung.
            </p>
          </div>
        </section>

        {/* 9 Unit Desa Cards */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 mb-5">
              Daftar Sembilan Karang Taruna Unit Desa
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {units.map((u) => (
                <Link
                  key={u.id}
                  href={`/unit-desa/${u.slug}`}
                  className="group bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-blue-500 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3.5 mb-4">
                      <img
                        src={u.logoUrl || "/images/logo-karta.png"}
                        alt={u.name}
                        className="w-14 h-14 rounded-2xl border border-blue-100 bg-white p-1 object-contain shrink-0"
                      />
                      <div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 uppercase">
                          <MapPin className="w-3 h-3" /> {u.village.name}
                        </span>
                        <h3 className="text-base font-extrabold text-slate-900 group-hover:text-[#0B2545]">
                          {u.name}
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {u.profileText}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Newspaper className="w-3.5 h-3.5 text-blue-700" /> {u._count.articles}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-blue-700" /> {u._count.members}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-blue-700" /> {u._count.events}
                      </span>
                    </div>
                    <span className="font-bold text-[#0B2545] inline-flex items-center gap-1">
                      Buka Portal <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Search & Filter Publikasi Unit Desa */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
              <h2 className="text-lg font-extrabold text-slate-900 mb-4">
                Pencarian &amp; Filter Publikasi Kegiatan Unit Desa
              </h2>
              <form method="GET" className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  name="q"
                  defaultValue={q}
                  placeholder="Cari judul kegiatan..."
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <select
                  name="desa"
                  defaultValue={desa}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
                >
                  <option value="">Semua Desa (9 Unit)</option>
                  {units.map((u) => (
                    <option key={u.id} value={u.slug}>
                      {u.name}
                    </option>
                  ))}
                </select>
                <select
                  name="kategori"
                  defaultValue={kategori}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
                >
                  <option value="">Semua Kategori</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="rounded-xl bg-[#0B2545] hover:bg-blue-800 text-white font-bold text-sm px-4 py-2.5 cursor-pointer"
                >
                  Filter Publikasi
                </button>
              </form>
            </div>

            {unitArticles.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                Belum ada publikasi kegiatan unit desa yang sesuai dengan filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {unitArticles.map((a) => (
                  <Link
                    key={a.id}
                    href={`/berita/${a.slug}`}
                    className="group bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                  >
                    <img
                      src={a.coverImageUrl || "/images/demo-activity-2.svg"}
                      alt={a.title}
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="text-[11px] font-bold text-blue-700 mb-1">
                          {a.villageUnit?.name} • {a.category.name}
                        </div>
                        <h3 className="font-bold text-slate-900 text-sm line-clamp-2 group-hover:text-[#0B2545]">
                          {a.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-2 line-clamp-2">{a.excerpt}</p>
                      </div>
                      <span className="mt-4 text-xs font-bold text-[#0B2545]">Baca selengkapnya →</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer profile={profile} />
      <FloatingWhatsApp phone={profile?.whatsappAdmin} />
    </div>
  );
}

