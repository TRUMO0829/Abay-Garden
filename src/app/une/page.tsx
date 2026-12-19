// Эзэмшигч: abay-garden-b5 — /une («Бодисны тайлбар»: бодис, багаж, тооцоолуур, баримт). Үнийн жагсаалт → /uilchilgee
import type { Metadata } from "next";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Calculator } from "@/components/landing/Calculator";
import { Chemical } from "@/components/landing/Chemical";
import { CtaBanner } from "@/components/landing/CtaBanner";
import { Documents } from "@/components/landing/Documents";
import { PageHeader } from "@/components/landing/PageHeader";
import { Sprayer } from "@/components/landing/Sprayer";
import { getSiteContent } from "@/lib/cms/get-content";

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getSiteContent();
  return { title: pages.pricingTitle, description: pages.pricingDescription };
}

export default async function PricingPage() {
  const c = await getSiteContent();
  return (
    <>
      <Header />
      <main>
        <PageHeader eyebrow={c.pages.pricingEyebrow} title={c.pages.pricingTitle} intro={c.pages.pricingDescription} />
        <Chemical />
        <Sprayer />
        <Calculator content={c.calculator} ctaLabel={c.hero.primaryCta} />
        <Documents />
        <CtaBanner />
      </main>
      <Footer />
    </>
  );
}
