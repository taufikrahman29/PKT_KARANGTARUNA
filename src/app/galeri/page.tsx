import React from "react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { GalleryClient } from "@/components/GalleryClient";

export const dynamic = "force-dynamic";

export default async function GaleriPage() {
  const [profile, albums, units] = await Promise.all([
    prisma.organizationProfile.findUnique({ where: { id: "main" } }),
    prisma.gallery.findMany({
      where: { status: "APPROVED" },
      include: {
        villageUnit: { select: { id: true, name: true, slug: true } },
        items: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: [{ eventDate: "desc" }, { createdAt: "desc" }],
    }),
    prisma.villageUnit.findMany({
      select: { id: true, name: true, slug: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const serializedAlbums = albums.map((a) => ({
    ...a,
    eventDate: a.eventDate ? a.eventDate.toISOString() : null,
  }));

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar logoUrl={profile?.logoUrl} />
      <main className="flex-1">
        <section className="bg-[#0B2545] text-white py-12 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-300">
              Dokumentasi Kegiatan
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
              Galeri &amp; Dokumentasi Karang Taruna
            </h1>
            <p className="text-sm text-blue-100/90 mt-2 max-w-2xl">
              Kumpulan foto dan video kegiatan Karang Taruna tingkat Kecamatan Cikancung dan sembilan unit desa. Klik album untuk membuka lightbox.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <GalleryClient albums={serializedAlbums} units={units} />
        </section>
      </main>
      <Footer profile={profile} />
      <FloatingWhatsApp phone={profile?.whatsappAdmin} />
    </div>
  );
}

