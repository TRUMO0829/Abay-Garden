// Эзэмшигч: abay-garden-41. Захиалгын хажуугийн авсаархан үнийн тооцоолуур (маягтын талбайтай синк).
import type { Estimate } from "@/lib/calculator";
import { formatMnt } from "@/lib/format";

export function BookingCalculator({
  mode,
  areaValue,
  defaultAreaM2,
  onAreaChange,
  sprays,
  onSpraysChange,
  includeTool,
  onIncludeToolChange,
  breakdown,
  note,
}: {
  /** null = mow/lawn/tree (үнэ тохиролцоно) */
  mode: "crew" | "self" | null;
  areaValue: string;
  defaultAreaM2: number;
  onAreaChange: (v: string) => void;
  sprays: 1 | 2;
  onSpraysChange: (n: 1 | 2) => void;
  includeTool: boolean;
  onIncludeToolChange: (v: boolean) => void;
  breakdown: Estimate | null;
  note: string;
}) {
  return (
    <section aria-labelledby="calc-title" className="rounded-card border border-line bg-white p-5 sm:p-6">
      <h2 id="calc-title" className="font-display text-lg font-bold text-forest">
        Үнийн тооцоолуур
      </h2>

      {mode == null || breakdown == null ? (
        <p className="mt-3 text-[15px] text-muted">Энэ үйлчилгээний үнийг талбай, ажлын хэмжээгээр утсаар тохиролцоно.</p>
      ) : (
        <>
          <div className="mt-4 flex flex-col gap-1.5">
            <label htmlFor="calc-area" className="text-[15px] font-semibold">
              Талбайн хэмжээ (м²)
            </label>
            <input
              id="calc-area"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={areaValue}
              placeholder={String(defaultAreaM2)}
              onChange={(e) => onAreaChange(e.target.value)}
              className="h-12 rounded-field border border-field bg-white px-3.5 text-base text-ink placeholder:text-muted/70 focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-brand"
            />
          </div>

          <fieldset className="mt-4">
            <legend className="mb-1.5 text-[15px] font-semibold">Цацалтын тоо</legend>
            <div className="grid grid-cols-2 gap-2">
              {([1, 2] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={sprays === n}
                  onClick={() => onSpraysChange(n)}
                  className={`min-h-11 rounded-field border-2 text-[15px] font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                    sprays === n ? "border-brand-text bg-brand-text text-white" : "border-line bg-white text-forest hover:border-brand"
                  }`}
                >
                  {n} удаа
                </button>
              ))}
            </div>
          </fieldset>

          {mode === "self" ? (
            <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
              <input
                type="checkbox"
                checked={includeTool}
                onChange={(e) => onIncludeToolChange(e.target.checked)}
                className="size-5 accent-brand-text"
              />
              Цацах багаж авах
            </label>
          ) : null}

          <dl className="mt-4 flex flex-col gap-2 border-t border-line pt-4 text-[15px]">
            <Line label="Бодис" value={breakdown.chemicalMnt} />
            {mode === "crew" ? <Line label="Ажлын хөлс" value={breakdown.laborMnt} /> : null}
            {mode === "self" && includeTool ? <Line label="Багаж" value={breakdown.toolMnt} /> : null}
            <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-line pt-3">
              <dt className="font-bold text-forest">Нийт</dt>
              <dd className="font-display text-xl font-extrabold text-forest" aria-live="polite">
                {formatMnt(breakdown.totalMnt)}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-[13px] leading-normal text-muted">{note}</p>
        </>
      )}
    </section>
  );
}

function Line({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className="font-semibold text-ink">{formatMnt(value)}</dd>
    </div>
  );
}
