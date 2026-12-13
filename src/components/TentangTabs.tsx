"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Compass,
  Target,
  ClipboardList,
  Briefcase,
  BadgeInfo,
  MapPin,
  UserCheck,
} from "lucide-react";

interface ProfileData {
  history: string;
  vision: string;
  mission: string;
  objectives: string;
  dutiesAndFunctions: string;
  workPrograms: string;
  orgIdentity: string;
  workArea: string;
  chairpersonName: string;
  chairpersonTitle: string;
  chairpersonPhoto: string | null;
  chairpersonWelcome: string;
}

export function TentangTabs({ profile }: { profile: ProfileData }) {
  const tabs = [
    { id: "sejarah", label: "Sejarah Karang Taruna", icon: BookOpen },
    { id: "visi-misi", label: "Visi dan Misi", icon: Compass },
    { id: "tujuan", label: "Tujuan Organisasi", icon: Target },
    { id: "tugas", label: "Tugas dan Fungsi", icon: ClipboardList },
    { id: "program", label: "Program Kerja", icon: Briefcase },
    { id: "identitas", label: "Identitas Organisasi", icon: BadgeInfo },
    { id: "wilayah", label: "Wilayah Kerja", icon: MapPin },
    { id: "sambutan", label: "Sambutan Ketua", icon: UserCheck },
  ];

  const [active, setActive] = useState("sejarah");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <aside className="lg:col-span-4 space-y-1.5">
        <div className="bg-white rounded-3xl border border-slate-200 p-3 shadow-sm">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = active === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActive(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-left transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#0B2545] text-white shadow-sm"
                    : "text-slate-700 hover:bg-blue-50 hover:text-[#0B2545]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </aside>

      <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        {active === "sejarah" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-[#0B2545]">Sejarah Karang Taruna</h2>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">{profile.history}</p>
          </div>
        )}
        {active === "visi-misi" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0B2545] mb-2">Visi</h2>
              <div className="rounded-2xl bg-blue-50 border border-blue-200 p-5 text-blue-950 font-semibold leading-relaxed whitespace-pre-line">
                {profile.vision}
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-[#0B2545] mb-2">Misi</h2>
              <p className="text-slate-700 leading-relaxed whitespace-pre-line">{profile.mission}</p>
            </div>
          </div>
        )}
        {active === "tujuan" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-[#0B2545]">Tujuan Organisasi</h2>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">{profile.objectives}</p>
          </div>
        )}
        {active === "tugas" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-[#0B2545]">Tugas dan Fungsi</h2>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {profile.dutiesAndFunctions}
            </p>
          </div>
        )}
        {active === "program" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-[#0B2545]">Program Kerja</h2>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">{profile.workPrograms}</p>
          </div>
        )}
        {active === "identitas" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-[#0B2545]">Identitas Organisasi</h2>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-slate-700 leading-relaxed whitespace-pre-line">
              {profile.orgIdentity}
            </div>
          </div>
        )}
        {active === "wilayah" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-[#0B2545]">Wilayah Kerja</h2>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">{profile.workArea}</p>
          </div>
        )}
        {active === "sambutan" && (
          <div className="space-y-5">
            <h2 className="text-2xl font-extrabold text-[#0B2545]">Sambutan Ketua</h2>
            <div className="flex items-center gap-4">
              <img
                src={profile.chairpersonPhoto || "/images/avatar-placeholder.svg"}
                alt={profile.chairpersonName}
                className="w-20 h-20 rounded-2xl object-cover border border-blue-200"
              />
              <div>
                <h3 className="text-lg font-bold text-slate-900">{profile.chairpersonName}</h3>
                <p className="text-sm font-medium text-blue-700">{profile.chairpersonTitle}</p>
              </div>
            </div>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {profile.chairpersonWelcome}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

