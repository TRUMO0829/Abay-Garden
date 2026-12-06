// Эзэмшигч: abay-garden-67 — админ хэсгийн бүрхүүл (толгой, таб навигаци, эрхийн шалгалт).
import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSiteContent } from "@/lib/cms/get-content";
import { getAdminContext } from "@/server/admin-auth";
import { isSupabaseAuthConfigured } from "@/server/supabase-env";

export const metadata: Metadata = { title: "Админ", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const { company } = await getSiteContent();
  if (!isSupabaseAuthConfigured()) {
    return (
      <AdminShell brand={company.shortName} showNav={false}>
        <p className="rounded-tile bg-sun-soft p-6 text-ink">Supabase тохируулаагүй байна (.env.local).</p>
      </AdminShell>
    );
  }

  const { user, isAdmin } = await getAdminContext();
  if (!isAdmin) {
    return (
      <AdminShell brand={company.shortName} email={user.email} showNav={false}>
        <p className="rounded-tile bg-sun-soft p-6 text-ink">
          Энэ бүртгэлд админ эрх олгогдоогүй байна. Админ эрх авахын тулд хариуцсан хүнд хандана уу.
        </p>
      </AdminShell>
    );
  }

  return (
    <AdminShell brand={company.shortName} email={user.email} showNav>
      {children}
    </AdminShell>
  );
}
