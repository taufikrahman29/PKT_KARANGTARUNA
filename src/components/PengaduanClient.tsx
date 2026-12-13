"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Lock,
  Search,
  CheckCircle2,
  Clock,
  Send,
  Copy,
  MessageCircle,
  AlertTriangle,
  Loader2,
  Ticket,
  X,
  Check,
} from "lucide-react";
import { COMPLAINT_CATEGORIES, COMPLAINT_STATUS_LABELS } from "@/lib/constants";
import { useToast } from "./ToastProvider";

interface VillageOption {
  id: string;
  name: string;
}

interface ComplaintStats {
  total: number;
  waiting: number;
  inProgress: number;
  resolved: number;
}

interface CreatedTicketResult {
  ticketNumber: string;
  createdAt: string;
  category: string;
  villageName: string;
  status: string;
  targetAdmin: {
    label: string;
    name: string;
    displayPhone: string;
    waInternational: string;
  };
  reporterName: string;
  reporterWhatsapp: string;
  incidentLocation: string;
  description: string;
}

interface TrackedTicket {
  ticketNumber: string;
  createdAt: string;
  updatedAt: string;
  category: string;
  villageName: string;
  targetAdminLabel?: string;
  targetAdminName?: string;
  status: string;
  rejectionReason: string | null;
  title: string;
  incidentLocation: string;
  history: Array<{ id: string; status: string; note: string | null; createdAt: string }>;
}

const ADMIN_OPTIONS = [
  {
    id: "admin1" as const,
    label: "ADMIN 1",
    name: "Ridwan Nur Rohman",
    displayPhone: "085320048332",
    waInternational: "6285320048332",
  },
  {
    id: "admin2" as const,
    label: "ADMIN 2",
    name: "Felipe Armando Siboro",
    displayPhone: "0895632180100",
    waInternational: "62895632180100",
  },
];

// Subtle one-time confetti pieces
const CONFETTI_PIECES = [
  { x: -110, y: -70, rotate: -45, color: "bg-blue-400" },
  { x: -75, y: -95, rotate: 30, color: "bg-sky-300" },
  { x: -35, y: -105, rotate: -20, color: "bg-emerald-400" },
  { x: 35, y: -105, rotate: 25, color: "bg-blue-500" },
  { x: 80, y: -90, rotate: -35, color: "bg-amber-300" },
  { x: 115, y: -65, rotate: 50, color: "bg-sky-400" },
  { x: -95, y: -30, rotate: 65, color: "bg-indigo-400" },
  { x: 95, y: -25, rotate: -60, color: "bg-emerald-300" },
];

type SubmitPhase = "idle" | "sending" | "admin_received" | "ticket_created" | "success";

export function PengaduanClient({
  villages,
  initialStats,
}: {
  villages: VillageOption[];
  initialStats: ComplaintStats;
}) {
  const { showToast } = useToast();
  const [stats, setStats] = useState(initialStats);

  // Form Fields
  const [reporterName, setReporterName] = useState("");
  const [villageId, setVillageId] = useState(villages[0]?.id || "");
  const [incidentLocation, setIncidentLocation] = useState("");
  const [category, setCategory] = useState<string>(COMPLAINT_CATEGORIES[0]);
  const [reporterWhatsapp, setReporterWhatsapp] = useState("");
  const [description, setDescription] = useState("");
  const [targetAdminId, setTargetAdminId] = useState<"admin1" | "admin2" | "">("");
  const [honeypot, setHoneypot] = useState("");

  // Animation & Modal States
  const [submitPhase, setSubmitPhase] = useState<SubmitPhase>("idle");
  const [createdTicket, setCreatedTicket] = useState<CreatedTicketResult | null>(null);
  const [confirmWaOpen, setConfirmWaOpen] = useState(false);

  // Ticket Tracking
  const [trackCode, setTrackCode] = useState("");
  const [tracking, setTracking] = useState(false);
  const [tracked, setTracked] = useState<TrackedTicket | null>(null);

  const selectedAdminObj = ADMIN_OPTIONS.find((a) => a.id === targetAdminId) || null;

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!reporterName.trim() || reporterName.trim().length < 2) {
      showToast("Nama lengkap wajib diisi.", "error");
      return;
    }
    if (!description.trim() || description.trim().length < 10) {
      showToast("Isi pengaduan wajib diisi (minimal 10 karakter).", "error");
      return;
    }
    if (!targetAdminId) {
      showToast("Wajib memilih salah satu Admin Tujuan terlebih dahulu.", "error");
      return;
    }

    setConfirmWaOpen(false);
    setSubmitPhase("sending");

    try {
      // Save to database FIRST before showing success stages
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reporterName: reporterName.trim(),
          description: description.trim(),
          targetAdminId,
          villageId,
          category,
          reporterWhatsapp: reporterWhatsapp.trim(),
          incidentLocation: incidentLocation.trim(),
          privacyMode: "RAHASIA",
          honeypot,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitPhase("idle");
        showToast(data.error || "Gagal menyimpan pengaduan.", "error");
        return;
      }

      const savedTicket: CreatedTicketResult = {
        ...data.ticket,
        reporterName: reporterName.trim(),
        reporterWhatsapp: reporterWhatsapp.trim(),
        incidentLocation: incidentLocation.trim(),
        description: description.trim(),
      };
      setCreatedTicket(savedTicket);
      setTrackCode(savedTicket.ticketNumber);
      setStats((s) => ({ ...s, total: s.total + 1, waiting: s.waiting + 1 }));

      // Step 2: Admin menerima laporan
      setSubmitPhase("admin_received");
      await sleep(750);

      // Step 3: Nomor tiket berhasil dibuat
      setSubmitPhase("ticket_created");
      await sleep(750);

      // Step 4: Pengaduan berhasil dikirim (Success Modal)
      setSubmitPhase("success");
      showToast(`Pengaduan berhasil dicatat (${savedTicket.ticketNumber}).`, "success");

      // Clear form inputs cleanly
      setReporterName("");
      setIncidentLocation("");
      setReporterWhatsapp("");
      setDescription("");
    } catch {
      setSubmitPhase("idle");
      showToast("Terjadi kesalahan koneksi saat menyimpan laporan.", "error");
    }
  };

  const handleCopyTicket = async () => {
    if (!createdTicket) return;
    try {
      await navigator.clipboard.writeText(createdTicket.ticketNumber);
      showToast(`Nomor tiket ${createdTicket.ticketNumber} disalin!`, "success");
    } catch {
      showToast("Gagal menyalin nomor tiket.", "error");
    }
  };

  const buildWhatsAppSummary = (ticket: CreatedTicketResult) => {
    return [
      `Halo *${ticket.targetAdmin.name}* (${ticket.targetAdmin.label} Pengaduan Karang Taruna Kec. Cikancung),`,
      ``,
      `Saya telah menyampaikan pengaduan melalui Portal Digital:`,
      `• Nomor Tiket: *${ticket.ticketNumber}*`,
      `• Nama Pelapor: ${ticket.reporterName}`,
      ticket.reporterWhatsapp ? `• No. WA Pelapor: ${ticket.reporterWhatsapp}` : null,
      `• Wilayah / Lokasi: ${ticket.villageName}${ticket.incidentLocation ? ` (${ticket.incidentLocation})` : ""}`,
      `• Kategori: ${ticket.category}`,
      `• Isi Pengaduan: ${ticket.description}`,
      ``,
      `Mohon tindak lanjutnya. Terima kasih.`,
    ]
      .filter(Boolean)
      .join("\n");
  };

  const handleLaunchWhatsApp = () => {
    if (!createdTicket) return;
    const msg = buildWhatsAppSummary(createdTicket);
    window.open(
      `https://wa.me/${createdTicket.targetAdmin.waInternational}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
    setConfirmWaOpen(false);
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackCode.trim()) return;
    setTracking(true);
    setTracked(null);
    try {
      const res = await fetch(`/api/complaints/track?ticket=${encodeURIComponent(trackCode.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Nomor tiket tidak ditemukan.", "error");
        return;
      }
      setTracked(data.ticket);
    } catch {
      showToast("Gagal melacak nomor tiket.", "error");
    } finally {
      setTracking(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Compact Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Pengaduan", value: stats.total, color: "text-[#071B4D] dark:text-white" },
          { label: "Menunggu Verifikasi", value: stats.waiting, color: "text-amber-600 dark:text-amber-400" },
          { label: "Sedang Diproses", value: stats.inProgress, color: "text-[#0D6EFD] dark:text-blue-400" },
          { label: "Selesai Ditangani", value: stats.resolved, color: "text-emerald-600 dark:text-emerald-400" },
        ].map((st) => (
          <div
            key={st.label}
            className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between"
          >
            <span className="text-xs font-medium text-slate-500">{st.label}</span>
            <span className={`text-lg font-extrabold ${st.color}`}>{st.value}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* 1. FORMULIR PENGADUAN RESMI */}
        <motion.div
          id="formulir-pengaduan"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5"
        >
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#071B4D] dark:text-white">
              Sampaikan Keluhan atau Aspirasi Anda
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Lengkapi formulir di bawah ini, pilih admin tujuan, dan dapatkan nomor tiket pengaduan secara otomatis.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <input
              type="text"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            {/* Nama Lengkap & WhatsApp Pelapor */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="nama-lengkap" className="block text-xs font-bold text-[#071B4D] dark:text-slate-100">
                  Nama Lengkap *
                </label>
                <input
                  id="nama-lengkap"
                  type="text"
                  required
                  minLength={2}
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="Masukkan nama lengkap Anda"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm transition-all focus:outline-none focus:border-[#0D6EFD] focus:ring-3 focus:ring-[#0D6EFD]/15"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="wa-pelapor" className="block text-xs font-bold text-[#071B4D] dark:text-slate-100">
                  Nomor WhatsApp Pelapor
                </label>
                <input
                  id="wa-pelapor"
                  type="tel"
                  value={reporterWhatsapp}
                  onChange={(e) => setReporterWhatsapp(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm transition-all focus:outline-none focus:border-[#0D6EFD] focus:ring-3 focus:ring-[#0D6EFD]/15"
                />
              </div>
            </div>

            {/* Desa / Lokasi Kejadian & Kategori */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="desa" className="block text-xs font-bold text-[#071B4D] dark:text-slate-100">
                  Desa
                </label>
                <select
                  id="desa"
                  value={villageId}
                  onChange={(e) => setVillageId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white transition-all focus:outline-none focus:border-[#0D6EFD]"
                >
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="lokasi" className="block text-xs font-bold text-[#071B4D] dark:text-slate-100">
                  Lokasi Kejadian
                </label>
                <input
                  id="lokasi"
                  type="text"
                  value={incidentLocation}
                  onChange={(e) => setIncidentLocation(e.target.value)}
                  placeholder="Kampung / RT / RW"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm transition-all focus:outline-none focus:border-[#0D6EFD] focus:ring-3 focus:ring-[#0D6EFD]/15"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="kategori" className="block text-xs font-bold text-[#071B4D] dark:text-slate-100">
                  Kategori Pengaduan
                </label>
                <select
                  id="kategori"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white transition-all focus:outline-none focus:border-[#0D6EFD]"
                >
                  {COMPLAINT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Isi Pengaduan */}
            <div className="space-y-1.5">
              <label htmlFor="isi-pengaduan" className="block text-xs font-bold text-[#071B4D] dark:text-slate-100">
                Isi Pengaduan *
              </label>
              <textarea
                id="isi-pengaduan"
                required
                minLength={10}
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan permasalahan, keluhan, kritik, saran, atau aspirasi Anda..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm transition-all focus:outline-none focus:border-[#0D6EFD] focus:ring-3 focus:ring-[#0D6EFD]/15"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Cantumkan lokasi atau desa kejadian, waktu, kronologi singkat, serta harapan tindak lanjut agar laporan lebih mudah dipahami dan ditindaklanjuti.
              </p>
            </div>

            {/* 2. PILIHAN ADMIN TUJUAN */}
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-[#071B4D] dark:text-slate-100">
                  Pilihan Admin Tujuan *
                </label>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">
                  {selectedAdminObj
                    ? `Admin terpilih: ${selectedAdminObj.label} (${selectedAdminObj.name})`
                    : "Pilih salah satu admin"}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ADMIN_OPTIONS.map((admin, idx) => {
                  const isSelected = targetAdminId === admin.id;
                  return (
                    <motion.button
                      key={admin.id}
                      type="button"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: idx * 0.08 }}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => setTargetAdminId(admin.id)}
                      className={`text-left rounded-2xl border-2 p-4 sm:p-5 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                        isSelected
                          ? "border-[#0D6EFD] bg-blue-50/70 dark:bg-blue-500/20 shadow-sm"
                          : "border-slate-200 dark:border-slate-700 bg-white hover:border-blue-400"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider ${
                            isSelected
                              ? "bg-[#0D6EFD] text-white"
                              : "bg-[#071B4D] dark:bg-slate-700 text-white"
                          }`}
                        >
                          {admin.label}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold transition-colors ${
                            isSelected
                              ? "text-[#0D6EFD] dark:text-sky-300"
                              : "text-slate-400 dark:text-slate-400"
                          }`}
                        >
                          {isSelected ? (
                            <>
                              Terpilih <Check className="w-3.5 h-3.5" />
                            </>
                          ) : (
                            "Belum dipilih"
                          )}
                        </span>
                      </div>

                      <div>
                        <div className="text-base font-extrabold text-[#071B4D] dark:text-white">
                          {admin.name}
                        </div>
                        <div className="text-xs font-mono font-semibold text-[#0D6EFD] dark:text-sky-300 mt-1">
                          WhatsApp: {admin.displayPhone}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitPhase !== "idle" && submitPhase !== "success"}
              className="w-full py-3.5 rounded-xl bg-[#071B4D] hover:bg-[#0D6EFD] text-white font-bold text-sm shadow-sm transition-colors disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
            >
              {submitPhase === "sending" ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Mengirim laporan...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Kirim Pengaduan
                </>
              )}
            </button>
          </form>
        </motion.div>

        {/* PELACAKAN TIKET & PRIVASI */}
        <div className="lg:col-span-5 space-y-5">
          <div
            id="lacak"
            className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5"
          >
            <div>
              <h2 className="text-lg font-extrabold text-[#071B4D] dark:text-white">
                Lacak Nomor Tiket
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Masukkan nomor tiket (misal <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">PGD-2026-0001</code>) untuk memantau status laporan.
              </p>
            </div>

          <form onSubmit={handleTrack} className="flex gap-2">
            <input
              type="text"
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="PGD-2026-..."
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono uppercase focus:outline-none focus:border-[#0D6EFD]"
            />
            <button
              type="submit"
              disabled={tracking}
              className="px-4 py-2.5 rounded-xl bg-[#071B4D] hover:bg-[#0D6EFD] text-white text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Search className="w-4 h-4" />
              Lacak
            </button>
          </form>

          {tracked && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-extrabold bg-white px-2.5 py-1 rounded-lg border border-slate-200 text-[#071B4D] dark:text-white">
                  {tracked.ticketNumber}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                    COMPLAINT_STATUS_LABELS[tracked.status]?.color || "bg-slate-100 text-slate-700"
                  }`}
                >
                  {COMPLAINT_STATUS_LABELS[tracked.status]?.label || tracked.status}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="font-bold text-[#071B4D] dark:text-white text-sm">{tracked.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Admin Tujuan: <strong>{tracked.targetAdminLabel} ({tracked.targetAdminName})</strong>
                </p>
                <p className="text-xs text-slate-500">
                  Tanggal Masuk:{" "}
                  {new Date(tracked.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>

              {tracked.rejectionReason && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <strong>Alasan:</strong> {tracked.rejectionReason}
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                  Riwayat Tindak Lanjut
                </h4>
                <div className="space-y-2.5">
                  {tracked.history.map((h) => (
                    <div key={h.id} className="flex items-start gap-2.5 text-xs">
                      <Clock className="w-3.5 h-3.5 text-[#0D6EFD] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-[#071B4D] dark:text-white">
                          {COMPLAINT_STATUS_LABELS[h.status]?.label || h.status}
                        </div>
                        {h.note && <p className="text-slate-600 dark:text-slate-300">{h.note}</p>}
                        <span className="text-[10px] text-slate-400">
                          {new Date(h.createdAt).toLocaleString("id-ID")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#0D6EFD] shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong className="text-[#071B4D] dark:text-white block mb-0.5">
                Privasi Pelapor Dilindungi
              </strong>
              Identitas pelapor dan isi pengaduan dijaga kerahasiaannya dan tidak pernah ditampilkan secara terbuka di website.
            </div>
          </div>
        </div>
      </div>

      {/* 3 & 4. MODAL ANIMASI PENGIRIMAN & MODAL SUKSES DI TENGAH LAYAR */}
      <AnimatePresence>
        {submitPhase !== "idle" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.25 }}
              className="relative max-w-md w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xl text-center overflow-hidden"
            >
              {/* Step 1: Mengirim laporan */}
              {submitPhase === "sending" && (
                <div className="py-8 space-y-4">
                  <Loader2 className="w-12 h-12 text-[#0D6EFD] animate-spin mx-auto" />
                  <div>
                    <h3 className="text-lg font-extrabold text-[#071B4D] dark:text-white">
                      Mengirim laporan...
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Menyimpan pengaduan ke database sistem
                    </p>
                  </div>
                </div>
              )}

              {/* Step 2: Admin menerima laporan */}
              {submitPhase === "admin_received" && createdTicket && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35 }}
                  className="py-6 space-y-4"
                >
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#0D6EFD]">
                    Admin Menerima Laporan
                  </div>
                  <div className="rounded-2xl border-2 border-[#0D6EFD] bg-blue-50/60 dark:bg-blue-500/20 p-5 text-left">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#0D6EFD] text-white text-[10px] font-extrabold">
                      {createdTicket.targetAdmin.label}
                    </span>
                    <div className="text-lg font-extrabold text-[#071B4D] dark:text-white mt-2">
                      {createdTicket.targetAdmin.name}
                    </div>
                    <div className="text-xs font-mono text-[#0D6EFD] dark:text-sky-300 mt-0.5">
                      WhatsApp: {createdTicket.targetAdmin.displayPhone}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Nomor tiket berhasil dibuat */}
              {submitPhase === "ticket_created" && createdTicket && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 280, damping: 20 }}
                  className="py-6 space-y-4"
                >
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0D6EFD] flex items-center justify-center mx-auto">
                    <Ticket className="w-6 h-6" />
                  </div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Nomor Tiket Berhasil Dibuat
                  </div>
                  <div className="font-mono text-2xl font-extrabold text-[#071B4D] dark:text-white bg-slate-100 py-3 px-4 rounded-2xl">
                    {createdTicket.ticketNumber}
                  </div>
                </motion.div>
              )}

              {/* Step 4: Pengaduan berhasil dikirim (Modal Sukses + Confetti sekali) */}
              {submitPhase === "success" && createdTicket && (
                <div className="relative space-y-5">
                  {/* Subtle one-time confetti */}
                  <div className="pointer-events-none absolute inset-x-0 top-12 flex justify-center">
                    {CONFETTI_PIECES.map((piece, i) => (
                      <motion.span
                        key={i}
                        initial={{ x: 0, y: 0, opacity: 1, scale: 0.6 }}
                        animate={{
                          x: piece.x,
                          y: piece.y,
                          opacity: 0,
                          scale: 1,
                          rotate: piece.rotate,
                        }}
                        transition={{ duration: 0.9, ease: "easeOut" }}
                        className={`absolute w-2.5 h-2.5 rounded-sm ${piece.color}`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmitPhase("idle");
                      setConfirmWaOpen(false);
                    }}
                    className="absolute -top-1 -right-1 p-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                    aria-label="Tutup modal"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 18 }}
                    className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto"
                  >
                    <CheckCircle2 className="w-8 h-8" />
                  </motion.div>

                  <div>
                    <h3 className="text-xl font-extrabold text-[#071B4D] dark:text-white">
                      Pengaduan Berhasil Dikirim!
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                      Terima kasih telah menyampaikan aspirasi Anda. Laporan telah berhasil dicatat.
                    </p>
                  </div>

                  {/* Ticket Box */}
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      NOMOR TIKET PENGADUAN
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <span className="font-mono text-xl font-extrabold text-[#071B4D] dark:text-white">
                        {createdTicket.ticketNumber}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyTicket}
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#0D6EFD] cursor-pointer"
                        title="Salin nomor tiket"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Admin Tujuan Box */}
                  <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-500/20 border border-blue-200 p-4 text-left">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0D6EFD] dark:text-blue-300">
                      Admin Tujuan
                    </div>
                    <div className="text-base font-extrabold text-[#071B4D] dark:text-white mt-0.5">
                      {createdTicket.targetAdmin.name}
                    </div>
                    <div className="text-xs font-mono text-slate-600 dark:text-slate-300">
                      WhatsApp: {createdTicket.targetAdmin.displayPhone}
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Simpan nomor tiket untuk memudahkan pengecekan status pengaduan.
                  </p>

                  {!confirmWaOpen ? (
                    <button
                      type="button"
                      onClick={() => setConfirmWaOpen(true)}
                      className="w-full py-3.5 rounded-xl bg-[#0D6EFD] hover:bg-blue-600 text-white font-bold text-sm shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Lanjutkan ke WhatsApp Admin
                    </button>
                  ) : (
                    <div className="rounded-2xl border border-blue-200 bg-slate-50 p-4 text-left space-y-3">
                      <div className="text-xs font-bold text-[#071B4D] dark:text-white">
                        Konfirmasi Ringkasan Pesan WhatsApp:
                      </div>
                      <pre className="text-[11px] text-slate-600 dark:text-slate-300 whitespace-pre-wrap font-sans bg-white p-3 rounded-xl border border-slate-200 max-h-32 overflow-y-auto">
                        {buildWhatsAppSummary(createdTicket)}
                      </pre>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmWaOpen(false)}
                          className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={handleLaunchWhatsApp}
                          className="flex-1 py-2.5 rounded-xl bg-[#071B4D] hover:bg-[#0D6EFD] text-white text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Ya, Buka WhatsApp Sekarang
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
