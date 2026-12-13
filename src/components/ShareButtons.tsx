"use client";

import React from "react";
import { Share2, MessageCircle, Copy } from "lucide-react";
import { useToast } from "./ToastProvider";

export function ShareButtons({ title }: { title: string }) {
  const { showToast } = useToast();

  const getUrl = () => (typeof window !== "undefined" ? window.location.href : "");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getUrl());
      showToast("Tautan berita berhasil disalin!", "success");
    } catch {
      showToast("Gagal menyalin tautan.", "error");
    }
  };

  const shareWa = () => {
    const url = getUrl();
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${title}\n\nBaca selengkapnya: ${url}`)}`,
      "_blank"
    );
  };

  const shareFb = () => {
    const url = getUrl();
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank");
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5 mr-2">
        <Share2 className="w-4 h-4 text-blue-700" /> Bagikan:
      </span>
      <button
        type="button"
        onClick={shareWa}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
      >
        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
      </button>
      <button
        type="button"
        onClick={shareFb}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
      >
        Facebook
      </button>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
      >
        <Copy className="w-3.5 h-3.5" /> Salin Tautan
      </button>
    </div>
  );
}

