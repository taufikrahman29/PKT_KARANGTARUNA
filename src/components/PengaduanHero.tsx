"use client";

import React from "react";
import { motion } from "framer-motion";

export function PengaduanHero() {
  return (
    <section className="bg-gradient-to-br from-[#04102E] to-[#071B4D] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-3xl space-y-2.5"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
            Pelayanan Masyarakat Kecamatan Cikancung
          </p>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            Pusat Pengaduan &amp; Aspirasi Masyarakat
          </h1>
          <p className="text-sm sm:text-base font-semibold text-blue-200">
            &ldquo;SUARA MASYARAKAT, LANGKAH PERUBAHAN.&rdquo;
          </p>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-1">
            Sampaikan keluhan, saran, atau aspirasi Anda secara aman. Identitas dan isi pengaduan dijaga kerahasiaannya.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
