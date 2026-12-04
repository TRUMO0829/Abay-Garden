"use client";
import { useActionState, useTransition } from "react";
import { blockDate, unblockDate, type ActionResult } from "@/app/admin/actions";
import { formatDate } from "@/lib/format";

const fieldClass =
  "mt-1 block min-h-11 w-full rounded-field border border-line bg-white px-3 text-[15px] text-ink outline-none focus:border-brand-text focus:ring-2 focus:ring-brand/30";

export function BlockedDates({ dates }: { dates: { date: string; reason: string | null }[] }) {
  const [state, formAction, adding] = useActionState<ActionResult | null, FormData>(blockDate, null);
  const [removing, startTransition] = useTransition();

  return (
    <section aria-labelledby="blocked-heading" className="rounded-tile border border-line bg-white p-5 sm:p-6">
      <h2 id="blocked-heading" className="font-display text-lg font-bold text-forest">
        Хаасан өдрүүд
      </h2>
      <p className="mt-1 text-sm text-muted">Хаасан өдөрт шинэ захиалга авахгүй. Өмнөх захиалгууд хэвээр үлдэнэ.</p>

      <form action={formAction} className="mt-4 grid gap-3">
        <label className="text-xs font-semibold text-muted">
          Өдөр
          <input type="date" name="date" required className={fieldClass} />
        </label>
        <label className="text-xs font-semibold text-muted">
          Шалтгаан (заавал биш)
          <input type="text" name="reason" maxLength={200} placeholder="Жишээ: бороо, баяр" className={fieldClass} />
        </label>
        <button
          type="submit"
          disabled={adding}
          className="min-h-11 rounded-full bg-forest px-5 text-sm font-bold text-cream hover:bg-deep disabled:opacity-60"
        >
          {adding ? "Хадгалж байна…" : "Өдөр хаах"}
        </button>
        {state?.message && (
          <p role="status" className={`text-sm font-semibold ${state.ok ? "text-brand-text" : "text-ink"}`}>
            {state.message}
          </p>
        )}
      </form>

      {dates.length > 0 ? (
        <ul className="mt-5 divide-y divide-line border-t border-line">
          {dates.map((d) => (
            <li key={d.date} className="flex items-center justify-between gap-3 py-2">
              <div>
                <p className="font-semibold text-ink">{formatDate(d.date)}</p>
                {d.reason && <p className="text-sm text-muted">{d.reason}</p>}
              </div>
              <button
                type="button"
                disabled={removing}
                onClick={() => startTransition(async () => void (await unblockDate(d.date)))}
                className="min-h-11 rounded-full border border-line px-4 text-sm font-bold text-brand-text hover:bg-mint-2 disabled:opacity-60"
              >
                Нээх
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 border-t border-line pt-4 text-sm text-muted">Хаасан өдөр алга.</p>
      )}
    </section>
  );
}
