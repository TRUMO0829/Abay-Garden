// Эзэмшигч: abay-garden-41.
import type { DayAvailability } from "@/types";
import { timeSlots } from "@/lib/content";
import { StepCard } from "./StepCard";

export function SlotPicker({
  day,
  value,
  onChange,
  error,
}: {
  day: DayAvailability | null;
  value: string | null;
  onChange: (slotId: string) => void;
  error?: string;
}) {
  // Өдөр сонгоогүй үед цагийн хуваарийг идэвхгүй харуулна.
  const slots = day?.slots ?? timeSlots.map((s) => ({ id: s.id, label: s.label, remaining: 0 }));

  return (
    <StepCard id="step-slot" title="3. Цаг сонгох" error={error}>
      {!day ? <p className="mb-3 text-[15px] text-muted">Эхлээд өдрөө сонгоно уу.</p> : null}
      <div role="group" aria-labelledby="step-slot" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {slots.map((s) => {
          const full = s.remaining === 0;
          const selected = s.id === value;
          return (
            <button
              key={s.id}
              type="button"
              disabled={full}
              aria-pressed={selected}
              aria-label={day && full ? `${s.label}, дүүрсэн` : s.label}
              onClick={() => onChange(s.id)}
              className={`h-[52px] rounded-[14px] text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                full
                  ? "cursor-not-allowed border border-disabled bg-disabled text-muted"
                  : selected
                    ? "border border-brand-text bg-brand-text text-white"
                    : "border-2 border-brand/40 bg-white text-forest hover:border-brand"
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>
    </StepCard>
  );
}
