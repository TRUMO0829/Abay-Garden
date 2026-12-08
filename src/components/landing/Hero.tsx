import { Container } from "@/components/ui/Container";
import { LinkButton, buttonClass } from "@/components/ui/Button";
import { PhoneIcon } from "@/components/site/icons";
import { getSiteContent } from "@/lib/cms/get-content";

export async function Hero() {
  const { hero, company } = await getSiteContent();
  const hasFactsCard = hero.facts.length > 0 || hero.factsNote.length > 0;

  return (
    <section id="top" className="bg-forest text-cream">
      <Container
        className={`grid items-center gap-10 py-16 sm:py-24 lg:gap-14 lg:pt-24 lg:pb-[104px] ${hasFactsCard ? "lg:grid-cols-[1.1fr_1fr]" : ""}`}
      >
        <div className="flex min-w-0 flex-col items-start gap-6 sm:gap-7">
          {hero.badge ? (
            <p className="rounded-full bg-sun px-4 py-2 text-sm font-bold text-ink">{hero.badge}</p>
          ) : null}
          <h1 className="font-display text-[34px] leading-[1.1] font-extrabold tracking-[-0.5px] text-balance sm:text-5xl xl:text-[60px] xl:leading-[1.08]">
            {hero.headline}
          </h1>
          <p className="max-w-[620px] text-lg leading-relaxed text-on-forest sm:text-xl">{hero.intro}</p>
          <div className="flex w-full flex-col gap-4 sm:w-auto sm:flex-row sm:flex-wrap">
            <LinkButton href="/zahialga" variant="sun" size="lg" className="font-extrabold">
              {hero.primaryCta}
            </LinkButton>
            <a href={`tel:${company.phone}`} className={buttonClass("outline-light", "lg")}>
              <PhoneIcon size={18} />
              {hero.callPrefix} {company.phoneDisplay}
            </a>
          </div>
        </div>

        {hasFactsCard ? (
          <div className="flex min-w-0 flex-col gap-5 rounded-[28px] bg-forest-2 p-6 sm:p-8">
            <h2 className="text-sm font-bold tracking-wider text-on-forest-muted uppercase">{hero.factsTitle}</h2>
            {hero.facts.length > 0 ? (
              <dl className="flex flex-col gap-5 min-[400px]:grid min-[400px]:grid-cols-[auto_1fr] min-[400px]:items-baseline min-[400px]:gap-x-4 min-[400px]:gap-y-4">
                {hero.facts.map((fact, i) => (
                  // ≥400px: `contents` → dt/dd нь dl-ийн grid-д шууд орж, бүх текст нэг баганад зэрэгцэнэ
                  <div key={i} className="flex flex-col gap-1 min-[400px]:contents">
                    <dt className="font-display text-[32px] leading-none font-extrabold whitespace-nowrap text-sun sm:text-4xl lg:text-[30px] xl:text-[32px]">
                      {fact.value}
                    </dt>
                    <dd className="text-[15px] leading-relaxed sm:text-base">{fact.text}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {hero.factsNote ? (
              <p className="border-t border-white/15 pt-4 text-[15px] leading-relaxed text-on-forest">{hero.factsNote}</p>
            ) : null}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
