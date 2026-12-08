// Эзэмшигч: abay-garden-67 — сайтын текстийн хэсгүүдийн жагсаалт.
import Link from "next/link";
import { sectionDefs, type SectionDef } from "@/lib/cms/fields";
import { getAdminContext } from "@/server/admin-auth";

const updatedFmt = new Intl.DateTimeFormat("mn-MN", {
  timeZone: "Asia/Ulaanbaatar",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const GROUPS = ["Нүүр", "Үйлчилгээ", "Туршлага", "Үнэ", "Захиалга", "Түрээс", "Ерөнхий"] as const;
/** Сайт даяар хэрэглэгдэх хэсгүүд */
const GENERAL_KEYS = new Set(["company", "header", "footer", "seo", "pages"]);
const PATH_GROUP: Record<string, (typeof GROUPS)[number]> = {
  "/uilchilgee": "Үйлчилгээ",
  "/turshlaga": "Туршлага",
  "/une": "Үнэ",
  "/zahialga": "Захиалга",
  "/turees": "Түрээс",
};

function groupOf(s: SectionDef): (typeof GROUPS)[number] {
  if (GENERAL_KEYS.has(s.key)) return "Ерөнхий";
  const path = s.previewHref.split(/[?#]/)[0] || "/";
  return PATH_GROUP[path] ?? (path === "/" ? "Нүүр" : "Ерөнхий");
}

export default async function AdminContentPage() {
  const { supabase, isAdmin } = await getAdminContext();
  if (!isAdmin) return null;

  const { data } = await supabase.from("cms_content").select("key, updated_at");
  const updated = new Map((data ?? []).map((r) => [r.key as string, r.updated_at as string]));

  return (
    <>
      <h1 className="font-display text-2xl font-bold text-forest sm:text-3xl">Сайтын текст</h1>
      <p className="mt-1 text-muted">Хэсгээ сонгоод текстийг засна. Хадгалмагц сайт дээр шууд шинэчлэгдэнэ.</p>

      {GROUPS.map((g) => {
        const list = sectionDefs.filter((s) => groupOf(s) === g);
        if (!list.length) return null;
        return (
          <section key={g} aria-labelledby={`grp-${g}`} className="mt-8">
            <h2 id={`grp-${g}`} className="font-display text-lg font-bold text-forest">
              {g}
            </h2>
            <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s) => {
          const at = updated.get(s.key);
          return (
            <li key={s.key}>
              <Link
                href={`/admin/content/${s.key}`}
                className="flex h-full min-h-32 flex-col rounded-tile border border-line bg-white p-5 transition-colors hover:border-brand-text hover:bg-mint"
              >
                <span className="font-display text-base font-bold text-forest">{s.title}</span>
                <span className="mt-1 flex-1 text-sm text-muted">{s.description}</span>
                <span className="mt-3 text-xs font-semibold text-muted">
                  {at ? `Засварласан: ${updatedFmt.format(new Date(at))}` : "Анхдагч текст"}
                </span>
              </Link>
            </li>
          );
        })}
            </ul>
          </section>
        );
      })}
    </>
  );
}
