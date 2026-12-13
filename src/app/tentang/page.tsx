import React from "react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { TentangTabs } from "@/components/TentangTabs";

export const dynamic = "force-dynamic";

export default async function TentangPage() {
  const profile = await prisma.organizationProfile.findUnique({ where: { id: "main" } });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar logoUrl={profile?.logoUrl} />
      <main className="flex-1">
        <section className="bg-[#0B2545] text-white py-12 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-300">
              Profil Organisasi Resmi
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
              Tentang Karang Taruna Kecamatan Cikancung
            </h1>
            <p className="text-sm sm:text-base text-blue-100/90 mt-2 max-w-2xl">
              {profile?.tagline} — {profile?.subTagline}
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          {profile && <TentangTabs profile={profile} />}
        </section>
      </main>
      <Footer profile={profile} />
      <FloatingWhatsApp phone={profile?.whatsappAdmin} />
    </div>
  );
}

