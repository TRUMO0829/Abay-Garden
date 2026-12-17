import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/landing/PageHeader";
import { fillTemplate, type SiteContent } from "@/lib/cms/schema";

type Props = {
  doc: SiteContent["privacy"];
  vars: { email: string; phone: string };
  /** Нөгөө хууль зүйн хуудас руу холбоос */
  other?: { href: string; label: string };
};

type Section = { heading: string; text: string };

function Sections({
  sections,
  vars,
  level,
}: {
  sections: Section[];
  vars: Props["vars"];
  level: 2 | 3;
}) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <div className="grid gap-7">
      {sections.map((s, i) => (
        <div key={i}>
          <H className="font-display text-xl font-bold text-forest">
            {s.heading}
          </H>
          <p className="mt-2 text-[17px] leading-relaxed whitespace-pre-line text-ink">
            {fillTemplate(s.text, vars)}
          </p>
        </div>
      ))}
    </div>
  );
}

/** /nuutslal, /ugugdul-ustgah — Монгол хэсэг, дараа нь англи хэсэг (lang="en"). */
export function LegalPage({ doc, vars, other }: Props) {
  return (
    <main>
      <PageHeader
        eyebrow={doc.updated}
        title={doc.title}
        intro={fillTemplate(doc.intro, vars)}
      />
      <Container className="max-w-3xl py-12 sm:py-16">
        <Sections sections={doc.sections} vars={vars} level={2} />

        <section lang="en" className="mt-14 border-t border-line pt-10">
          <h2 className="font-display text-2xl font-bold text-forest">
            {doc.enTitle}
          </h2>
          <p className="mt-1 text-[15px] font-bold tracking-wider text-brand-text uppercase">
            {doc.enUpdated}
          </p>
          <p className="mt-4 text-[17px] leading-relaxed whitespace-pre-line text-ink">
            {fillTemplate(doc.enIntro, vars)}
          </p>
          <div className="mt-7">
            <Sections sections={doc.enSections} vars={vars} level={3} />
          </div>
        </section>

        {other ? (
          <Link
            href={other.href}
            className="mt-12 inline-flex min-h-11 items-center font-bold text-brand-text underline underline-offset-4 hover:text-forest"
          >
            {other.label}
          </Link>
        ) : null}
      </Container>
    </main>
  );
}
