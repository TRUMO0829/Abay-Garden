// Эзэмшигч: abay-garden-41.
import type { Service, ServiceId } from "@/types";
import { formatMnt } from "@/lib/format";
import { StepCard } from "./StepCard";

export function ServicePicker({
  title,
  services,
  value,
  onChange,
  error,
}: {
  title: string;
  services: Service[];
  value: ServiceId | null;
  onChange: (id: ServiceId) => void;
  error?: string;
}) {
  return (
    <StepCard id="step-service" title={title} error={error}>
      <div role="group" aria-labelledby="step-service" className="grid gap-3 sm:grid-cols-2">
        {services.map((s) => {
          const selected = s.id === value;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(s.id)}
              className={`flex min-h-11 flex-col items-start gap-1 rounded-tile border-2 px-[18px] py-4 text-left text-ink transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                selected ? "border-brand bg-mint" : "border-line bg-white hover:border-brand/50"
              }`}
            >
              <strong className="text-base">{s.title}</strong>
              <span className="text-sm text-muted">{s.note}</span>
              <span className="sr-only">Жишиг үнэ: {formatMnt(s.priceMnt)}</span>
            </button>
          );
        })}
      </div>
    </StepCard>
  );
}
