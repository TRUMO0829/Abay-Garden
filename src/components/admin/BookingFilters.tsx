import Link from "next/link";
import { BOOKING_STATUSES, PAYMENT_STATUSES, paymentStatusLabels, statusLabels } from "@/server/bookings";

const fieldClass =
  "mt-1 block min-h-11 w-full rounded-field border border-line bg-white px-3 text-[15px] text-ink outline-none focus:border-brand-text focus:ring-2 focus:ring-brand/30";

export function BookingFilters({
  date,
  status,
  zone,
  pay,
  zones,
}: {
  date?: string;
  status?: string;
  zone?: string;
  pay?: string;
  zones: { id: number; name: string }[];
}) {
  return (
    <form method="get" className="flex flex-wrap items-end gap-3 rounded-tile border border-line bg-white p-4">
      <label className="min-w-40 flex-1 text-xs font-semibold text-muted">
        Огноо
        <input type="date" name="date" defaultValue={date} className={fieldClass} />
      </label>
      <label className="min-w-40 flex-1 text-xs font-semibold text-muted">
        Төлөв
        <select name="status" defaultValue={status ?? ""} className={fieldClass}>
          <option value="">Бүгд</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {statusLabels[s]}
            </option>
          ))}
        </select>
      </label>
      <label className="min-w-40 flex-1 text-xs font-semibold text-muted">
        Бүс
        <select name="zone" defaultValue={zone ?? ""} className={fieldClass}>
          <option value="">Бүгд</option>
          <option value="none">Бүсгүй</option>
          {zones.map((z) => (
            <option key={z.id} value={z.id}>
              {z.id}. {z.name}
            </option>
          ))}
        </select>
      </label>
      <label className="min-w-40 flex-1 text-xs font-semibold text-muted">
        Төлбөр
        <select name="pay" defaultValue={pay ?? ""} className={fieldClass}>
          <option value="">Бүгд</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {paymentStatusLabels[s]}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="min-h-11 rounded-full bg-brand-text px-5 text-sm font-bold text-white hover:bg-forest">
        Шүүх
      </button>
      {(date || status || zone || pay) && (
        <Link href="/admin" className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-brand-text underline">
          Цэвэрлэх
        </Link>
      )}
    </form>
  );
}
