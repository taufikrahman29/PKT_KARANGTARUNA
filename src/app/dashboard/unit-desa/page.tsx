"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Upload, Plus, ExternalLink, Eye, Calendar, Images, Newspaper, UserCheck } from "lucide-react";
import { ARTICLE_STATUS_LABELS, GALLERY_CATEGORIES } from "@/lib/constants";
import { useToast } from "@/components/ToastProvider";

interface CurrentUserInfo {
  id: string;
  fullName: string;
  role: { code: string; name: string };
  villageUnit: { id: string; name: string; slug: string } | null;
}

interface UnitSummary {
  id: string;
  name: string;
  slug: string;
  chairperson: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  profileText: string | null;
  workPrograms: string | null;
  achievements: string | null;
  village: { name: string };
  _count: { articles: number; galleries: number; events: number; members: number };
}

export default function DashboardUnitDesaPage() {
  const { showToast } = useToast();
  const [user, setUser] = useState<CurrentUserInfo | null>(null);
  const [units, setUnits] = useState<UnitSummary[]>([]);
  const [myUnit, setMyUnit] = useState<UnitSummary | null>(null);

  const [tab, setTab] = useState<"articles" | "profile" | "gallery" | "events">("articles");
  const [articles, setArticles] = useState<Array<{ id: string; title: string; status: string; moderationNote: string | null; viewCount: number; category: { name: string } }>>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [galleries, setGalleries] = useState<Array<{ id: string; title: string; category: string; status: string }>>([]);
  const [events, setEvents] = useState<Array<{ id: string; title: string; eventDate: string; status: string }>>([]);

  // Article form
  const [aTitle, setATitle] = useState("");
  const [aCat, setACat] = useState("");
  const [aDate, setADate] = useState("");
  const [aLoc, setALoc] = useState("");
  const [aUploader, setAUploader] = useState("");
  const [aCover, setACover] = useState("/images/demo-activity-2.svg");
  const [aContent, setAContent] = useState("");

  // Unit profile form
  const [uChair, setUChair] = useState("");
  const [uPhone, setUPhone] = useState("");
  const [uAddress, setUAddress] = useState("");
  const [uProfile, setUProfile] = useState("");
  const [uPrograms, setUPrograms] = useState("");
  const [uAchievements, setUAchievements] = useState("");

  // Gallery form
  const [gTitle, setGTitle] = useState("");
  const [gCat, setGCat] = useState<string>(GALLERY_CATEGORIES[3]);
  const [gUrl, setGUrl] = useState("/images/demo-activity-2.svg");

  // Event form
  const [eTitle, setETitle] = useState("");
  const [eDate, setEDate] = useState("");
  const [eTime, setETime] = useState("09.00 - 12.00 WIB");
  const [eLoc, setELoc] = useState("");
  const [eDesc, setEDesc] = useState("");

  const loadData = useCallback(async () => {
    const meRes = await fetch("/api/auth/me");
    const meData = await meRes.json();
    const u: CurrentUserInfo | null = meData.user;
    setUser(u);

    if (u?.role.code === "ADMIN_UNIT_DESA" && u.villageUnit) {
      setAUploader(u.fullName);
      const [unitRes, artRes, galRes, evRes] = await Promise.all([
        fetch(`/api/units/${u.villageUnit.slug}`),
        fetch("/api/articles?scope=unit&limit=50"),
        fetch("/api/galleries?scope=unit"),
        fetch("/api/events?scope=unit"),
      ]);
      const unitData = await unitRes.json();
      const artData = await artRes.json();
      const galData = await galRes.json();
      const evData = await evRes.json();

      if (unitData.unit) {
        setMyUnit(unitData.unit);
        setUChair(unitData.unit.chairperson || "");
        setUPhone(unitData.unit.phone || "");
        setUAddress(unitData.unit.address || "");
        setUProfile(unitData.unit.profileText || "");
        setUPrograms(unitData.unit.workPrograms || "");
        setUAchievements(unitData.unit.achievements || "");
      }
      setArticles(artData.articles || []);
      setCategories(artData.categories || []);
      if (!aCat && artData.categories?.[0]) setACat(artData.categories[0].id);
      setGalleries(galData.galleries || []);
      setEvents(evData.events || []);
    } else {
      const unitsRes = await fetch("/api/units");
      const unitsData = await unitsRes.json();
      setUnits(unitsData.units || []);
    }
  }, [aCat]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUploadImage = async (file: File, target: "article" | "gallery") => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("scope", "public");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      if (target === "article") setACover(data.url);
      else setGUrl(data.url);
      showToast("Foto berhasil diunggah.", "success");
    } else {
      showToast(data.error || "Gagal mengunggah foto.", "error");
    }
  };

  const handleUploadActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: aTitle,
        categoryId: aCat,
        eventDate: aDate || undefined,
        location: aLoc,
        uploaderName: aUploader,
        coverImageUrl: aCover,
        content: aContent,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast("Kegiatan berhasil diunggah! Menunggu persetujuan Admin Kecamatan.", "success");
      setATitle("");
      setAContent("");
      loadData();
    } else {
      showToast(data.error || "Gagal mengunggah kegiatan.", "error");
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myUnit) return;
    const res = await fetch(`/api/units/${myUnit.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chairperson: uChair,
        phone: uPhone,
        address: uAddress,
        profileText: uProfile,
        workPrograms: uPrograms,
        achievements: uAchievements,
      }),
    });
    if (res.ok) showToast("Profil Unit Desa berhasil disimpan!", "success");
  };

  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/galleries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: gTitle,
        category: gCat,
        items: [{ mediaType: "PHOTO", url: gUrl, caption: gTitle }],
      }),
    });
    if (res.ok) {
      showToast("Galeri unit diunggah (menunggu persetujuan).", "success");
      setGTitle("");
      loadData();
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myUnit) return;
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: eTitle,
        eventDate: eDate,
        timeRange: eTime,
        location: eLoc,
        organizer: myUnit.name,
        description: eDesc,
      }),
    });
    if (res.ok) {
      showToast("Agenda unit dikirim untuk persetujuan Admin Kecamatan.", "success");
      setETitle("");
      setEDesc("");
      loadData();
    }
  };

  // Admin Kecamatan / Super Admin View (all 9 units)
  if (user && user.role.code !== "ADMIN_UNIT_DESA") {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Portal 9 Karang Taruna Unit Desa</h1>
          <p className="text-sm text-slate-600">
            Pantau sembilan unit desa dan moderasi publikasi mereka melalui menu Berita &amp; Moderasi atau Agenda.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {units.map((u) => (
            <div key={u.id} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-extrabold text-[#0B2545] text-base">{u.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{u.village.name}</p>
                <p className="text-xs text-slate-600 mt-2">Ketua: {u.chairperson || "-"}</p>
                <div className="flex gap-3 text-xs text-slate-600 mt-3">
                  <span>Artikel: <strong>{u._count.articles}</strong></span>
                  <span>Galeri: <strong>{u._count.galleries}</strong></span>
                  <span>Agenda: <strong>{u._count.events}</strong></span>
                </div>
              </div>
              <Link
                href={`/unit-desa/${u.slug}`}
                target="_blank"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0B2545] hover:underline"
              >
                Lihat Halaman Publik Unit <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Unit Desa Admin Workspace (Scoped strictly to own unit)
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
            Pengurus Unit Desa (Akses Terbatas Unit Sendiri)
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-0.5">
            {myUnit?.name || "Portal Unit Desa"}
          </h1>
        </div>
        {myUnit && (
          <Link
            href={`/unit-desa/${myUnit.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 text-[#0B2545] text-xs font-bold"
          >
            Lihat Halaman Publik Desa <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "articles", label: "Upload Berita & Kegiatan", icon: Newspaper },
          { id: "profile", label: "Profil & Program Unit", icon: UserCheck },
          { id: "gallery", label: "Galeri Unit", icon: Images },
          { id: "events", label: "Agenda Unit", icon: Calendar },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === t.id ? "bg-[#0B2545] text-white" : "bg-white border border-slate-200 text-slate-700"
            }`}
          >
            <t.icon className="w-3.5 h-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {tab === "articles" && (
        <div className="space-y-6">
          <form onSubmit={handleUploadActivity} className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <h2 className="text-base font-extrabold text-[#0B2545]">
              Formulir Upload Kegiatan / Berita Unit Desa
            </h2>
            <p className="text-xs text-slate-500">
              Konten yang diunggah akan masuk ke antrean persetujuan Admin Kecamatan sebelum tampil di website utama.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Judul Kegiatan *</label>
                <input type="text" required minLength={5} value={aTitle} onChange={(e) => setATitle(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Kategori Kegiatan *</label>
                <select value={aCat} onChange={(e) => setACat(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white">
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Tanggal Kegiatan</label>
                <input type="date" value={aDate} onChange={(e) => setADate(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Lokasi</label>
                <input type="text" value={aLoc} onChange={(e) => setALoc(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Nama Pengunggah</label>
                <input type="text" value={aUploader} onChange={(e) => setAUploader(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <img src={aCover} alt="Cover" className="w-16 h-12 rounded-xl object-cover border" />
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold cursor-pointer">
                <Upload className="w-4 h-4" /> Upload Foto Utama
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUploadImage(e.target.files[0], "article")} />
              </label>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Deskripsi Lengkap Kegiatan *</label>
              <textarea rows={4} required minLength={20} value={aContent} onChange={(e) => setAContent(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer">
              <Plus className="w-4 h-4" /> Kirim untuk Persetujuan
            </button>
          </form>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 shadow-sm">
            <h3 className="font-extrabold text-slate-900">Riwayat &amp; Status Publikasi Unit Anda</h3>
            <div className="divide-y divide-slate-100">
              {articles.map((a) => (
                <div key={a.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-slate-900">{a.title}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>{a.category.name}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1"><Eye className="w-3 h-3" /> {a.viewCount} kunjungan</span>
                    </div>
                    {a.moderationNote && <div className="text-xs text-orange-700 mt-1">Catatan Admin: {a.moderationNote}</div>}
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${ARTICLE_STATUS_LABELS[a.status]?.color || "bg-slate-100"}`}>
                    {ARTICLE_STATUS_LABELS[a.status]?.label || a.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "profile" && (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h2 className="text-base font-extrabold text-[#0B2545]">Kelola Profil {myUnit?.name}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Nama Ketua Unit</label>
              <input type="text" value={uChair} onChange={(e) => setUChair(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Telepon / WhatsApp Unit</label>
              <input type="text" value={uPhone} onChange={(e) => setUPhone(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Alamat Sekretariat Unit</label>
            <input type="text" value={uAddress} onChange={(e) => setUAddress(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Profil Singkat Unit</label>
            <textarea rows={3} value={uProfile} onChange={(e) => setUProfile(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Program Kerja Unit</label>
            <textarea rows={3} value={uPrograms} onChange={(e) => setUPrograms(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Prestasi Unit</label>
            <textarea rows={2} value={uAchievements} onChange={(e) => setUAchievements(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer">
            Simpan Profil Unit
          </button>
        </form>
      )}

      {tab === "gallery" && (
        <div className="space-y-6">
          <form onSubmit={handleAddGallery} className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#0B2545]">Tambah Dokumentasi Galeri Unit</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" required placeholder="Judul Album Kegiatan" value={gTitle} onChange={(e) => setGTitle(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <select value={gCat} onChange={(e) => setGCat(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white">
                {GALLERY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-3">
              <img src={gUrl} alt="Galeri" className="w-16 h-12 rounded-xl object-cover border" />
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold cursor-pointer">
                <Upload className="w-4 h-4" /> Upload Foto
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUploadImage(e.target.files[0], "gallery")} />
              </label>
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer">Unggah Galeri</button>
          </form>
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2">
            {galleries.map((g) => (
              <div key={g.id} className="flex justify-between py-2 border-b border-slate-100 text-sm">
                <span className="font-bold">{g.title}</span>
                <span className="text-xs font-semibold text-blue-700">{g.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "events" && (
        <div className="space-y-6">
          <form onSubmit={handleAddEvent} className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#0B2545]">Ajukan Agenda Kegiatan Unit</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input type="text" required placeholder="Judul Agenda" value={eTitle} onChange={(e) => setETitle(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <input type="datetime-local" required value={eDate} onChange={(e) => setEDate(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <input type="text" placeholder="Jam (misal 08.00 - 12.00 WIB)" value={eTime} onChange={(e) => setETime(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <input type="text" required placeholder="Lokasi Kegiatan" value={eLoc} onChange={(e) => setELoc(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <textarea rows={3} required minLength={10} placeholder="Deskripsi Agenda" value={eDesc} onChange={(e) => setEDesc(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer">Ajukan Agenda</button>
          </form>
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2">
            {events.map((ev) => (
              <div key={ev.id} className="flex justify-between py-2 border-b border-slate-100 text-sm">
                <span className="font-bold">{ev.title} ({new Date(ev.eventDate).toLocaleDateString("id-ID")})</span>
                <span className="text-xs font-semibold text-blue-700">{ev.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

