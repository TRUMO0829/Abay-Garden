// Эзэмшигч: abay-garden-b5 — /uilchilgee
import type { Metadata } from "next";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { CtaBanner } from "@/components/landing/CtaBanner";
import { PageHeader } from "@/components/landing/PageHeader";
import { Pricing } from "@/components/landing/Pricing";
import { Services } from "@/components/landing/Services";
import { getSiteContent } from "@/lib/cms/get-content";

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getSiteContent();
  return { title: pages.servicesTitle, description: pages.servicesDescription };
}

export default async function ServicesPage() {
  const { services } = await getSiteContent();
  return (
    <>
      <Header />
      <main>
        <PageHeader eyebrow={services.eyebrow} title={services.title} />
        <Services hideHeading />
        <Pricing />
        <CtaBanner />
      </main>
      <Footer />
    </>
  );
}
