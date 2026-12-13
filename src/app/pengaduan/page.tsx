import React from "react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { PengaduanHero } from "@/components/PengaduanHero";
import { PengaduanClient } from "@/components/PengaduanClient";

export const dynamic = "force-dynamic";

export default async function PengaduanPage() {
  const [profile, villages, total, waiting, inProgress, resolved] = await Promise.all([
    prisma.organizationProfile.findUnique({ where: { id: "main" } }),
    prisma.village.findMany({ orderBy: { name: "asc" } }),
    prisma.complaint.count({ where: { isArchived: false } }),
    prisma.complaint.count({ where: { isArchived: false, status: "MENUNGGU_VERIFIKASI" } }),
    prisma.complaint.count({
      where: {
        isArchived: false,
        status: { in: ["DITERIMA", "SEDANG_DITINDAKLANJUTI", "DALAM_KOORDINASI"] },
      },
    }),
    prisma.complaint.count({ where: { isArchived: false, status: "SELESAI" } }),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar logoUrl={profile?.logoUrl} />
      <main className="flex-1">
        <PengaduanHero />

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <PengaduanClient
            villages={villages}
            initialStats={{ total, waiting, inProgress, resolved }}
          />
        </section>
      </main>
      <Footer profile={profile} />
      <FloatingWhatsApp phone={profile?.whatsappAdmin} />
    </div>
  );
}
