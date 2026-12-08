import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SprayIcon } from "@/components/site/icons";
import { getSiteContent } from "@/lib/cms/get-content";

export async function Chemical() {
  const { chemical } = await getSiteContent();

  return (
    <section id="chemical" className="scroll-mt-4 py-16 sm:py-[88px]">
      <Container>
        <SectionHeading eyebrow={chemical.eyebrow} title={chemical.title} subtitle={chemical.intro} />
        {chemical.items.length > 0 ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {chemical.items.map((item, i) => (
              <li key={i} className="flex flex-col gap-3 rounded-card border border-line bg-white p-7">
                <div className="flex size-11 items-center justify-center rounded-tile bg-mint text-brand-text">
                  <SprayIcon size={22} />
                </div>
                <h3 className="font-display text-lg leading-snug font-bold text-forest">{item.title}</h3>
                <p className="text-base leading-relaxed whitespace-pre-line text-muted">{item.text}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </Container>
    </section>
  );
}
