"use client";

import React, { useMemo, useState } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, MapPin, Clock, Users } from "lucide-react";

export interface EventItem {
  id: string;
  title: string;
  description: string;
  eventDate: string;
  timeRange: string | null;
  location: string;
  organizer: string;
  category: string | null;
  villageUnit: { name: string; slug: string } | null;
}

export function AgendaClient({ events }: { events: EventItem[] }) {
  const initialDate = events[0] ? new Date(events[0].eventDate) : new Date();
  const [monthCursor, setMonthCursor] = useState(
    new Date(initialDate.getFullYear(), initialDate.getMonth(), 1)
  );
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const year = monthCursor.getFullYear();
  const month = monthCursor.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay(); // 0=Sun

  const eventsInMonth = useMemo(() => {
    return events.filter((ev) => {
      const d = new Date(ev.eventDate);
      return d.getFullYear() === year && d.getMonth() === month;
    });
  }, [events, year, month]);

  const eventsByDay = useMemo(() => {
    const map = new Map<number, EventItem[]>();
    for (const ev of eventsInMonth) {
      const day = new Date(ev.eventDate).getDate();
      const arr = map.get(day) || [];
      arr.push(ev);
      map.set(day, arr);
    }
    return map;
  }, [eventsInMonth]);

  const visibleList = selectedDay ? eventsByDay.get(selectedDay) || [] : events;

  const monthLabel = monthCursor.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Kalender Bulanan */}
      <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 capitalize flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-[#0B2545]" />
            {monthLabel}
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setSelectedDay(null);
                setMonthCursor(new Date(year, month - 1, 1));
              }}
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedDay(null);
                setMonthCursor(new Date(year, month + 1, 1));
              }}
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
              aria-label="Bulan berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-500">
          {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: firstWeekday }).map((_, i) => (
            <div key={`empty-${i}`} className="h-10" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const hasEvents = eventsByDay.has(day);
            const isSelected = selectedDay === day;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(isSelected ? null : day)}
                className={`h-10 rounded-xl text-xs font-bold flex flex-col items-center justify-center relative transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#0B2545] text-white"
                    : hasEvents
                    ? "bg-blue-50 text-[#0B2545] border border-blue-300 hover:bg-blue-100"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span>{day}</span>
                {hasEvents && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                      isSelected ? "bg-blue-300" : "bg-blue-600"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {selectedDay && (
          <button
            type="button"
            onClick={() => setSelectedDay(null)}
            className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
          >
            Tampilkan Semua Agenda Mendatang
          </button>
        )}
      </div>

      {/* Daftar Agenda */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-slate-900">
            {selectedDay ? `Agenda Tanggal ${selectedDay} ${monthLabel}` : "Daftar Kegiatan Mendatang"}
          </h2>
          <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
            {visibleList.length} Agenda
          </span>
        </div>

        {visibleList.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            Tidak ada agenda kegiatan pada tanggal ini.
          </div>
        ) : (
          <div className="space-y-4">
            {visibleList.map((ev) => (
              <div
                key={ev.id}
                className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row gap-5"
              >
                <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 flex flex-col items-center justify-center shrink-0 text-[#0B2545]">
                  <span className="text-[11px] font-bold uppercase">
                    {new Date(ev.eventDate).toLocaleDateString("id-ID", { month: "short" })}
                  </span>
                  <span className="text-2xl font-extrabold leading-none">
                    {new Date(ev.eventDate).getDate()}
                  </span>
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {ev.category && (
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 text-[11px] font-bold">
                        {ev.category}
                      </span>
                    )}
                    {ev.villageUnit && (
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                        {ev.villageUnit.name}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900">{ev.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{ev.description}</p>
                  <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-blue-700" />
                      {ev.timeRange || "Waktu menyusul"}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-blue-700" />
                      {ev.location}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-blue-700" />
                      {ev.organizer}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

