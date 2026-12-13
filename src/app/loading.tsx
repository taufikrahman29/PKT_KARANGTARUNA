import React from "react";

export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white text-slate-700 p-6">
      <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center animate-pulse mb-4">
        <div className="w-7 h-7 rounded-full border-4 border-[#0B2545] border-t-transparent animate-spin" />
      </div>
      <p className="text-sm font-bold text-[#0B2545]">Memuat Portal Digital Karang Taruna Kecamatan Cikancung...</p>
      <p className="text-xs text-slate-500 mt-1">Mohon tunggu sebentar</p>
    </div>
  );
}

