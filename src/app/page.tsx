// Эзэмшигч: abay-garden-b5 — нүүр хуудас.
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Branches } from "@/components/landing/Branches";
import { Calculator } from "@/components/landing/Calculator";
import { CtaBanner } from "@/components/landing/CtaBanner";
import { Documents } from "@/components/landing/Documents";
import { Faq } from "@/components/landing/Faq";
import { Gallery } from "@/components/landing/Gallery";
import { Hero } from "@/components/landing/Hero";
import { Pricing } from "@/components/landing/Pricing";
import { Services } from "@/components/landing/Services";
import { Stats } from "@/components/landing/Stats";
import { Testimonials } from "@/components/landing/Testimonials";
import { getSiteContent } from "@/lib/cms/get-content";

export default async function HomePage() {
  const c = await getSiteContent();
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Stats />
        <Services />
        <Calculator content={c.calculator} ctaLabel={c.hero.primaryCta} />
        <Pricing />
        <Gallery />
        <Documents />
        <Testimonials />
        <Faq />
        <Branches />
        <CtaBanner />
      </main>
      <Footer />
    </>
  );
}
