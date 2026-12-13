"use client";

import React, { useState } from "react";
import { Network, LayoutGrid, Printer, Download, X, Award, Briefcase, Calendar, CheckCircle2 } from "lucide-react";

export interface OrgMemberItem {
  id: string;
  fullName: string;
  academicTitle: string | null;
  photoUrl: string | null;
  period: string;
  taskDescription: string | null;
  isActive: boolean;
  isDemo?: boolean;
  position: {
    id: string;
    name: string;
    tierLevel: number;
  };
  department: {
    id: string;
    name: string;
  } | null;
}

interface OrgChartSectionProps {
  members: OrgMemberItem[];
  title?: string;
  compact?: boolean;
}

function MemberNodeCard({
  member,
  onSelect,
  accent = false,
}: {
  member: OrgMemberItem;
  onSelect: (m: OrgMemberItem) => void;
  accent?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(member)}
      className={`group text-left w-full max-w-[230px] rounded-2xl border p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${
        accent
          ? "bg-gradient-to-b from-[#0B2545] to-[#1E3A8A] border-blue-800 text-white shadow-md"
          : "bg-white border-blue-900/15 text-slate-900 shadow-sm hover:border-blue-500"
      }`}
    >
      <div className="flex flex-col items-center text-center gap-2.5">
        <div
          className={`w-16 h-16 rounded-full overflow-hidden border-2 shrink-0 ${
            accent ? "border-blue-300 bg-blue-950" : "border-blue-100 bg-blue-50"
          }`}
        >
          <img
            src={member.photoUrl || "/images/avatar-placeholder.svg"}
            alt={member.fullName}
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <span
            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-1 ${
              accent ? "bg-blue-400/20 text-blue-200" : "bg-blue-50 text-blue-800"
            }`}
          >
            {member.position.name}
          </span>
          <h4 className={`text-xs sm:text-sm font-bold leading-snug ${accent ? "text-white" : "text-slate-900"}`}>
            {member.fullName}
            {member.academicTitle ? `, ${member.academicTitle}` : ""}
          </h4>
          {member.department && (
            <p className={`text-[11px] mt-1 line-clamp-1 ${accent ? "text-blue-200" : "text-slate-500"}`}>
              {member.department.name}
            </p>
          )}
        </div>
      </div>
    </button>
  );
}

export function OrgChartSection({
  members,
  title = "STRUKTUR ORGANISASI KARANG TARUNA KECAMATAN CIKANCUNG",
  compact = false,
}: OrgChartSectionProps) {
  const [viewMode, setViewMode] = useState<"chart" | "cards">("chart");
  const [selected, setSelected] = useState<OrgMemberItem | null>(null);
  const [deptFilter, setDeptFilter] = useState<string>("ALL");

  const activeMembers = members.filter((m) => m.isActive);
  const filteredMembers =
    deptFilter === "ALL"
      ? activeMembers
      : activeMembers.filter((m) => m.department?.id === deptFilter);

  const departments = Array.from(
    new Map(
      activeMembers
        .filter((m) => m.department)
        .map((m) => [m.department!.id, m.department!])
    ).values()
  );

  const tier1 = filteredMembers.filter((m) => m.position.tierLevel === 1);
  const tier2 = filteredMembers.filter((m) => m.position.tierLevel === 2);
  const tier3 = filteredMembers.filter((m) => m.position.tierLevel === 3);
  const tier4 = filteredMembers.filter((m) => m.position.tierLevel === 4);
  const tier5 = filteredMembers.filter((m) => m.position.tierLevel >= 5);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    // Opens dedicated clean print-to-PDF view
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-sm no-print">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("chart")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              viewMode === "chart"
                ? "bg-[#0B2545] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Network className="w-4 h-4" />
            Bagan Hierarki
          </button>
          <button
            type="button"
            onClick={() => setViewMode("cards")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              viewMode === "cards"
                ? "bg-[#0B2545] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            Tampilan Kartu
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!compact && departments.length > 0 && (
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="ALL">Semua Bidang / Divisi</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}
          {!compact && (
            <>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700"
              >
                <Printer className="w-4 h-4" />
                Cetak
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold"
              >
                <Download className="w-4 h-4" />
                Unduh PDF
              </button>
            </>
          )}
        </div>
      </div>

      {/* Print Heading */}
      <div className="hidden print:block text-center mb-6">
        <h2 className="text-lg font-bold uppercase">{title}</h2>
        <p className="text-xs text-slate-600">Kecamatan Cikancung, Kabupaten Bandung – Jawa Barat</p>
      </div>

      {filteredMembers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-500">
          Belum ada data pengurus aktif untuk ditampilkan.
        </div>
      ) : viewMode === "chart" ? (
        <div className="rounded-3xl border border-blue-900/10 bg-gradient-to-b from-blue-50/40 to-white p-5 sm:p-8 overflow-x-auto">
          <div className="min-w-[300px] flex flex-col items-center">
            {/* Tier 1: KETUA */}
            {tier1.length > 0 && (
              <div className="flex flex-col items-center w-full">
                <div className="text-[11px] font-bold uppercase tracking-widest text-blue-800 mb-3">
                  Pimpinan Tertinggi
                </div>
                <div className="flex flex-wrap justify-center gap-4">
                  {tier1.map((m) => (
                    <MemberNodeCard key={m.id} member={m} onSelect={setSelected} accent />
                  ))}
                </div>
                {(tier2.length > 0 || tier3.length > 0 || tier4.length > 0) && (
                  <div className="w-0.5 h-8 bg-blue-600/40" />
                )}
              </div>
            )}

            {/* Tier 2: WAKIL KETUA */}
            {tier2.length > 0 && (
              <div className="flex flex-col items-center w-full">
                <div className="w-3/4 max-w-md h-0.5 bg-blue-600/30 mb-4 hidden sm:block" />
                <div className="text-[11px] font-bold uppercase tracking-widest text-blue-800 mb-3">
                  Wakil Ketua
                </div>
                <div className="flex flex-wrap justify-center gap-4">
                  {tier2.map((m) => (
                    <MemberNodeCard key={m.id} member={m} onSelect={setSelected} />
                  ))}
                </div>
                {(tier3.length > 0 || tier4.length > 0) && (
                  <div className="w-0.5 h-8 bg-blue-600/40" />
                )}
              </div>
            )}

            {/* Tier 3: SEKRETARIS & BENDAHARA */}
            {tier3.length > 0 && (
              <div className="flex flex-col items-center w-full">
                <div className="w-4/5 max-w-3xl h-0.5 bg-blue-600/30 mb-4 hidden sm:block" />
                <div className="text-[11px] font-bold uppercase tracking-widest text-blue-800 mb-3">
                  Sekretaris &amp; Bendahara
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 justify-items-center w-full max-w-5xl">
                  {tier3.map((m) => (
                    <MemberNodeCard key={m.id} member={m} onSelect={setSelected} />
                  ))}
                </div>
                {(tier4.length > 0 || tier5.length > 0) && (
                  <div className="w-0.5 h-8 bg-blue-600/40" />
                )}
              </div>
            )}

            {/* Tier 4: BIDANG-BIDANG */}
            {tier4.length > 0 && (
              <div className="flex flex-col items-center w-full">
                <div className="w-11/12 max-w-5xl h-0.5 bg-blue-600/30 mb-4 hidden sm:block" />
                <div className="text-[11px] font-bold uppercase tracking-widest text-blue-800 mb-3">
                  Ketua &amp; Wakil Ketua Bidang
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 justify-items-center w-full max-w-6xl">
                  {tier4.map((m) => (
                    <MemberNodeCard key={m.id} member={m} onSelect={setSelected} />
                  ))}
                </div>
                {tier5.length > 0 && <div className="w-0.5 h-8 bg-blue-600/40" />}
              </div>
            )}

            {/* Tier 5: ANGGOTA & KOORDINATOR */}
            {tier5.length > 0 && (
              <div className="flex flex-col items-center w-full">
                <div className="w-11/12 max-w-5xl h-0.5 bg-blue-600/30 mb-4 hidden sm:block" />
                <div className="text-[11px] font-bold uppercase tracking-widest text-blue-800 mb-3">
                  Anggota Bidang &amp; Koordinator
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 justify-items-center w-full max-w-6xl">
                  {tier5.map((m) => (
                    <MemberNodeCard key={m.id} member={m} onSelect={setSelected} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Card Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredMembers.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelected(m)}
              className="group bg-white rounded-2xl border border-slate-200 p-5 text-left shadow-sm hover:shadow-md hover:border-blue-500 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <img
                  src={m.photoUrl || "/images/avatar-placeholder.svg"}
                  alt={m.fullName}
                  className="w-16 h-16 rounded-2xl object-cover border border-blue-100 bg-blue-50 shrink-0"
                />
                <div className="min-w-0">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[11px] font-bold mb-1">
                    {m.position.name}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm truncate">
                    {m.fullName}
                    {m.academicTitle ? `, ${m.academicTitle}` : ""}
                  </h4>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {m.department?.name || "Pengurus Organisasi"}
                  </p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-blue-700 font-semibold">
                <span>Periode {m.period}</span>
                <span className="group-hover:translate-x-0.5 transition-transform">Lihat Profil →</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Modal Profil Lengkap Pengurus */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 no-print"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelected(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Tutup modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <img
                src={selected.photoUrl || "/images/avatar-placeholder.svg"}
                alt={selected.fullName}
                className="w-24 h-24 rounded-2xl object-cover border-2 border-blue-200 bg-blue-50 shrink-0"
              />
              <div className="text-center sm:text-left">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-xs font-bold mb-2">
                  <Award className="w-3.5 h-3.5" />
                  {selected.position.name}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {selected.fullName}
                  {selected.academicTitle ? `, ${selected.academicTitle}` : ""}
                </h3>
                {selected.department && (
                  <p className="text-sm font-medium text-blue-700 mt-0.5">
                    {selected.department.name}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 space-y-3 text-sm">
              <div className="flex items-center gap-2.5 text-slate-600 bg-slate-50 rounded-xl px-4 py-2.5">
                <Calendar className="w-4 h-4 text-blue-700 shrink-0" />
                <span>
                  Periode Kepengurusan: <strong className="text-slate-900">{selected.period}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600 bg-slate-50 rounded-xl px-4 py-2.5">
                <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" />
                <span>
                  Status:{" "}
                  <strong className="text-blue-700">
                    {selected.isActive ? "Aktif" : "Tidak Aktif"}
                  </strong>
                </span>
              </div>
              <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-4">
                <div className="flex items-center gap-2 font-bold text-blue-950 mb-1.5">
                  <Briefcase className="w-4 h-4 text-blue-700" />
                  Deskripsi Tugas &amp; Tanggung Jawab
                </div>
                <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                  {selected.taskDescription || "Melaksanakan tugas pokok dan fungsi organisasi sesuai bidang kepengurusan."}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

