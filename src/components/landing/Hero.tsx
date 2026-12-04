import { Container } from "@/components/ui/Container";
import { LinkButton, buttonClass } from "@/components/ui/Button";
import { PhoneIcon } from "@/components/site/icons";
import { company, sprayFacts } from "@/lib/content";
import { landingCopy } from "./copy";

const copy = landingCopy.hero;

export function Hero() {
  const facts = [sprayFacts.firstSpray, sprayFacts.secondSpray];

  return (
    <section id="top" className="bg-forest text-cream">
      <Container className="grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1.6fr_1fr] lg:gap-14 lg:pt-24 lg:pb-[104px]">
        <div className="flex min-w-0 flex-col items-start gap-6 sm:gap-7">
          <p className="rounded-full bg-sun px-4 py-2 text-sm font-bold text-ink">{copy.badge}</p>
          <h1 className="font-display text-[34px] leading-[1.1] font-extrabold tracking-[-0.5px] sm:text-5xl lg:text-[60px] lg:leading-[1.08]">
            {company.headline}
          </h1>
          <p className="max-w-[620px] text-lg leading-relaxed text-on-forest sm:text-xl">{company.intro}</p>
          <div className="flex w-full flex-col gap-4 sm:w-auto sm:flex-row sm:flex-wrap">
            <LinkButton href="/zahialga" variant="sun" size="lg" className="font-extrabold">
              {copy.primaryCta}
            </LinkButton>
            <a href={`tel:${company.phone}`} className={buttonClass("outline-light", "lg")}>
              <PhoneIcon size={18} />
              {copy.callPrefix} {company.phoneDisplay}
            </a>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-5 rounded-[28px] bg-forest-2 p-6 sm:p-8">
          <h2 className="text-sm font-bold tracking-wider text-on-forest-muted uppercase">{copy.factsTitle}</h2>
          <dl className="flex flex-col gap-5">
            {facts.map((fact) => (
              <div key={fact.value} className="flex items-baseline gap-4">
                <dt className="font-display text-[40px] leading-none font-extrabold text-sun sm:text-[44px]">
                  {fact.value}
                </dt>
                <dd className="text-base leading-normal">{fact.text}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-white/15 pt-4 text-[15px] leading-relaxed text-on-forest">
            {sprayFacts.schedule} {sprayFacts.safety}
          </p>
        </div>
      </Container>
    </section>
  );
}
