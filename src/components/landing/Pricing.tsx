import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { prices, regionalNote, rentals } from "@/lib/content";
import { formatMnt } from "@/lib/format";
import { landingCopy } from "./copy";

const copy = landingCopy.pricing;

export function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-4 bg-mint-2">
      <Container className="grid gap-8 py-16 sm:py-[88px] lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0">
          <SectionHeading eyebrow={copy.eyebrow} title={copy.title} subtitle={copy.subtitle} className="mb-7!" />
          <dl className="overflow-hidden rounded-card border border-line bg-white">
            {prices.map((p) => (
              <div
                key={p.label}
                className="flex items-baseline justify-between gap-4 border-b border-line px-5 py-5 text-[17px] last:border-b-0 sm:px-7"
              >
                <dt>{p.label}</dt>
                <dd className="font-extrabold whitespace-nowrap text-forest">{formatMnt(p.priceMnt)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-col gap-3.5 rounded-card bg-forest p-7 text-cream">
            <h3 className="font-display text-xl font-bold">{copy.rentalsTitle}</h3>
            <p className="text-[15px] text-on-forest-muted">{copy.rentalsNote}</p>
            <dl className="flex flex-col gap-3.5 pt-1.5">
              {rentals.map((r) => (
                <div key={r.label} className="flex justify-between gap-4 text-[17px]">
                  <dt>{r.label}</dt>
                  <dd className="font-bold whitespace-nowrap">{formatMnt(r.priceMnt)}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-col gap-2.5 rounded-card bg-sun p-7 text-ink">
            <h3 className="font-display text-lg font-bold">{copy.regionalTitle}</h3>
            <p className="text-base leading-normal">{regionalNote}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
