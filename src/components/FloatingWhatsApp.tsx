import React from "react";
import { MessageCircle } from "lucide-react";

export function FloatingWhatsApp({ phone = "6281200000000" }: { phone?: string }) {
  const clean = phone.replace(/[^0-9]/g, "");
  return (
    <a
      href={`https://wa.me/${clean}?text=${encodeURIComponent(
        "Halo Admin Karang Taruna Kecamatan Cikancung, saya ingin bertanya mengenai informasi/layanan."
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-24 lg:bottom-5 right-4 lg:right-5 z-40 inline-flex items-center gap-2 p-3 lg:px-4 lg:py-3 rounded-full bg-[#0B2545] hover:bg-[#1D4ED8] text-white font-bold text-sm shadow-lg transition-colors no-print"
      aria-label="WhatsApp Admin Karang Taruna"
      title="WhatsApp Admin"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden lg:inline">WhatsApp Admin</span>
    </a>
  );
}
