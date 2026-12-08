import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { CheckIcon, SprayerIcon } from "@/components/site/icons";
import { getSiteContent } from "@/lib/cms/get-content";
import { formatMnt } from "@/lib/format";

export async function Sprayer() {
  const { sprayer } = await getSiteContent();
  const isSupabase = (() => {
    try {
      return new URL(sprayer.imageUrl).hostname.endsWith(".supabase.co");
    } catch {
      return false;
    }
  })();

  return (
    <section id="sprayer" className="scroll-mt-4 bg-mint-2 py-16 sm:py-[88px]">
      <Container>
        <div className="grid overflow-hidden rounded-card border border-line bg-white md:grid-cols-[2fr_3fr]">
          <div className="relative flex aspect-[4/3] items-center justify-center bg-mint md:aspect-auto md:min-h-[360px]">
            {sprayer.imageUrl ? (
              <Image
                src={sprayer.imageUrl}
                alt={sprayer.title}
                fill
                sizes="(min-width: 768px) 40vw, 100vw"
                unoptimized={!isSupabase}
                className="object-cover"
              />
            ) : (
              <SprayerIcon size={120} strokeWidth={1.25} className="text-brand-text" />
            )}
          </div>
          <div className="flex flex-col gap-5 p-7 sm:p-10">
            <p className="text-[15px] font-bold tracking-wider text-brand-text uppercase">{sprayer.eyebrow}</p>
            <h2 className="font-display text-[28px] leading-tight font-bold text-forest sm:text-4xl">{sprayer.title}</h2>
            <p className="text-[17px] leading-relaxed text-muted">{sprayer.text}</p>
            {sprayer.features.length > 0 ? (
              <ul className="flex flex-col gap-2.5">
                {sprayer.features.map((f, i) => (
                  <li key={i} className="flex gap-3 text-base text-ink">
                    <CheckIcon size={20} className="mt-0.5 shrink-0 text-brand-text" />
                    {f.text}
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="font-display text-3xl font-extrabold text-forest">{formatMnt(sprayer.priceMnt)}</p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <LinkButton href="/zahialga?service=self" size="lg">
                {sprayer.buyLabel}
              </LinkButton>
              <LinkButton
                href="/turees"
                size="lg"
                variant="light"
                className="border-2 border-forest"
              >
                {sprayer.rentLabel}
              </LinkButton>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
