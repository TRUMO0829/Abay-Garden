"use client";
import { useState, useTransition } from "react";
import { updateBookingStatus, updateRentalStatus } from "@/app/admin/actions";
import type { BookingStatus } from "@/types";

const actionLabels: Record<BookingStatus, string> = {
  new: "Сэргээх",
  confirmed: "Баталгаажуулах",
  done: "Дууссан",
  cancelled: "Цуцлах",
};

const actionStyles: Record<BookingStatus, string> = {
  new: "border border-line bg-white text-ink hover:bg-mint-2",
  confirmed: "bg-brand-text text-white hover:bg-forest",
  done: "bg-forest text-cream hover:bg-deep",
  cancelled: "border border-line bg-white text-muted hover:bg-disabled",
};

export function StatusActions({
  id,
  next,
  kind = "booking",
}: {
  id: string;
  next: BookingStatus[];
  kind?: "booking" | "rental";
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  if (next.length === 0) return null;

  function run(status: BookingStatus) {
    if (status === "cancelled" && !window.confirm(kind === "rental" ? "Энэ хүсэлтийг цуцлах уу?" : "Энэ захиалгыг цуцлах уу?")) return;
    setError(null);
    startTransition(async () => {
      const res = await (kind === "rental" ? updateRentalStatus : updateBookingStatus)(id, status);
      if (!res.ok) setError(res.message ?? "Алдаа гарлаа");
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {next.map((s) => (
        <button
          key={s}
          type="button"
          disabled={pending}
          onClick={() => run(s)}
          className={`min-h-11 rounded-full px-4 text-sm font-bold transition-colors disabled:cursor-wait disabled:opacity-60 ${actionStyles[s]}`}
        >
          {actionLabels[s]}
        </button>
      ))}
      {error && (
        <span role="alert" className="text-sm font-semibold text-ink">
          {error}
        </span>
      )}
    </div>
  );
}
