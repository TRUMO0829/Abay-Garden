import { statusLabels } from "@/server/bookings";
import type { BookingStatus } from "@/types";

const styles: Record<BookingStatus, string> = {
  new: "bg-sun-soft text-ink",
  confirmed: "bg-mint text-brand-text",
  done: "bg-forest text-cream",
  cancelled: "bg-disabled text-muted line-through",
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${styles[status]}`}>
      {statusLabels[status]}
    </span>
  );
}
