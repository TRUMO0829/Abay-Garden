"use client";
import { useState, useTransition, type FormEvent } from "react";
import { saveServices, type SettingsResult } from "@/app/admin/settings-actions";
import type { SeasonRange, Service } from "@/types";
import { MonthDayPicker } from "./SeasonForm";
import { inputClass, Panel, SaveRow } from "./settings-ui";

type Row = { id: Service["id"]; title: string; note: string; price: string; sort: string; active: boolean; season: SeasonRange | null };

const toRows = (s: Service[]): Row[] =>
  s.map((x) => ({
    id: x.id,
    title: x.title,
    note: x.note,
    price: x.priceMnt == null ? "" : String(x.priceMnt),
    sort: String(x.sort),
    active: x.active,
    season: x.season ?? null,
  }));
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const validDay = (m: { month: number; day: number }) => m.day >= 1 && m.day <= DAYS_IN_MONTH[m.month - 1];
const num = (m: { month: number; day: number }) => m.month * 100 + m.day;
const DEFAULT_RANGE: SeasonRange = { start: { month: 5, day: 1 }, end: { month: 9, day: 30 } };

export function ServicesForm({ services }: { services: Service[] }) {
  const [rows, setRows] = useState(() => toRows(services));
  const [baseline, setBaseline] = useState(() => JSON.stringify(toRows(services)));
  const [status, setStatus] = useState<SettingsResult | null>(null);
  const [pending, startTransition] = useTransition();
  const dirty = JSON.stringify(rows) !== baseline;

  const set = (i: number, patch: Partial<Row>) => {
    setStatus(null);
    setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  };

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const payload: { id: Service["id"]; title: string; note: string; priceMnt: number | null; sort: number; active: boolean; season: SeasonRange | null }[] = [];
    for (const r of rows) {
      const price = r.price.replace(/[\s,₮]/g, "");
      if (price && !/^\d+$/.test(price)) return setStatus({ ok: false, message: `"${r.title}": үнэ зөвхөн тоо байна` });
      if (!/^\d+$/.test(r.sort)) return setStatus({ ok: false, message: `"${r.title}": эрэмбэ зөвхөн тоо байна` });
      if (r.season) {
        if (!validDay(r.season.start) || !validDay(r.season.end)) return setStatus({ ok: false, message: `"${r.title}": хугацааны огноо буруу байна` });
        if (num(r.season.start) > num(r.season.end)) return setStatus({ ok: false, message: `"${r.title}": дуусах өдөр эхлэх өдрөөс өмнө байж болохгүй` });
      }
      payload.push({ id: r.id, title: r.title, note: r.note, priceMnt: price ? Number(price) : null, sort: Number(r.sort), active: r.active, season: r.season });
    }
    startTransition(async () => {
      const res = await saveServices(payload);
      setStatus(res);
      if (res.ok) setBaseline(JSON.stringify(rows));
    });
  }

  return (
    <Panel id="services-h" title="Үйлчилгээ" description="Захиалгын хуудсанд харагдах үйлчилгээ. Үнэ хоосон бол «Тохиролцоно» гэж харагдана.">
      <form onSubmit={onSubmit} noValidate>
        <ul className="grid gap-4">
          {rows.map((r, i) => (
            <li key={r.id} className={`rounded-tile border border-line p-4 ${r.active ? "bg-white" : "bg-disabled"}`}>
              <div className="grid gap-3 sm:grid-cols-[2fr_2fr_1fr_80px]">
                <label className="text-xs font-semibold text-muted">
                  Нэр
                  <input className={`${inputClass} mt-1`} value={r.title} onChange={(e) => set(i, { title: e.target.value })} />
                </label>
                <label className="text-xs font-semibold text-muted">
                  Тайлбар
                  <input className={`${inputClass} mt-1`} value={r.note} onChange={(e) => set(i, { note: e.target.value })} />
                </label>
                <label className="text-xs font-semibold text-muted">
                  Үнэ (₮)
                  <input
                    className={`${inputClass} mt-1`}
                    inputMode="numeric"
                    placeholder="Тохиролцоно"
                    value={r.price}
                    onChange={(e) => set(i, { price: e.target.value })}
                  />
                </label>
                <label className="text-xs font-semibold text-muted">
                  Эрэмбэ
                  <input className={`${inputClass} mt-1`} inputMode="numeric" value={r.sort} onChange={(e) => set(i, { sort: e.target.value })} />
                </label>
              </div>
              <label className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold text-ink">
                <input
                  type="checkbox"
                  className="size-5 accent-brand-text"
                  checked={r.active}
                  onChange={(e) => set(i, { active: e.target.checked })}
                />
                Идэвхтэй (захиалгад харагдана)
              </label>
              <div className="mt-3 border-t border-line pt-3">
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold text-ink">
                  <input
                    type="checkbox"
                    className="size-5 accent-brand-text"
                    checked={r.season === null}
                    onChange={(e) => set(i, { season: e.target.checked ? null : { ...DEFAULT_RANGE } })}
                  />
                  Ерөнхий улиралыг ашиглах
                </label>
                {r.season && (
                  <div className="mt-2 grid gap-4 sm:grid-cols-2">
                    <MonthDayPicker legend={`${r.title}: захиалга эхлэх`} value={r.season.start} onChange={(start) => set(i, { season: { ...r.season!, start } })} />
                    <MonthDayPicker legend={`${r.title}: захиалга дуусах`} value={r.season.end} onChange={(end) => set(i, { season: { ...r.season!, end } })} />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
        <SaveRow pending={pending} dirty={dirty} status={status} />
      </form>
    </Panel>
  );
}
