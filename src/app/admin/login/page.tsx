// Эзэмшигч: abay-garden-67 — админ нэвтрэх (Supabase Auth email + нууц үг).
import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/LoginForm";
import { getSiteContent } from "@/lib/cms/get-content";
import { isSupabaseAuthConfigured } from "@/server/supabase-env";

export const metadata: Metadata = { title: "Админ нэвтрэх", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  const { company } = await getSiteContent();
  return (
    <main className="flex min-h-dvh items-center justify-center bg-mint-2 px-5 py-12">
      <div className="w-full max-w-md rounded-card border border-line bg-white p-8 shadow-sm sm:p-10">
        <p className="text-sm font-bold uppercase tracking-wide text-brand-text">{company.shortName} · Админ</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-forest">Нэвтрэх</h1>
        {isSupabaseAuthConfigured() ? (
          <LoginForm />
        ) : (
          <p className="mt-6 rounded-field bg-sun-soft px-4 py-3 text-sm text-ink">
            Supabase тохируулаагүй байна. <code>.env.local</code>-д <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>-г бөглөнө үү.
          </p>
        )}
        <Link href="/" className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-brand-text underline">
          Нүүр хуудас руу буцах
        </Link>
      </div>
    </main>
  );
}
