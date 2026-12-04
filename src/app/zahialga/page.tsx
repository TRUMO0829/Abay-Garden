// Эзэмшигч: abay-garden-41 — захиалгын хуудас (дизайны "Захиалга" artboard).
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { BookingFlow } from "@/components/booking/BookingFlow";
import {
  initialMonth,
  todayInUlaanbaatar,
} from "@/components/booking/calendar-utils";
import { bookingServices } from "@/lib/content";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";

export const metadata: Metadata = {
  title: "Захиалга өгөх",
  description:
    "Шарилж устгал, хадалт, мод засах үйлчилгээгээ өдөр, цагаа сонгоод онлайнаар захиалаарай.",
};

// "Өнөөдөр"-өөс хамаардаг (өнгөрсөн өдөр, анхны сар) тул хүсэлт бүрт render хийнэ.
export const dynamic = "force-dynamic";

export default function BookingPage() {
  const todayIso = todayInUlaanbaatar();
  const services = bookingServices
    .filter((s) => s.active)
    .sort((a, b) => a.sort - b.sort);

  return (
    <>
      <Header />
      <main id="main" className="pt-10 pb-20 sm:pt-12">
        <Container>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-[15px] font-semibold text-forest underline-offset-4 hover:text-brand-text hover:underline"
          >
            ← Нүүр хуудас руу буцах
          </Link>
          <h1 className="mt-2 mb-2 font-display text-3xl font-bold text-forest sm:text-[44px]">
            Захиалга өгөх
          </h1>
          <p className="mb-8 max-w-[720px] text-[17px] text-muted sm:mb-10 sm:text-lg">
            Үйлчилгээ, өдөр, цагаа сонгоод мэдээллээ үлдээгээрэй. Оператор
            утсаар холбогдож баталгаажуулна.
          </p>
          <BookingFlow
            services={services}
            todayIso={todayIso}
            startMonth={initialMonth(todayIso)}
          />
        </Container>
      </main>
      <Footer />
    </>
  );
}
