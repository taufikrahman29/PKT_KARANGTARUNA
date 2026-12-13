import Link from "next/link";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 text-[#0B2545] font-extrabold text-2xl mb-4">
          404
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">Halaman Tidak Ditemukan</h1>
        <p className="text-sm text-slate-600 mt-2">
          Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan pada Portal Digital Karang Taruna Kecamatan Cikancung.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B2545] text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
          >
            <Home className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
          <Link
            href="/berita"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
            Lihat Berita
          </Link>
        </div>
      </div>
    </div>
  );
}

