import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PhoneIcon } from "@/components/site/icons";
import { branches } from "@/lib/content";
import { formatPhone } from "@/lib/format";
import { landingCopy } from "./copy";

export function Branches() {
  return (
    <section id="branches" className="scroll-mt-4 py-16 sm:py-[88px]">
      <Container>
        <SectionHeading eyebrow={landingCopy.branches.eyebrow} title={landingCopy.branches.title} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((b) => (
            <li key={b.phone + b.name} className="flex flex-col gap-1.5 rounded-[20px] border border-line bg-white px-6 py-5">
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
      </Container>
    </section>
  );
}
