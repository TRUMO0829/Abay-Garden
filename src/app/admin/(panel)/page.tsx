// Эзэмшигч: abay-garden-67 — админ: захиалгын жагсаалт, төлөв, өдөр хаах.
import { BlockedDates } from "@/components/admin/BlockedDates";
import { CrewBulk } from "@/components/admin/CrewForms";
import { BookingFilters } from "@/components/admin/BookingFilters";
import { BookingList } from "@/components/admin/BookingList";
import { BookingStats } from "@/components/admin/BookingStats";
import { getSiteContent } from "@/lib/cms/get-content";
import { getBookingConfig } from "@/lib/cms/booking-config";
import { getAdminContext } from "@/server/admin-auth";
import { BOOKING_COLUMNS, isBookingStatus, isPaymentStatus, toBooking, type BookingRow } from "@/server/bookings";
import { isIsoDate, todayUlaanbaatar } from "@/server/dates";

const PAGE_LIMIT = 200;

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; status?: string; zone?: string; pay?: string }>;
}) {
  const { supabase, isAdmin } = await getAdminContext();
  if (!isAdmin) return null; // layout эрхгүй мессеж харуулна

  const sp = await searchParams;
  const date = isIsoDate(sp.date) ? sp.date : undefined;
  const status = isBookingStatus(sp.status) ? sp.status : undefined;

  const zone = sp.zone === "none" ? "none" : /^\d{1,2}$/.test(sp.zone ?? "") ? Number(sp.zone) : undefined;
  const pay = isPaymentStatus(sp.pay) ? sp.pay : undefined;

  let query = supabase
    .from("bookings")
    .select(BOOKING_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(PAGE_LIMIT);
  if (date) query = query.eq("date", date);
  if (status) query = query.eq("status", status);
  if (zone === "none") query = query.is("zone", null);
  else if (zone !== undefined) query = query.eq("zone", zone);
  if (pay) query = query.eq("payment_status", pay);

  const [bookingsRes, newCountRes, blockedRes, config, content] = await Promise.all([
    query,
    supabase.from("bookings").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("blocked_dates").select("date, reason").gte("date", todayUlaanbaatar()).order("date"),
    getBookingConfig(),
    getSiteContent(),
  ]);

  const bookings = ((bookingsRes.data ?? []) as BookingRow[]).map(toBooking);
  const serviceTitles = Object.fromEntries(config.services.map((s) => [s.id, s.title]));
  const slotLabels = Object.fromEntries(config.timeSlots.map((s) => [s.id, s.label]));

  return (
    <>
      <h1 className="font-display text-2xl font-bold text-forest sm:text-3xl">Захиалгууд</h1>
      <p className="mt-1 text-muted">
        Шинэ: <strong className="text-ink">{newCountRes.count ?? 0}</strong> · Шинэ нь дээрээ
      </p>

      <div className="mt-6">
        <BookingStats supabase={supabase} config={config} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="grid min-w-0 content-start gap-4">
          <BookingFilters date={date} status={status} zone={zone === undefined ? undefined : String(zone)} pay={pay} zones={content.zones.list} />
          {bookingsRes.error ? (
            <p role="alert" className="rounded-tile bg-sun-soft p-6 text-ink">
              Захиалга уншиж чадсангүй. Хуудсаа дахин ачаална уу.
            </p>
          ) : (
            <>
              <CrewBulk />
              <BookingList
                bookings={bookings}
                serviceTitles={serviceTitles}
                slotLabels={slotLabels}
                zoneNames={Object.fromEntries(content.zones.list.map((z) => [z.id, z.name]))}
              />
              {bookings.length === PAGE_LIMIT && (
                <p className="text-sm text-muted">
                  Сүүлийн {PAGE_LIMIT} захиалгыг харуулж байна — огноогоор шүүнэ үү.
                </p>
              )}
            </>
          )}
        </div>
        <aside className="content-start">
          <BlockedDates dates={blockedRes.data ?? []} />
        </aside>
      </div>
    </>
  );
}
