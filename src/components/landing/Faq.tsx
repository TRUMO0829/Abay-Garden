import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ChevronDownIcon } from "@/components/site/icons";
import { getSiteContent } from "@/lib/cms/get-content";

export async function Faq() {
  const { faq } = await getSiteContent();
  if (faq.items.length === 0) return null;

  return (
    <section id="faq" className="scroll-mt-4 bg-mint-2 py-16 sm:py-[88px]">
      <Container className="max-w-[880px]">
        <SectionHeading eyebrow={faq.eyebrow} title={faq.title} />
        <div className="flex flex-col gap-3">
          {faq.items.map((item, i) => (
            <details key={i} className="group rounded-tile border border-line bg-white">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-[17px] font-bold text-forest [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronDownIcon size={20} className="shrink-0 text-brand-text transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-6 pb-5 text-base leading-relaxed whitespace-pre-line text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
