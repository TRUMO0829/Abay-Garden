// Онлайн төлбөрийн нийлүүлэгч сонгох радио картууд (зөвхөн идэвхтэй нийлүүлэгчид).
import type { PaymentProviderId } from "@/types";
import type { SiteContent } from "@/lib/cms/schema";
import { StepCard } from "./StepCard";

export function PaymentProviderPicker({
  copy,
  available,
  value,
  onChange,
  error,
}: {
  copy: SiteContent["payment"];
  available: PaymentProviderId[];
  value: PaymentProviderId | null;
  onChange: (id: PaymentProviderId) => void;
  error?: string;
}) {
  const items = copy.providers.filter((p) => available.includes(p.id));
  if (items.length === 0) return null;
  return (
    <StepCard id="step-payment" title={copy.providerLabel} error={error}>
      {copy.intro ? <p className="mb-3 text-[15px] text-muted">{copy.intro}</p> : null}
      <div role="radiogroup" aria-labelledby="step-payment" className="grid gap-3 sm:grid-cols-2">
        {items.map((p) => {
          const selected = p.id === value;
          return (
            <label
              key={p.id}
              className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-tile border-2 px-[18px] py-4 text-ink transition-colors focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-brand ${
                selected ? "border-brand bg-mint" : "border-line bg-white hover:border-brand/50"
              }`}
            >
              <input
                type="radio"
                name="paymentProvider"
                value={p.id}
                checked={selected}
                onChange={() => onChange(p.id)}
                className="mt-1 size-5 accent-brand-text"
              />
              <span className="flex flex-col gap-1">
                <strong className="text-base">{p.name}</strong>
                {p.description ? <span className="text-sm text-muted">{p.description}</span> : null}
              </span>
            </label>
          );
        })}
      </div>
    </StepCard>
  );
}
