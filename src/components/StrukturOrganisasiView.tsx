"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  ChevronDown,
  Users,
  Network,
  LayoutGrid,
  Printer,
  Download,
  Eye,
  FileText,
  ShieldCheck,
  X,
  Award,
  Calendar,
  Briefcase,
  CheckCircle2,
  FolderOpen,
} from "lucide-react";

export interface StrukturMember {
  id: string;
  fullName: string;
  academicTitle: string | null;
  photoUrl: string | null;
  taskDescription: string | null;
  period: string;
  hierarchyOrder: number;
  isActive: boolean;
  position: {
    id: string;
    name: string;
    tierLevel: number;
    sortOrder: number;
  };
  department: {
    id: string;
    name: string;
    sortOrder: number;
    description: string | null;
  } | null;
}

export interface StrukturDepartment {
  id: string;
  name: string;
  sortOrder: number;
  description: string | null;
}

export interface LegalDocumentData {
  id: string;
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

function MemberCard({
  member,
  onSelect,
  variant = "default",
}: {
  member: StrukturMember;
  onSelect: (m: StrukturMember) => void;
  variant?: "leader" | "core" | "default";
}) {
  const isLeader = variant === "leader";
  const isCore = variant === "core";

  return (
    <button
      type="button"
      onClick={() => onSelect(member)}
      className={`group text-left rounded-2xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg cursor-pointer w-full ${
        isLeader
          ? "max-w-xs mx-auto bg-gradient-to-b from-[#991B1B] to-[#7F1D1D] border-red-700 text-white shadow-xl"
          : isCore
          ? "bg-white border-red-200/80 hover:border-red-600 shadow-sm"
          : "bg-white border-slate-200 hover:border-red-600 shadow-xs"
      }`}
    >
      <div className="flex flex-col items-center text-center gap-3">
        <div
          className={`w-16 h-16 rounded-full overflow-hidden border-2 shrink-0 ${
            isLeader
              ? "border-white/70 bg-red-950"
              : "border-red-200 bg-red-50"
          }`}
        >
          <img
            src={member.photoUrl || "/images/avatar-placeholder.svg"}
            alt={member.fullName}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="min-w-0 w-full">
          <span
            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-1 ${
              isLeader
                ? "bg-white/20 text-white"
                : "bg-red-50 text-[#991B1B]"
            }`}
          >
            {member.position.name}
          </span>
          <h4
            className={`text-sm font-extrabold leading-snug ${
              isLeader ? "text-white" : "text-slate-900"
            }`}
          >
            {member.fullName}
            {member.academicTitle ? `, ${member.academicTitle}` : ""}
          </h4>
          {member.department && !isLeader && !isCore && (
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
              {member.department.name}
            </p>
          )}
        </div>
      </div>
    </button>
  );
}

export function StrukturOrganisasiView({
  members,
  departments,
  legal,
}: {
  members: StrukturMember[];
  departments: StrukturDepartment[];
  legal: LegalDocumentData | null;
}) {
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"hierarchy" | "all">("hierarchy");
  const [openDepts, setOpenDepts] = useState<Record<string, boolean>>({});
  const [selectedMember, setSelectedMember] = useState<StrukturMember | null>(null);
  const [previewPdf, setPreviewPdf] = useState<{ title: string; url: string | null } | null>(null);

  const activeMembers = useMemo(() => members.filter((m) => m.isActive), [members]);

  const query = search.trim().toLowerCase();
  const filteredMembers = useMemo(() => {
    if (!query) return activeMembers;
    return activeMembers.filter(
      (m) =>
        m.fullName.toLowerCase().includes(query) ||
        m.position.name.toLowerCase().includes(query) ||
        (m.department?.name.toLowerCase().includes(query) ?? false)
    );
  }, [activeMembers, query]);

  // Core hierarchy tiers
  const ketuaList = filteredMembers.filter((m) => m.position.tierLevel === 1);
  const wakilKetuaList = filteredMembers.filter((m) => m.position.tierLevel === 2);
  const sekretarisBendaharaList = filteredMembers.filter((m) => m.position.tierLevel === 3);

  // 10 Bidang (excluding Pengurus Inti)
  const bidangDepartments = useMemo(
    () =>
      departments
        .filter((d) => d.name.toLowerCase() !== "pengurus inti")
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [departments]
  );

  // Statistics
  const ketuaCount = activeMembers.filter((m) => m.position.tierLevel === 1).length;
  const wakilCount = activeMembers.filter((m) => m.position.tierLevel === 2).length;
  const sekreCount = activeMembers.filter((m) =>
    m.position.name.toLowerCase().includes("sekretaris")
  ).length;
  const bendaharaCount = activeMembers.filter((m) =>
    m.position.name.toLowerCase().includes("bendahara")
  ).length;
  const bidangCount = bidangDepartments.length;

  const toggleDept = (id: string) => {
    setOpenDepts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAllDepts = (expand: boolean) => {
    const next: Record<string, boolean> = {};
    for (const d of bidangDepartments) next[d.id] = expand;
    setOpenDepts(next);
  };

  return (
    <div className="space-y-12">
      {/* 8. STATISTIK RESMI */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 -mt-10 relative z-20">
        {[
          { label: "Ketua", value: ketuaCount },
          { label: "Wakil Ketua", value: wakilCount },
          { label: "Pengurus Kesekretariatan", value: sekreCount },
          { label: "Pengurus Keuangan", value: bendaharaCount },
          { label: "Bidang Organisasi", value: bidangCount },
        ].map((st) => (
          <div
            key={st.label}
            className="bg-white rounded-2xl border border-red-900/10 p-4 shadow-md flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#991B1B] font-extrabold text-lg flex items-center justify-center shrink-0">
              {st.value}
            </div>
            <div className="text-xs font-bold text-slate-800 leading-tight">{st.label}</div>
          </div>
        ))}
      </section>

      {/* TOOLBAR: SEARCH & VIEW SWITCHER */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 no-print">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama pengurus, jabatan, atau bidang..."
            className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-red-600 focus:ring-2 focus:ring-red-600/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("hierarchy")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              viewMode === "hierarchy"
                ? "bg-[#991B1B] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            Bagan &amp; Bidang
          </button>
          <button
            type="button"
            onClick={() => setViewMode("all")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              viewMode === "all"
                ? "bg-[#991B1B] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Semua Kartu ({filteredMembers.length})
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak / PDF
          </button>
        </div>
      </section>

      {viewMode === "hierarchy" ? (
        <>
          {/* 2. BAGAN HIERARKI PENGURUS INTI */}
          <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-sm space-y-6">
            <div className="text-center space-y-1">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#B91C1C]">
                Bagan Hierarki Organisasi
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Pengurus Inti Karang Taruna Kecamatan Cikancung
              </h2>
              <p className="text-xs text-slate-500">
                Klik kartu pengurus untuk melihat profil lengkap.
              </p>
            </div>

            {ketuaList.length === 0 &&
            wakilKetuaList.length === 0 &&
            sekretarisBendaharaList.length === 0 ? (
              <p className="text-center text-sm text-slate-500 py-4">
                Tidak ada pengurus inti yang cocok dengan pencarian &ldquo;{search}&rdquo;.
              </p>
            ) : (
              <div className="flex flex-col items-center">
                {/* Tier 1: KETUA */}
                {ketuaList.length > 0 && (
                  <div className="w-full flex flex-col items-center">
                    {ketuaList.map((m) => (
                      <MemberCard key={m.id} member={m} onSelect={setSelectedMember} variant="leader" />
                    ))}
                    {(wakilKetuaList.length > 0 || sekretarisBendaharaList.length > 0) && (
                      <div className="w-0.5 h-8 bg-red-700/40" />
                    )}
                  </div>
                )}

                {/* Tier 2: WAKIL KETUA I - IV */}
                {wakilKetuaList.length > 0 && (
                  <div className="w-full flex flex-col items-center">
                    <div className="hidden md:block w-3/4 max-w-3xl h-0.5 bg-red-700/30 mb-4" />
                    <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#991B1B] mb-3">
                      Wakil Ketua
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full max-w-5xl">
                      {wakilKetuaList.map((m) => (
                        <MemberCard key={m.id} member={m} onSelect={setSelectedMember} variant="core" />
                      ))}
                    </div>
                    {sekretarisBendaharaList.length > 0 && (
                      <div className="w-0.5 h-8 bg-red-700/40" />
                    )}
                  </div>
                )}

                {/* Tier 3: SEKRETARIS & BENDAHARA */}
                {sekretarisBendaharaList.length > 0 && (
                  <div className="w-full flex flex-col items-center">
                    <div className="hidden md:block w-3/4 max-w-3xl h-0.5 bg-red-700/30 mb-4" />
                    <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#991B1B] mb-3">
                      Kesekretariatan &amp; Keuangan
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full max-w-5xl">
                      {sekretarisBendaharaList.map((m) => (
                        <MemberCard key={m.id} member={m} onSelect={setSelectedMember} variant="core" />
                      ))}
                    </div>
                  </div>
                )}

                {/* Connector line down to Bidang-Bidang */}
                <div className="w-0.5 h-10 bg-red-700/40 mt-4" />
                <div className="px-4 py-1.5 rounded-full bg-slate-900 text-white text-[11px] font-extrabold uppercase tracking-widest">
                  10 Bidang Organisasi
                </div>
              </div>
            )}
          </section>

          {/* 3. STRUKTUR 10 BIDANG DAN ANGGOTA */}
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#B91C1C]">
                  Struktur Bidang &amp; Anggota
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5">
                  Bidang-Bidang Karang Taruna Kecamatan Cikancung
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Ketuk kartu bidang untuk melihat Ketua Bidang dan seluruh anggota.
                </p>
              </div>
              <div className="flex gap-2 no-print">
                <button
                  type="button"
                  onClick={() => expandAllDepts(true)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Buka Semua Bidang
                </button>
                <button
                  type="button"
                  onClick={() => expandAllDepts(false)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Tutup Semua
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
              {bidangDepartments.map((dept) => {
                const deptMembers = filteredMembers
                  .filter((m) => m.department?.id === dept.id)
                  .sort((a, b) => a.position.sortOrder - b.position.sortOrder || a.hierarchyOrder - b.hierarchyOrder);

                if (query && deptMembers.length === 0) return null;

                const ketuaBidang = deptMembers.find((m) =>
                  m.position.name.toLowerCase().includes("ketua")
                );
                const anggotaBidang = deptMembers.filter((m) => m.id !== ketuaBidang?.id);
                const isOpen = query.length > 0 || Boolean(openDepts[dept.id]);

                return (
                  <div
                    key={dept.id}
                    className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm transition-all"
                  >
                    <button
                      type="button"
                      onClick={() => toggleDept(dept.id)}
                      className="w-full text-left p-5 sm:p-6 flex items-start justify-between gap-4 hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-red-50 text-[#991B1B] text-[10px] font-extrabold uppercase tracking-wider">
                          {deptMembers.length} Pengurus
                        </span>
                        <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                          {dept.name}
                        </h3>
                        {ketuaBidang && (
                          <p className="text-xs text-slate-600">
                            Ketua Bidang:{" "}
                            <strong className="text-[#991B1B]">{ketuaBidang.fullName}</strong>
                          </p>
                        )}
                      </div>
                      <span
                        className={`w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 transition-transform ${
                          isOpen ? "rotate-180 bg-red-50 text-[#991B1B]" : "text-slate-500"
                        }`}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-100 space-y-4 bg-slate-50/60">
                        {ketuaBidang && (
                          <div>
                            <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#991B1B] mb-2">
                              Ketua Bidang
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedMember(ketuaBidang)}
                              className="w-full flex items-center gap-3.5 p-3 rounded-2xl bg-white border border-red-200 hover:border-red-600 transition-colors text-left cursor-pointer"
                            >
                              <img
                                src={ketuaBidang.photoUrl || "/images/avatar-placeholder.svg"}
                                alt={ketuaBidang.fullName}
                                className="w-12 h-12 rounded-full object-cover border border-red-200 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-sm font-extrabold text-slate-900 truncate">
                                  {ketuaBidang.fullName}
                                  {ketuaBidang.academicTitle ? `, ${ketuaBidang.academicTitle}` : ""}
                                </div>
                                <div className="text-xs font-bold text-[#991B1B]">
                                  {ketuaBidang.position.name}
                                </div>
                              </div>
                            </button>
                          </div>
                        )}

                        {anggotaBidang.length > 0 && (
                          <div>
                            <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                              Anggota Bidang ({anggotaBidang.length})
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {anggotaBidang.map((ang) => (
                                <button
                                  key={ang.id}
                                  type="button"
                                  onClick={() => setSelectedMember(ang)}
                                  className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200 hover:border-red-500 transition-colors text-left cursor-pointer"
                                >
                                  <img
                                    src={ang.photoUrl || "/images/avatar-placeholder.svg"}
                                    alt={ang.fullName}
                                    className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-slate-900 truncate">
                                      {ang.fullName}
                                      {ang.academicTitle ? `, ${ang.academicTitle}` : ""}
                                    </div>
                                    <div className="text-[11px] text-slate-500">
                                      {ang.position.name}
                                    </div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      ) : (
        /* ALL MEMBERS GRID VIEW */
        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredMembers.map((m) => (
            <MemberCard
              key={m.id}
              member={m}
              onSelect={setSelectedMember}
              variant={m.position.tierLevel === 1 ? "leader" : m.position.tierLevel <= 3 ? "core" : "default"}
            />
          ))}
        </section>
      )}

      {/* 7. LEGALITAS KEPENGURUSAN (DOKUMEN SURAT KEPUTUSAN PAW) */}
      <section className="bg-gradient-to-br from-slate-900 via-[#1E293B] to-[#450A0A] text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-white/15 pb-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 border border-red-400/30 text-red-200 text-xs font-extrabold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              Legalitas Kepengurusan
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Dokumen Surat Keputusan (SK) PAW
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              {legal?.title ||
                "Penetapan Pengurus Karang Taruna Kecamatan Cikancung Pergantian Antar Waktu (PAW)."}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0 no-print">
            <button
              type="button"
              onClick={() =>
                setPreviewPdf({
                  title: `SK Nomor ${legal?.skNumber || "01.016/KEP/PKT-KEC-CKC/X/2026"}`,
                  url: legal?.mainPdfUrl || null,
                })
              }
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-slate-900 hover:bg-red-50 font-extrabold text-xs sm:text-sm cursor-pointer transition-colors"
            >
              <Eye className="w-4 h-4 text-[#B91C1C]" />
              Lihat SK
            </button>
            {legal?.mainPdfUrl ? (
              <a
                href={legal.mainPdfUrl}
                download
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-extrabold text-xs sm:text-sm transition-colors"
              >
                <Download className="w-4 h-4" />
                Unduh SK (PDF)
              </a>
            ) : (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-extrabold text-xs sm:text-sm cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4" />
                Unduh / Cetak Susunan
              </button>
            )}
          </div>
        </div>

        {/* Metadata SK Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-red-300">Nomor SK</div>
            <div className="text-sm font-extrabold text-white mt-1 font-mono">
              {legal?.skNumber || "01.016/KEP/PKT-KEC-CKC/X/2026"}
            </div>
          </div>
          <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-red-300">Masa Bakti</div>
            <div className="text-sm font-extrabold text-white mt-1">
              {legal?.period || "2025–2030"} ({legal?.statusLabel || "PAW"})
            </div>
          </div>
          <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-red-300">Penetapan</div>
            <div className="text-sm font-extrabold text-white mt-1">
              {legal?.etapkanDate || "Oktober 2026"}
            </div>
          </div>
          <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-red-300">Penandatangan</div>
            <div className="text-sm font-extrabold text-white mt-1">
              {legal?.signatoryName || "Ridwan Nur Rohman"}
            </div>
            <div className="text-[11px] text-slate-300">
              {legal?.signatoryRole || "Ketua Pengurus Karang Taruna Kecamatan Cikancung"}
            </div>
          </div>
        </div>

        {/* Lampiran I, II, III */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 no-print">
          {[
            {
              code: "Lampiran I",
              title: "Pemberhentian Pengurus",
              url: legal?.lampiran1Url || null,
            },
            {
              code: "Lampiran II",
              title: "Pengangkatan Pengurus Baru",
              url: legal?.lampiran2Url || null,
            },
            {
              code: "Lampiran III",
              title: "Susunan Pengurus PAW",
              url: legal?.lampiran3Url || null,
            },
          ].map((lamp) => (
            <div
              key={lamp.code}
              className="rounded-2xl bg-white/10 border border-white/15 p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FolderOpen className="w-5 h-5 text-red-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-red-300">{lamp.code}</div>
                  <div className="text-xs font-extrabold text-white truncate">{lamp.title}</div>
                </div>
              </div>
              {lamp.url ? (
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewPdf({ title: `${lamp.code}: ${lamp.title}`, url: lamp.url })}
                    className="px-2.5 py-1.5 rounded-lg bg-white text-slate-900 text-[11px] font-bold cursor-pointer"
                  >
                    Lihat
                  </button>
                  <a
                    href={lamp.url}
                    download
                    className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-[11px] font-bold"
                  >
                    Unduh
                  </a>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setPreviewPdf({ title: `${lamp.code}: ${lamp.title}`, url: null })}
                  className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold cursor-pointer shrink-0"
                >
                  Info
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* MODAL PROFIL LENGKAP PENGURUS */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 no-print"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedMember(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Tutup modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <img
                src={selectedMember.photoUrl || "/images/avatar-placeholder.svg"}
                alt={selectedMember.fullName}
                className="w-24 h-24 rounded-full object-cover border-2 border-red-200 bg-red-50 shrink-0"
              />
              <div className="text-center sm:text-left">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-50 text-[#991B1B] text-xs font-bold mb-2">
                  <Award className="w-3.5 h-3.5" />
                  {selectedMember.position.name}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {selectedMember.fullName}
                  {selectedMember.academicTitle ? `, ${selectedMember.academicTitle}` : ""}
                </h3>
                <p className="text-sm font-semibold text-[#991B1B] mt-0.5">
                  {selectedMember.department?.name || "Karang Taruna Kecamatan Cikancung"}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3 text-sm">
              <div className="flex items-center gap-2.5 text-slate-600 bg-slate-50 rounded-xl px-4 py-2.5">
                <Calendar className="w-4 h-4 text-[#991B1B] shrink-0" />
                <span>
                  Masa Bakti: <strong className="text-slate-900">{selectedMember.period}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600 bg-slate-50 rounded-xl px-4 py-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Status Kepengurusan:{" "}
                  <strong className="text-emerald-700">
                    {selectedMember.isActive ? "Aktif (SK PAW 2026)" : "Tidak Aktif"}
                  </strong>
                </span>
              </div>
              <div className="bg-red-50/50 border border-red-100 rounded-2xl p-4">
                <div className="flex items-center gap-2 font-bold text-slate-900 mb-1.5">
                  <Briefcase className="w-4 h-4 text-[#991B1B]" />
                  Deskripsi Tugas / Keterangan
                </div>
                <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                  {selectedMember.taskDescription ||
                    `Melaksanakan tugas sebagai ${selectedMember.position.name} pada ${
                      selectedMember.department?.name || "Karang Taruna Kecamatan Cikancung"
                    } Masa Bakti ${selectedMember.period}.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PREVIEW DOKUMEN SK PDF */}
      {previewPdf && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 no-print"
          onClick={() => setPreviewPdf(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-5 h-5 text-[#991B1B] shrink-0" />
                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base truncate">
                  {previewPdf.title}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {previewPdf.url && (
                  <a
                    href={previewPdf.url}
                    download
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#991B1B] text-white text-xs font-bold"
                  >
                    <Download className="w-3.5 h-3.5" /> Unduh PDF
                  </a>
                )}
                <button
                  onClick={() => setPreviewPdf(null)}
                  className="p-2 rounded-full text-slate-500 hover:bg-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100">
              {previewPdf.url ? (
                <iframe
                  src={previewPdf.url}
                  title={previewPdf.title}
                  className="w-full h-[68vh] rounded-2xl border border-slate-300 bg-white"
                />
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4 text-sm text-slate-700 max-w-2xl mx-auto">
                  <div className="text-center border-b border-slate-200 pb-4 space-y-1">
                    <div className="text-xs font-extrabold uppercase tracking-widest text-[#991B1B]">
                      Dokumen Resmi Kepengurusan
                    </div>
                    <h4 className="text-lg font-extrabold text-slate-900">
                      SURAT KEPUTUSAN PENGURUS KARANG TARUNA KECAMATAN CIKANCUNG
                    </h4>
                    <p className="font-mono text-xs text-slate-600">
                      Nomor: {legal?.skNumber || "01.016/KEP/PKT-KEC-CKC/X/2026"}
                    </p>
                  </div>
                  <p>
                    <strong>Tentang:</strong>{" "}
                    {legal?.title ||
                      "Penetapan Pengurus Karang Taruna Kecamatan Cikancung Pergantian Antar Waktu (PAW)."}
                  </p>
                  <p>
                    <strong>Masa Bakti:</strong> {legal?.period || "2025–2030"} (Ditetapkan{" "}
                    {legal?.etapkanDate || "Oktober 2026"})
                  </p>
                  <p>
                    <strong>Penandatangan:</strong> {legal?.signatoryName || "Ridwan Nur Rohman"},{" "}
                    {legal?.signatoryRole || "Ketua Pengurus Karang Taruna Kecamatan Cikancung"}
                  </p>
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900">
                    File PDF pindaian dokumen SK ini belum diunggah oleh Administrator. Admin dapat mengunggah berkas PDF resmi (SK Utama &amp; Lampiran I–III) melalui menu{" "}
                    <strong>Dashboard → Struktur &amp; Pengurus</strong>.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

