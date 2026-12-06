import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FileIcon } from "@/components/site/icons";
import { getSiteContent } from "@/lib/cms/get-content";
import { getMedia } from "@/lib/media";

export async function Documents() {
  const [{ documents }, docs] = await Promise.all([getSiteContent(), getMedia("document")]);
  if (docs.length === 0) return null;

  return (
    <section id="documents" className="scroll-mt-4 bg-mint-2 py-16 sm:py-[88px]">
      <Container>
        <SectionHeading eyebrow={documents.eyebrow} title={documents.title} subtitle={documents.subtitle || undefined} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {docs.map((d) => (
            <li key={d.id} className="flex gap-4 rounded-card border border-line bg-white p-6">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-tile bg-mint text-brand-text">
                <FileIcon />
              </div>
              <div className="flex min-w-0 flex-col gap-1">
                <span className="font-bold text-forest">{d.title}</span>
                {d.caption ? <span className="text-[15px] text-muted">{d.caption}</span> : null}
                <a
                  href={d.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center self-start font-bold text-brand-text underline underline-offset-4 hover:text-forest"
                >
                  {documents.downloadLabel}
                </a>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
