"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Newspaper,
  Truck,
  Store,
  Menu,
  X,
  Megaphone,
  Building2,
  Network,
  Images,
  Calendar,
  LogIn,
} from "lucide-react";

export function MobileBottomNav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isHome = pathname === "/";
  const isBerita = pathname?.startsWith("/berita");
  const isAntar = pathname?.startsWith("/antar-karta");
  const isUnit = pathname?.startsWith("/unit-desa");

  const menuItems = [
    { href: "/pengaduan", label: "Pengaduan", icon: Megaphone },
    { href: "/antar-karta", label: "ANTAR KARTA", icon: Truck },
    { href: "/tentang", label: "Tentang Kami", icon: Building2 },
    { href: "/struktur", label: "Struktur", icon: Network },
    { href: "/unit-desa", label: "9 Unit Desa", icon: Store },
    { href: "/galeri", label: "Galeri", icon: Images },
    { href: "/agenda", label: "Agenda", icon: Calendar },
    { href: "/login", label: "Login / Admin", icon: LogIn },
  ];

  return (
    <>
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs lg:hidden flex items-end justify-center no-print"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-t-3xl p-5 pb-8 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="text-sm font-extrabold text-[#0A1931]">Menu Portal</div>
                <div className="text-xs text-slate-500">Karang Taruna Kec. Cikancung</div>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                aria-label="Tutup menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-2.5 px-3.5 py-3 rounded-2xl border text-xs font-bold transition-colors ${
                      active
                        ? "border-blue-600 bg-[#E0ECFF] text-[#0A1931]"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#2563EB] shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Reference-style Bottom Bar with Active Dot & Center Floating Action Button */}
      <nav
        aria-label="Navigasi Cepat Bawah"
        className="fixed bottom-0 inset-x-0 z-40 lg:hidden no-print"
      >
        <div className="bg-white/98 backdrop-blur-lg rounded-t-[26px] border-t border-slate-200/80 shadow-[0_-6px_30px_rgba(10,25,49,0.1)] px-3 pt-2.5 pb-3 grid grid-cols-5 items-center max-w-xl mx-auto">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center gap-1 py-1 ${
              isHome ? "text-[#0A1931]" : "text-slate-400 hover:text-[#0A1931]"
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[9px] font-extrabold tracking-wide">BERANDA</span>
            {isHome && <span className="w-1.5 h-1.5 rounded-full bg-[#0A1931]" />}
          </Link>

          <Link
            href="/berita"
            className={`flex flex-col items-center justify-center gap-1 py-1 ${
              isBerita ? "text-[#0A1931]" : "text-slate-400 hover:text-[#0A1931]"
            }`}
          >
            <Newspaper className="w-5 h-5" />
            <span className="text-[9px] font-extrabold tracking-wide">BERITA</span>
            {isBerita && <span className="w-1.5 h-1.5 rounded-full bg-[#0A1931]" />}
          </Link>

          {/* Center Floating ANTAR KARTA Button */}
          <Link
            href="/antar-karta"
            className="flex flex-col items-center justify-center gap-1"
          >
            <span
              className={`-mt-9 w-14 h-14 rounded-full border-4 border-[#F1F6FC] shadow-[0_8px_22px_rgba(37,99,235,0.45)] flex items-center justify-center transition-transform active:scale-95 ${
                isAntar
                  ? "bg-[#0A1931] text-white"
                  : "bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] text-white"
              }`}
            >
              <Truck className="w-6 h-6" />
            </span>
            <span className="text-[9px] font-extrabold text-[#1D4ED8] whitespace-nowrap">
              ANTAR KARTA
            </span>
          </Link>

          <Link
            href="/unit-desa"
            className={`flex flex-col items-center justify-center gap-1 py-1 ${
              isUnit ? "text-[#0A1931]" : "text-slate-400 hover:text-[#0A1931]"
            }`}
          >
            <Store className="w-5 h-5" />
            <span className="text-[9px] font-extrabold tracking-wide">UNIT DESA</span>
            {isUnit && <span className="w-1.5 h-1.5 rounded-full bg-[#0A1931]" />}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className={`flex flex-col items-center justify-center gap-1 py-1 cursor-pointer ${
              menuOpen ? "text-[#0A1931]" : "text-slate-400 hover:text-[#0A1931]"
            }`}
          >
            <Menu className="w-5 h-5" />
            <span className="text-[9px] font-extrabold tracking-wide">MENU</span>
          </button>
        </div>
      </nav>
    </>
  );
}
