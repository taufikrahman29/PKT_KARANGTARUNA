"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, Download } from "lucide-react";

interface OverviewData {
  metrics: {
    totalArticles: number;
    pendingArticles: number;
    totalMembers: number;
    totalUnits: number;
    totalEvents: number;
    totalComplaints: number;
    unprocessedComplaints: number;
    totalOrders: number;
    completedOrders: number;
    totalRevenue: number;
    visitorCount: number;
  };
  reports: {
    complaintsByVillage: Array<{ id: string; name: string; _count: { complaints: number } }>;
    complaintsByCategory: Array<{ category: string; _count: { id: number } }>;
    articlesByUnit: Array<{ id: string; name: string; _count: { articles: number; events: number; galleries: number } }>;
  };
}

export default function DashboardLaporanPage() {
  const [data, setData] = useState<OverviewData | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => setData(d));
  }, []);

  if (!data) return <div className="p-6 text-sm text-slate-500">Memuat statistik &amp; laporan...</div>;

  const exportSummaryCsv = () => {
    const lines = [
      "LAPORAN RINGKASAN PORTAL DIGITAL KARANG TARUNA KECAMATAN CIKANCUNG",
      `Tanggal Cetak,${new Date().toISOString().slice(0, 10)}`,
      `Total Pengunjung,${data.metrics.visitorCount}`,
      `Total Berita Tayang,${data.metrics.totalArticles}`,
      `Total Pengaduan,${data.metrics.totalComplaints}`,
      `Total Pesanan ANTAR KARTA,${data.metrics.totalOrders}`,
      `Total Pendapatan ANTAR KARTA,Rp${data.metrics.totalRevenue}`,
      "",
      "PENGADUAN PER DESA",
      ...data.reports.complaintsByVillage.map((v) => `${v.name},${v._count.complaints}`),
      "",
      "PUBLIKASI PER UNIT DESA",
      "Unit Desa,Berita,Agenda,Galeri",
      ...data.reports.articlesByUnit.map((u) => `${u.name},${u._count.articles},${u._count.events},${u._count.galleries}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `statistik-portal-karta-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Statistik &amp; Laporan Terpadu</h1>
          <p className="text-sm text-slate-600">Rekap aktivitas organisasi, partisipasi 9 unit desa, pengaduan masyarakat, dan ANTAR KARTA.</p>
        </div>
        <button
          type="button"
          onClick={exportSummaryCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" /> Ekspor Rekap CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pengaduan per Desa */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#0B2545]" /> Pengaduan Berdasarkan Desa
          </h2>
          <div className="space-y-2.5">
            {data.reports.complaintsByVillage.map((v) => (
              <div key={v.id} className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-medium text-slate-700">{v.name}</span>
                <span className="font-extrabold text-[#0B2545] bg-blue-50 px-2.5 py-0.5 rounded-full">
                  {v._count.complaints}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Pengaduan per Kategori */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#0B2545]" /> Pengaduan Berdasarkan Kategori
          </h2>
          <div className="space-y-2.5">
            {data.reports.complaintsByCategory.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada data pengaduan.</p>
            ) : (
              data.reports.complaintsByCategory.map((c) => (
                <div key={c.category} className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium text-slate-700">{c.category}</span>
                  <span className="font-extrabold text-[#0B2545] bg-blue-50 px-2.5 py-0.5 rounded-full">
                    {c._count.id}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Rekap 9 Unit Desa */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-sm">
        <div className="p-5 border-b border-slate-100">
          <h2 className="font-extrabold text-slate-900">Keaktifan 9 Karang Taruna Unit Desa</h2>
        </div>
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Unit Desa</th>
              <th className="px-4 py-3">Berita/Artikel</th>
              <th className="px-4 py-3">Agenda</th>
              <th className="px-4 py-3">Galeri</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.reports.articlesByUnit.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-bold text-slate-900">{u.name}</td>
                <td className="px-4 py-3">{u._count.articles}</td>
                <td className="px-4 py-3">{u._count.events}</td>
                <td className="px-4 py-3">{u._count.galleries}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

