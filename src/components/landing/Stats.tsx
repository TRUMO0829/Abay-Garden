import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { stats } from "@/lib/content";
import { landingCopy } from "./copy";

export function Stats() {
  return (
    <section id="results" className="scroll-mt-4 pt-16 pb-6 sm:pt-[88px] sm:pb-10">
      <Container>
        <SectionHeading eyebrow={landingCopy.stats.eyebrow} title={landingCopy.stats.title} />
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          <div className="flex flex-col gap-2 rounded-card bg-forest p-7 text-cream sm:col-span-2 lg:col-span-1">
            <dt className="text-[15px] font-semibold text-on-forest-muted">{stats.total.label}</dt>
            <dd className="font-display text-[30px] leading-tight font-extrabold sm:text-[34px] lg:text-[28px] xl:text-[34px]">
              {stats.total.value}
            </dd>
          </div>
          {stats.items.map((item) => (
            <div key={item.label} className="flex flex-col gap-2 rounded-card border border-line bg-white p-7">
              <dt className="text-[15px] font-semibold text-muted">{item.label}</dt>
              <dd className="font-display text-[26px] leading-tight font-bold text-forest sm:text-[30px] lg:text-[24px] xl:text-[30px]">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
