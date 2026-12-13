import React from "react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { StrukturOrganisasiView } from "@/components/StrukturOrganisasiView";

export const dynamic = "force-dynamic";

export default async function StrukturPage() {
  const [profile, members, departments, legal] = await Promise.all([
    prisma.organizationProfile.findUnique({ where: { id: "main" } }),
    prisma.organizationMember.findMany({
      where: { villageUnitId: null, isActive: true },
      include: { position: true, department: true },
      orderBy: [{ position: { tierLevel: "asc" } }, { position: { sortOrder: "asc" } }, { hierarchyOrder: "asc" }],
    }),
    prisma.organizationDepartment.findMany({
      orderBy: { sortOrder: "asc" },
    }),
    prisma.legalDocument.findUnique({
      where: { id: "sk-paw-2026" },
    }),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar logoUrl={profile?.logoUrl} />
      <main className="flex-1">
        {/* Official Karang Taruna Crimson-Dark Header */}
        <section className="bg-gradient-to-br from-[#0F172A] via-[#450A0A] to-[#991B1B] text-white py-14 pb-20 px-4 sm:px-6 no-print">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center gap-6">
            <img
              src={profile?.logoUrl || "/images/logo-karta.png"}
              alt="Logo Resmi Karang Taruna Kecamatan Cikancung"
              className="w-20 h-20 rounded-2xl bg-white p-1.5 object-contain shadow-xl shrink-0"
            />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-red-200">
                <span>SK Nomor: {legal?.skNumber || "01.016/KEP/PKT-KEC-CKC/X/2026"}</span>
                <span>•</span>
                <span>{legal?.statusLabel || "Pergantian Antar Waktu (PAW)"}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                STRUKTUR ORGANISASI
                <span className="block text-red-200 text-xl sm:text-3xl mt-0.5">
                  KARANG TARUNA KECAMATAN CIKANCUNG
                </span>
              </h1>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="px-3 py-1 rounded-full bg-white text-[#991B1B] text-xs font-extrabold">
                  MASA BAKTI {legal?.period || "2025–2030"}
                </span>
                <span className="text-sm font-semibold text-red-100 italic">
                  &ldquo;Berorganisasi, Bersinergi, dan Berkarya untuk Masyarakat.&rdquo;
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
          <StrukturOrganisasiView
            members={members}
            departments={departments}
            legal={legal}
          />
        </section>
      </main>
      <Footer profile={profile} />
      <FloatingWhatsApp phone={profile?.whatsappAdmin} />
    </div>
  );
}
