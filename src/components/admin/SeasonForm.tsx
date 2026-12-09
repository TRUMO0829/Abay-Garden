"use client";
import { useState, useTransition, type FormEvent } from "react";
import { saveSeason, type SettingsResult } from "@/app/admin/settings-actions";
import type { Season } from "@/lib/cms/booking-config";
import { inputClass, Panel, SaveRow } from "./settings-ui";

const MONTHS = ["1-р сар", "2-р сар", "3-р сар", "4-р сар", "5-р сар", "6-р сар", "7-р сар", "8-р сар", "9-р сар", "10-р сар", "11-р сар", "12-р сар"];
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

export function MonthDayPicker({ legend, value, onChange }: { legend: string; value: Season["start"]; onChange: (v: Season["start"]) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-ink">{legend}</legend>
      <div className="mt-1.5 grid grid-cols-2 gap-2">
        <select aria-label={`${legend} — сар`} className={inputClass} value={value.month} onChange={(e) => onChange({ ...value, month: Number(e.target.value) })}>
          {MONTHS.map((m, i) => (
            <option key={m} value={i + 1}>
              {m}
            </option>
          ))}
        </select>
        <select aria-label={`${legend} — өдөр`} className={inputClass} value={value.day} onChange={(e) => onChange({ ...value, day: Number(e.target.value) })}>
          {DAYS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>
    </fieldset>
  );
}

export function SeasonForm({ season }: { season: Season }) {
  const [value, setValue] = useState(season);
  const [baseline, setBaseline] = useState(() => JSON.stringify(season));
  const [status, setStatus] = useState<SettingsResult | null>(null);
  const [pending, startTransition] = useTransition();
  const dirty = JSON.stringify(value) !== baseline;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveSeason(value);
      setStatus(res);
      if (res.ok) setBaseline(JSON.stringify(value));
    });
  }

  return (
    <Panel id="season-h" title="Ерөнхий улирал (хугацаа тохируулаагүй үйлчилгээнд)" description="Өөрийн хугацаа тохируулаагүй үйлчилгээнд хамаарна. Энэ хугацааны гаднах өдрүүд хуанлид хаалттай харагдана. Жил бүр давтагдана. Үйлчилгээ бүрийн хугацааг дээрх «Үйлчилгээ» хэсэгт тохируулна.">
      <form onSubmit={onSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <MonthDayPicker legend="Эхлэх" value={value.start} onChange={(start) => (setStatus(null), setValue((v) => ({ ...v, start })))} />
          <MonthDayPicker legend="Дуусах" value={value.end} onChange={(end) => (setStatus(null), setValue((v) => ({ ...v, end })))} />
        </div>
        <SaveRow pending={pending} dirty={dirty} status={status} />
      </form>
    </Panel>
  );
}
