// Эзэмшигч: abay-garden-41. Алхам бүрийн цагаан карт.
import type { ReactNode } from "react";

export function StepCard({
  id,
  title,
  aside,
  error,
  children,
}: {
  id: string;
  title: string;
  aside?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="rounded-card border border-line bg-white p-5 sm:p-7">
      <div className="mb-[18px] flex flex-wrap items-center justify-between gap-3">
        <h2 id={id} className="font-display text-xl font-bold text-forest">
          {title}
        </h2>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-3 text-[15px] font-semibold text-danger">
          {error}
        </p>
      ) : null}
    </section>
  );
}
