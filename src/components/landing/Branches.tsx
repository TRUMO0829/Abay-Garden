import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PhoneIcon } from "@/components/site/icons";
import { getSiteContent } from "@/lib/cms/get-content";
import { formatPhone } from "@/lib/format";

export async function Branches() {
  const { branches, company } = await getSiteContent();
  const mapQuery = company.mapQuery.trim();
  if (branches.items.length === 0 && !mapQuery) return null;

  return (
    <section id="branches" className="scroll-mt-4 py-16 sm:py-[88px]">
      <Container>
        <SectionHeading eyebrow={branches.eyebrow} title={branches.title} />
        {branches.items.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.items.map((b, i) => (
            <li key={i} className="flex flex-col gap-1.5 rounded-[20px] border border-line bg-white px-6 py-5">
              <span className="text-[17px] font-bold text-forest">{b.name}</span>
              <a
                href={`tel:${b.phone}`}
                className="inline-flex min-h-11 items-center gap-2 self-start text-lg font-semibold text-brand-text hover:text-forest"
              >
                <PhoneIcon size={18} />
                {formatPhone(b.phone)}
              </a>
            </li>
          ))}
        </ul>
        ) : null}
        {mapQuery ? (
          <div className={`overflow-hidden rounded-card border border-line bg-white ${branches.items.length ? "mt-8" : ""}`}>
            <iframe
              src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
              title={`${company.shortName} — ${mapQuery}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block h-[320px] w-full border-0 sm:h-[400px]"
            />
          </div>
        ) : null}
      </Container>
    </section>
  );
}
