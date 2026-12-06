import { signOut } from "@/app/admin/actions";
import { Container } from "@/components/ui/Container";
import { AdminNav } from "./AdminNav";

export function AdminShell({
  brand,
  email,
  showNav,
  children,
}: {
  brand: string;
  email?: string;
  showNav: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-mint-2">
      <header className="bg-forest text-cream">
        <Container className="flex min-h-16 flex-wrap items-center justify-between gap-3 pt-3">
          <p className="font-display text-base font-bold">
            {brand} <span className="text-on-forest-muted">· Админ</span>
          </p>
          {email && (
            <form action={signOut} className="flex items-center gap-3">
              <span className="hidden text-sm text-on-forest sm:inline">{email}</span>
              <button
                type="submit"
                className="min-h-11 rounded-full border-2 border-on-forest-muted px-4 text-sm font-bold hover:bg-forest-2"
              >
                Гарах
              </button>
            </form>
          )}
        </Container>
        <Container className={showNav ? "mt-2" : "pb-3"}>{showNav && <AdminNav />}</Container>
      </header>
      <Container className="py-8">{children}</Container>
    </div>
  );
}
