// Эзэмшигч: abay-garden-b5 — сайтын хөл. Props-гүй async Server Component; `/`, `/zahialga` хоёулаа ашиглана.
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { getSiteContent } from "@/lib/cms/get-content";
import { MessengerButton } from "./MessengerButton";
import { FacebookIcon, MailIcon, MapPinIcon, PhoneIcon } from "./icons";

export async function Footer() {
  const { company, footer } = await getSiteContent();

  return (
    <footer id="contact" className="scroll-mt-4 bg-deep text-on-forest">
      <Container className="grid gap-10 pt-16 pb-10 md:grid-cols-[2fr_2fr_1.4fr] md:gap-12">
        <div className="flex flex-col gap-3.5">
          <p className="font-display text-[22px] font-bold text-cream">
            {company.name}
          </p>
          <p className="text-base leading-relaxed">
            {company.tagline}. {company.project}.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 text-base leading-relaxed">
          <h2 className="font-bold text-cream">{footer.officeTitle}</h2>
          <p className="flex gap-2">
            <MapPinIcon
              size={20}
              className="mt-0.5 shrink-0 text-on-forest-muted"
            />
            <span>{company.address}</span>
          </p>
        </div>

        <div className="flex flex-col gap-1 text-base">
          <h2 className="mb-1.5 font-bold text-cream">{footer.contactTitle}</h2>
          <a
            href={`tel:${company.phone}`}
            className="inline-flex min-h-11 items-center gap-2 text-cream hover:text-sun"
          >
            <PhoneIcon size={18} className="shrink-0 text-on-forest-muted" />
            {company.phoneDisplay}
          </a>
          {company.phone2 ? (
            <a
              href={`tel:${company.phone2}`}
              className="inline-flex min-h-11 items-center gap-2 text-cream hover:text-sun"
            >
              <PhoneIcon size={18} className="shrink-0 text-on-forest-muted" />
              {company.phone2Display || company.phone2}
            </a>
          ) : null}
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
            {company.facebookLabel}
          </a>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-1 py-4 text-sm text-on-forest-muted sm:flex-row sm:items-center sm:justify-between sm:py-6">
          <p className="py-2">{footer.copyright}</p>
          <nav className="flex flex-wrap gap-x-5">
            <Link
              href="/nuutslal"
              className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-cream"
            >
              {footer.privacyLabel}
            </Link>
            <Link
              href="/ugugdul-ustgah"
              className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-cream"
            >
              {footer.deletionLabel}
            </Link>
          </nav>
        </Container>
      </div>
      <MessengerButton
        url={company.messengerUrl}
        label={company.messengerLabel}
      />
    </footer>
  );
}
