import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getSiteContent } from "@/lib/cms/get-content";
import { ServicePicker } from "./ServicePicker";

/** `hideHeading` — дэд хуудсанд PageHeader гарчгийг харуулдаг үед */
export async function Services({ hideHeading = false }: { hideHeading?: boolean }) {
  const { services, booking } = await getSiteContent();
  if (services.items.length === 0) return null;

  return (
    <section id="services" className="scroll-mt-4 py-16 sm:py-[72px]">
      <Container>
        {hideHeading ? null : <SectionHeading eyebrow={services.eyebrow} title={services.title} />}
        <ServicePicker content={services} servicePrices={booking.servicePrices} />
      </Container>
    </section>
  );
}
