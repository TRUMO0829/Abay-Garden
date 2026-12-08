// Эзэмшигч: abay-garden-41. Алхам 4 — хэрэглэгчийн мэдээлэл.
import type { ComponentPropsWithoutRef } from "react";
import { StepCard } from "./StepCard";

export interface ContactValues {
  name: string;
  phone: string;
  district: string;
  areaM2: string;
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
}: {
  title: string;
  values: ContactValues;
  errors: Partial<Record<ContactField, string>>;
  onChange: (field: ContactField, value: string) => void;
}) {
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
        <Field label="Нэр" field="name" error={errors.name}>
          <Input {...props("name")} type="text" placeholder="Таны нэр" autoComplete="name" required />
        </Field>
        <Field label="Утас" field="phone" error={errors.phone}>
          <Input {...props("phone")} type="tel" inputMode="tel" placeholder="8800-0000" autoComplete="tel-national" required />
        </Field>
        <Field label="Талбайн хэмжээ (м²)" optional field="areaM2" error={errors.areaM2}>
          <Input {...props("areaM2")} type="number" inputMode="numeric" min={1} step={1} placeholder="700" />
        </Field>
        <Field label="Хаяг (дэлгэрэнгүй)" field="district" error={errors.district} wide>
          <textarea
            {...props("district")}
            rows={3}
            required
            aria-required="true"
            autoComplete="street-address"
            placeholder="Дүүрэг/аймаг, хороо, гудамж, байр, хашааны дугаар"
            className={`${fieldClass} resize-y py-3 ${errors.district ? "border-danger" : "border-field"}`}
          />
        </Field>
        <Field label="Нэмэлт тайлбар" optional field="note" error={errors.note} wide>
          <textarea
            {...props("note")}
            rows={2}
            placeholder="Орц, код, очих заавар, бусад хүсэлт…"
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
  field,
  error,
  optional,
  wide,
  children,
}: {
  label: string;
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
        {optional ? <span className="font-normal text-muted"> (заавал биш)</span> : null}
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
