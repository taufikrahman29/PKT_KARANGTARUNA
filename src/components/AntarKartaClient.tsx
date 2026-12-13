"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Package,
  ShoppingBag,
  FileText,
  Calculator,
  RotateCcw,
  Copy,
  MessageCircle,
  MapPin,
  CheckCircle2,
  User,
  Clock,
  Minus,
  Plus,
  Bike,
  Loader2,
  X,
  Check,
} from "lucide-react";
import {
  AntarServiceType,
  buildAntarKartaWhatsAppMessage,
  calculateAntarKartaTariff,
  getServiceTypeLabel,
  TariffConfig,
} from "@/lib/antarkarta";
import { useToast } from "./ToastProvider";

interface AntarKartaClientProps {
  tariffConfig: TariffConfig;
  whatsappAntarKarta: string;
  poskoInfo: string;
}

interface OrderSuccessState {
  orderCode: string;
  customerName: string;
  customerWhatsapp: string;
  serviceType: AntarServiceType;
  pickupAddress: string;
  destinationAddress: string;
  distanceKm: number;
  weightKg: number;
  itemDescription: string;
  estimatedItemPrice: number;
  notes: string;
  distanceFee: number;
  weightFee: number;
  totalServiceFee: number;
}

export function AntarKartaClient({
  tariffConfig,
  whatsappAntarKarta,
  poskoInfo,
}: AntarKartaClientProps) {
  const { showToast } = useToast();
  const shouldReduceMotion = useReducedMotion();

  const [serviceType, setServiceType] = useState<AntarServiceType>("ANTAR_BARANG");
  const [distanceInput, setDistanceInput] = useState<string>("3");
  const [weightInput, setWeightInput] = useState<string>("5");

  const [customerName, setCustomerName] = useState("");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [destinationAddress, setDestinationAddress] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [estimatedItemPrice, setEstimatedItemPrice] = useState<string>("0");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successOrder, setSuccessOrder] = useState<OrderSuccessState | null>(null);

  const distanceKm = parseFloat(distanceInput) || 0;
  const weightKg = parseFloat(weightInput) || 0;

  const calc = useMemo(
    () => calculateAntarKartaTariff(distanceKm, weightKg, tariffConfig),
    [distanceKm, weightKg, tariffConfig]
  );

  const formatRp = (val: number) => `Rp${val.toLocaleString("id-ID")}`;
  const cleanWa = whatsappAntarKarta.replace(/[^0-9]/g, "");

  const adjustDistance = (delta: number) => {
    const next = Math.max(0.5, Math.round((distanceKm + delta) * 10) / 10);
    setDistanceInput(String(next));
  };

  const adjustWeight = (delta: number) => {
    const next = Math.max(0.5, Math.round((weightKg + delta) * 10) / 10);
    setWeightInput(String(next));
  };

  const handleResetCalc = () => {
    setServiceType("ANTAR_BARANG");
    setDistanceInput("3");
    setWeightInput("5");
    showToast("Kalkulator tarif direset.", "info");
  };

  const handleCopyBreakdown = async () => {
    const text = [
      `Rincian Tarif ANTAR KARTA (${getServiceTypeLabel(serviceType)})`,
      `Jarak: ${calc.distanceKm} KM (${calc.distanceBlocks} blok × ${formatRp(tariffConfig.baseRatePer3Km)}) = ${formatRp(calc.distanceFee)}`,
      `Berat: ${calc.weightKg} KG (Tambahan ${calc.extraKg} KG × ${formatRp(tariffConfig.extraPerKg)}) = ${formatRp(calc.weightFee)}`,
      `Total Biaya Jasa: ${formatRp(calc.totalServiceFee)}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast("Rincian tarif berhasil disalin!", "success");
    } catch {
      showToast("Gagal menyalin teks ke clipboard.", "error");
    }
  };

  const handleQuickWhatsApp = () => {
    const msg = [
      `Halo Admin ANTAR KARTA Karang Taruna Kec. Cikancung,`,
      `Saya ingin memesan layanan *${getServiceTypeLabel(serviceType)}*.`,
      `Estimasi Jarak: ${calc.distanceKm} KM`,
      `Estimasi Berat: ${calc.weightKg} KG`,
      `Estimasi Total Biaya Jasa: *${formatRp(calc.totalServiceFee)}*`,
      `Mohon dibantu proses pemesanannya.`,
    ].join("\n");
    window.open(`https://wa.me/${cleanWa}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (distanceKm <= 0 || weightKg <= 0) {
      showToast("Jarak dan berat barang harus lebih dari 0.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/antarkarta/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerWhatsapp,
          serviceType,
          pickupAddress,
          destinationAddress,
          distanceKm,
          weightKg,
          itemDescription,
          estimatedItemPrice: Number(estimatedItemPrice || 0),
          notes,
          orderSource: "WEBSITE",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal menyimpan pesanan.", "error");
        return;
      }

      const orderCode = data.order?.orderCode || "AK-BARU";
      const orderPayload: OrderSuccessState = {
        orderCode,
        customerName,
        customerWhatsapp,
        serviceType,
        pickupAddress,
        destinationAddress,
        distanceKm,
        weightKg,
        itemDescription,
        estimatedItemPrice: Number(estimatedItemPrice || 0),
        notes,
        distanceFee: calc.distanceFee,
        weightFee: calc.weightFee,
        totalServiceFee: calc.totalServiceFee,
      };

      setSuccessOrder(orderPayload);
      showToast(`Pesanan ${orderCode} berhasil dicatat!`, "success");
    } catch {
      showToast("Terjadi kesalahan koneksi saat mengirim pesanan.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const openOrderWhatsApp = (order: OrderSuccessState) => {
    const waMessage = buildAntarKartaWhatsAppMessage({
      orderCode: order.orderCode,
      customerName: order.customerName,
      customerWhatsapp: order.customerWhatsapp,
      serviceType: order.serviceType,
      pickupAddress: order.pickupAddress,
      destinationAddress: order.destinationAddress,
      distanceKm: order.distanceKm,
      weightKg: order.weightKg,
      itemDescription: order.itemDescription,
      estimatedItemPrice: order.estimatedItemPrice,
      notes: order.notes,
      distanceFee: order.distanceFee,
      weightFee: order.weightFee,
      totalServiceFee: order.totalServiceFee,
    });
    window.open(`https://wa.me/${cleanWa}?text=${encodeURIComponent(waMessage)}`, "_blank", "noopener,noreferrer");
  };

  const serviceOptions: Array<{
    id: AntarServiceType;
    code: string;
    label: string;
    desc: string;
    icon: typeof Package;
  }> = [
    {
      id: "ANTAR_BARANG",
      code: "A",
      label: "ANTAR BARANG",
      desc: "Pengiriman paket/barang antar lokasi secara cepat & aman.",
      icon: Package,
    },
    {
      id: "JASA_BELI_BARANG",
      code: "B",
      label: "JASA BELI BARANG",
      desc: "Titip beli belanjaan dan kebutuhan masyarakat.",
      icon: ShoppingBag,
    },
    {
      id: "ANTAR_DOKUMEN",
      code: "C",
      label: "ANTAR DOKUMEN",
      desc: "Pengiriman surat dan dokumen secara cepat dan aman.",
      icon: FileText,
    },
  ];

  return (
    <div className="space-y-12">
      {/* 3. PILIHAN JENIS LAYANAN */}
      <motion.section
        initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45 }}
        className="space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0D6EFD] dark:text-blue-400">
              Pilih Layanan
            </span>
            <h2 className="text-2xl font-extrabold text-[#071B4D] dark:text-white mt-0.5">
              Pilihan Jenis Layanan ANTAR KARTA
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Layanan aktif: <strong className="text-[#0D6EFD]">{getServiceTypeLabel(serviceType)}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {serviceOptions.map((opt) => {
            const Icon = opt.icon;
            const active = serviceType === opt.id;
            return (
              <motion.button
                key={opt.id}
                type="button"
                whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                onClick={() => setServiceType(opt.id)}
                className={`group relative text-left rounded-3xl border-2 p-6 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                  active
                    ? "border-[#0D6EFD] bg-white shadow-[0_12px_30px_rgba(13,110,253,0.14)]"
                    : "border-slate-200 bg-white hover:border-[#4DA3FF] hover:shadow-md"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 ${
                      active
                        ? "bg-gradient-to-br from-[#071B4D] to-[#0D6EFD] text-white shadow-md"
                        : "bg-blue-50 text-[#071B4D] dark:text-blue-300"
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                      active
                        ? "bg-[#0D6EFD] text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {active ? (
                      <>
                        Dipilih <Check className="w-3 h-3" />
                      </>
                    ) : (
                      `Layanan ${opt.code}`
                    )}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-[#071B4D] dark:text-white">
                    {opt.label}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {opt.desc}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.section>

      {/* 4. KALKULATOR TARIF OTOMATIS */}
      <motion.section
        id="kalkulator"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
        className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#071B4D] to-[#0D6EFD] text-white flex items-center justify-center shadow-sm">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#071B4D] dark:text-white">
                Kalkulator Tarif Otomatis
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Nominal langsung terhitung saat angka diubah
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetCalc}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Service Switcher + Stepper Inputs */}
          <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
            <div className="space-y-2.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Jenis Layanan
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {serviceOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setServiceType(opt.id)}
                    className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      serviceType === opt.id
                        ? "border-[#0D6EFD] bg-blue-50 text-[#071B4D] dark:text-white"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <opt.icon className="w-4 h-4 text-[#0D6EFD]" />
                    {getServiceTypeLabel(opt.id)}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Jarak KM with Stepper */}
              <div className="rounded-2xl border border-slate-200 bg-[#F4F7FC] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="calc-distance" className="text-xs font-extrabold text-[#071B4D] dark:text-white">
                    Jarak Pengantaran (KM)
                  </label>
                  <span className="text-[11px] font-bold text-[#0D6EFD]">
                    {formatRp(tariffConfig.baseRatePer3Km)} / 3 KM
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustDistance(-0.5)}
                    className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#071B4D] hover:border-[#0D6EFD] cursor-pointer"
                    aria-label="Kurangi jarak"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="calc-distance"
                    type="number"
                    min="0"
                    step="0.5"
                    value={distanceInput}
                    onChange={(e) => setDistanceInput(e.target.value)}
                    className="flex-1 text-center rounded-xl border border-slate-300 bg-white px-3 py-2 text-xl font-extrabold text-[#071B4D] focus:outline-none focus:border-[#0D6EFD]"
                  />
                  <button
                    type="button"
                    onClick={() => adjustDistance(0.5)}
                    className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#071B4D] hover:border-[#0D6EFD] cursor-pointer"
                    aria-label="Tambah jarak"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  0–3 KM Rp10.000 • tiap tambahan maks 3 KM +Rp10.000
                </p>
              </div>

              {/* Berat KG with Stepper */}
              <div className="rounded-2xl border border-slate-200 bg-[#F4F7FC] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="calc-weight" className="text-xs font-extrabold text-[#071B4D] dark:text-white">
                    Berat Barang (KG)
                  </label>
                  <span className="text-[11px] font-bold text-[#0D6EFD]">
                    1–{tariffConfig.freeWeightKg} KG Gratis
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustWeight(-1)}
                    className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#071B4D] hover:border-[#0D6EFD] cursor-pointer"
                    aria-label="Kurangi berat"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="calc-weight"
                    type="number"
                    min="0"
                    step="0.5"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    className="flex-1 text-center rounded-xl border border-slate-300 bg-white px-3 py-2 text-xl font-extrabold text-[#071B4D] focus:outline-none focus:border-[#0D6EFD]"
                  />
                  <button
                    type="button"
                    onClick={() => adjustWeight(1)}
                    className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#071B4D] hover:border-[#0D6EFD] cursor-pointer"
                    aria-label="Tambah berat"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Tambahan di atas {tariffConfig.freeWeightKg} KG: +{formatRp(tariffConfig.extraPerKg)}/KG
                </p>
              </div>
            </div>
          </div>

          {/* Right: Prominent Dark Blue Summary Card */}
          <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#071B4D] to-[#0A2458] text-white p-6 flex flex-col justify-between gap-5 shadow-lg">
            <div className="space-y-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#4DA3FF]">
                Ringkasan Rincian Biaya
              </div>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-blue-100">
                  <span>Biaya Jarak ({calc.distanceBlocks} × 3 KM)</span>
                  <span className="font-bold text-white">{formatRp(calc.distanceFee)}</span>
                </div>
                <div className="flex justify-between text-blue-100">
                  <span>Biaya Tambahan Berat ({calc.extraKg} KG)</span>
                  <span className="font-bold text-white">{formatRp(calc.weightFee)}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/15 flex items-center justify-between">
                <span className="text-sm font-bold text-blue-100">Total Biaya Jasa</span>
                <motion.span
                  key={calc.totalServiceFee}
                  initial={shouldReduceMotion ? false : { scale: 0.92, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.2 }}
                  className="text-3xl font-extrabold text-[#4DA3FF]"
                >
                  {formatRp(calc.totalServiceFee)}
                </motion.span>
              </div>

              {serviceType === "JASA_BELI_BARANG" && (
                <p className="text-[11px] text-blue-100/90 bg-white/10 rounded-xl p-2.5 leading-relaxed">
                  Harga barang yang dibeli melalui Jasa Beli Barang dihitung terpisah dari biaya jasa pengantaran ini.
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopyBreakdown}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white cursor-pointer transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                Salin Rincian Tarif
              </button>
              <button
                type="button"
                onClick={handleQuickWhatsApp}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0D6EFD] hover:bg-[#4DA3FF] text-white text-xs font-extrabold cursor-pointer transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Pesan via WhatsApp
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 5 & 6. FORMULIR PEMESANAN + CHECKOUT SUMMARY CARD */}
      <motion.section
        id="formulir-pemesanan"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45 }}
      >
        <form onSubmit={handleOrderSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Grouped Checkout Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#071B4D] dark:text-white">
                Formulir Pemesanan ANTAR KARTA
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Pesanan akan tercatat langsung di sistem dashboard dan diteruskan ke WhatsApp Admin untuk penugasan driver pemuda.
              </p>
            </div>

            {/* Kelompok 1: INFORMASI PELANGGAN */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0D6EFD] flex items-center gap-2">
                <User className="w-4 h-4" /> Informasi Pelanggan
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#071B4D] dark:text-slate-100 mb-1">
                    Nama Pelanggan *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm transition-all focus:outline-none focus:border-[#0D6EFD] focus:ring-3 focus:ring-[#0D6EFD]/15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#071B4D] dark:text-slate-100 mb-1">
                    Nomor WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerWhatsapp}
                    onChange={(e) => setCustomerWhatsapp(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm transition-all focus:outline-none focus:border-[#0D6EFD] focus:ring-3 focus:ring-[#0D6EFD]/15"
                  />
                </div>
              </div>
            </div>

            {/* Kelompok 2: DETAIL PESANAN */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0D6EFD] flex items-center gap-2">
                <Package className="w-4 h-4" /> Detail Pesanan
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#071B4D] dark:text-slate-100 mb-1">
                    Jenis Layanan *
                  </label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value as AntarServiceType)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0D6EFD]"
                  >
                    <option value="ANTAR_BARANG">Antar Barang</option>
                    <option value="JASA_BELI_BARANG">Jasa Beli Barang</option>
                    <option value="ANTAR_DOKUMEN">Antar Dokumen</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#071B4D] dark:text-slate-100 mb-1">
                    Jarak Pengantaran (KM) *
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.5"
                    required
                    value={distanceInput}
                    onChange={(e) => setDistanceInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0D6EFD]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#071B4D] dark:text-slate-100 mb-1">
                    Berat Barang (KG) *
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.5"
                    required
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0D6EFD]"
                  />
                </div>
              </div>
            </div>

            {/* Kelompok 3: LOKASI PENGANTARAN */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0D6EFD] flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Lokasi Pengantaran
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#071B4D] dark:text-slate-100 mb-1">
                    Alamat Penjemputan / Titik Beli *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    placeholder="Kampung/jalan, RT/RW, Desa..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:border-[#0D6EFD]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#071B4D] dark:text-slate-100 mb-1">
                    Alamat Tujuan Pengantaran *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={destinationAddress}
                    onChange={(e) => setDestinationAddress(e.target.value)}
                    placeholder="Alamat lengkap penerima..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:border-[#0D6EFD]"
                  />
                </div>
              </div>
            </div>

            {/* Kelompok 4: INFORMASI BARANG */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0D6EFD] flex items-center gap-2">
                <FileText className="w-4 h-4" /> Informasi Barang
              </h3>
              <div>
                <label className="block text-xs font-bold text-[#071B4D] dark:text-slate-100 mb-1">
                  Deskripsi Barang atau Pesanan *
                </label>
                <textarea
                  required
                  rows={2}
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                  placeholder="Jelaskan barang yang diantar atau daftar belanjaan..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:border-[#0D6EFD]"
                />
              </div>

              {serviceType === "JASA_BELI_BARANG" && (
                <div>
                  <label className="block text-xs font-bold text-[#071B4D] dark:text-slate-100 mb-1">
                    Perkiraan Harga Barang (Rp) — Terpisah dari Biaya Jasa
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={estimatedItemPrice}
                    onChange={(e) => setEstimatedItemPrice(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:border-[#0D6EFD]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#071B4D] dark:text-slate-100 mb-1">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Patokan rumah, jam penjemputan, dll."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:border-[#0D6EFD]"
                />
              </div>
            </div>
          </div>

          {/* Right: Sticky Checkout Estimation Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-lg space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0D6EFD]">
                Ringkasan Checkout
              </span>
              <h3 className="text-lg font-extrabold text-[#071B4D] dark:text-white mt-0.5">
                Estimasi Biaya Pengantaran
              </h3>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Jenis Layanan</span>
                <span className="font-bold text-[#071B4D] dark:text-white">
                  {getServiceTypeLabel(serviceType)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Jarak Pengantaran</span>
                <span className="font-bold text-[#071B4D] dark:text-white">{calc.distanceKm} KM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Berat Barang</span>
                <span className="font-bold text-[#071B4D] dark:text-white">{calc.weightKg} KG</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                <span>Biaya Jarak + Tambahan Berat</span>
                <span>
                  {formatRp(calc.distanceFee)} + {formatRp(calc.weightFee)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F4F7FC] border border-blue-200/70 p-4 flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#071B4D] dark:text-slate-200">
                Estimasi Biaya Jasa
              </span>
              <span className="text-2xl font-extrabold text-[#0D6EFD]">
                {formatRp(calc.totalServiceFee)}
              </span>
            </div>

            <motion.button
              type="submit"
              disabled={submitting}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#071B4D] via-[#0D6EFD] to-[#071B4D] bg-[length:200%_auto] hover:bg-right text-white font-extrabold text-sm shadow-lg hover:shadow-xl transition-all duration-500 disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Menyimpan Pesanan...
                </>
              ) : (
                <>
                  <MessageCircle className="w-4 h-4" />
                  PESAN SEKARANG
                </>
              )}
            </motion.button>

            <p className="text-[11px] text-center text-slate-500 leading-relaxed">
              Pesanan disimpan otomatis ke database sebelum diteruskan ke WhatsApp Admin untuk penugasan kurir.
            </p>
          </div>
        </form>
      </motion.section>

      {/* 7. LAYANAN OFFLINE / MANUAL POSKO */}
      <motion.section
        initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45 }}
        className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
      >
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="w-12 h-12 rounded-2xl bg-[#071B4D] text-white flex items-center justify-center shrink-0 animate-karta-float">
            <Bike className="w-6 h-6 text-[#4DA3FF]" />
          </div>
          <div className="space-y-1.5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0D6EFD]">
              TIDAK MENGGUNAKAN WEBSITE?
            </span>
            <h3 className="text-xl font-extrabold text-[#071B4D] dark:text-white">
              Pesan Langsung ke Posko atau WhatsApp!
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {poskoInfo}
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#0D6EFD]" /> Sekretariat Kecamatan Cikancung
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#0D6EFD]" /> Senin–Minggu • 08.00–20.00 WIB
              </span>
            </div>
          </div>
        </div>

        <a
          href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
            "Halo Posko ANTAR KARTA Karang Taruna Kecamatan Cikancung, saya ingin memesan layanan antar secara manual."
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#0D6EFD] hover:bg-[#071B4D] text-white font-extrabold text-sm shadow-sm transition-colors shrink-0"
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp Posko
        </a>
      </motion.section>

      {/* MODAL SUKSES PEMESANAN */}
      <AnimatePresence>
        {successOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSuccessOrder(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.25 }}
              className="relative max-w-md w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xl space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSuccessOrder(null)}
                className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center space-y-2">
                <motion.div
                  initial={shouldReduceMotion ? false : { scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 280, damping: 18 }}
                  className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto"
                >
                  <CheckCircle2 className="w-8 h-8" />
                </motion.div>
                <h3 className="text-xl font-extrabold text-[#071B4D] dark:text-white">
                  Pesanan Berhasil Dicatat!
                </h3>
                <p className="text-xs text-slate-500">
                  Pesanan Anda telah tersimpan di sistem ANTAR KARTA Kecamatan Cikancung.
                </p>
              </div>

              <div className="rounded-2xl bg-[#F4F7FC] border border-slate-200 p-4 text-center">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Kode Pesanan
                </div>
                <div className="font-mono text-xl font-extrabold text-[#071B4D] dark:text-white mt-0.5">
                  {successOrder.orderCode}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4 text-xs space-y-1.5 text-slate-600 dark:text-slate-300">
                <div className="flex justify-between">
                  <span>Pelanggan</span>
                  <strong className="text-[#071B4D] dark:text-white">{successOrder.customerName}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Layanan</span>
                  <strong className="text-[#071B4D] dark:text-white">
                    {getServiceTypeLabel(successOrder.serviceType)}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Jarak / Berat</span>
                  <strong className="text-[#071B4D] dark:text-white">
                    {successOrder.distanceKm} KM / {successOrder.weightKg} KG
                  </strong>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-slate-100">
                  <span>Estimasi Biaya Jasa</span>
                  <strong className="text-[#0D6EFD] text-sm">
                    {formatRp(successOrder.totalServiceFee)}
                  </strong>
                </div>
              </div>

              <div className="rounded-2xl bg-blue-50/70 border border-blue-200 p-3.5 text-xs text-[#071B4D] dark:text-blue-200">
                <strong>Admin WhatsApp Tujuan:</strong> +{cleanWa} (Admin ANTAR KARTA Kecamatan Cikancung)
              </div>

              <button
                type="button"
                onClick={() => openOrderWhatsApp(successOrder)}
                className="w-full py-3.5 rounded-2xl bg-[#0D6EFD] hover:bg-[#071B4D] text-white font-extrabold text-sm shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Lanjutkan ke WhatsApp Admin
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
