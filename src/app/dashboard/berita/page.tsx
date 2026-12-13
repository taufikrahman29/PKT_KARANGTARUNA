"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Check, RotateCcw, X, Trash2, Upload } from "lucide-react";
import { ARTICLE_STATUS_LABELS } from "@/lib/constants";
import { useToast } from "@/components/ToastProvider";

interface ArticleRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  status: string;
  moderationNote: string | null;
  viewCount: number;
  createdAt: string;
  category: { id: string; name: string };
  villageUnit: { id: string; name: string } | null;
  author: { fullName: string };
}

interface CategoryOption {
  id: string;
  name: string;
}

export default function DashboardBeritaPage() {
  const { showToast } = useToast();
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Create form
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [location, setLocation] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("/images/demo-activity-1.svg");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadArticles = useCallback(async () => {
    const res = await fetch("/api/articles?scope=admin&limit=100");
    const data = await res.json();
    setArticles(data.articles || []);
    setCategories(data.categories || []);
    if (!categoryId && data.categories?.[0]) {
      setCategoryId(data.categories[0].id);
    }
  }, [categoryId]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const handleUploadCover = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("scope", "public");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setCoverImageUrl(data.url);
      showToast("Foto utama berhasil diunggah.", "success");
    } else {
      showToast(data.error || "Gagal unggah foto.", "error");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          categoryId,
          location,
          coverImageUrl,
          content,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal membuat berita.", "error");
        return;
      }
      showToast("Berita berhasil dipublikasikan!", "success");
      setTitle("");
      setLocation("");
      setContent("");
      loadArticles();
    } finally {
      setSubmitting(false);
    }
  };

  const handleModerate = async (id: string, moderationStatus: string) => {
    let moderationNote = "";
    if (moderationStatus === "REVISION" || moderationStatus === "REJECTED") {
      moderationNote = prompt("Masukkan catatan revisi/alasan untuk pengurus unit:") || "";
    }
    const res = await fetch(`/api/articles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ moderationStatus, moderationNote }),
    });
    if (res.ok) {
      showToast(`Status artikel diperbarui ke ${moderationStatus}.`, "success");
      loadArticles();
    } else {
      showToast("Gagal memoderasi artikel.", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus berita ini secara permanen?")) return;
    const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Berita dihapus.", "success");
      loadArticles();
    }
  };

  const filtered = statusFilter === "ALL" ? articles : articles.filter((a) => a.status === statusFilter);
  const pendingCount = articles.filter((a) => a.status === "PENDING").length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Manajemen Berita &amp; Moderasi Publikasi Unit Desa
        </h1>
        <p className="text-sm text-slate-600">
          Terbitkan berita tingkat kecamatan dan periksa/setujui kiriman berita dari 9 Karang Taruna Unit Desa.
        </p>
      </div>

      {/* Form Berita Kecamatan */}
      <form onSubmit={handleCreate} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-extrabold text-[#0B2545]">Tulis Berita Kecamatan Baru</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Judul Berita *</label>
            <input
              type="text"
              required
              minLength={5}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Kategori *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Lokasi Kegiatan</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Kecamatan Cikancung"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="flex items-center gap-3 pt-4">
            <img src={coverImageUrl} alt="Cover" className="w-16 h-12 rounded-xl object-cover border" />
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold cursor-pointer hover:bg-slate-50">
              <Upload className="w-4 h-4" /> Upload Foto Utama
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleUploadCover(e.target.files[0])}
              />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Isi Artikel *</label>
          <textarea
            rows={4}
            required
            minLength={20}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {submitting ? "Menerbitkan..." : "Publikasikan Berita"}
          </button>
        </div>
      </form>

      {/* Filter Status & Daftar Berita */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "ALL", label: `Semua (${articles.length})` },
              { id: "PENDING", label: `Menunggu Persetujuan (${pendingCount})` },
              { id: "APPROVED", label: "Disetujui" },
              { id: "REVISION", label: "Revisi" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  statusFilter === tab.id ? "bg-[#0B2545] text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filtered.map((a) => (
            <div key={a.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      ARTICLE_STATUS_LABELS[a.status]?.color || "bg-slate-100"
                    }`}
                  >
                    {ARTICLE_STATUS_LABELS[a.status]?.label || a.status}
                  </span>
                  <span className="text-xs font-semibold text-blue-700">
                    {a.villageUnit?.name || "Tingkat Kecamatan"}
                  </span>
                  <span className="text-xs text-slate-400">• {a.category.name}</span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">{a.title}</h3>
                <p className="text-xs text-slate-500">
                  Penulis: {a.author.fullName} • {a.viewCount} kunjungan
                </p>
                {a.moderationNote && (
                  <p className="text-xs text-orange-700 font-medium">Catatan: {a.moderationNote}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {a.status !== "APPROVED" && (
                  <button
                    type="button"
                    onClick={() => handleModerate(a.id, "APPROVED")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Setujui
                  </button>
                )}
                {a.status !== "REVISION" && (
                  <button
                    type="button"
                    onClick={() => handleModerate(a.id, "REVISION")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Minta Revisi
                  </button>
                )}
                {a.status !== "REJECTED" && (
                  <button
                    type="button"
                    onClick={() => handleModerate(a.id, "REJECTED")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Tolak
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(a.id)}
                  className="p-2 rounded-xl border border-slate-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

