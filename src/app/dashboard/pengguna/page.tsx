"use client";

import React, { useCallback, useEffect, useState } from "react";
import { UserPlus, Trash2, CheckCircle2, XCircle } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

interface UserRow {
  id: string;
  username: string;
  email: string;
  fullName: string;
  isActive: boolean;
  role: { id: string; code: string; name: string };
  villageUnit: { id: string; name: string } | null;
  lastLoginAt: string | null;
}

export default function DashboardPenggunaPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<Array<{ id: string; code: string; name: string }>>([]);
  const [units, setUnits] = useState<Array<{ id: string; name: string }>>([]);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [roleId, setRoleId] = useState("");
  const [villageUnitId, setVillageUnitId] = useState("");

  const loadData = useCallback(async () => {
    const res = await fetch("/api/admin/users");
    const data = await res.json();
    setUsers(data.users || []);
    setRoles(data.roles || []);
    setUnits(data.units || []);
    if (!roleId && data.roles?.[0]) setRoleId(data.roles[0].id);
  }, [roleId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username,
        email,
        fullName,
        password,
        roleId,
        villageUnitId: villageUnitId || null,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast("Pengguna baru berhasil dibuat.", "success");
      setUsername("");
      setEmail("");
      setFullName("");
      setPassword("");
      loadData();
    } else {
      showToast(data.error || "Gagal membuat pengguna.", "error");
    }
  };

  const toggleActive = async (u: UserRow) => {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, isActive: !u.isActive }),
    });
    loadData();
  };

  const deleteUser = async (id: string) => {
    if (!confirm("Hapus akun pengguna ini?")) return;
    const res = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Akun dihapus.", "success");
      loadData();
    } else {
      const d = await res.json();
      showToast(d.error || "Gagal menghapus.", "error");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Manajemen Pengguna &amp; Hak Akses (RBAC)</h1>
        <p className="text-sm text-slate-600">Atur akun dan pembagian peran: Super Admin, Admin Kecamatan, Pengaduan, ANTAR KARTA, dan Unit Desa.</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-extrabold text-[#0B2545]">Buat Akun Pengguna Baru</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input type="text" required placeholder="Nama Lengkap" value={fullName} onChange={(e) => setFullName(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input type="text" required placeholder="Username (huruf_angka)" value={username} onChange={(e) => setUsername(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input type="password" required minLength={8} placeholder="Kata Sandi (Min. 8 karakter)" value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <select value={roleId} onChange={(e) => setRoleId(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white">
            {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <select value={villageUnitId} onChange={(e) => setVillageUnitId(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white">
            <option value="">-- Unit Desa (jika Admin Unit) --</option>
            {units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>
        <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer">
          <UserPlus className="w-4 h-4" /> Tambah Pengguna
        </button>
      </form>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Pengguna</th>
              <th className="px-4 py-3">Role RBAC</th>
              <th className="px-4 py-3">Unit Desa</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-900">{u.fullName}</div>
                  <div className="text-xs text-slate-500">{u.username} • {u.email}</div>
                </td>
                <td className="px-4 py-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-xs font-bold">{u.role.name}</span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">{u.villageUnit?.name || "-"}</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleActive(u)} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer ${u.isActive ? "bg-blue-100 text-blue-800" : "bg-slate-200 text-slate-600"}`}>
                    {u.isActive ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    {u.isActive ? "Aktif" : "Nonaktif"}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => deleteUser(u.id)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

