"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Menu,
  X,
  LogIn,
  LayoutDashboard,
  LogOut,
  Search,
  ChevronDown,
  ShieldCheck,
  Truck,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";

interface NavUser {
  id: string;
  username: string;
  fullName: string;
  role: { code: string; name: string };
}

export function Navbar({ logoUrl = "/images/logo-karta.png" }: { logoUrl?: string | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState<NavUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/berita?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const mobileNavItems = [
    { href: "/", label: "Beranda" },
    { href: "/tentang", label: "Tentang Kami" },
    { href: "/struktur", label: "Struktur Organisasi" },
    { href: "/unit-desa", label: "Portal 9 Unit Desa" },
    { href: "/berita", label: "Berita" },
    { href: "/galeri", label: "Galeri" },
    { href: "/agenda", label: "Agenda" },
    { href: "/pengaduan", label: "Pengaduan" },
    { href: "/antar-karta", label: "ANTAR KARTA" },
  ];

  const isOrgActive =
    pathname?.startsWith("/tentang") ||
    pathname?.startsWith("/struktur") ||
    pathname?.startsWith("/unit-desa");

  const isDashboardUser = user && user.role.code !== "PENGUNJUNG";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <img
            src={logoUrl || "/images/logo-karta.png"}
            alt="Logo Karang Taruna Kecamatan Cikancung"
            className="w-10 h-10 rounded-xl shadow-sm ring-1 ring-blue-900/10 bg-white p-0.5 object-contain group-hover:scale-105 transition-transform"
          />
          <div className="leading-tight whitespace-nowrap">
            <div className="text-sm sm:text-base font-extrabold text-[#071B4D] dark:text-white tracking-tight">
              KARANG TARUNA
            </div>
            <div className="text-[11px] font-bold text-[#0D6EFD] dark:text-blue-400 tracking-wide">
              Kecamatan Cikancung
            </div>
          </div>
        </Link>

        {/* Sleek Single-Line PC Navigation with Animated Active Underline */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-100/80 p-1 rounded-full border border-slate-200/60">
          <Link
            href="/"
            className={`relative px-3.5 py-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors ${
              pathname === "/"
                ? "bg-white text-[#071B4D] shadow-xs"
                : "text-slate-600 hover:text-[#071B4D]"
            }`}
          >
            Beranda
            {pathname === "/" && (
              <motion.span
                layoutId="navbar-active-underline"
                className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-[#0D6EFD]"
              />
            )}
          </Link>

          {/* Organisasi Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOrgMenuOpen(true)}
            onMouseLeave={() => setOrgMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setOrgMenuOpen((o) => !o)}
              className={`relative inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isOrgActive
                  ? "bg-white text-[#071B4D] shadow-xs"
                  : "text-slate-600 hover:text-[#071B4D]"
              }`}
            >
              Organisasi
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              {isOrgActive && (
                <motion.span
                  layoutId="navbar-active-underline"
                  className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-[#0D6EFD]"
                />
              )}
            </button>

            {orgMenuOpen && (
              <div className="absolute left-0 top-full pt-2 w-56 z-50">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-1.5 space-y-0.5">
                  <Link
                    href="/tentang"
                    onClick={() => setOrgMenuOpen(false)}
                    className="block px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#071B4D]"
                  >
                    Tentang Kami &amp; Visi Misi
                  </Link>
                  <Link
                    href="/struktur"
                    onClick={() => setOrgMenuOpen(false)}
                    className="block px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#071B4D]"
                  >
                    Struktur Organisasi
                  </Link>
                  <Link
                    href="/unit-desa"
                    onClick={() => setOrgMenuOpen(false)}
                    className="block px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#071B4D]"
                  >
                    Portal 9 Unit Desa
                  </Link>
                </div>
              </div>
            )}
          </div>

          {[
            { href: "/berita", label: "Berita" },
            { href: "/galeri", label: "Galeri" },
            { href: "/agenda", label: "Agenda" },
            { href: "/pengaduan", label: "Pengaduan" },
          ].map((item) => {
            const active = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3.5 py-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? "bg-white text-[#071B4D] shadow-xs"
                    : "text-slate-600 hover:text-[#071B4D]"
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="navbar-active-underline"
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-[#0D6EFD]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/antar-karta"
            className={`hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap border transition-all ${
              pathname?.startsWith("/antar-karta")
                ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                : "bg-blue-50 text-[#1D4ED8] border-blue-200 hover:bg-blue-100"
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            ANTAR KARTA
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-full text-slate-600 hover:text-[#0B2545] hover:bg-slate-100 transition-colors cursor-pointer"
            title={theme === "dark" ? "Mode Terang" : "Mode Gelap"}
            aria-label="Ganti Tema Terang atau Gelap"
          >
            {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setSearchOpen((s) => !s)}
            className="p-2 rounded-full text-slate-600 hover:text-[#0B2545] hover:bg-slate-100 transition-colors cursor-pointer"
            title="Cari berita & informasi"
            aria-label="Pencarian"
          >
            <Search className="w-4 h-4" />
          </button>

          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              {isDashboardUser && (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B2545] text-white text-xs font-bold whitespace-nowrap hover:bg-[#1D4ED8] transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Dashboard
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="p-2 rounded-full text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                title={`Keluar (${user.fullName})`}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B2545] text-white text-xs font-bold whitespace-nowrap hover:bg-[#1D4ED8] transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              Login
            </Link>
          )}

          <button
            onClick={() => setOpen((o) => !o)}
            className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berita, kegiatan unit desa, atau program kerja..."
              className="flex-1 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              autoFocus
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#0B2545] text-white text-xs font-bold hover:bg-[#1D4ED8] cursor-pointer"
            >
              Cari
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {open && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-1 shadow-lg">
          {mobileNavItems.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                  active ? "bg-blue-50 text-[#0B2545]" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-3 mt-3 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <>
                <div className="px-3 py-2 rounded-xl bg-blue-50 text-xs font-semibold text-blue-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-700" />
                  {user.fullName} ({user.role.name})
                </div>
                {isDashboardUser && (
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="w-full text-center px-4 py-2.5 rounded-xl bg-[#0B2545] text-white text-sm font-semibold"
                  >
                    Buka Dashboard Admin
                  </Link>
                )}
                <button
                  onClick={() => {
                    setOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-center px-4 py-2.5 rounded-xl border border-rose-200 text-rose-700 text-sm font-semibold"
                >
                  Keluar
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-xl bg-[#0B2545] text-white text-sm font-semibold"
              >
                Login Pengurus / Pengguna
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
