"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Truck, Users, DollarSign, Plus, Download, Trash2, Settings } from "lucide-react";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { getServiceTypeLabel } from "@/lib/antarkarta";
import { useToast } from "@/components/ToastProvider";

interface OrderRow {
  id: string;
  orderCode: string;
  serviceType: string;
  pickupAddress: string;
  destinationAddress: string;
  distanceKm: number;
  weightKg: number;
  itemDescription: string;
  totalServiceFee: number;
  orderSource: string;
  status: string;
  createdAt: string;
  customer: { name: string; whatsapp: string };
  driver: { id: string; fullName: string } | null;
  transaction: { paymentStatus: string; paymentMethod: string; amountPaid: number } | null;
}

interface DriverRow {
  id: string;
  fullName: string;
  whatsapp: string;
  vehicleType: string;
  plateNumber: string | null;
  area: string;
  status: string;
  isActive: boolean;
}

interface CustomerRow {
  id: string;
  name: string;
  whatsapp: string;
  address: string | null;
  _count: { orders: number };
}

export default function DashboardAntarKartaPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"orders" | "drivers" | "customers" | "tariffs">("orders");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [stats, setStats] = useState({ totalOrders: 0, activeOrders: 0, completedOrders: 0, totalRevenue: 0 });

  // Tariff config
  const [baseRate, setBaseRate] = useState(10000);
  const [freeWeight, setFreeWeight] = useState(10);
  const [extraPerKg, setExtraPerKg] = useState(2000);

  // New Manual Order (Posko / WA)
  const [showManualForm, setShowManualForm] = useState(false);
  const [mName, setMName] = useState("");
  const [mWa, setMWa] = useState("");
  const [mType, setMType] = useState("ANTAR_BARANG");
  const [mPickup, setMPickup] = useState("");
  const [mDest, setMDest] = useState("");
  const [mDist, setMDist] = useState("3");
  const [mWeight, setMWeight] = useState("5");
  const [mItem, setMItem] = useState("");
  const [mSource, setMSource] = useState("POSKO");

  // New Driver
  const [dName, setDName] = useState("");
  const [dWa, setDWa] = useState("");
  const [dPlate, setDPlate] = useState("");
  const [dArea, setDArea] = useState("Kecamatan Cikancung");

  const loadAll = useCallback(async () => {
    const res = await fetch("/api/antarkarta/orders");
    const data = await res.json();
    setOrders(data.orders || []);
    setDrivers(data.drivers || []);
    setCustomers(data.customers || []);
    if (data.stats) setStats(data.stats);
    if (data.tariffConfig) {
      setBaseRate(data.tariffConfig.antarBaseRatePer3Km);
      setFreeWeight(data.tariffConfig.antarFreeWeightKg);
      setExtraPerKg(data.tariffConfig.antarExtraPerKg);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleOrderUpdate = async (id: string, patch: Record<string, unknown>) => {
    const res = await fetch("/api/antarkarta/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      showToast("Pesanan diperbarui.", "success");
      loadAll();
    } else {
      showToast("Gagal memperbarui pesanan.", "error");
    }
  };

  const handleManualOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/antarkarta/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: mName,
        customerWhatsapp: mWa,
        serviceType: mType,
        pickupAddress: mPickup,
        destinationAddress: mDest,
        distanceKm: Number(mDist),
        weightKg: Number(mWeight),
        itemDescription: mItem,
        orderSource: mSource,
      }),
    });
    if (res.ok) {
      showToast("Pesanan manual dicatat!", "success");
      setShowManualForm(false);
      setMName("");
      setMWa("");
      setMPickup("");
      setMDest("");
      setMItem("");
      loadAll();
    } else {
      const d = await res.json();
      showToast(d.error || "Gagal mencatat pesanan.", "error");
    }
  };

  const handleAddDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/antarkarta/drivers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: dName, whatsapp: dWa, plateNumber: dPlate, area: dArea }),
    });
    if (res.ok) {
      showToast("Driver baru ditambahkan.", "success");
      setDName("");
      setDWa("");
      setDPlate("");
      loadAll();
    }
  };

  const handleDeleteDriver = async (id: string) => {
    if (!confirm("Hapus driver ini?")) return;
    await fetch(`/api/antarkarta/drivers?id=${id}`, { method: "DELETE" });
    loadAll();
  };

  const handleSaveTariff = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/organization/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        antarBaseRatePer3Km: Number(baseRate),
        antarFreeWeightKg: Number(freeWeight),
        antarExtraPerKg: Number(extraPerKg),
      }),
    });
    if (res.ok) showToast("Pengaturan tarif ANTAR KARTA disimpan.", "success");
  };

  const exportCsv = () => {
    const headers = ["Kode", "Tanggal", "Pelanggan", "Layanan", "Jarak(KM)", "Berat(KG)", "Biaya Jasa", "Sumber", "Status", "Driver"];
    const rows = orders.map((o) => [
      o.orderCode,
      new Date(o.createdAt).toISOString().slice(0, 10),
      `"${o.customer.name}"`,
      o.serviceType,
      o.distanceKm,
      o.weightKg,
      o.totalServiceFee,
      o.orderSource,
      o.status,
      `"${o.driver?.fullName || "-"}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-antarkarta-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Dashboard ANTAR KARTA</h1>
          <p className="text-sm text-slate-600">
            Kelola pesanan masuk, penugasan driver, data pelanggan, tarif, riwayat transaksi, dan laporan pendapatan.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowManualForm((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Input Pesanan Posko/WA
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer"
          >
            <Download className="w-4 h-4" /> Ekspor Laporan CSV
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Total Pesanan</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totalOrders}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Pesanan Aktif</div>
          <div className="text-2xl font-extrabold text-blue-700 mt-1">{stats.activeOrders}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Pesanan Selesai</div>
          <div className="text-2xl font-extrabold text-blue-700 mt-1">{stats.completedOrders}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5 text-blue-700" /> Total Pendapatan Jasa
          </div>
          <div className="text-2xl font-extrabold text-[#0B2545] mt-1">
            Rp{stats.totalRevenue.toLocaleString("id-ID")}
          </div>
        </div>
      </div>

      {/* Manual Order Form */}
      {showManualForm && (
        <form onSubmit={handleManualOrder} className="bg-white rounded-3xl border border-blue-200 p-6 space-y-4 shadow-sm">
          <h2 className="text-sm font-extrabold text-[#0B2545]">Catat Pesanan Manual (Posko / WhatsApp)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" required placeholder="Nama Pelanggan" value={mName} onChange={(e) => setMName(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input type="tel" required placeholder="No. WhatsApp" value={mWa} onChange={(e) => setMWa(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <select value={mSource} onChange={(e) => setMSource(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white">
              <option value="POSKO">Via Posko Offline</option>
              <option value="WHATSAPP">Via WhatsApp Manual</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select value={mType} onChange={(e) => setMType(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white">
              <option value="ANTAR_BARANG">Antar Barang</option>
              <option value="JASA_BELI_BARANG">Jasa Beli Barang</option>
              <option value="ANTAR_DOKUMEN">Antar Dokumen</option>
            </select>
            <input type="number" step="0.5" required placeholder="Jarak (KM)" value={mDist} onChange={(e) => setMDist(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input type="number" step="0.5" required placeholder="Berat (KG)" value={mWeight} onChange={(e) => setMWeight(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" required placeholder="Alamat Penjemputan" value={mPickup} onChange={(e) => setMPickup(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input type="text" required placeholder="Alamat Tujuan" value={mDest} onChange={(e) => setMDest(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <input type="text" required placeholder="Deskripsi barang/pesanan" value={mItem} onChange={(e) => setMItem(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowManualForm(false)} className="px-4 py-2 rounded-xl border text-xs font-bold">Batal</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer">Simpan Pesanan</button>
          </div>
        </form>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "orders", label: `Pesanan & Transaksi (${orders.length})`, icon: Truck },
          { id: "drivers", label: `Data Driver (${drivers.length})`, icon: Users },
          { id: "customers", label: `Data Pelanggan (${customers.length})`, icon: Users },
          { id: "tariffs", label: "Pengaturan Tarif", icon: Settings },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === t.id ? "bg-[#0B2545] text-white" : "bg-white border border-slate-200 text-slate-700"
            }`}
          >
            <t.icon className="w-3.5 h-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "orders" && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">Kode &amp; Sumber</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Rute &amp; Detail</th>
                <th className="px-4 py-3">Biaya Jasa</th>
                <th className="px-4 py-3">Tugaskan Driver</th>
                <th className="px-4 py-3">Status Pesanan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3">
                    <div className="font-mono font-bold text-slate-900">{o.orderCode}</div>
                    <div className="text-[10px] text-slate-500">{o.orderSource}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{o.customer.name}</div>
                    <div className="text-slate-500">{o.customer.whatsapp}</div>
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <div className="font-semibold text-blue-800">{getServiceTypeLabel(o.serviceType)}</div>
                    <div className="text-slate-600 truncate">{o.pickupAddress} → {o.destinationAddress}</div>
                    <div className="text-[11px] text-slate-500">{o.distanceKm} KM • {o.weightKg} KG • {o.itemDescription}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-[#0B2545]">
                      Rp{o.totalServiceFee.toLocaleString("id-ID")}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {o.transaction?.paymentStatus || "BELUM_LUNAS"}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={o.driver?.id || ""}
                      onChange={(e) => handleOrderUpdate(o.id, { driverId: e.target.value })}
                      className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs bg-white"
                    >
                      <option value="">-- Pilih Driver --</option>
                      {drivers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.fullName} ({d.status})
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => handleOrderUpdate(o.id, { status: e.target.value })}
                      className={`rounded-lg border px-2 py-1.5 text-xs font-bold ${
                        ORDER_STATUS_LABELS[o.status]?.color || "bg-white"
                      }`}
                    >
                      {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "drivers" && (
        <div className="space-y-6">
          <form onSubmit={handleAddDriver} className="bg-white rounded-3xl border border-slate-200 p-6 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
            <div>
              <label className="block text-xs font-bold mb-1">Nama Driver *</label>
              <input type="text" required value={dName} onChange={(e) => setDName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">No. WhatsApp *</label>
              <input type="tel" required value={dWa} onChange={(e) => setDWa(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Plat Nomor</label>
              <input type="text" value={dPlate} onChange={(e) => setDPlate(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Area Tugas</label>
              <input type="text" value={dArea} onChange={(e) => setDArea(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="py-2.5 px-4 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer">
              + Tambah Driver
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {drivers.map((d) => (
              <div key={d.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold mb-1">
                    {d.status}
                  </span>
                  <h3 className="font-bold text-slate-900 text-sm">{d.fullName}</h3>
                  <p className="text-xs text-slate-500">{d.whatsapp} • {d.plateNumber || "-"}</p>
                  <p className="text-xs text-slate-600 mt-1">{d.area}</p>
                </div>
                <button onClick={() => handleDeleteDriver(d.id)} className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "customers" && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Nama Pelanggan</th>
                <th className="px-4 py-3">Nomor WhatsApp</th>
                <th className="px-4 py-3">Alamat Terakhir</th>
                <th className="px-4 py-3">Total Pesanan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-bold text-slate-900">{c.name}</td>
                  <td className="px-4 py-3 text-slate-600">{c.whatsapp}</td>
                  <td className="px-4 py-3 text-slate-600">{c.address || "-"}</td>
                  <td className="px-4 py-3 font-bold text-blue-700">{c._count.orders}x</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "tariffs" && (
        <form onSubmit={handleSaveTariff} className="bg-white rounded-3xl border border-slate-200 p-6 max-w-xl space-y-4">
          <h2 className="text-base font-extrabold text-[#0B2545]">Pengaturan Tarif ANTAR KARTA</h2>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Tarif Dasar per 3 KM (Rp)</label>
            <input type="number" value={baseRate} onChange={(e) => setBaseRate(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Batas Berat Gratis Tambahan (KG)</label>
            <input type="number" value={freeWeight} onChange={(e) => setFreeWeight(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Biaya Tambahan per 1 KG di atas batas (Rp)</label>
            <input type="number" value={extraPerKg} onChange={(e) => setExtraPerKg(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer">
            Simpan Konfigurasi Tarif
          </button>
        </form>
      )}
    </div>
  );
}

