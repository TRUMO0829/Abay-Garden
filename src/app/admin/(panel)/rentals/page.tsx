// Эзэмшигч: abay-garden-67 — түрээсийн хүсэлтийн жагсаалт.
import Link from "next/link";
import { StatusActions } from "@/components/admin/StatusActions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { formatDate, formatPhone } from "@/lib/format";
import { getAdminContext } from "@/server/admin-auth";
import { BOOKING_STATUSES, isBookingStatus, statusLabels, statusTransitions } from "@/server/bookings";
import type { RentalStatus } from "@/types";

const createdFmt = new Intl.DateTimeFormat("mn-MN", {
  timeZone: "Asia/Ulaanbaatar",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export default async function AdminRentalsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { supabase, isAdmin } = await getAdminContext();
  if (!isAdmin) return null;
  const sp = await searchParams;
  const status = isBookingStatus(sp.status) ? sp.status : undefined;

  let q = supabase
    .from("rental_requests")
    .select("id, item, date, days, name, phone, note, status, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) q = q.eq("status", status);
  const { data, error } = await q;

  return (
    <>
      <h1 className="font-display text-2xl font-bold text-forest sm:text-3xl">Түрээсийн хүсэлтүүд</h1>
      <nav aria-label="Төлөвөөр шүүх" className="mt-4 flex flex-wrap gap-2">
        {[undefined, ...BOOKING_STATUSES].map((s) => (
          <Link
            key={s ?? "all"}
            href={s ? `/admin/rentals?status=${s}` : "/admin/rentals"}
            aria-current={s === status ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-bold ${
              s === status ? "border-brand-text bg-brand-text text-white" : "border-line bg-white text-ink hover:bg-mint"
            }`}
          >
            {s ? statusLabels[s] : "Бүгд"}
          </Link>
        ))}
      </nav>

      {error ? (
        <p role="alert" className="mt-6 rounded-tile bg-sun-soft p-6 text-ink">Уншиж чадсангүй.</p>
      ) : !data?.length ? (
        <p className="mt-6 rounded-card border border-dashed border-line bg-white p-10 text-center text-muted">Хүсэлт алга.</p>
      ) : (
        <ul className="mt-6 grid gap-4">
          {data.map((r) => {
            const st = r.status as RentalStatus;
            return (
              <li key={r.id} className="rounded-tile border border-line bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-bold text-forest">{r.item}</p>
                    <p className="mt-1 text-sm font-semibold text-brand-text">
                      {formatDate(r.date)}-нд · {r.days} хоног
                    </p>
                  </div>
                  <StatusBadge status={st} />
                </div>
                <p className="mt-3 text-[15px] text-ink">
                  <span className="font-semibold">{r.name}</span> ·{" "}
                  <a href={`tel:+976${r.phone}`} className="inline-flex min-h-11 items-center font-bold text-brand-text underline">
                    {formatPhone(r.phone)}
                  </a>
                </p>
                {r.note && <p className="mt-2 rounded-field bg-mint-2 px-4 py-3 text-[15px] text-ink">{r.note}</p>}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <p className="text-xs text-muted">Ирсэн: {createdFmt.format(new Date(r.created_at))}</p>
                  <StatusActions id={r.id} next={statusTransitions[st]} kind="rental" />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
