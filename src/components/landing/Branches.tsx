import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PhoneIcon } from "@/components/site/icons";
import { getSiteContent } from "@/lib/cms/get-content";
import { formatPhone } from "@/lib/format";

export async function Branches() {
  const { branches } = await getSiteContent();
  const { outlets } = branches;
  if (branches.items.length === 0 && outlets.length === 0) return null;

  return (
    <section id="branches" className="scroll-mt-4 py-16 sm:py-[88px]">
      <Container>
        <SectionHeading eyebrow={branches.eyebrow} title={branches.title} />
        {branches.items.length > 0 && (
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
        )}
        {outlets.length > 0 && (
          <div className={branches.items.length > 0 ? "mt-12" : undefined}>
            <h3 className="mb-5 text-xl font-bold text-forest">{branches.outletsTitle}</h3>
            <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {outlets.map((o, i) => (
                <li key={i} className="flex items-center gap-2.5 rounded-[14px] border border-line bg-white px-4 py-3 text-[15px] font-semibold text-forest">
                  <svg
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0 text-brand-text"
                  >
                    <path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                  {o.name}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </section>
  );
}
