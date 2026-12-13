"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Network,
  Newspaper,
  ShieldAlert,
  Truck,
  MapPin,
  Images,
  Calendar,
  Users,
  BarChart3,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Sun,
  Moon,
  ChevronRight,
} from "lucide-react";
import { CurrentUser, hasPermission } from "@/lib/rbac";
import { useTheme } from "./ThemeProvider";

export function DashboardShell({
  user,
  children,
}: {
  user: CurrentUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const navGroups = [
    {
      title: "Utama",
      items: [
        {
          href: "/dashboard",
          label: "Dashboard Utama",
          icon: LayoutDashboard,
          show: true,
        },
      ],
    },
    {
      title: "Organisasi & Publikasi",
      items: [
        {
          href: "/dashboard/profil",
          label: "Profil Organisasi",
          icon: Building2,
          show: hasPermission(user, "org:manage"),
        },
        {
          href: "/dashboard/struktur",
          label: "Struktur & Pengurus",
          icon: Network,
          show: hasPermission(user, "org:manage"),
        },
        {
          href: "/dashboard/berita",
          label: "Berita & Moderasi",
          icon: Newspaper,
          show: hasPermission(user, "news:manage_all"),
        },
        {
          href: "/dashboard/unit-desa",
          label: user.role.code === "ADMIN_UNIT_DESA" ? "Portal Unit Saya" : "Portal 9 Unit Desa",
          icon: MapPin,
          show: hasPermission(user, "unit:manage_all") || hasPermission(user, "unit:manage_own"),
        },
        {
          href: "/dashboard/galeri",
          label: "Galeri Dokumentasi",
          icon: Images,
          show: hasPermission(user, "gallery:manage_all"),
        },
        {
          href: "/dashboard/agenda",
          label: "Agenda Kegiatan",
          icon: Calendar,
          show: hasPermission(user, "event:manage_all"),
        },
      ],
    },
    {
      title: "Layanan Masyarakat",
      items: [
        {
          href: "/dashboard/pengaduan",
          label: "Pengaduan Masyarakat",
          icon: ShieldAlert,
          show: hasPermission(user, "complaint:manage"),
        },
        {
          href: "/dashboard/antar-karta",
          label: "ANTAR KARTA & Driver",
          icon: Truck,
          show: hasPermission(user, "antarkarta:manage"),
        },
      ],
    },
    {
      title: "Laporan & Sistem",
      items: [
        {
          href: "/dashboard/laporan",
          label: "Statistik & Laporan",
          icon: BarChart3,
          show: hasPermission(user, "reports:view") || user.role.code === "ADMIN_UNIT_DESA",
        },
        {
          href: "/dashboard/pengguna",
          label: "Manajemen Pengguna",
          icon: Users,
          show: hasPermission(user, "users:manage"),
        },
        {
          href: "/dashboard/pengaturan",
          label: "Pengaturan & Keamanan",
          icon: Settings,
          show: hasPermission(user, "settings:manage") || hasPermission(user, "system:admin"),
        },
      ],
    },
  ]
    .map((group) => ({ ...group, items: group.items.filter((i) => i.show) }))
    .filter((group) => group.items.length > 0);

  const allItems = navGroups.flatMap((g) => g.items);
  const currentTitle =
    allItems.find((i) =>
      i.href === "/dashboard" ? pathname === "/dashboard" : pathname?.startsWith(i.href)
    )?.label || "Dashboard Administrator";

  const initials = user.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#060F20] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Executive Dark Blue Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-[#04102E] via-[#071B4D] to-[#081F5C] text-blue-50 flex flex-col border-r border-blue-900/40 shadow-xl transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-3">
            <img
              src="/images/logo-karta.png"
              alt="Logo"
              className="w-9 h-9 rounded-xl bg-white p-1 object-contain shadow-sm"
            />
            <div className="leading-tight">
              <div className="text-sm font-extrabold text-white tracking-tight">KARTA ADMIN</div>
              <div className="text-[10px] text-blue-300 font-semibold uppercase tracking-wider">
                Kec. Cikancung
              </div>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-blue-200 hover:bg-white/10"
            aria-label="Tutup sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Profile Card */}
        <div className="mx-3.5 mt-4 p-3.5 rounded-2xl bg-white/8 border border-white/10 flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-xl bg-[#0D6EFD] text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-sm">
            {initials || "AD"}
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#071B4D]" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white truncate">{user.fullName}</div>
            <div className="text-[11px] text-blue-300 font-semibold truncate">{user.role.name}</div>
            {user.villageUnit && (
              <div className="text-[10px] text-blue-100/75 truncate">{user.villageUnit.name}</div>
            )}
          </div>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <div className="px-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-blue-300/70 mb-1.5">
                {group.title}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`group flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      active
                        ? "bg-[#0D6EFD] text-white shadow-[0_4px_14px_rgba(13,110,253,0.4)] font-bold"
                        : "text-blue-100/80 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${active ? "text-white" : "text-blue-300"}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {active && <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-80" />}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer Actions */}
        <div className="p-3.5 border-t border-white/10 space-y-2">
          <Link
            href="/"
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Lihat Website Publik
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-rose-400/30 hover:bg-rose-500/20 text-xs font-bold text-rose-200 cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar Sistem
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
              aria-label="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                <span>Portal Admin</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#0D6EFD] dark:text-blue-400">{currentTitle}</span>
              </div>
              <h2 className="text-sm sm:text-base font-extrabold text-[#071B4D] dark:text-white truncate">
                {currentTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 hover:text-[#071B4D] hover:bg-slate-50 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Portal Publik
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors"
              title={theme === "dark" ? "Mode Terang" : "Mode Gelap"}
              aria-label="Ganti Tema"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 text-[#071B4D] dark:text-blue-200 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-[#0D6EFD]" />
              {user.role.name}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
