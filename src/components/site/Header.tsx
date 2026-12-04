// Эзэмшигч: abay-garden-b5 — сайтын толгой. Props-гүй; `/`, `/zahialga` хоёулаа ашиглана.
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { company, navLinks } from "@/lib/content";
import { PhoneIcon } from "./icons";
import { MobileMenu } from "./MobileMenu";

export function Header() {
  return (
    <header className="relative border-b border-line bg-cream">
      <Container className="flex items-center justify-between gap-4 py-3 sm:py-4">
        <Link href="/" className="flex min-h-11 items-center gap-3 text-forest">
          <Image
            src="/logo.jpg"
            alt={`${company.shortName} лого`}
            width={52}
            height={52}
            priority
            className="size-11 rounded-field object-cover sm:size-[52px]"
          />
          <span className="font-display text-base font-bold sm:text-lg">{company.shortName}</span>
        </Link>

        <nav aria-label="Үндсэн цэс" className="hidden lg:block">
          <ul className="flex items-center gap-7 text-[15px] font-semibold">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-forest transition-colors hover:text-brand-text"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3 sm:gap-4">
          <a
            href={`tel:${company.phone}`}
            className="hidden min-h-11 items-center gap-2 font-bold text-forest hover:text-brand-text sm:inline-flex"
          >
            <PhoneIcon size={18} className="text-brand-text" />
            {company.phoneDisplay}
          </a>
          <LinkButton href="/zahialga" className="hidden sm:inline-flex">
            Захиалах
          </LinkButton>
          <MobileMenu />
        </div>
      </Container>
    </header>
  );
}
