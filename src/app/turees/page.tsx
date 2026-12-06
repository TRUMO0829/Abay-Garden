// Эзэмшигч: abay-garden-41 — тоног төхөөрөмж түрээсийн хүсэлт.
// Текст: CMS `rental`; төхөөрөмж, үнэ: CMS `pricing.rentals`.
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { RentalForm } from "@/components/rental/RentalForm";
import { todayInUlaanbaatar } from "@/components/booking/calendar-utils";
import { getSiteContent } from "@/lib/cms/get-content";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSiteContent();
  return { title: c.rental.metaTitle, description: c.rental.metaDescription };
}

// Өнөөдрөөс хойших өдөр сонгуулдаг тул хүсэлт бүрт render хийнэ.
export const dynamic = "force-dynamic";

export default async function RentalPage() {
  const c = await getSiteContent();
  return (
    <>
      <Header />
      <main id="main" className="pt-10 pb-20 sm:pt-12">
        <Container>
          <h1 className="mb-2 font-display text-3xl font-bold text-forest sm:text-[44px]">{c.rental.title}</h1>
          <p className="mb-8 max-w-[720px] text-[17px] text-muted sm:mb-10 sm:text-lg">{c.rental.intro}</p>
          <RentalForm
            copy={c.rental}
            items={c.pricing.rentals}
            itemsNote={c.pricing.rentalsNote}
            phone={c.company.phone}
            phoneDisplay={c.company.phoneDisplay}
            todayIso={todayInUlaanbaatar()}
          />
        </Container>
      </main>
      <Footer />
    </>
  );
}
