"use client";

import React, { useEffect, useState } from "react";
import { Save, Upload } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export default function DashboardProfilPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/organization/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.profile) {
          setForm({
            name: d.profile.name || "",
            tagline: d.profile.tagline || "",
            subTagline: d.profile.subTagline || "",
            chairpersonName: d.profile.chairpersonName || "",
            chairpersonTitle: d.profile.chairpersonTitle || "",
            chairpersonPhoto: d.profile.chairpersonPhoto || "",
            chairpersonWelcome: d.profile.chairpersonWelcome || "",
            shortProfile: d.profile.shortProfile || "",
            history: d.profile.history || "",
            vision: d.profile.vision || "",
            mission: d.profile.mission || "",
            objectives: d.profile.objectives || "",
            dutiesAndFunctions: d.profile.dutiesAndFunctions || "",
            workPrograms: d.profile.workPrograms || "",
            orgIdentity: d.profile.orgIdentity || "",
            workArea: d.profile.workArea || "",
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handlePhotoUpload = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("scope", "public");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setForm((f) => ({ ...f, chairpersonPhoto: data.url }));
      showToast("Foto ketua berhasil diunggah.", "success");
    } else {
      showToast(data.error || "Gagal mengunggah foto.", "error");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/organization/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal menyimpan perubahan.", "error");
        return;
      }
      showToast("Profil organisasi berhasil diperbarui!", "success");
    } catch {
      showToast("Kesalahan jaringan.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-6 text-sm text-slate-500">Memuat profil organisasi...</div>;

  const textAreas: Array<{ key: string; label: string; rows?: number }> = [
    { key: "shortProfile", label: "Profil Singkat (Ditampilkan di Beranda)", rows: 3 },
    { key: "chairpersonWelcome", label: "Sambutan Ketua Karang Taruna Kecamatan", rows: 5 },
    { key: "history", label: "Sejarah Karang Taruna", rows: 4 },
    { key: "vision", label: "Visi Organisasi", rows: 3 },
    { key: "mission", label: "Misi Organisasi", rows: 5 },
    { key: "objectives", label: "Tujuan Organisasi", rows: 4 },
    { key: "dutiesAndFunctions", label: "Tugas dan Fungsi", rows: 4 },
    { key: "workPrograms", label: "Program Kerja", rows: 5 },
    { key: "orgIdentity", label: "Identitas Organisasi", rows: 4 },
    { key: "workArea", label: "Wilayah Kerja", rows: 3 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Manajemen Profil Organisasi</h1>
        <p className="text-sm text-slate-600">
          Perbarui konten halaman Beranda &amp; Tentang Kami secara langsung tanpa mengubah kode program.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nama Organisasi</label>
            <input
              type="text"
              value={form.name || ""}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Tagline Utama</label>
            <input
              type="text"
              value={form.tagline || ""}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-[#0B2545]">Identitas Ketua Karang Taruna Kecamatan</h2>
          <div className="flex flex-wrap items-center gap-4">
            <img
              src={form.chairpersonPhoto || "/images/avatar-placeholder.svg"}
              alt="Foto Ketua"
              className="w-16 h-16 rounded-2xl object-cover border border-blue-200 bg-white"
            />
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer">
              <Upload className="w-4 h-4" />
              Ganti Foto Ketua
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])}
              />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nama Ketua</label>
              <input
                type="text"
                value={form.chairpersonName || ""}
                onChange={(e) => setForm({ ...form, chairpersonName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Keterangan Jabatan / Periode</label>
              <input
                type="text"
                value={form.chairpersonTitle || ""}
                onChange={(e) => setForm({ ...form, chairpersonTitle: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {textAreas.map((field) => (
            <div key={field.key}>
              <label className="block text-xs font-bold text-slate-700 mb-1">{field.label}</label>
              <textarea
                rows={field.rows || 4}
                value={form[field.key] || ""}
                onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#0B2545] hover:bg-blue-800 text-white font-extrabold text-sm cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? "Menyimpan..." : "Simpan Perubahan Profil"}
          </button>
        </div>
      </form>
    </div>
  );
}

