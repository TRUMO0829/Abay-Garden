// Эзэмшигч: abay-garden-41. Сэтгэгдэл (landing/Testimonials.tsx-ийн аргаар) — хоосон бол нуугдана.
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StarIcon } from "@/components/site/icons";
import type { SiteContent } from "@/lib/cms/schema";

export function ExperienceTestimonials({ testimonials }: { testimonials: SiteContent["testimonials"] }) {
  if (testimonials.items.length === 0) return null;

  return (
    <section id="testimonials" className="scroll-mt-4 py-16 sm:py-[88px]">
      <Container>
        <SectionHeading eyebrow={testimonials.eyebrow} title={testimonials.title} />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.items.map((t, i) => (
            <li key={i} className="flex flex-col gap-4 rounded-card border border-line bg-white p-7">
              <div className="flex gap-1 text-sun" role="img" aria-label={`${t.rating}/5 од`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <StarIcon key={n} size={20} filled={n <= t.rating} className={n <= t.rating ? "" : "text-line"} />
                ))}
              </div>
              <blockquote className="text-base leading-relaxed text-ink">{t.text}</blockquote>
              <p className="mt-auto">
                <span className="font-bold text-forest">{t.name}</span>
                {t.place ? <span className="text-muted"> · {t.place}</span> : null}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
