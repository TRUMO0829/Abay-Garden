// Эзэмшигч: abay-garden-b5 — нүүр хуудас: Hero → Салбар (+газрын зураг) → CTA.
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Branches } from "@/components/landing/Branches";
import { CtaBanner } from "@/components/landing/CtaBanner";
import { Hero } from "@/components/landing/Hero";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Branches />
        <CtaBanner />
      </main>
      <Footer />
    </>
  );
}
