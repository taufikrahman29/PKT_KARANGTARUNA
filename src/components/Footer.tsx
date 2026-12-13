import React from "react";
import Link from "next/link";
import { MapPin, Mail, Phone, MessageCircle, Globe } from "lucide-react";
import { MobileBottomNav } from "./MobileBottomNav";

interface FooterProps {
  profile?: {
    name?: string;
    tagline?: string;
    subTagline?: string;
    address?: string;
    email?: string;
    phone?: string;
    whatsappAdmin?: string;
    instagramUrl?: string | null;
    facebookUrl?: string | null;
    youtubeUrl?: string | null;
    tiktokUrl?: string | null;
    logoUrl?: string | null;
  } | null;
}

export function Footer({ profile }: FooterProps) {
  const waNumber = (profile?.whatsappAdmin || "6281200000000").replace(/[^0-9]/g, "");

  return (
    <footer className="bg-gradient-to-b from-[#071B4D] to-[#04102E] text-blue-50 mt-auto no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src={profile?.logoUrl || "/images/logo-karta.png"}
              alt="Logo Karang Taruna"
              className="w-11 h-11 rounded-xl bg-white p-1 object-contain"
            />
            <div>
              <div className="font-bold text-white text-base">
                {profile?.name || "Karang Taruna Kecamatan Cikancung"}
              </div>
              <div className="text-xs text-blue-200">Kabupaten Bandung – Jawa Barat</div>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-blue-100/90">
            &ldquo;{profile?.tagline || "KARANG TARUNA HADIR, PEMUDA BERGERAK, MASYARAKAT BERDAYA."}&rdquo;
          </p>
          <p className="text-xs font-semibold text-blue-300">
            {profile?.subTagline || "Dari Pemuda, Oleh Pemuda, Untuk Masyarakat."}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Navigasi Utama</h3>
          <ul className="space-y-2 text-sm text-blue-100/80">
            <li><Link href="/tentang" className="hover:text-white transition-colors">Profil Organisasi</Link></li>
            <li><Link href="/struktur" className="hover:text-white transition-colors">Struktur Organisasi</Link></li>
            <li><Link href="/unit-desa" className="hover:text-white transition-colors">Portal 9 Unit Desa</Link></li>
            <li><Link href="/berita" className="hover:text-white transition-colors">Berita & Informasi</Link></li>
            <li><Link href="/galeri" className="hover:text-white transition-colors">Galeri Dokumentasi</Link></li>
            <li><Link href="/agenda" className="hover:text-white transition-colors">Agenda Kegiatan</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Layanan Masyarakat</h3>
          <ul className="space-y-2 text-sm text-blue-100/80">
            <li><Link href="/pengaduan" className="hover:text-white transition-colors">Pusat Pengaduan & Aspirasi</Link></li>
            <li><Link href="/pengaduan#lacak" className="hover:text-white transition-colors">Lacak Nomor Tiket Pengaduan</Link></li>
            <li><Link href="/antar-karta" className="hover:text-white transition-colors">Layanan ANTAR KARTA</Link></li>
            <li><Link href="/antar-karta#kalkulator" className="hover:text-white transition-colors">Kalkulator Tarif Otomatis</Link></li>
            <li><Link href="/login" className="hover:text-white transition-colors">Login Pengurus & Dashboard</Link></li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Kontak Resmi</h3>
          <div className="flex items-start gap-2.5 text-xs text-blue-100/90">
            <MapPin className="w-4 h-4 text-blue-300 shrink-0 mt-0.5" />
            <span>{profile?.address || "Kecamatan Cikancung, Kab. Bandung, Jawa Barat"}</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-blue-100/90">
            <Mail className="w-4 h-4 text-blue-300 shrink-0" />
            <span>{profile?.email || "sekretariat@karta-cikancung.id"}</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-blue-100/90">
            <Phone className="w-4 h-4 text-blue-300 shrink-0" />
            <span>{profile?.phone || "022-0000000"}</span>
          </div>
          <a
            href={`https://wa.me/${waNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-2 px-4 py-2.5 rounded-xl bg-[#0D6EFD] hover:bg-[#4DA3FF] text-white font-bold text-xs transition-colors shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            Hubungi WhatsApp Admin
          </a>
          <div className="flex items-center gap-3 pt-2 text-xs text-blue-200">
            {profile?.instagramUrl && (
              <a href={profile.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white flex items-center gap-1">
                <Globe className="w-3.5 h-3.5" /> Instagram
              </a>
            )}
            {profile?.facebookUrl && (
              <a href={profile.facebookUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Facebook
              </a>
            )}
            {profile?.youtubeUrl && (
              <a href={profile.youtubeUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                YouTube
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-blue-800/60 py-4 pb-24 lg:pb-4 px-4 text-center text-xs text-blue-200/80">
        © {new Date().getFullYear()} Portal Digital Karang Taruna Kecamatan Cikancung, Kabupaten Bandung – Jawa Barat.
      </div>
      <MobileBottomNav />
    </footer>
  );
}

