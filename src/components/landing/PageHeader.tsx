import { Container } from "@/components/ui/Container";

/** Дэд хуудасны дээд хэсэг — нүүрний Hero-оос бага, цайвар. */
export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <section className="border-b border-line bg-mint-2">
      <Container className="py-12 sm:py-16">
        <p className="mb-2 text-[15px] font-bold tracking-wider text-brand-text uppercase">{eyebrow}</p>
        <h1 className="font-display text-3xl leading-tight font-bold text-forest sm:text-[44px]">{title}</h1>
        {intro ? <p className="mt-4 max-w-[720px] text-lg leading-relaxed text-muted">{intro}</p> : null}
      </Container>
    </section>
  );
}
