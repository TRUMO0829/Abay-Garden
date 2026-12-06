"use client";
import { useState, useTransition, type FormEvent } from "react";
import { saveTimeSlots, type SettingsResult } from "@/app/admin/settings-actions";
import type { TimeSlot } from "@/types";
import { inputClass, Panel, SaveRow } from "./settings-ui";

type Row = {
  key: string;
  id: string | null;
  label: string;
  startTime: string;
  endTime: string;
  capacity: string;
  sort: string;
  bookings: number;
};

let seq = 0;
const toRows = (slots: TimeSlot[], counts: Record<string, number>): Row[] =>
  slots.map((s) => ({
    key: s.id,
    id: s.id,
    label: s.label,
    startTime: s.startTime,
    endTime: s.endTime,
    capacity: String(s.capacity),
    sort: String(s.sort),
    bookings: counts[s.id] ?? 0,
  }));
const snapshot = (rows: Row[]) =>
  JSON.stringify(rows.map((r) => [r.id, r.label, r.startTime, r.endTime, r.capacity, r.sort]));

export function TimeSlotsForm({ slots, bookingCounts }: { slots: TimeSlot[]; bookingCounts: Record<string, number> }) {
  const [rows, setRows] = useState(() => toRows(slots, bookingCounts));
  const [deleted, setDeleted] = useState<string[]>([]);
  const [baseline, setBaseline] = useState(() => snapshot(toRows(slots, bookingCounts)));
  const [status, setStatus] = useState<SettingsResult | null>(null);
  const [pending, startTransition] = useTransition();
  const dirty = deleted.length > 0 || snapshot(rows) !== baseline;

  const set = (i: number, patch: Partial<Row>) => {
    setStatus(null);
    setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  };

  function remove(i: number) {
    const r = rows[i];
    if (r.id) setDeleted((d) => [...d, r.id!]);
    setRows((rs) => rs.filter((_, j) => j !== i));
    setStatus(null);
  }

  function add() {
    const maxSort = rows.reduce((m, r) => Math.max(m, Number(r.sort) || 0), 0);
    setRows((rs) => [
      ...rs,
      { key: `new${++seq}`, id: null, label: "", startTime: "", endTime: "", capacity: "3", sort: String(maxSort + 1), bookings: 0 },
    ]);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    for (const r of rows) {
      if (!/^\d+$/.test(r.capacity) || !/^\d+$/.test(r.sort)) {
        return setStatus({ ok: false, message: "Багтаамж, эрэмбэ зөвхөн тоо байна" });
      }
      if (!r.startTime || !r.endTime) return setStatus({ ok: false, message: "Эхлэх, дуусах цагийг бөглөнө үү" });
    }
    const payload = {
      slots: rows.map((r) => ({
        id: r.id,
        label: r.label,
        startTime: r.startTime,
        endTime: r.endTime,
        capacity: Number(r.capacity),
        sort: Number(r.sort),
      })),
      deleted,
    };
    startTransition(async () => {
      const res = await saveTimeSlots(payload);
      setStatus(res);
      // Шинэ id серверт олгогдсон тул хуудас шинэчлэгдэж (revalidatePath) шинэ props ирнэ.
      if (res.ok) {
        setDeleted([]);
        setBaseline(snapshot(rows));
      }
    });
  }

  return (
    <Panel
      id="slots-h"
      title="Цагийн хуваарь"
      description="Өдөр бүрийн захиалгын цагууд. Багтаамж = нэг цагт авах захиалгын тоо (0 = тухайн цагийг хаана). Захиалгатай цагийг устгах боломжгүй."
    >
      <form onSubmit={onSubmit} noValidate>
        <ul className="grid gap-3">
          {rows.map((r, i) => (
            <li key={r.key} className="grid items-end gap-3 rounded-tile border border-line p-4 sm:grid-cols-[1.5fr_1fr_1fr_90px_80px_auto]">
              <label className="text-xs font-semibold text-muted">
                Шошго
                <input
                  className={`${inputClass} mt-1`}
                  placeholder={r.startTime && r.endTime ? `${r.startTime} – ${r.endTime}` : "автоматаар"}
                  value={r.label}
                  onChange={(e) => set(i, { label: e.target.value })}
                />
              </label>
              <label className="text-xs font-semibold text-muted">
                Эхлэх
                <input type="time" className={`${inputClass} mt-1`} value={r.startTime} onChange={(e) => set(i, { startTime: e.target.value })} />
              </label>
              <label className="text-xs font-semibold text-muted">
                Дуусах
                <input type="time" className={`${inputClass} mt-1`} value={r.endTime} onChange={(e) => set(i, { endTime: e.target.value })} />
              </label>
              <label className="text-xs font-semibold text-muted">
                Багтаамж
                <input className={`${inputClass} mt-1`} inputMode="numeric" value={r.capacity} onChange={(e) => set(i, { capacity: e.target.value })} />
              </label>
              <label className="text-xs font-semibold text-muted">
                Эрэмбэ
                <input className={`${inputClass} mt-1`} inputMode="numeric" value={r.sort} onChange={(e) => set(i, { sort: e.target.value })} />
              </label>
              <button
                type="button"
                onClick={() => remove(i)}
                disabled={r.bookings > 0 || rows.length <= 1}
                title={r.bookings > 0 ? `${r.bookings} захиалгатай тул устгах боломжгүй` : "Устгах"}
                className="min-h-11 rounded-full border border-line px-4 text-sm font-bold text-muted hover:bg-disabled disabled:cursor-not-allowed disabled:opacity-40"
              >
                Устгах
              </button>
              {r.bookings > 0 && (
                <p className="text-xs text-muted sm:col-span-6">{r.bookings} захиалгатай — устгах боломжгүй.</p>
              )}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={add}
          disabled={rows.length >= 12}
          className="mt-3 inline-flex min-h-11 items-center rounded-full border-2 border-brand-text px-4 text-sm font-bold text-brand-text hover:bg-mint disabled:opacity-50"
        >
          + Цаг нэмэх
        </button>
        <SaveRow pending={pending} dirty={dirty} status={status} />
      </form>
    </Panel>
  );
}
