import React from "react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { AgendaClient } from "@/components/AgendaClient";

export const dynamic = "force-dynamic";

export default async function AgendaPage() {
  const [profile, events] = await Promise.all([
    prisma.organizationProfile.findUnique({ where: { id: "main" } }),
    prisma.event.findMany({
      where: { status: "APPROVED" },
      include: { villageUnit: { select: { name: true, slug: true } } },
      orderBy: { eventDate: "asc" },
    }),
  ]);

  const serialized = events.map((e) => ({
    ...e,
    eventDate: e.eventDate.toISOString(),
  }));

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar logoUrl={profile?.logoUrl} />
      <main className="flex-1">
        <section className="bg-[#0B2545] text-white py-12 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-300">
              Kalender Kegiatan
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
              Agenda Kegiatan Karang Taruna
            </h1>
            <p className="text-sm text-blue-100/90 mt-2 max-w-2xl">
              Jadwal kegiatan tingkat Kecamatan Cikancung dan sembilan Karang Taruna Unit Desa.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <AgendaClient events={serialized} />
        </section>
      </main>
      <Footer profile={profile} />
      <FloatingWhatsApp phone={profile?.whatsappAdmin} />
    </div>
  );
}

