// Бидний тухай: товч танилцуулга, босоо timeline, «Шарилжгүй гудамж» төслийн карт.
import type { SiteContent } from "@/lib/cms/schema";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function AboutSection({ about }: { about: SiteContent["about"] }) {
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-4 py-12 sm:py-16">
      <Container>
        <SectionHeading eyebrow={about.eyebrow} title={about.title} subtitle={about.intro} className="[&_h2]:max-w-[820px]" />
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-10">
          {about.timeline.length > 0 ? (
            <ol className="relative flex flex-col gap-6 border-l-2 border-line pl-7">
              {about.timeline.map((t, i) => (
                <li key={i} className="relative">
                  <span aria-hidden="true" className="absolute top-1.5 -left-[38px] size-4 rounded-full border-4 border-brand bg-cream" />
                  <p className="font-display text-xl font-bold text-forest">{t.year}</p>
                  <p className="mt-1 text-[16px] leading-relaxed text-ink">{t.text}</p>
                </li>
              ))}
            </ol>
          ) : null}
          <div className="rounded-card bg-forest p-7 text-cream sm:p-8">
            <svg className="mb-4 size-10 text-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 21v-7" />
              <path d="M12 14c-3.5 0-6-2.5-6-6 3.5 0 6 2.5 6 6Z" />
              <path d="M12 12c0-3.5 2.5-6 6-6 0 3.5-2.5 6-6 6Z" />
              <path d="M5 21h14" />
            </svg>
            <h3 className="font-display text-xl font-bold sm:text-2xl">{about.projectTitle}</h3>
            <p className="mt-3 text-[16px] leading-relaxed text-on-forest">{about.projectText}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
