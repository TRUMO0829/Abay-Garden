"use client";
import type { ReactNode } from "react";

export const inputClass =
  "block min-h-11 w-full rounded-field border border-line bg-white px-3 text-[16px] text-ink outline-none focus:border-brand-text focus:ring-2 focus:ring-brand/30";

export function Panel({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-card border border-line bg-white p-5 sm:p-7">
      <h2 id={id} className="font-display text-lg font-bold text-forest">
        {title}
      </h2>
      <p className="mt-1 text-sm text-muted">{description}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function SaveRow({
  pending,
  dirty,
  status,
}: {
  pending: boolean;
  dirty: boolean;
  status: { ok: boolean; message: string } | null;
}) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
      <button
        type="submit"
        disabled={pending || !dirty}
        className="min-h-11 rounded-full bg-brand-text px-6 text-sm font-bold text-white hover:bg-forest disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "Хадгалж байна…" : "Хадгалах"}
      </button>
      <p aria-live="polite" className={`text-sm font-semibold ${status?.ok ? "text-brand-text" : "text-ink"}`}>
        {status?.message ?? (dirty ? "Хадгалаагүй өөрчлөлт байна" : "")}
      </p>
    </div>
  );
}
