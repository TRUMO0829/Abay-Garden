// Эзэмшигч: abay-garden-41 — захиалгын хуудас (дизайны "Захиалга" artboard).
// Текст: CMS `booking` хэсэг (getSiteContent); үйлчилгээ, цаг, улирал: DB (getBookingConfig).
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { initialMonth, parseIso, todayInUlaanbaatar } from "@/components/booking/calendar-utils";
import type { ServiceId } from "@/types";
import { effectiveSeason, isInSeason } from "@/lib/season";
import { getSiteContent } from "@/lib/cms/get-content";
import { getBookingConfig } from "@/lib/cms/booking-config";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSiteContent();
  return { title: c.booking.metaTitle, description: c.booking.metaDescription };
}

// "Өнөөдөр"-өөс хамаардаг (өнгөрсөн өдөр, анхны сар) тул хүсэлт бүрт render хийнэ.
export const dynamic = "force-dynamic";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [c, cfg, sp] = await Promise.all([getSiteContent(), getBookingConfig(), searchParams]);
  const todayIso = todayInUlaanbaatar();
  const services = cfg.services.filter((s) => s.active);

  // ?service=spray&date=YYYY-MM-DD — буруу утгыг чимээгүй үл тоомсорлоно.
  const qService = typeof sp.service === "string" ? sp.service : null;
  const initialServiceId = services.find((s) => s.id === qService)?.id ?? null;
  const qDate = typeof sp.date === "string" ? sp.date : null;
  // Огноог сонгогдох үйлчилгээний (байхгүй бол эхний үйлчилгээний) хугацаагаар шалгана.
  const activeService = services.find((s) => s.id === initialServiceId) ?? services[0];
  const range = effectiveSeason(activeService, cfg.season);
  const validDate =
    qDate &&
    ISO.test(qDate) &&
    !Number.isNaN(Date.parse(`${qDate}T00:00:00Z`)) &&
    qDate >= todayIso &&
    isInSeason(qDate, range)
      ? qDate
      : null;
  const startMonth = validDate
    ? { year: parseIso(validDate).year, month: parseIso(validDate).month }
    : initialMonth(todayIso, range);
  const { unitAreaM2, chemicalPerUnitMnt, laborPerUnitMnt, toolPriceMnt, note, defaultAreaM2, discountMinAreaM2, discountPercent, discountLabel } =
    c.calculator;

  return (
    <>
      <Header />
      <main id="main" className="pt-10 pb-20 sm:pt-12">
        <Container>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-[15px] font-semibold text-forest underline-offset-4 hover:text-brand-text hover:underline"
          >
            {c.booking.backLink}
          </Link>
          <h1 className="mt-2 mb-2 font-display text-3xl font-bold text-forest sm:text-[44px]">{c.booking.title}</h1>
          <p className="mb-8 max-w-[720px] text-[17px] text-muted sm:mb-10 sm:text-lg">{c.booking.intro}</p>
          <BookingFlow
            key={`${initialServiceId ?? ""}-${validDate ?? ""}`}
            copy={c.booking}
            phone={c.company.phone}
            phoneDisplay={c.company.phoneDisplay}
            services={services}
            timeSlots={cfg.timeSlots}
            todayIso={todayIso}
            startMonth={startMonth}
            calculator={{ unitAreaM2, chemicalPerUnitMnt, laborPerUnitMnt, toolPriceMnt, note, defaultAreaM2, discountMinAreaM2, discountPercent, discountLabel }}
            season={cfg.season}
            initialServiceId={initialServiceId as ServiceId | null}
            initialDate={validDate}
            servicePrices={c.booking.servicePrices}
            orgNotesTitle={c.pricing.orgNotesTitle}
            orgNotes={c.pricing.orgNotes}
            form={c.bookingForm}
            calcCopy={c.calculator}
          />
        </Container>
      </main>
      <Footer />
    </>
  );
}
