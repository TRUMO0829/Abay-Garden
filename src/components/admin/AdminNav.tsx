"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/admin", label: "Захиалгууд", match: (p: string) => p === "/admin" },
  { href: "/admin/content", label: "Сайтын текст", match: (p: string) => p.startsWith("/admin/content") },
  { href: "/admin/media", label: "Постер, файл", match: (p: string) => p.startsWith("/admin/media") },
  { href: "/admin/facebook", label: "Фэйсбүүк постер", match: (p: string) => p.startsWith("/admin/facebook") },
  { href: "/admin/settings", label: "Тохиргоо", match: (p: string) => p.startsWith("/admin/settings") },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Админ цэс" className="-mb-px flex gap-1 overflow-x-auto">
      {tabs.map((t) => {
        const active = t.match(pathname);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-12 shrink-0 items-center border-b-4 px-4 text-sm font-bold transition-colors ${
              active ? "border-sun text-cream" : "border-transparent text-on-forest hover:text-cream"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
