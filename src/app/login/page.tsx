"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, UserPlus, ShieldCheck, ArrowLeft, KeyRound } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [mode, setMode] = useState<"login" | "register">("login");

  // Login states
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Register states
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Login gagal.", "error");
        return;
      }
      showToast(`Selamat datang, ${data.user.fullName}!`, "success");
      if (data.user.role.code === "PENGUNJUNG") {
        router.push("/");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      showToast("Terjadi kesalahan koneksi.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, username, email, phone, password: regPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Pendaftaran gagal.", "error");
        return;
      }
      showToast("Pendaftaran akun berhasil!", "success");
      router.push("/");
      router.refresh();
    } catch {
      showToast("Terjadi kesalahan koneksi.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#091E3A] via-[#0B2545] to-[#1E3A8A] flex items-center justify-center p-4">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl overflow-hidden shadow-2xl">
        {/* Left Branding */}
        <div className="lg:col-span-5 bg-[#071A33] text-white p-8 flex flex-col justify-between space-y-6">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-300 hover:text-white mb-6"
            >
              <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
            </Link>
            <div className="flex items-center gap-3 mb-4">
              <img src="/images/logo-karta.png" alt="Logo" className="w-12 h-12 rounded-xl bg-white p-1 object-contain" />
              <div>
                <div className="font-extrabold text-sm">PORTAL DIGITAL</div>
                <div className="text-xs text-blue-300">Karang Taruna Kec. Cikancung</div>
              </div>
            </div>
            <h1 className="text-2xl font-extrabold leading-snug">
              Akses Dashboard Pengelola &amp; Unit Desa
            </h1>
            <p className="text-xs text-blue-100/80 mt-2 leading-relaxed">
              Sistem dilengkapi kontrol hak akses berbasis role (RBAC) untuk Super Admin, Admin Kecamatan, Admin Pengaduan, Admin ANTAR KARTA, dan 9 Admin Unit Desa.
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-2 text-[11px]">
            <div className="font-bold text-blue-300 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" /> Akun Pengujian Sistem [DEMO]
            </div>
            <div className="space-y-1 text-blue-50/90">
              <div>• Super Admin: <code className="bg-black/30 px-1 rounded">superadmin</code></div>
              <div>• Admin Kec.: <code className="bg-black/30 px-1 rounded">admin_kecamatan</code></div>
              <div>• Pengaduan: <code className="bg-black/30 px-1 rounded">admin_pengaduan</code></div>
              <div>• ANTAR KARTA: <code className="bg-black/30 px-1 rounded">admin_antarkarta</code></div>
              <div>• Unit Desa: <code className="bg-black/30 px-1 rounded">unit_cikancung</code> (s/d unit_cihanyir)</div>
              <div className="pt-1">
                Sandi Admin [DEMO]: <code className="bg-black/30 px-1 rounded">KartaCikancung2026!</code>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-7 p-8 sm:p-10">
          <div className="flex gap-2 bg-slate-100 p-1 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                mode === "login" ? "bg-white text-[#0B2545] shadow-sm" : "text-slate-600"
              }`}
            >
              <LogIn className="w-4 h-4" /> Masuk (Login)
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                mode === "register" ? "bg-white text-[#0B2545] shadow-sm" : "text-slate-600"
              }`}
            >
              <UserPlus className="w-4 h-4" /> Daftar Pengunjung
            </button>
          </div>

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Username atau Email
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Masukkan username atau email"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Kata Sandi
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-2xl bg-[#0B2545] hover:bg-blue-800 text-white font-extrabold text-sm shadow-md disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                {loading ? "Memverifikasi..." : "Masuk ke Portal"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Username *</label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="huruf_angka"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">No. WhatsApp</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kata Sandi (Min. 8 karakter) *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-2xl bg-[#0B2545] hover:bg-blue-800 text-white font-extrabold text-sm cursor-pointer"
              >
                {loading ? "Mendaftarkan..." : "Buat Akun Pengunjung"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

