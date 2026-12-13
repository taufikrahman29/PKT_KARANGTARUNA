export const COMPLAINT_CATEGORIES = [
  "Sosial dan Kemasyarakatan",
  "Kepemudaan",
  "Infrastruktur dan Fasilitas Umum",
  "Pendidikan",
  "Ketenagakerjaan",
  "Lingkungan Hidup",
  "Pelayanan Publik",
  "Organisasi Karang Taruna",
  "Lainnya",
] as const;

export const COMPLAINT_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  MENUNGGU_VERIFIKASI: { label: "Menunggu Verifikasi", color: "bg-amber-100 text-amber-800 border-amber-200" },
  DITERIMA: { label: "Diterima", color: "bg-blue-100 text-blue-800 border-blue-200" },
  SEDANG_DITINDAKLANJUTI: { label: "Sedang Ditindaklanjuti", color: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  DALAM_KOORDINASI: { label: "Dalam Koordinasi", color: "bg-purple-100 text-purple-800 border-purple-200" },
  SELESAI: { label: "Selesai", color: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  TIDAK_DAPAT_DITINDAKLANJUTI: { label: "Tidak Dapat Ditindaklanjuti", color: "bg-rose-100 text-rose-800 border-rose-200" },
};

export const ORDER_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  MENUNGGU: { label: "Menunggu", color: "bg-amber-100 text-amber-800 border-amber-200" },
  DITERIMA: { label: "Diterima", color: "bg-blue-100 text-blue-800 border-blue-200" },
  DRIVER_DITUGASKAN: { label: "Driver Ditugaskan", color: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  DALAM_PENGANTARAN: { label: "Dalam Pengantaran", color: "bg-purple-100 text-purple-800 border-purple-200" },
  SELESAI: { label: "Selesai", color: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  DIBATALKAN: { label: "Dibatalkan", color: "bg-rose-100 text-rose-800 border-rose-200" },
};

export const GALLERY_CATEGORIES = [
  "Foto kegiatan",
  "Video kegiatan",
  "Dokumentasi kecamatan",
  "Dokumentasi unit desa",
  "Kegiatan sosial",
  "Olahraga",
  "Pelatihan",
  "Kegiatan kepemudaan",
] as const;

export const ARTICLE_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  DRAFT: { label: "Draft", color: "bg-slate-100 text-slate-700" },
  PENDING: { label: "Menunggu Persetujuan", color: "bg-amber-100 text-amber-800" },
  APPROVED: { label: "Disetujui & Tayang", color: "bg-emerald-100 text-emerald-800" },
  REVISION: { label: "Perlu Revisi", color: "bg-orange-100 text-orange-800" },
  REJECTED: { label: "Ditolak", color: "bg-rose-100 text-rose-800" },
};

export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN_KECAMATAN: "Admin Kecamatan",
  ADMIN_PENGADUAN: "Admin Pengaduan",
  ADMIN_ANTAR_KARTA: "Admin ANTAR KARTA",
  ADMIN_UNIT_DESA: "Admin Unit Desa",
  PENGUNJUNG: "Pengunjung",
};

