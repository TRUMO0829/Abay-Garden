// Эзэмшигч: abay-garden-67 — админ: захиалгын жагсаалт, төлөв, өдөр хаах.
import type { Metadata } from "next";
import { BlockedDates } from "@/components/admin/BlockedDates";
import { BookingFilters } from "@/components/admin/BookingFilters";
import { BookingList } from "@/components/admin/BookingList";
import { Container } from "@/components/ui/Container";
import { company } from "@/lib/content";
import { getAdminContext } from "@/server/admin-auth";
import { BOOKING_COLUMNS, isBookingStatus, toBooking, type BookingRow } from "@/server/bookings";
import { isIsoDate, todayUlaanbaatar } from "@/server/dates";
import { isSupabaseAuthConfigured } from "@/server/supabase-env";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Админ", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const PAGE_LIMIT = 200;

function Shell({ email, children }: { email?: string; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-mint-2">
      <header className="bg-forest text-cream">
        <Container className="flex min-h-16 flex-wrap items-center justify-between gap-3 py-3">
          <p className="font-display text-base font-bold">
            {company.shortName} <span className="text-on-forest-muted">· Админ</span>
          </p>
          {email && (
            <form action={signOut} className="flex items-center gap-3">
              <span className="hidden text-sm text-on-forest sm:inline">{email}</span>
              <button type="submit" className="min-h-11 rounded-full border-2 border-on-forest-muted px-4 text-sm font-bold hover:bg-forest-2">
                Гарах
              </button>
            </form>
          )}
        </Container>
      </header>
      <Container className="py-8">{children}</Container>
    </div>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; status?: string }>;
}) {
  if (!isSupabaseAuthConfigured()) {
    return (
      <Shell>
        <p className="rounded-tile bg-sun-soft p-6 text-ink">Supabase тохируулаагүй байна (.env.local).</p>
      </Shell>
    );
  }

  const { supabase, user, isAdmin } = await getAdminContext();
  if (!isAdmin) {
    return (
      <Shell email={user.email}>
        <p className="rounded-tile bg-sun-soft p-6 text-ink">
          Энэ бүртгэлд админ эрх олгогдоогүй байна. Админ эрх авахын тулд хариуцсан хүнд хандана уу.
        </p>
      </Shell>
    );
  }

  const sp = await searchParams;
  const date = isIsoDate(sp.date) ? sp.date : undefined;
  const status = isBookingStatus(sp.status) ? sp.status : undefined;

  let query = supabase.from("bookings").select(BOOKING_COLUMNS).order("created_at", { ascending: false }).limit(PAGE_LIMIT);
  if (date) query = query.eq("date", date);
  if (status) query = query.eq("status", status);

  const [bookingsRes, newCountRes, blockedRes] = await Promise.all([
    query,
    supabase.from("bookings").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("blocked_dates").select("date, reason").gte("date", todayUlaanbaatar()).order("date"),
  ]);

  const bookings = ((bookingsRes.data ?? []) as BookingRow[]).map(toBooking);
  const newCount = newCountRes.count ?? 0;

  return (
    <Shell email={user.email}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest sm:text-3xl">Захиалгууд</h1>
          <p className="mt-1 text-muted">
            Шинэ: <strong className="text-ink">{newCount}</strong> · Шинэ нь дээрээ
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="grid min-w-0 content-start gap-4">
          <BookingFilters date={date} status={status} />
          {bookingsRes.error ? (
            <p role="alert" className="rounded-tile bg-sun-soft p-6 text-ink">
              Захиалга уншиж чадсангүй. Хуудсаа дахин ачаална уу.
            </p>
          ) : (
            <>
              <BookingList bookings={bookings} />
              {bookings.length === PAGE_LIMIT && (
                <p className="text-sm text-muted">Сүүлийн {PAGE_LIMIT} захиалгыг харуулж байна — огноогоор шүүнэ үү.</p>
              )}
            </>
          )}
        </div>
        <aside className="content-start">
          <BlockedDates dates={blockedRes.data ?? []} />
        </aside>
      </div>
    </Shell>
  );
}
