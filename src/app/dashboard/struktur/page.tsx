"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Printer,
  CheckCircle2,
  XCircle,
  ArrowUp,
  ArrowDown,
  FileText,
  Search,
  Users,
  FolderCog,
  Save,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";

interface Position {
  id: string;
  name: string;
  tierLevel: number;
  sortOrder: number;
}

interface Department {
  id: string;
  name: string;
  sortOrder: number;
}

interface Member {
  id: string;
  fullName: string;
  academicTitle: string | null;
  photoUrl: string | null;
  positionId: string;
  departmentId: string | null;
  taskDescription: string | null;
  period: string;
  hierarchyOrder: number;
  isActive: boolean;
  position: Position;
  department: Department | null;
}

interface LegalDoc {
  skNumber: string;
  title: string;
  period: string;
  statusLabel: string;
  etapkanDate: string;
  signatoryName: string;
  signatoryRole: string;
  mainPdfUrl: string | null;
  lampiran1Url: string | null;
  lampiran2Url: string | null;
  lampiran3Url: string | null;
}

export default function DashboardStrukturPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"members" | "departments" | "legal">("members");
  const [positions, setPositions] = useState<Position[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("ALL");

  // Member Form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [academicTitle, setAcademicTitle] = useState("");
  const [photoUrl, setPhotoUrl] = useState("/images/avatar-placeholder.svg");
  const [positionId, setPositionId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [period, setPeriod] = useState("2025–2030");
  const [hierarchyOrder, setHierarchyOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  // Department Manager
  const [newDeptName, setNewDeptName] = useState("");
  const [editDeptId, setEditDeptId] = useState<string | null>(null);
  const [editDeptName, setEditDeptName] = useState("");

  // Legal SK PAW Manager
  const [legal, setLegal] = useState<LegalDoc>({
    skNumber: "01.016/KEP/PKT-KEC-CKC/X/2026",
    title: "Penetapan Pengurus Karang Taruna Kecamatan Cikancung Pergantian Antar Waktu (PAW).",
    period: "2025–2030",
    statusLabel: "Pergantian Antar Waktu (PAW)",
    etapkanDate: "Oktober 2026",
    signatoryName: "Ridwan Nur Rohman",
    signatoryRole: "Ketua Pengurus Karang Taruna Kecamatan Cikancung",
    mainPdfUrl: null,
    lampiran1Url: null,
    lampiran2Url: null,
    lampiran3Url: null,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [structRes, legalRes] = await Promise.all([
        fetch("/api/organization/structure?includeInactive=true"),
        fetch("/api/organization/legal"),
      ]);
      const data = await structRes.json();
      const legalData = await legalRes.json();

      setPositions(data.positions || []);
      setDepartments(data.departments || []);
      setMembers(data.members || []);
      if (!positionId && data.positions?.[0]) setPositionId(data.positions[0].id);
      if (!departmentId && data.departments?.[0]) setDepartmentId(data.departments[0].id);
      if (legalData.legal) setLegal(legalData.legal);
    } finally {
      setLoading(false);
    }
  }, [positionId, departmentId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const resetForm = () => {
    setEditingId(null);
    setFullName("");
    setAcademicTitle("");
    setPhotoUrl("/images/avatar-placeholder.svg");
    setTaskDescription("");
    setPeriod("2025–2030");
    setHierarchyOrder(members.length + 1);
    setIsActive(true);
  };

  const handlePhotoUpload = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("scope", "public");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setPhotoUrl(data.url);
      showToast("Foto pengurus berhasil diunggah.", "success");
    } else {
      showToast(data.error || "Gagal mengunggah foto.", "error");
    }
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...(editingId ? { id: editingId } : {}),
        fullName,
        academicTitle: academicTitle || null,
        photoUrl: photoUrl || "/images/avatar-placeholder.svg",
        positionId,
        departmentId: departmentId || null,
        taskDescription: taskDescription || null,
        period,
        hierarchyOrder: Number(hierarchyOrder),
        isActive,
      };
      const res = await fetch("/api/organization/structure", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal menyimpan data pengurus.", "error");
        return;
      }
      showToast(editingId ? "Data pengurus diperbarui." : "Pengurus baru ditambahkan.", "success");
      resetForm();
      loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (m: Member) => {
    setEditingId(m.id);
    setFullName(m.fullName);
    setAcademicTitle(m.academicTitle || "");
    setPhotoUrl(m.photoUrl || "/images/avatar-placeholder.svg");
    setPositionId(m.positionId);
    setDepartmentId(m.departmentId || "");
    setTaskDescription(m.taskDescription || "");
    setPeriod(m.period);
    setHierarchyOrder(m.hierarchyOrder);
    setIsActive(m.isActive);
    setTab("members");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleActive = async (m: Member) => {
    const res = await fetch("/api/organization/structure", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: m.id, isActive: !m.isActive }),
    });
    if (res.ok) {
      showToast(`Status ${m.fullName} diubah.`, "success");
      loadData();
    }
  };

  const handleQuickMoveDept = async (m: Member, newDeptId: string) => {
    const res = await fetch("/api/organization/structure", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: m.id, departmentId: newDeptId || null }),
    });
    if (res.ok) {
      showToast(`${m.fullName} dipindahkan bidangnya.`, "success");
      loadData();
    }
  };

  const handleMoveOrder = async (m: Member, delta: number) => {
    const nextOrder = Math.max(0, m.hierarchyOrder + delta);
    await fetch("/api/organization/structure", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: m.id, hierarchyOrder: nextOrder }),
    });
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus data pengurus ini dari struktur organisasi?")) return;
    const res = await fetch(`/api/organization/structure?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Data pengurus dihapus.", "success");
      loadData();
    }
  };

  const handleAddDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptName.trim()) return;
    const res = await fetch("/api/organization/structure", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        actionType: "CREATE_DEPARTMENT",
        name: newDeptName.trim(),
        sortOrder: departments.length + 1,
      }),
    });
    if (res.ok) {
      setNewDeptName("");
      showToast("Bidang baru ditambahkan.", "success");
      loadData();
    }
  };

  const handleSaveEditDept = async (id: string) => {
    if (!editDeptName.trim()) return;
    const res = await fetch("/api/organization/structure", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        actionType: "UPDATE_DEPARTMENT",
        id,
        name: editDeptName.trim(),
      }),
    });
    if (res.ok) {
      setEditDeptId(null);
      showToast("Nama bidang diperbarui.", "success");
      loadData();
    }
  };

  const handleUploadPdf = async (
    file: File,
    field: "mainPdfUrl" | "lampiran1Url" | "lampiran2Url" | "lampiran3Url"
  ) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("scope", "public-doc");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setLegal((prev) => ({ ...prev, [field]: data.url }));
      showToast("File PDF SK berhasil diunggah. Klik Simpan Legalitas SK.", "success");
    } else {
      showToast(data.error || "Gagal upload PDF.", "error");
    }
  };

  const handleSaveLegal = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/organization/legal", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(legal),
    });
    if (res.ok) {
      showToast("Dokumen SK PAW & Legalitas berhasil disimpan!", "success");
      loadData();
    } else {
      showToast("Gagal menyimpan dokumen SK.", "error");
    }
  };

  const filteredMembers = members.filter((m) => {
    if (deptFilter !== "ALL" && m.departmentId !== deptFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        m.fullName.toLowerCase().includes(q) ||
        m.position.name.toLowerCase().includes(q) ||
        (m.department?.name.toLowerCase().includes(q) ?? false)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Manajemen Struktur Organisasi &amp; Legalitas SK PAW
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Kelola 45 pengurus resmi Masa Bakti 2025–2030, foto profil, perpindahan bidang, serta dokumen PDF Surat Keputusan.
          </p>
        </div>
        <a
          href="/struktur"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#071B4D] hover:bg-[#0D6EFD] text-white text-xs font-bold transition-colors"
        >
          <Printer className="w-4 h-4" />
          Lihat Halaman Publik /struktur
        </a>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 no-print">
        {[
          { id: "members", label: `Data Pengurus (${members.length})`, icon: Users },
          { id: "departments", label: `Kelola Bidang (${departments.length})`, icon: FolderCog },
          { id: "legal", label: "Legalitas & Upload SK PDF", icon: FileText },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              tab === t.id
                ? "bg-[#0D6EFD] text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === "members" && (
        <>
          {/* Form Tambah / Edit Pengurus */}
          <form
            onSubmit={handleSaveMember}
            className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5 no-print"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#071B4D] dark:text-white">
                {editingId ? "Edit Data Pengurus" : "Tambah Pengurus Baru"}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Batal Edit
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <img
                src={photoUrl || "/images/avatar-placeholder.svg"}
                alt="Preview"
                className="w-16 h-16 rounded-full object-cover border-2 border-blue-200 bg-blue-50"
              />
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  Upload / Ganti Foto
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])}
                  />
                </label>
                {photoUrl !== "/images/avatar-placeholder.svg" && (
                  <button
                    type="button"
                    onClick={() => setPhotoUrl("/images/avatar-placeholder.svg")}
                    className="px-3 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50 cursor-pointer"
                  >
                    Hapus Foto
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama lengkap pengurus"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Gelar Akademik (Opsional)</label>
                <input
                  type="text"
                  value={academicTitle}
                  onChange={(e) => setAcademicTitle(e.target.value)}
                  placeholder="Opsional"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Jabatan *</label>
                <select
                  value={positionId}
                  onChange={(e) => setPositionId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {positions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Tier {p.tierLevel})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Bidang Organisasi</label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">-- Tidak ada --</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Masa Bakti</label>
                <input
                  type="text"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Urutan Jabatan</label>
                <input
                  type="number"
                  min="0"
                  value={hierarchyOrder}
                  onChange={(e) => setHierarchyOrder(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 accent-[#0D6EFD]"
                  />
                  Profil Aktif (Tampil di Website)
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Deskripsi Singkat (Opsional)</label>
              <textarea
                rows={2}
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
                placeholder="Uraian tugas atau keterangan pengurus..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#071B4D] hover:bg-[#0D6EFD] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />
                {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambahkan Pengurus"}
              </button>
            </div>
          </form>

          {/* Filter & Daftar Pengurus */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-extrabold text-[#071B4D] dark:text-white">
                Daftar Pengurus ({filteredMembers.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama..."
                    className="rounded-xl border border-slate-300 pl-9 pr-3 py-1.5 text-xs"
                  />
                </div>
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs bg-white max-w-[260px]"
                >
                  <option value="ALL">Semua Bidang</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="p-6 text-sm text-slate-500">Memuat data pengurus...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3">Pengurus</th>
                      <th className="px-4 py-3">Jabatan</th>
                      <th className="px-4 py-3">Pindah Bidang</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 no-print">Urutan &amp; Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredMembers.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={m.photoUrl || "/images/avatar-placeholder.svg"}
                              alt={m.fullName}
                              className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                            <div>
                              <div className="font-bold text-slate-900">
                                {m.fullName}
                                {m.academicTitle ? `, ${m.academicTitle}` : ""}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                Masa Bakti: {m.period}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 text-[#071B4D] text-[11px] font-bold">
                            {m.position.name}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={m.departmentId || ""}
                            onChange={(e) => handleQuickMoveDept(m, e.target.value)}
                            className="rounded-lg border border-slate-200 px-2 py-1 text-xs bg-white max-w-[220px]"
                          >
                            <option value="">-- Tidak ada --</option>
                            {departments.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(m)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                              m.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {m.isActive ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                            {m.isActive ? "Aktif" : "Nonaktif"}
                          </button>
                        </td>
                        <td className="px-4 py-3 no-print">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleMoveOrder(m, -1)}
                              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100"
                              title="Naikkan urutan"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveOrder(m, 1)}
                              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100"
                              title="Turunkan urutan"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEdit(m)}
                              className="p-1.5 rounded-lg border border-slate-200 text-blue-700 hover:bg-blue-50"
                              title="Edit"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(m.id)}
                              className="p-1.5 rounded-lg border border-slate-200 text-rose-700 hover:bg-rose-50"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {tab === "departments" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddDepartment}
            className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-wrap items-center gap-3 shadow-sm"
          >
            <input
              type="text"
              value={newDeptName}
              onChange={(e) => setNewDeptName(e.target.value)}
              placeholder="Tambah nama bidang baru..."
              className="flex-1 min-w-[220px] rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#071B4D] text-white text-xs font-bold cursor-pointer"
            >
              + Tambah Bidang
            </button>
          </form>

          <div className="bg-white rounded-3xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
            {departments.map((d) => (
              <div key={d.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                {editDeptId === d.id ? (
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={editDeptName}
                      onChange={(e) => setEditDeptName(e.target.value)}
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveEditDept(d.id)}
                      className="px-4 py-1.5 rounded-xl bg-[#0D6EFD] text-white text-xs font-bold cursor-pointer"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditDeptId(null)}
                      className="px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <span className="font-bold text-slate-900 text-sm">{d.name}</span>
                      <span className="ml-2 text-xs text-slate-500">
                        ({members.filter((m) => m.departmentId === d.id).length} pengurus)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditDeptId(d.id);
                        setEditDeptName(d.name);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-blue-700 hover:bg-blue-50 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Ubah Nama
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "legal" && (
        <form
          onSubmit={handleSaveLegal}
          className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div>
            <h2 className="text-lg font-extrabold text-[#071B4D] dark:text-white">
              Dokumen Legalitas Surat Keputusan (SK) PAW
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Unggah file PDF resmi SK dan Lampiran I–III agar dapat dipratinjau serta diunduh oleh masyarakat di halaman /struktur.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Nomor SK</label>
              <input
                type="text"
                value={legal.skNumber}
                onChange={(e) => setLegal({ ...legal, skNumber: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Masa Bakti</label>
              <input
                type="text"
                value={legal.period}
                onChange={(e) => setLegal({ ...legal, period: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Status Kepengurusan</label>
              <input
                type="text"
                value={legal.statusLabel}
                onChange={(e) => setLegal({ ...legal, statusLabel: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Tanggal / Tahun Penetapan</label>
              <input
                type="text"
                value={legal.etapkanDate}
                onChange={(e) => setLegal({ ...legal, etapkanDate: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Nama Penandatangan</label>
              <input
                type="text"
                value={legal.signatoryName}
                onChange={(e) => setLegal({ ...legal, signatoryName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Jabatan Penandatangan</label>
              <input
                type="text"
                value={legal.signatoryRole}
                onChange={(e) => setLegal({ ...legal, signatoryRole: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Tentang (Judul SK)</label>
            <textarea
              rows={2}
              value={legal.title}
              onChange={(e) => setLegal({ ...legal, title: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          {/* 4 PDF Upload Slots */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(
              [
                { field: "mainPdfUrl", label: "Dokumen SK Utama (PDF)" },
                { field: "lampiran1Url", label: "Lampiran I: Pemberhentian Pengurus (PDF)" },
                { field: "lampiran2Url", label: "Lampiran II: Pengangkatan Pengurus Baru (PDF)" },
                { field: "lampiran3Url", label: "Lampiran III: Susunan Pengurus PAW (PDF)" },
              ] as const
            ).map((slot) => (
              <div
                key={slot.field}
                className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 space-y-2"
              >
                <div className="text-xs font-extrabold text-slate-800">{slot.label}</div>
                {legal[slot.field] ? (
                  <div className="flex items-center justify-between gap-2 text-xs text-emerald-700 font-bold">
                    <a href={legal[slot.field] || "#"} target="_blank" rel="noopener noreferrer" className="underline truncate">
                      PDF Tersimpan ✓
                    </a>
                    <button
                      type="button"
                      onClick={() => setLegal((prev) => ({ ...prev, [slot.field]: null }))}
                      className="text-rose-600 cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-500">Belum ada file PDF diunggah.</div>
                )}
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold cursor-pointer hover:bg-slate-100">
                  <Upload className="w-3.5 h-3.5" />
                  Pilih File PDF
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleUploadPdf(e.target.files[0], slot.field)}
                  />
                </label>
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#071B4D] hover:bg-[#0D6EFD] text-white text-xs font-extrabold cursor-pointer transition-colors"
          >
            <Save className="w-4 h-4" />
            Simpan Dokumen Legalitas SK
          </button>
        </form>
      )}
    </div>
  );
}
