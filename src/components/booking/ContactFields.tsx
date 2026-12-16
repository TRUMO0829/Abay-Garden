// Эзэмшигч: abay-garden-41. Алхам 4 — хэрэглэгчийн мэдээлэл.
import type { ComponentPropsWithoutRef } from "react";
import type { SiteContent } from "@/lib/cms/schema";
import { khorooOptionLabel } from "@/lib/zones";
import { StepCard } from "./StepCard";

export interface ContactValues {
  name: string;
  phone: string;
  region: string;
  khoroo: string;
  district: string;
  areaM2: string;
  /** Модны тоо (tree) */
  quantity: string;
  note: string;
}

export type ContactField = keyof ContactValues;

const fieldClass =
  "rounded-field border bg-white px-3.5 text-base text-ink placeholder:text-muted/70 focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-brand";

export function ContactFields({
  title,
  values,
  errors,
  onChange,
  regionLabel,
  regionPlaceholder,
  regions,
  form,
  unit,
  khorooNumbers,
  zones,
}: {
  title: string;
  values: ContactValues;
  errors: Partial<Record<ContactField, string>>;
  onChange: (field: ContactField, value: string) => void;
  regionLabel: string;
  regionPlaceholder: string;
  regions: { group: string; name: string }[];
  form: SiteContent["bookingForm"];
  /** m2 → талбай, piece → модны тоо */
  unit: "m2" | "piece";
  /** Тухайн дүүрэгт хороо сонгуулах бол жагсаалт, үгүй бол null */
  khorooNumbers: number[] | null;
  /** Сонголт бүрийн бүсийн нэрийг олоход */
  zones: SiteContent["zones"];
}) {
  // Бүлгүүдийг CMS-ийн дарааллаар нь бүлэглэнэ.
  const groups: { group: string; names: string[] }[] = [];
  for (const r of regions) {
    const g = groups.find((x) => x.group === r.group);
    if (g) g.names.push(r.name);
    else groups.push({ group: r.group, names: [r.name] });
  }
  const props = (field: ContactField) => ({
    id: `f-${field}`,
    name: field,
    value: values[field],
    onChange: (e: { target: { value: string } }) => onChange(field, e.target.value),
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `f-${field}-error` : undefined,
  });

  return (
    <StepCard id="step-contact" title={title}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={form.nameLabel} optionalLabel={form.optionalLabel} field="name" error={errors.name}>
          <Input {...props("name")} type="text" placeholder={form.namePlaceholder} autoComplete="name" required />
        </Field>
        <Field label={form.phoneLabel} optionalLabel={form.optionalLabel} field="phone" error={errors.phone}>
          <Input {...props("phone")} type="tel" inputMode="tel" placeholder={form.phonePlaceholder} autoComplete="tel-national" required />
        </Field>
        {unit === "m2" ? (
          <Field label={form.areaLabel} optionalLabel={form.optionalLabel} field="areaM2" error={errors.areaM2}>
            <Input {...props("areaM2")} type="number" inputMode="numeric" min={1} step={1} placeholder="700" required />
          </Field>
        ) : (
          <Field label={form.treeCountLabel} optionalLabel={form.optionalLabel} field="quantity" error={errors.quantity}>
            <Input {...props("quantity")} type="number" inputMode="numeric" min={1} step={1} required />
          </Field>
        )}
        <Field label={regionLabel} optionalLabel={form.optionalLabel} field="region" error={errors.region} wide>
          <select
            {...props("region")}
            required
            aria-required="true"
            className={`${fieldClass} h-12 ${errors.region ? "border-danger" : "border-field"}`}
          >
            <option value="">{regionPlaceholder}</option>
            {groups.map((g) => (
              <optgroup key={g.group} label={g.group}>
                {g.names.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
        {khorooNumbers ? (
          <Field label={form.khorooLabel} optionalLabel={form.optionalLabel} field="khoroo" error={errors.khoroo} wide>
            <select
              {...props("khoroo")}
              required
              aria-required="true"
              className={`${fieldClass} h-12 ${errors.khoroo ? "border-danger" : "border-field"}`}
            >
              <option value="">{form.khorooPlaceholder}</option>
              {khorooNumbers.map((n) => (
                <option key={n} value={n}>
                  {khorooOptionLabel(zones, values.region, n, form)}
                </option>
              ))}
            </select>
          </Field>
        ) : null}
        <Field label={form.addressLabel} optionalLabel={form.optionalLabel} field="district" error={errors.district} wide>
          <textarea
            {...props("district")}
            rows={3}
            required
            aria-required="true"
            autoComplete="street-address"
            placeholder={form.addressPlaceholder}
            className={`${fieldClass} resize-y py-3 ${errors.district ? "border-danger" : "border-field"}`}
          />
        </Field>
        <Field label={form.noteLabel} optionalLabel={form.optionalLabel} optional field="note" error={errors.note} wide>
          <textarea
            {...props("note")}
            rows={2}
            placeholder={form.notePlaceholder}
            className={`${fieldClass} resize-y py-3 ${errors.note ? "border-danger" : "border-field"}`}
          />
        </Field>
      </div>
    </StepCard>
  );
}

function Input({ className = "", ...props }: ComponentPropsWithoutRef<"input">) {
  return (
    <input
      {...props}
      className={`${fieldClass} h-12 ${props["aria-invalid"] ? "border-danger" : "border-field"} ${className}`}
    />
  );
}

function Field({
  label,
  optionalLabel,
  field,
  error,
  optional,
  wide,
  children,
}: {
  label: string;
  optionalLabel: string;
  field: ContactField;
  error?: string;
  optional?: boolean;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <label htmlFor={`f-${field}`} className="text-[15px] font-semibold">
        {label}
        {optional ? <span className="font-normal text-muted"> {optionalLabel}</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`f-${field}-error`} className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
