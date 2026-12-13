"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Lock,
  Globe,
  MessageCircle,
  Archive,
  Send,
  Download,
  FileText,
  Upload,
} from "lucide-react";
import { COMPLAINT_CATEGORIES, COMPLAINT_STATUS_LABELS } from "@/lib/constants";
import { useToast } from "@/components/ToastProvider";

interface ComplaintRecord {
  id: string;
  ticketNumber: string;
  reporterName: string | null;
  reporterWhatsapp: string;
  category: string;
  title: string;
  description: string;
  incidentLocation: string;
  photoUrl: string | null;
  documentUrl: string | null;
  privacyMode: string;
  targetAdminLabel?: string | null;
  targetAdminName?: string | null;
  status: string;
  rejectionReason: string | null;
  isArchived: boolean;
  createdAt: string;
  village: { id: string; name: string };
  history: Array<{ id: string; status: string; note: string | null; changedBy: string | null; createdAt: string }>;
  responses: Array<{ id: string; message: string; evidenceUrl: string | null; createdAt: string; responder: { fullName: string } }>;
}

export default function DashboardPengaduanPage() {
  const { showToast } = useToast();
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [villages, setVillages] = useState<Array<{ id: string; name: string }>>([]);
  const [selected, setSelected] = useState<ComplaintRecord | null>(null);
  const [villageFilter, setVillageFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  // Follow-up state
  const [nextStatus, setNextStatus] = useState("DITERIMA");
  const [statusNote, setStatusNote] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [responseMessage, setResponseMessage] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadComplaints = useCallback(async () => {
    const qs = new URLSearchParams({ mode: "admin", archived: String(showArchived) });
    if (villageFilter) qs.set("villageId", villageFilter);
    if (categoryFilter) qs.set("category", categoryFilter);
    if (statusFilter) qs.set("status", statusFilter);

    const [compRes, pubRes] = await Promise.all([
      fetch(`/api/complaints?${qs.toString()}`),
      fetch("/api/complaints"),
    ]);
    const compData = await compRes.json();
    const pubData = await pubRes.json();
    setComplaints(compData.complaints || []);
    setVillages(pubData.villages || []);
  }, [villageFilter, categoryFilter, statusFilter, showArchived]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const selectComplaint = (c: ComplaintRecord) => {
    setSelected(c);
    setNextStatus(c.status);
    setRejectionReason(c.rejectionReason || "");
    setStatusNote("");
    setResponseMessage("");
    setEvidenceUrl(null);
  };

  const handleUploadEvidence = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("scope", "public");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setEvidenceUrl(data.url);
      showToast("Bukti tindak lanjut diunggah.", "success");
    } else {
      showToast(data.error || "Gagal mengunggah bukti.", "error");
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/complaints/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          statusNote,
          rejectionReason: nextStatus === "TIDAK_DAPAT_DITINDAKLANJUTI" ? rejectionReason : null,
          responseMessage,
          evidenceUrl,
          isPublic: selected.privacyMode !== "RAHASIA",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal menyimpan tindak lanjut.", "error");
        return;
      }
      showToast("Tindak lanjut laporan disimpan.", "success");
      setSelected(data.complaint);
      setStatusNote("");
      setResponseMessage("");
      loadComplaints();
    } finally {
      setSaving(false);
    }
  };

  const handleArchiveToggle = async (c: ComplaintRecord) => {
    const res = await fetch(`/api/complaints/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: !c.isArchived }),
    });
    if (res.ok) {
      showToast(c.isArchived ? "Laporan dipulihkan dari arsip." : "Laporan diarsipkan.", "success");
      setSelected(null);
      loadComplaints();
    }
  };

  const handleExportCsv = () => {
    const headers = ["No Tiket", "Tanggal", "Desa", "Kategori", "Judul", "Privasi", "Status"];
    const rows = complaints.map((c) => [
      c.ticketNumber,
      new Date(c.createdAt).toISOString().slice(0, 10),
      c.village.name,
      c.category,
      `"${c.title.replace(/"/g, '""')}"`,
      c.privacyMode,
      c.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-pengaduan-cikancung-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Dashboard Pengaduan &amp; Aspirasi Masyarakat
          </h1>
          <p className="text-sm text-slate-600">
            Verifikasi laporan, ubah status, berikan tanggapan, unggah bukti tindak lanjut, dan buat laporan per desa/kategori.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" /> Ekspor Laporan CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <select
          value={villageFilter}
          onChange={(e) => setVillageFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
        >
          <option value="">Semua Desa</option>
          {villages.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
        >
          <option value="">Semua Kategori</option>
          {COMPLAINT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
        >
          <option value="">Semua Status</option>
          {Object.entries(COMPLAINT_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
        <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 px-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            className="accent-[#0B2545]"
          />
          Tampilkan Arsip
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* List */}
        <div className="lg:col-span-5 space-y-3">
          {complaints.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
              Tidak ada pengaduan yang sesuai.
            </div>
          ) : (
            complaints.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => selectComplaint(c)}
                className={`w-full text-left bg-white rounded-2xl border p-4 transition-all cursor-pointer ${
                  selected?.id === c.id
                    ? "border-[#0B2545] ring-2 ring-blue-600/20"
                    : "border-slate-200 hover:border-blue-400"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-mono text-[11px] font-bold text-slate-600">{c.ticketNumber}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      COMPLAINT_STATUS_LABELS[c.status]?.color || "bg-slate-100"
                    }`}
                  >
                    {COMPLAINT_STATUS_LABELS[c.status]?.label || c.status}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{c.title}</h3>
                <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5">
                  <span>{c.village.name} • {c.category}</span>
                  <span className="inline-flex items-center gap-1 font-bold">
                    {c.privacyMode === "RAHASIA" ? (
                      <><Lock className="w-3 h-3 text-rose-600" /> Rahasia</>
                    ) : (
                      <><Globe className="w-3 h-3 text-blue-700" /> Terbuka</>
                    )}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Detail & Action Panel */}
        <div className="lg:col-span-7">
          {!selected ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              Pilih salah satu pengaduan di sebelah kiri untuk memeriksa detail dan menindaklanjuti.
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="font-mono text-xs font-bold text-blue-700">
                    {selected.ticketNumber}
                  </span>
                  <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">{selected.title}</h2>
                  <p className="text-xs text-slate-500">
                    {selected.village.name} • {selected.category} • {selected.incidentLocation}
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={`https://wa.me/${selected.reporterWhatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                      `Halo, kami dari Tim Pengaduan Karang Taruna Kecamatan Cikancung menindaklanjuti laporan tiket ${selected.ticketNumber}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Hubungi Pelapor
                  </a>
                  <button
                    type="button"
                    onClick={() => handleArchiveToggle(selected)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" /> {selected.isArchived ? "Pulihkan" : "Arsipkan"}
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 text-sm space-y-2">
                <div className="text-xs text-slate-500 flex flex-wrap gap-3">
                  <span>Pelapor: <strong className="text-slate-900">{selected.reporterName || "Anonim"}</strong> ({selected.reporterWhatsapp})</span>
                  {selected.targetAdminName && (
                    <span>Tujuan: <strong className="text-blue-700">{selected.targetAdminLabel} — {selected.targetAdminName}</strong></span>
                  )}
                </div>
                <p className="text-slate-800 whitespace-pre-line">{selected.description}</p>
                {(selected.photoUrl || selected.documentUrl) && (
                  <div className="flex flex-wrap gap-3 pt-2">
                    {selected.photoUrl && (
                      <a
                        href={selected.photoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#0B2545]"
                      >
                        <FileText className="w-3.5 h-3.5" /> Lihat Foto Bukti
                      </a>
                    )}
                    {selected.documentUrl && (
                      <a
                        href={selected.documentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#0B2545]"
                      >
                        <FileText className="w-3.5 h-3.5" /> Buka Dokumen Pendukung
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Tindak Lanjut Form */}
              <form onSubmit={handleUpdate} className="space-y-4 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Ubah Status</label>
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      {Object.entries(COMPLAINT_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Catatan Perubahan Status</label>
                    <input
                      type="text"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="Contoh: Koordinasi dengan Pemdes"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {nextStatus === "TIDAK_DAPAT_DITINDAKLANJUTI" && (
                  <div>
                    <label className="block text-xs font-bold text-rose-700 mb-1">
                      Alasan Tidak Dapat Ditindaklanjuti (Wajib) *
                    </label>
                    <input
                      type="text"
                      required
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="w-full rounded-xl border border-rose-300 px-3 py-2 text-sm"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tanggapan Resmi Petugas (Opsional)
                  </label>
                  <textarea
                    rows={3}
                    value={responseMessage}
                    onChange={(e) => setResponseMessage(e.target.value)}
                    placeholder="Tulis tanggapan untuk pelapor..."
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold cursor-pointer hover:bg-slate-50">
                    <Upload className="w-4 h-4" />
                    {evidenceUrl ? "Bukti Terunggah ✓" : "Upload Bukti Tindak Lanjut"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleUploadEvidence(e.target.files[0])}
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    {saving ? "Menyimpan..." : "Simpan Tindak Lanjut"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

