"use client";
// Эзэмшигч: abay-garden-b5 — идэвхтэй холбоосыг тодруулна (aria-current="page").
import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = { href: string; label: string };

/** Зөвхөн хуудасны зам (/une гэх мэт) идэвхтэй болно; /#branches, #contact зэрэг anchor биш. */
export function useIsActive() {
  const pathname = usePathname();
  return (href: string) => {
    if (!href.startsWith("/") || href.includes("#")) return false;
    const path = href.split("?")[0];
    return path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);
  };
}

export function NavLinks({ nav }: { nav: NavItem[] }) {
  const isActive = useIsActive();
  return (
    <ul className="flex items-center gap-5 text-[15px] font-semibold 2xl:gap-7">
      {nav.map((link) => {
        const active = isActive(link.href);
        return (
          <li key={link.href + link.label}>
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-11 items-center border-b-2 transition-colors hover:text-brand-text ${active ? "border-brand-text text-brand-text" : "border-transparent text-forest"}`}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
