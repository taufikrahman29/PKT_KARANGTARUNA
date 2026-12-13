"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Check, Trash2 } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

interface EventRow {
  id: string;
  title: string;
  description: string;
  eventDate: string;
  timeRange: string | null;
  location: string;
  organizer: string;
  status: string;
  villageUnit: { name: string } | null;
}

export default function DashboardAgendaPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<EventRow[]>([]);
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [timeRange, setTimeRange] = useState("08.00 - 12.00 WIB");
  const [location, setLocation] = useState("");
  const [organizer, setOrganizer] = useState("Karang Taruna Kecamatan Cikancung");
  const [description, setDescription] = useState("");

  const loadEvents = useCallback(async () => {
    const res = await fetch("/api/events?scope=admin");
    const data = await res.json();
    setEvents(data.events || []);
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, eventDate, timeRange, location, organizer, description }),
    });
    if (res.ok) {
      showToast("Agenda kegiatan ditambahkan.", "success");
      setTitle("");
      setDescription("");
      loadEvents();
    } else {
      const d = await res.json();
      showToast(d.error || "Gagal menyimpan agenda.", "error");
    }
  };

  const handleApprove = async (id: string) => {
    await fetch("/api/events", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "APPROVED" }),
    });
    showToast("Agenda disetujui.", "success");
    loadEvents();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus agenda ini?")) return;
    await fetch(`/api/events?id=${id}`, { method: "DELETE" });
    showToast("Agenda dihapus.", "success");
    loadEvents();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Manajemen Agenda Kegiatan</h1>
        <p className="text-sm text-slate-600">Kelola jadwal kegiatan kecamatan dan moderasi agenda dari unit desa.</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-extrabold text-[#0B2545]">Tambah Agenda Kegiatan</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input type="text" required placeholder="Judul Kegiatan" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
          <input type="datetime-local" required value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
          <input type="text" placeholder="Jam (misal 09.00 - 12.00 WIB)" value={timeRange} onChange={(e) => setTimeRange(e.target.value)} className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="text" required placeholder="Lokasi Kegiatan" value={location} onChange={(e) => setLocation(e.target.value)} className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
          <input type="text" required placeholder="Penyelenggara" value={organizer} onChange={(e) => setOrganizer(e.target.value)} className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
        </div>
        <textarea rows={3} required minLength={10} placeholder="Deskripsi kegiatan..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
        <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B2545] text-white text-xs font-bold cursor-pointer">
          <Plus className="w-4 h-4" /> Simpan Agenda
        </button>
      </form>

      <div className="bg-white rounded-3xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
        {events.map((ev) => (
          <div key={ev.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs">
                <span className={`px-2 py-0.5 rounded-full font-bold ${ev.status === "APPROVED" ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800"}`}>
                  {ev.status}
                </span>
                <span className="font-semibold text-blue-700">{ev.villageUnit?.name || "Kecamatan"}</span>
              </div>
              <h3 className="font-bold text-slate-900 mt-1">{ev.title}</h3>
              <p className="text-xs text-slate-500">
                {new Date(ev.eventDate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })} • {ev.timeRange} • {ev.location}
              </p>
            </div>
            <div className="flex gap-2">
              {ev.status !== "APPROVED" && (
                <button onClick={() => handleApprove(ev.id)} className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
                  <Check className="w-3.5 h-3.5" /> Setujui
                </button>
              )}
              <button onClick={() => handleDelete(ev.id)} className="p-2 rounded-xl border border-slate-200 text-rose-700 hover:bg-rose-50 cursor-pointer">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

