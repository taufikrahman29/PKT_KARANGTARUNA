import React from "react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { AntarKartaHero } from "@/components/AntarKartaHero";
import { AntarKartaClient } from "@/components/AntarKartaClient";

export const dynamic = "force-dynamic";

export default async function AntarKartaPage() {
  const profile = await prisma.organizationProfile.findUnique({ where: { id: "main" } });

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FC]">
      <Navbar logoUrl={profile?.logoUrl} />
      <main className="flex-1">
        <AntarKartaHero />

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <AntarKartaClient
            tariffConfig={{
              baseRatePer3Km: profile?.antarBaseRatePer3Km ?? 10000,
              freeWeightKg: profile?.antarFreeWeightKg ?? 10,
              extraPerKg: profile?.antarExtraPerKg ?? 2000,
            }}
            whatsappAntarKarta={profile?.whatsappAntarKarta || "6281200000000"}
            poskoInfo={
              profile?.antarPoskoInfo ||
              "Posko Layanan ANTAR KARTA berada di Sekretariat Karang Taruna Kecamatan Cikancung. Masyarakat dapat memesan melalui website, WhatsApp admin, atau datang langsung ke posko."
            }
          />
        </section>
      </main>
      <Footer profile={profile} />
      <FloatingWhatsApp phone={profile?.whatsappAntarKarta || profile?.whatsappAdmin} />
    </div>
  );
}
