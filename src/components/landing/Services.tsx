import type { ComponentType } from "react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GrassIcon, SprayIcon, ToolIcon, TreeIcon } from "@/components/site/icons";
import { serviceCards } from "@/lib/content";
import { landingCopy } from "./copy";

/** serviceCards-ийн дарааллаар: бодис, хадах/зүлэг, мод, түрээс */
const icons: ComponentType<{ size?: number }>[] = [SprayIcon, GrassIcon, TreeIcon, ToolIcon];

export function Services() {
  return (
    <section id="services" className="scroll-mt-4 py-16 sm:py-[72px]">
      <Container>
        <SectionHeading eyebrow={landingCopy.services.eyebrow} title={landingCopy.services.title} />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {serviceCards.map((card, i) => {
            const Icon = icons[i] ?? SprayIcon;
            return (
              <li key={card.title} className="flex flex-col gap-3.5 rounded-card border border-line bg-white p-7">
                <div className="flex size-[52px] items-center justify-center rounded-tile bg-mint text-brand-text">
                  <Icon size={26} />
                </div>
                <h3 className="font-display text-[19px] leading-snug font-bold text-forest">{card.title}</h3>
                <p className="text-base leading-relaxed text-muted">{card.text}</p>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
