import { formatDate, formatPhone } from "@/lib/format";
import { statusTransitions } from "@/server/bookings";
import type { Booking } from "@/types";
import { StatusActions } from "./StatusActions";
import { StatusBadge } from "./StatusBadge";

const createdFmt = new Intl.DateTimeFormat("mn-MN", {
  timeZone: "Asia/Ulaanbaatar",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function PhoneIcon() {
  return (
    <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.18 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.1 9.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />
    </svg>
  );
}

export function BookingList({
  bookings,
  serviceTitles,
  slotLabels,
}: {
  bookings: Booking[];
  serviceTitles: Record<string, string>;
  slotLabels: Record<string, string>;
}) {
  if (bookings.length === 0) {
    return (
      <p className="rounded-card border border-dashed border-line bg-white p-10 text-center text-muted">
        Шүүлтэд тохирох захиалга алга.
      </p>
    );
  }
  return (
    <ul className="grid gap-4">
      {bookings.map((b) => (
        <li key={b.id} className="rounded-tile border border-line bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-display text-lg font-bold text-forest">
                {formatDate(b.date)} · {slotLabels[b.slotId] ?? b.slotId}
              </p>
              <p className="mt-1 text-sm font-semibold text-brand-text">{serviceTitles[b.serviceId] ?? b.serviceId}</p>
            </div>
            <StatusBadge status={b.status} />
          </div>

          <dl className="mt-4 grid gap-x-6 gap-y-2 text-[15px] sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs font-semibold text-muted">Нэр</dt>
              <dd className="font-semibold text-ink">{b.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted">Утас</dt>
              <dd>
                <a
                  href={`tel:+976${b.phone}`}
                  className="inline-flex min-h-11 items-center gap-2 font-bold text-brand-text underline-offset-4 hover:underline"
                >
                  <PhoneIcon />
                  {formatPhone(b.phone)}
                </a>
              </dd>
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <dt className="text-xs font-semibold text-muted">Хаяг</dt>
              <dd className="break-words whitespace-pre-line text-ink">{b.region ? `${b.region}, ` : ""}{b.district}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted">Талбай</dt>
              <dd className="text-ink">{b.areaM2 ? `${b.areaM2.toLocaleString("en-US")} м²` : "—"}</dd>
            </div>
          </dl>
          {b.note && (
            <div className="mt-3 rounded-field bg-mint-2 px-4 py-3">
              <p className="text-xs font-semibold text-muted">Нэмэлт тайлбар</p>
              <p className="break-words whitespace-pre-line text-[15px] text-ink">{b.note}</p>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <p className="text-xs text-muted">Ирсэн: {createdFmt.format(new Date(b.createdAt))}</p>
            <StatusActions id={b.id} next={statusTransitions[b.status]} />
          </div>
        </li>
      ))}
    </ul>
  );
}
