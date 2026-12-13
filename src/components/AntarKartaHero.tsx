"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Bike,
  Package,
  ShoppingBag,
  FileText,
  ArrowRight,
  Calculator,
  Sparkles,
  Clock,
  ShieldCheck,
} from "lucide-react";

export function AntarKartaHero() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#071B4D] via-[#0A2458] to-[#0D3380] text-white">
      {/* Subtle Electric Blue Glows */}
      <div className="absolute -top-24 -right-20 w-96 h-96 rounded-full bg-[#0D6EFD]/25 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-[#4DA3FF]/15 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-18 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left: Title, Staggered Tagline & CTAs */}
        <motion.div
          initial={shouldReduceMotion ? false : "hidden"}
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.1 } },
          }}
          className="lg:col-span-7 space-y-5"
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
            }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-xs font-bold text-blue-100 uppercase tracking-wider"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#4DA3FF]" />
            Layanan Ekonomi Pemuda • Karang Taruna Kec. Cikancung
          </motion.div>

          <motion.h1
            variants={{
              hidden: { opacity: 0, y: 18 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
            }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white"
          >
            ANTAR KARTA
          </motion.h1>

          <motion.p
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
            }}
            className="text-lg sm:text-xl font-extrabold text-[#4DA3FF] tracking-wide"
          >
            &ldquo;DEKAT, CEPAT, BERSAHABAT.&rdquo;
          </motion.p>

          <motion.p
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
            }}
            className="text-sm sm:text-base text-blue-100/90 max-w-2xl leading-relaxed"
          >
            Layanan jasa pemuda untuk membantu kebutuhan masyarakat Kecamatan Cikancung melalui Antar Barang, Jasa Beli Barang, dan Antar Dokumen dengan tarif transparan.
          </motion.p>

          {/* 3 Mini-Highlights */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 12 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
            }}
            className="flex flex-wrap gap-2.5 pt-1"
          >
            {[
              { label: "Antar Barang", icon: Package },
              { label: "Jasa Beli", icon: ShoppingBag },
              { label: "Antar Dokumen", icon: FileText },
            ].map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold text-white backdrop-blur-sm"
              >
                <item.icon className="w-4 h-4 text-[#4DA3FF]" />
                {item.label}
              </span>
            ))}
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
            }}
            className="flex flex-wrap items-center gap-3 pt-2"
          >
            <a
              href="#formulir-pemesanan"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#0D6EFD] to-[#4DA3FF] hover:from-blue-500 hover:to-[#0D6EFD] text-white font-extrabold text-sm shadow-[0_8px_28px_rgba(13,110,253,0.4)] hover:-translate-y-0.5 transition-all"
            >
              Pesan Sekarang
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#kalkulator"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 backdrop-blur-md text-white font-bold text-sm hover:-translate-y-0.5 transition-all"
            >
              <Calculator className="w-4 h-4 text-[#4DA3FF]" />
              Hitung Tarif
            </a>
          </motion.div>
        </motion.div>

        {/* Right: Floating Courier & Delivery Visual */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-5"
        >
          <div className="relative mx-auto max-w-md h-72 sm:h-80 rounded-3xl border border-white/15 bg-white/5 backdrop-blur-xl p-6 shadow-2xl flex items-center justify-center">
            {/* Center Courier Motor Badge */}
            <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-[#0D6EFD] to-[#071B4D] border border-blue-300/40 shadow-[0_20px_50px_rgba(13,110,253,0.45)] flex flex-col items-center justify-center gap-1.5 animate-karta-glow">
              <Bike className="w-12 h-12 text-white" />
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-100">
                Kurir Pemuda
              </span>
            </div>

            {/* Floating Package */}
            <div className="absolute top-6 left-6 px-3.5 py-3 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-md shadow-xl flex items-center gap-2.5 animate-karta-float">
              <Package className="w-6 h-6 text-[#4DA3FF]" />
              <div>
                <div className="text-xs font-extrabold text-white">Paket Aman</div>
                <div className="text-[10px] text-blue-200">Mulai Rp10.000</div>
              </div>
            </div>

            {/* Floating Document */}
            <div className="absolute top-7 right-6 px-3.5 py-3 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-md shadow-xl flex items-center gap-2.5 animate-karta-float-slow">
              <FileText className="w-6 h-6 text-sky-200" />
              <div>
                <div className="text-xs font-extrabold text-white">Dokumen Cepat</div>
                <div className="text-[10px] text-blue-200">Antar Langsung</div>
              </div>
            </div>

            {/* Bottom Trust Strip */}
            <div className="absolute bottom-5 left-6 right-6 px-4 py-3 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-between text-[11px] text-blue-100">
              <span className="flex items-center gap-1.5 font-bold">
                <Clock className="w-4 h-4 text-[#4DA3FF]" /> 08.00 – 20.00 WIB
              </span>
              <span className="flex items-center gap-1.5 font-bold text-white">
                <ShieldCheck className="w-4 h-4 text-emerald-300" /> Tarif Transparan
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

