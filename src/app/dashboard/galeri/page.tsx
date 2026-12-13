"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Upload, Check, Trash2 } from "lucide-react";
import { GALLERY_CATEGORIES } from "@/lib/constants";
import { useToast } from "@/components/ToastProvider";

interface GalleryRow {
  id: string;
  title: string;
  category: string;
  status: string;
  coverUrl: string | null;
  villageUnit: { name: string } | null;
  items: Array<{ id: string; url: string; mediaType: string }>;
}

export default function DashboardGaleriPage() {
  const { showToast } = useToast();
  const [galleries, setGalleries] = useState<GalleryRow[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(GALLERY_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [items, setItems] = useState<Array<{ mediaType: "PHOTO" | "VIDEO"; url: string; caption: string }>>([]);

  const loadGalleries = useCallback(async () => {
    const res = await fetch("/api/galleries?scope=admin");
    const data = await res.json();
    setGalleries(data.galleries || []);
  }, []);

  useEffect(() => {
    loadGalleries();
  }, [loadGalleries]);

  const handleFileUpload = async (file: File, mediaType: "PHOTO" | "VIDEO") => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("scope", mediaType === "VIDEO" ? "video" : "public");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setItems((prev) => [...prev, { mediaType, url: data.url, caption: title || file.name }]);
      showToast("Media berhasil diunggah.", "success");
    } else {
      showToast(data.error || "Gagal unggah media.", "error");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      showToast("Unggah minimal 1 foto atau video terlebih dahulu.", "error");
      return;
    }
    const res = await fetch("/api/galleries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, category, description, items }),
    });
    if (res.ok) {
      showToast("Album galeri berhasil ditambahkan.", "success");
      setTitle("");
      setDescription("");
      setItems([]);
      loadGalleries();
    }
  };

  const handleApprove = async (id: string) => {
    await fetch("/api/galleries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "APPROVED" }),
    });
    showToast("Album disetujui.", "success");
    loadGalleries();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus album galeri ini?")) return;
    await fetch(`/api/galleries?id=${id}`, { method: "DELETE" });
    showToast("Album dihapus.", "success");
    loadGalleries();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Manajemen Galeri &amp; Dokumentasi</h1>
        <p className="text-sm text-slate-600">Unggah album foto/video kegiatan dan setujui dokumentasi unit desa.</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-extrabold text-[#0B2545]">Buat Album Galeri Baru</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="text" required placeholder="Judul Album Kegiatan" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white">
            {GALLERY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <textarea rows={2} placeholder="Deskripsi singkat album" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />

        <div className="flex flex-wrap gap-3">
          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold cursor-pointer hover:bg-slate-50">
            <Upload className="w-4 h-4" /> Upload Foto (JPG/PNG/WebP)
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], "PHOTO")} />
          </label>
          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold cursor-pointer hover:bg-slate-50">
            <Upload className="w-4 h-4" /> Upload Video (MP4/WebM)
            <input type="file" accept="video/mp4,video/webm" className="hidden" onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], "VIDEO")} />
          </label>
        </div>

        {items.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {items.map((it, idx) => (
              <span key={idx} className="px-3 py-1 rounded-full bg-blue-50 text-blue-800 text-xs font-bold">
                {it.mediaType} #{idx + 1}
              </span>
            ))}
          </div>
        )}

        <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer">
          <Plus className="w-4 h-4" /> Simpan Album Galeri
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {galleries.map((g) => (
          <div key={g.id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
            <img src={g.coverUrl || "/images/demo-activity-1.svg"} alt={g.title} className="w-full h-40 object-cover" />
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex justify-between text-[11px] font-bold">
                  <span className="text-blue-700">{g.category}</span>
                  <span className={g.status === "APPROVED" ? "text-blue-700" : "text-amber-600"}>{g.status}</span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm mt-1">{g.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{g.villageUnit?.name || "Kecamatan"} • {g.items.length} item</p>
              </div>
              <div className="flex gap-2 pt-2 border-t border-slate-100">
                {g.status !== "APPROVED" && (
                  <button onClick={() => handleApprove(g.id)} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
                    <Check className="w-3.5 h-3.5" /> Setujui
                  </button>
                )}
                <button onClick={() => handleDelete(g.id)} className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold flex items-center gap-1 cursor-pointer ml-auto">
                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

