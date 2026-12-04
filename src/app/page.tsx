// Эзэмшигч: abay-garden-b5 — нүүр хуудас (дизайны "Нүүр хуудас" artboard).
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Branches } from "@/components/landing/Branches";
import { CtaBanner } from "@/components/landing/CtaBanner";
import { Hero } from "@/components/landing/Hero";
import { Pricing } from "@/components/landing/Pricing";
import { Services } from "@/components/landing/Services";
import { Stats } from "@/components/landing/Stats";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Stats />
        <Services />
        <Pricing />
        <Branches />
        <CtaBanner />
      </main>
      <Footer />
    </>
  );
}
