// Эзэмшигч: abay-garden-41.
import type { SeasonRange, Service, ServiceId } from "@/types";
import { formatMnt } from "@/lib/format";
import { effectiveSeason, seasonLabel } from "@/lib/season";
import { StepCard } from "./StepCard";

export function ServicePicker({
  title,
  services,
  value,
  onChange,
  error,
  defaultSeason,
}: {
  title: string;
  services: Service[];
  value: ServiceId | null;
  onChange: (id: ServiceId) => void;
  error?: string;
  /** Үйлчилгээнд өөрийн хугацаа байхгүй бол ашиглах ерөнхий улирал */
  defaultSeason: SeasonRange;
}) {
  return (
    <StepCard id="step-service" title={title} error={error}>
      <div role="group" aria-labelledby="step-service" className="grid gap-3 sm:grid-cols-2 [&>button:last-child:nth-child(odd)]:sm:col-span-2">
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
              <span className="text-[13px] text-muted/80">Захиалга: {seasonLabel(effectiveSeason(s, defaultSeason))}</span>
              <span className="sr-only">Жишиг үнэ: {formatMnt(s.priceMnt)}</span>
            </button>
          );
        })}
      </div>
    </StepCard>
  );
}
