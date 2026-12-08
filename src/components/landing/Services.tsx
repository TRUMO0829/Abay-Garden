import type { ComponentType } from "react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GrassIcon, SprayIcon, ToolIcon, TreeIcon } from "@/components/site/icons";
import { getSiteContent } from "@/lib/cms/get-content";

/** Карт бүрийн icon — дарааллаар давтагдана (бодис, хадах/зүлэг, мод, түрээс) */
const icons: ComponentType<{ size?: number }>[] = [SprayIcon, GrassIcon, TreeIcon, ToolIcon];

/** `hideHeading` — дэд хуудсанд PageHeader гарчгийг харуулдаг үед */
export async function Services({ hideHeading = false }: { hideHeading?: boolean }) {
  const { services } = await getSiteContent();
  if (services.items.length === 0) return null;

  return (
    <section id="services" className="scroll-mt-4 py-16 sm:py-[72px]">
      <Container>
        {hideHeading ? null : <SectionHeading eyebrow={services.eyebrow} title={services.title} />}
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.items.map((card, i) => {
            const Icon = icons[i % icons.length];
            return (
              <li key={i} className="flex flex-col gap-3.5 rounded-card border border-line bg-white p-7">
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
