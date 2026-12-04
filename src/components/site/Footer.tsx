// Эзэмшигч: abay-garden-b5 — сайтын хөл. Props-гүй; `/`, `/zahialga` хоёулаа ашиглана.
import { Container } from "@/components/ui/Container";
import { company } from "@/lib/content";
import { FacebookIcon, MailIcon, MapPinIcon, PhoneIcon } from "./icons";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="scroll-mt-4 bg-deep text-on-forest">
      <Container className="grid gap-10 pt-16 pb-10 md:grid-cols-[2fr_2fr_1.4fr] md:gap-12">
        <div className="flex flex-col gap-3.5">
          <p className="font-display text-[22px] font-bold text-cream">{company.name}</p>
          <p className="text-base leading-relaxed">
            {company.tagline}. {company.project}.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 text-base leading-relaxed">
          <h2 className="font-bold text-cream">Оффис</h2>
          <p className="flex gap-2">
            <MapPinIcon size={20} className="mt-0.5 shrink-0 text-on-forest-muted" />
            <span>{company.address}</span>
          </p>
        </div>

        <div className="flex flex-col gap-1 text-base">
          <h2 className="mb-1.5 font-bold text-cream">Холбоо барих</h2>
          <a
            href={`tel:${company.phone}`}
            className="inline-flex min-h-11 items-center gap-2 text-cream hover:text-sun"
          >
            <PhoneIcon size={18} className="shrink-0 text-on-forest-muted" />
            {company.phoneDisplay}
          </a>
          <a
            href={`mailto:${company.email}`}
            className="inline-flex min-h-11 items-center gap-2 break-all text-on-forest-muted underline underline-offset-2 hover:text-cream"
          >
            <MailIcon size={18} className="shrink-0" />
            {company.email}
          </a>
          <a
            href={company.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 text-on-forest-muted underline underline-offset-2 hover:text-cream"
          >
            <FacebookIcon size={18} className="shrink-0" />
            Facebook: Шарилж устгал
          </a>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="py-6 text-sm text-on-forest-muted">
          © {year} {company.name}
        </Container>
      </div>
    </footer>
  );
}
