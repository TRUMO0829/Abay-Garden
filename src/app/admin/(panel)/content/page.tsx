// Эзэмшигч: abay-garden-67 — сайтын текстийн хэсгүүдийн жагсаалт.
import Link from "next/link";
import { sectionDefs } from "@/lib/cms/fields";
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

export default async function AdminContentPage() {
  const { supabase, isAdmin } = await getAdminContext();
  if (!isAdmin) return null;

  const { data } = await supabase.from("cms_content").select("key, updated_at");
  const updated = new Map((data ?? []).map((r) => [r.key as string, r.updated_at as string]));

  return (
    <>
      <h1 className="font-display text-2xl font-bold text-forest sm:text-3xl">Сайтын текст</h1>
      <p className="mt-1 text-muted">Хэсгээ сонгоод текстийг засна. Хадгалмагц сайт дээр шууд шинэчлэгдэнэ.</p>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sectionDefs.map((s) => {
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
    </>
  );
}
