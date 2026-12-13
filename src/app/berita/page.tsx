import React from "react";
import Link from "next/link";
import { Search, Calendar, Eye, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";

export const dynamic = "force-dynamic";

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string; desa?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const kategori = params.kategori || "";
  const desa = params.desa || "";

  const [profile, categories, units, articles] = await Promise.all([
    prisma.organizationProfile.findUnique({ where: { id: "main" } }),
    prisma.articleCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.villageUnit.findMany({ orderBy: { name: "asc" } }),
    prisma.article.findMany({
      where: {
        status: "APPROVED",
        ...(kategori ? { category: { slug: kategori } } : {}),
        ...(desa ? { villageUnit: { slug: desa } } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q } },
                { excerpt: { contains: q } },
                { content: { contains: q } },
              ],
            }
          : {}),
      },
      include: {
        category: true,
        villageUnit: { select: { name: true, slug: true } },
        author: { select: { fullName: true } },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar logoUrl={profile?.logoUrl} />
      <main className="flex-1">
        <section className="bg-[#0B2545] text-white py-12 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-300">
              Publikasi Terpusat
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
              Berita &amp; Informasi Karang Taruna
            </h1>
            <p className="text-sm text-blue-100/90 mt-2 max-w-2xl">
              Kabar kegiatan Kecamatan Cikancung dan publikasi resmi dari 9 Karang Taruna Unit Desa yang telah disetujui.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
          {/* Search & Filters */}
          <form method="GET" className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                name="q"
                defaultValue={q}
                placeholder="Cari berita..."
                className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <select
              name="kategori"
              defaultValue={kategori}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="">Semua Kategori (9)</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              name="desa"
              defaultValue={desa}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="">Kecamatan &amp; Semua Desa</option>
              {units.map((u) => (
                <option key={u.id} value={u.slug}>
                  {u.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-xl bg-[#0B2545] hover:bg-blue-800 text-white font-bold text-sm px-4 py-2 cursor-pointer"
            >
              Terapkan Filter
            </button>
          </form>

          {articles.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
              Tidak ada berita yang ditemukan untuk kata kunci atau filter tersebut.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((a) => (
                <Link
                  key={a.id}
                  href={`/berita/${a.slug}`}
                  className="group bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col"
                >
                  <div className="relative h-48 overflow-hidden bg-blue-950">
                    <img
                      src={a.coverImageUrl || "/images/demo-activity-1.svg"}
                      alt={a.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#0B2545] text-[11px] font-bold">
                      {a.category.name}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(a.publishedAt || a.createdAt).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                        {a.villageUnit && (
                          <span className="font-semibold text-blue-700">• {a.villageUnit.name}</span>
                        )}
                      </div>
                      <h2 className="font-bold text-slate-900 text-base line-clamp-2 group-hover:text-[#0B2545]">
                        {a.title}
                      </h2>
                      <p className="text-xs text-slate-600 mt-2 line-clamp-2">{a.excerpt}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" /> {a.viewCount} dibaca
                      </span>
                      <span className="font-bold text-[#0B2545] inline-flex items-center gap-1">
                        Baca <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer profile={profile} />
      <FloatingWhatsApp phone={profile?.whatsappAdmin} />
    </div>
  );
}

