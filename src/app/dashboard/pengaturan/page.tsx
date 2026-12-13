"use client";

import React, { useEffect, useState } from "react";
import { Save, Download, Shield, Upload } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

interface AuditRow {
  id: string;
  action: string;
  entity: string;
  details: string | null;
  ipAddress: string | null;
  createdAt: string;
  user: { username: string; fullName: string } | null;
}

export default function DashboardPengaturanPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState<Record<string, string>>({});
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/organization/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.profile) {
          setForm({
            heroTitle: d.profile.heroTitle || "",
            heroSubtitle: d.profile.heroSubtitle || "",
            heroImageUrl: d.profile.heroImageUrl || "",
            logoUrl: d.profile.logoUrl || "",
            address: d.profile.address || "",
            email: d.profile.email || "",
            phone: d.profile.phone || "",
            whatsappAdmin: d.profile.whatsappAdmin || "",
            whatsappAntarKarta: d.profile.whatsappAntarKarta || "",
            antarPoskoInfo: d.profile.antarPoskoInfo || "",
            instagramUrl: d.profile.instagramUrl || "",
            facebookUrl: d.profile.facebookUrl || "",
            youtubeUrl: d.profile.youtubeUrl || "",
          });
        }
      });

    fetch("/api/admin/audit-logs")
      .then((r) => (r.ok ? r.json() : { logs: [] }))
      .then((d) => setLogs(d.logs || []))
      .catch(() => {});
  }, []);

  const handleUpload = async (file: File, field: "heroImageUrl" | "logoUrl") => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("scope", "public");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setForm((f) => ({ ...f, [field]: data.url }));
      showToast("Gambar berhasil diunggah.", "success");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/organization/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) showToast("Pengaturan website disimpan!", "success");
      else showToast("Gagal menyimpan pengaturan.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Pengaturan Website, Backup &amp; Audit Log</h1>
          <p className="text-sm text-slate-600">Konfigurasi hero beranda, kontak WhatsApp resmi, backup database, dan riwayat aktivitas keamanan.</p>
        </div>
        <a
          href="/api/admin/backup"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
        >
          <Download className="w-4 h-4" /> Backup Database (JSON)
        </a>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Judul Hero Beranda</label>
            <input type="text" value={form.heroTitle || ""} onChange={(e) => setForm({ ...form, heroTitle: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Email Resmi</label>
            <input type="email" value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Subjudul Hero</label>
          <textarea rows={2} value={form.heroSubtitle || ""} onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <img src={form.logoUrl || "/images/logo-karta.png"} alt="Logo" className="w-12 h-12 rounded-xl border bg-white p-0.5 object-contain" />
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer">
              <Upload className="w-4 h-4" /> Ganti Logo
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], "logoUrl")} />
            </label>
          </div>
          <div className="flex items-center gap-3">
            <img src={form.heroImageUrl || "/images/hero-pemuda.svg"} alt="Hero" className="w-20 h-12 rounded-xl border object-cover" />
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer">
              <Upload className="w-4 h-4" /> Ganti Foto Hero
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], "heroImageUrl")} />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">No. Telepon Sekretariat</label>
            <input type="text" value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">WhatsApp Admin (628...)</label>
            <input type="text" value={form.whatsappAdmin || ""} onChange={(e) => setForm({ ...form, whatsappAdmin: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">WhatsApp ANTAR KARTA (628...)</label>
            <input type="text" value={form.whatsappAntarKarta || ""} onChange={(e) => setForm({ ...form, whatsappAntarKarta: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Alamat Sekretariat</label>
          <input type="text" value={form.address || ""} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Informasi Posko ANTAR KARTA</label>
          <textarea rows={2} value={form.antarPoskoInfo || ""} onChange={(e) => setForm({ ...form, antarPoskoInfo: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        </div>

        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer">
          <Save className="w-4 h-4" /> {saving ? "Menyimpan..." : "Simpan Pengaturan Website"}
        </button>
      </form>

      {/* Audit Log */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-5 border-b border-slate-100 flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#0B2545]" />
          <h2 className="font-extrabold text-slate-900">Audit Log Keamanan (100 Aktivitas Terbaru)</h2>
        </div>
        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">Waktu</th>
                <th className="px-4 py-3">Pengguna</th>
                <th className="px-4 py-3">Aksi</th>
                <th className="px-4 py-3">Detail</th>
                <th className="px-4 py-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-2.5 text-slate-500">{new Date(l.createdAt).toLocaleString("id-ID")}</td>
                  <td className="px-4 py-2.5 font-semibold">{l.user?.username || "Publik"}</td>
                  <td className="px-4 py-2.5 font-bold text-[#0B2545]">{l.action} ({l.entity})</td>
                  <td className="px-4 py-2.5 text-slate-700">{l.details || "-"}</td>
                  <td className="px-4 py-2.5 font-mono text-slate-400">{l.ipAddress || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

