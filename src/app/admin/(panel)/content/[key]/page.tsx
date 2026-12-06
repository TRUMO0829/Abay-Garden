// Эзэмшигч: abay-garden-67 — нэг хэсгийн текст засварлагч (sectionDefs-ээс автоматаар).
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { sectionDefs } from "@/lib/cms/fields";
import { getSiteContent } from "@/lib/cms/get-content";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { getAdminContext } from "@/server/admin-auth";

export default async function AdminContentSectionPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const def = sectionDefs.find((s) => s.key === key);
  if (!def) notFound();

  const { isAdmin } = await getAdminContext();
  if (!isAdmin) return null;

  const content = await getSiteContent();

  return (
    <>
      <Link
        href="/admin/content"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-text underline"
      >
        ← Бүх хэсэг
      </Link>
      <h1 className="mt-2 font-display text-2xl font-bold text-forest sm:text-3xl">{def.title}</h1>
      <p className="mt-1 text-muted">{def.description}</p>
      {!isSupabaseConfigured() && (
        <p className="mt-4 rounded-tile bg-sun-soft p-4 text-sm text-ink">
          <code>SUPABASE_SERVICE_ROLE_KEY</code> тохируулаагүй тул хадгалах боломжгүй — анхдагч текстийг харуулж байна.
        </p>
      )}
      <ContentEditor def={def} initial={content[def.key] as Record<string, unknown>} />
    </>
  );
}
