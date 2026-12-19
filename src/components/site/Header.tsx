// Эзэмшигч: abay-garden-b5 — сайтын толгой. Props-гүй async Server Component; `/`, `/zahialga` хоёулаа ашиглана.
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { getSiteContent } from "@/lib/cms/get-content";
import { PhoneIcon } from "./icons";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";

export async function Header() {
  const { company, header } = await getSiteContent();

  return (
    <header className="relative border-b border-line bg-cream">
      <Container className="flex items-center justify-between gap-4 py-3 sm:py-4">
        <Link href="/" className="flex min-h-11 items-center gap-2 text-forest sm:gap-3">
          <Image
            src="/logo.jpg"
            alt={`${company.name} лого`}
            width={52}
            height={52}
            priority
            className="size-11 rounded-field object-cover sm:size-[52px]"
          />
          <span className="font-display text-sm leading-tight font-bold sm:text-lg">{company.name}</span>
        </Link>

        {header.nav.length > 0 ? (
          <nav aria-label="Үндсэн цэс" className="hidden xl:block">
            <NavLinks nav={header.nav} />
          </nav>
        ) : null}

        <div className="flex items-center gap-3 sm:gap-4">
          <a
            href={`tel:${company.phone}`}
            className="hidden min-h-11 items-center gap-2 font-bold text-forest hover:text-brand-text sm:inline-flex"
          >
            <PhoneIcon size={18} className="text-brand-text" />
            {company.phoneDisplay}
          </a>
          {company.phone2 ? (
            <a
              href={`tel:${company.phone2}`}
              className="hidden min-h-11 items-center gap-2 font-bold text-forest hover:text-brand-text lg:inline-flex"
            >
              <PhoneIcon size={18} className="text-brand-text" />
              {company.phone2Display || company.phone2}
            </a>
          ) : null}
          <LinkButton href="/zahialga" className="hidden sm:inline-flex">
            {header.ctaLabel}
          </LinkButton>
          <MobileMenu
            nav={header.nav}
            phone={company.phone}
            phoneDisplay={company.phoneDisplay}
            ctaLabel={header.ctaLabel}
          />
        </div>
      </Container>
    </header>
  );
}
