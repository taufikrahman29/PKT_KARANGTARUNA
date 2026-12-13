import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, User, MapPin, ArrowLeft, Eye } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { ShareButtons } from "@/components/ShareButtons";

export const dynamic = "force-dynamic";

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [profile, article] = await Promise.all([
    prisma.organizationProfile.findUnique({ where: { id: "main" } }),
    prisma.article.findFirst({
      where: { OR: [{ slug }, { id: slug }], status: "APPROVED" },
      include: {
        category: true,
        villageUnit: { select: { name: true, slug: true } },
        author: { select: { fullName: true } },
      },
    }),
  ]);

  if (!article) notFound();

  await prisma.article.update({
    where: { id: article.id },
    data: { viewCount: { increment: 1 } },
  });

  const related = await prisma.article.findMany({
    where: {
      status: "APPROVED",
      id: { not: article.id },
      categoryId: article.categoryId,
    },
    include: { category: true },
    orderBy: { publishedAt: "desc" },
    take: 3,
  });

  let galleryImages: string[] = [];
  if (article.galleryJson) {
    try {
      galleryImages = JSON.parse(article.galleryJson);
    } catch {
      galleryImages = [];
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar logoUrl={profile?.logoUrl} />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-10 space-y-10">
        <Link
          href="/berita"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2545] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Berita &amp; Informasi
        </Link>

        <article className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <img
            src={article.coverImageUrl || "/images/demo-activity-1.svg"}
            alt={article.title}
            className="w-full max-h-[420px] object-cover"
          />
          <div className="p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-blue-100 text-[#0B2545] text-xs font-bold">
                {article.category.name}
              </span>
              {article.villageUnit && (
                <Link
                  href={`/unit-desa/${article.villageUnit.slug}`}
                  className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold hover:bg-blue-50"
                >
                  {article.villageUnit.name}
                </Link>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              {article.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pb-6 border-b border-slate-100">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-700" />
                {new Date(article.publishedAt || article.createdAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              <span className="flex items-center gap-1.5">
                <User className="w-4 h-4 text-blue-700" />
                {article.uploaderName || article.author.fullName}
              </span>
              {article.location && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-blue-700" />
                  {article.location}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-blue-700" />
                {article.viewCount + 1} kali dibaca
              </span>
            </div>

            <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed whitespace-pre-line">
              {article.content}
            </div>

            {article.videoUrl && (
              <div className="pt-4">
                <h3 className="text-sm font-bold text-slate-900 mb-2">Dokumentasi Video</h3>
                <video src={article.videoUrl} controls className="w-full rounded-2xl max-h-96 bg-black" />
              </div>
            )}

            {galleryImages.length > 0 && (
              <div className="pt-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Galeri Kegiatan</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {galleryImages.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt={`Dokumentasi ${i + 1}`}
                      className="w-full h-36 object-cover rounded-2xl border border-slate-200"
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="pt-6 border-t border-slate-100">
              <ShareButtons title={article.title} />
            </div>
          </div>
        </article>

        {/* Berita Terkait */}
        {related.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">Berita Terkait</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/berita/${r.slug}`}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all"
                >
                  <img
                    src={r.coverImageUrl || "/images/demo-activity-1.svg"}
                    alt={r.title}
                    className="w-full h-36 object-cover"
                  />
                  <div className="p-4">
                    <span className="text-[11px] font-bold text-blue-700">{r.category.name}</span>
                    <h3 className="font-bold text-slate-900 text-sm mt-1 line-clamp-2">{r.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer profile={profile} />
      <FloatingWhatsApp phone={profile?.whatsappAdmin} />
    </div>
  );
}

