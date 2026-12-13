"use client";

import React, { useState } from "react";
import { Images, Video, X, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { GALLERY_CATEGORIES } from "@/lib/constants";

export interface GalleryAlbum {
  id: string;
  title: string;
  category: string;
  description: string | null;
  coverUrl: string | null;
  eventDate: string | null;
  villageUnit: { id: string; name: string; slug: string } | null;
  items: Array<{
    id: string;
    mediaType: string;
    url: string;
    caption: string | null;
  }>;
}

export function GalleryClient({
  albums,
  units,
}: {
  albums: GalleryAlbum[];
  units: Array<{ id: string; name: string; slug: string }>;
}) {
  const [catFilter, setCatFilter] = useState("ALL");
  const [unitFilter, setUnitFilter] = useState("ALL");
  const [activeAlbum, setActiveAlbum] = useState<GalleryAlbum | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);

  const filtered = albums.filter((a) => {
    if (catFilter !== "ALL" && a.category !== catFilter) return false;
    if (unitFilter !== "ALL") {
      if (unitFilter === "KECAMATAN" && a.villageUnit !== null) return false;
      if (unitFilter !== "KECAMATAN" && a.villageUnit?.slug !== unitFilter) return false;
    }
    return true;
  });

  const openAlbum = (album: GalleryAlbum) => {
    setActiveAlbum(album);
    setSlideIdx(0);
  };

  const nextSlide = () => {
    if (!activeAlbum) return;
    setSlideIdx((i) => (i + 1) % activeAlbum.items.length);
  };

  const prevSlide = () => {
    if (!activeAlbum) return;
    setSlideIdx((i) => (i - 1 + activeAlbum.items.length) % activeAlbum.items.length);
  };

  return (
    <div className="space-y-8">
      {/* Filters */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCatFilter("ALL")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              catFilter === "ALL" ? "bg-[#0B2545] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Semua Kategori
          </button>
          {GALLERY_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                catFilter === c ? "bg-[#0B2545] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <select
          value={unitFilter}
          onChange={(e) => setUnitFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold bg-white"
        >
          <option value="ALL">Kecamatan &amp; Semua Desa</option>
          <option value="KECAMATAN">Tingkat Kecamatan</option>
          {units.map((u) => (
            <option key={u.id} value={u.slug}>
              {u.name}
            </option>
          ))}
        </select>
      </div>

      {/* Grid Album */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Belum ada album galeri untuk filter yang dipilih.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((album) => (
            <button
              key={album.id}
              type="button"
              onClick={() => openAlbum(album)}
              className="group text-left bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer flex flex-col"
            >
              <div className="relative h-52 bg-blue-950 overflow-hidden">
                <img
                  src={album.coverUrl || album.items[0]?.url || "/images/demo-activity-1.svg"}
                  alt={album.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#0B2545] text-[11px] font-bold">
                  {album.category}
                </span>
                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/70 text-white text-[11px] font-semibold flex items-center gap-1">
                  {album.items.some((i) => i.mediaType === "VIDEO") ? (
                    <Video className="w-3.5 h-3.5" />
                  ) : (
                    <Images className="w-3.5 h-3.5" />
                  )}
                  {album.items.length} Item
                </span>
              </div>
              <div className="p-5 flex-1">
                <h3 className="font-bold text-slate-900 text-base group-hover:text-[#0B2545] line-clamp-2">
                  {album.title}
                </h3>
                {album.description && (
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">{album.description}</p>
                )}
                <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold text-blue-700">
                  <MapPin className="w-3.5 h-3.5" />
                  {album.villageUnit?.name || "Karang Taruna Kecamatan Cikancung"}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {activeAlbum && activeAlbum.items.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveAlbum(null)}
        >
          <div
            className="max-w-4xl w-full bg-slate-900 rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-white">
              <div>
                <h3 className="font-bold text-sm sm:text-base">{activeAlbum.title}</h3>
                <p className="text-xs text-slate-400">
                  Item {slideIdx + 1} dari {activeAlbum.items.length}
                </p>
              </div>
              <button
                onClick={() => setActiveAlbum(null)}
                className="p-2 rounded-full hover:bg-white/10 text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center min-h-[320px] sm:min-h-[460px]">
              {activeAlbum.items[slideIdx]?.mediaType === "VIDEO" ? (
                <video
                  src={activeAlbum.items[slideIdx].url}
                  controls
                  autoPlay
                  className="max-h-[70vh] w-full object-contain"
                />
              ) : (
                <img
                  src={activeAlbum.items[slideIdx]?.url}
                  alt={activeAlbum.items[slideIdx]?.caption || activeAlbum.title}
                  className="max-h-[70vh] w-full object-contain"
                />
              )}

              {activeAlbum.items.length > 1 && (
                <>
                  <button
                    onClick={prevSlide}
                    className="absolute left-3 p-2.5 rounded-full bg-black/60 hover:bg-black text-white"
                    aria-label="Sebelumnya"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextSlide}
                    className="absolute right-3 p-2.5 rounded-full bg-black/60 hover:bg-black text-white"
                    aria-label="Berikutnya"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {activeAlbum.items[slideIdx]?.caption && (
              <div className="px-5 py-3 text-center text-xs sm:text-sm text-slate-200 bg-slate-900">
                {activeAlbum.items[slideIdx].caption}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

