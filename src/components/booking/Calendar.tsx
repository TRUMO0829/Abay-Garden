"use client";
// Эзэмшигч: abay-garden-41. Сарын хуанли — өдрийн төлөвийг өнгөөр, сум товчоор шилжинэ (roving tabindex).
import { useRef, type KeyboardEvent } from "react";
import type { DayAvailability, DayStatus } from "@/types";
import {
  daysInMonth,
  leadingBlanks,
  longDateLabel,
  monthLabel,
  statusWord,
  toIso,
  weekdays,
  type YearMonth,
} from "./calendar-utils";
import type { SiteContent } from "@/lib/cms/schema";
import { StepCard } from "./StepCard";

type Load = "loading" | "ready" | "error";

const dayBase =
  "flex h-14 flex-col items-center justify-center rounded-field border text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand";

const dayStyle: Record<DayStatus | "selected", string> = {
  open: "border-brand/40 bg-mint text-forest hover:border-brand",
  few: "border-sun bg-sun-soft text-ink hover:border-brand",
  full: "border-disabled bg-disabled text-muted",
  closed: "border-disabled bg-disabled text-muted",
  selected: "border-brand-text bg-brand-text text-white",
};

const tagWord: Partial<Record<DayStatus, string>> = { few: "Цөөн", full: "Дүүрсэн" };

export function Calendar({
  title,
  month,
  canGoPrev,
  canGoNext,
  onMonthChange,
  days,
  load,
  onRetry,
  todayIso,
  selectedDate,
  onSelect,
  error,
  form,
}: {
  title: string;
  month: YearMonth;
  canGoPrev: boolean;
  canGoNext: boolean;
  onMonthChange: (delta: number) => void;
  days: Map<string, DayAvailability>;
  load: Load;
  onRetry: () => void;
  todayIso: string;
  selectedDate: string | null;
  onSelect: (day: DayAvailability) => void;
  error?: string;
  form: SiteContent["bookingForm"];
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const total = daysInMonth(month);
  const blanks = leadingBlanks(month);

  const cells = Array.from({ length: total }, (_, i) => {
    const date = toIso(month.year, month.month, i + 1);
    const info = days.get(date);
    // Өнгөрсөн өдөр, эсвэл өгөгдөл ачаалагдаагүй бол сонгох боломжгүй.
    const status: DayStatus = !info || date < todayIso ? "closed" : info.status;
    const selectable = load === "ready" && (status === "open" || status === "few");
    return { date, day: i + 1, info, status, selectable };
  });

  const selectableDates = cells.filter((c) => c.selectable).map((c) => c.date);
  const tabStop = selectedDate && selectableDates.includes(selectedDate) ? selectedDate : selectableDates[0];

  function focusDate(date: string) {
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const current = (e.target as HTMLElement).dataset.date;
    if (!current) return;
    const idx = cells.findIndex((c) => c.date === current);
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    let target: string | undefined;
    if (e.key in step) {
      // Тухайн чиглэлд хамгийн ойрын сонгож болох өдөр рүү үсэрнэ.
      for (let i = idx + step[e.key]; i >= 0 && i < cells.length; i += step[e.key]) {
        if (cells[i].selectable) {
          target = cells[i].date;
          break;
        }
      }
    } else if (e.key === "Home") target = selectableDates[0];
    else if (e.key === "End") target = selectableDates[selectableDates.length - 1];
    else if (e.key === "PageUp" && canGoPrev) onMonthChange(-1);
    else if (e.key === "PageDown" && canGoNext) onMonthChange(1);
    else return;
    e.preventDefault();
    if (target) focusDate(target);
  }

  const navBtn =
    "flex size-11 items-center justify-center rounded-field border border-line bg-cream text-forest transition-colors hover:border-brand disabled:opacity-40 disabled:hover:border-line focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand";

  return (
    <StepCard
      id="step-date"
      title={title}
      error={error}
      aside={
        <div className="flex items-center gap-2">
          <button type="button" className={navBtn} onClick={() => onMonthChange(-1)} disabled={!canGoPrev} aria-label="Өмнөх сар">
            <Chevron dir="left" />
          </button>
          <span className="min-w-[150px] text-center text-[17px] font-bold" aria-live="polite">
            {monthLabel(month)}
          </span>
          <button type="button" className={navBtn} onClick={() => onMonthChange(1)} disabled={!canGoNext} aria-label="Дараах сар">
            <Chevron dir="right" />
          </button>
        </div>
      }
    >
      <div className="relative">
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2" aria-hidden="true">
          {weekdays.map((w) => (
            <span key={w.short} title={w.long} className="py-1 text-center text-[13px] font-bold text-muted">
              {w.short}
            </span>
          ))}
        </div>
        <div
          ref={gridRef}
          role="group"
          aria-label={`${monthLabel(month)}, өдрүүд`}
          aria-busy={load === "loading"}
          onKeyDown={onKeyDown}
          className={`mt-1.5 grid grid-cols-7 gap-1.5 transition-opacity sm:mt-2 sm:gap-2 ${load === "loading" ? "opacity-50" : ""}`}
        >
          {Array.from({ length: blanks }, (_, i) => (
            <span key={`b${i}`} aria-hidden="true" />
          ))}
          {cells.map((c) => {
            const selected = c.date === selectedDate;
            const tag = selected ? undefined : tagWord[c.status];
            return (
              <button
                key={c.date}
                type="button"
                data-date={c.date}
                disabled={!c.selectable}
                tabIndex={c.date === tabStop ? 0 : -1}
                aria-pressed={selected}
                aria-label={`${longDateLabel(c.date)}, ${statusWord[c.status]}`}
                onClick={() => c.info && onSelect(c.info)}
                className={`${dayBase} ${selected ? dayStyle.selected : dayStyle[c.status]} ${c.selectable ? "" : "cursor-not-allowed"}`}
              >
                <span>{c.day}</span>
                {tag ? <span className="text-[10px] leading-tight font-semibold sm:text-[11px]">{tag}</span> : null}
              </button>
            );
          })}
        </div>

        {load === "error" ? (
          <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-tile bg-sun-soft p-4 text-[15px] font-semibold text-ink">
            {form.calendarError}
            <button
              type="button"
              onClick={onRetry}
              className="min-h-11 rounded-full border-2 border-forest px-4 font-bold text-forest hover:bg-white"
            >
              {form.retryLabel}
            </button>
          </div>
        ) : null}
        <p className="sr-only" aria-live="polite">
          {load === "loading" ? form.calendarLoading : ""}
        </p>
      </div>

      <ul className="mt-[18px] flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
        <Legend swatch="border border-brand/40 bg-mint" label={form.legendOpen} />
        <Legend swatch="border border-sun bg-sun-soft" label={form.legendFew} />
        <Legend swatch="bg-disabled border border-line" label={form.legendFull} />
      </ul>
    </StepCard>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span aria-hidden="true" className={`size-3.5 rounded ${swatch}`} />
      {label}
    </li>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"} />
    </svg>
  );
}
