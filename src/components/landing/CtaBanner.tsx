import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/site/icons";
import { getSiteContent } from "@/lib/cms/get-content";

export async function CtaBanner() {
  const { cta } = await getSiteContent();

  return (
    <section className="pb-16 sm:pb-[88px]">
      <Container>
        {/* bg-brand дээр цагаан текст ~3.7:1 тул контраст ≥4.5 байлгахын тулд bg-brand-text */}
        <div className="flex flex-col gap-8 rounded-[32px] bg-brand-text p-8 text-white sm:p-14 md:flex-row md:items-center md:justify-between">
          <div className="flex max-w-[640px] min-w-0 flex-col gap-3">
            <h2 className="font-display text-[28px] leading-tight font-bold sm:text-4xl">{cta.title}</h2>
            <p className="text-lg leading-relaxed">{cta.text}</p>
          </div>
          <LinkButton href="/zahialga" variant="light" size="lg" className="shrink-0 font-extrabold">
            {cta.button}
            <ArrowRightIcon size={18} />
          </LinkButton>
        </div>
      </Container>
    </section>
  );
}
