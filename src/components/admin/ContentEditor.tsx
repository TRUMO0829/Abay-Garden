"use client";
// Эзэмшигч: abay-garden-67. `sectionDefs`-ийн талбаруудаас маягтыг автоматаар үүсгэнэ.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition, type FormEvent } from "react";
import { resetSection, saveSection } from "@/app/admin/content-actions";
import { Button } from "@/components/ui/Button";
import type { ListField, ScalarField, SectionDef } from "@/lib/cms/fields";

type Item = Record<string, string> & { _id: string };
type Values = Record<string, string | Item[]>;
type Errors = Record<string, string>;

const fieldClass =
  "mt-1.5 block w-full rounded-field border bg-white px-3 text-[16px] text-ink outline-none focus:ring-2 focus:ring-brand/30";
const okBorder = "border-line focus:border-brand-text";
const errBorder = "border-ink focus:border-ink";

let idSeq = 0;
const newId = () => `i${++idSeq}`;

function toValues(def: SectionDef, data: Record<string, unknown>): Values {
  const v: Values = {};
  for (const f of def.fields) {
    const raw = data?.[f.name];
    if (f.kind === "list") {
      const arr = Array.isArray(raw) ? raw : [];
      v[f.name] = arr.map((it) => {
        const item: Item = { _id: newId() };
        for (const sf of f.itemFields) {
          const x = (it as Record<string, unknown>)?.[sf.name];
          item[sf.name] = x == null ? "" : String(x);
        }
        return item;
      });
    } else {
      v[f.name] = raw == null ? "" : String(raw);
    }
  }
  return v;
}

/** Маягтын утгыг DB-д хадгалах хэлбэрт хөрвүүлнэ; тоон талбарын алдааг буцаана. */
function toData(def: SectionDef, values: Values): { data: Record<string, unknown>; errors: Errors } {
  const data: Record<string, unknown> = {};
  const errors: Errors = {};
  const conv = (f: ScalarField, raw: string, path: string) => {
    if (f.kind !== "number") return raw;
    const s = raw.replace(/[\s,]/g, "");
    if (!/^\d+$/.test(s)) {
      errors[path] = "Зөвхөн бүхэл тоо оруулна уу";
      return raw;
    }
    return Number(s);
  };
  for (const f of def.fields) {
    const v = values[f.name];
    if (f.kind === "list") {
      data[f.name] = (v as Item[]).map((item, i) => {
        const out: Record<string, unknown> = {};
        for (const sf of f.itemFields) out[sf.name] = conv(sf, item[sf.name] ?? "", `${f.name}.${i}.${sf.name}`);
        return out;
      });
    } else {
      data[f.name] = conv(f, v as string, f.name);
    }
  }
  return { data, errors };
}

/** zod-ийн англи мессежийг монгол болгоно (схемийн монгол мессеж хэвээр үлдэнэ). */
function mnMessage(message: string): string {
  if (/[а-яөүё]/i.test(message)) return message;
  if (/too_big|too big|<=|at most/i.test(message)) return "Хэт урт эсвэл хэт их байна";
  if (/too_small|too small|>=|at least/i.test(message)) return "Хэт богино эсвэл хэт бага байна";
  return "Утга буруу байна";
}

const inputType: Record<ScalarField["kind"], string> = {
  text: "text",
  textarea: "text",
  number: "text",
  phone: "tel",
  url: "url",
  email: "email",
};

function ScalarInput({
  field,
  id,
  value,
  error,
  onChange,
}: {
  field: ScalarField;
  id: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  const common = {
    id,
    value,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error || field.hint ? `${id}-desc` : undefined,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
    className: `${fieldClass} ${error ? errBorder : okBorder}`,
  };
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {field.label}
      </label>
      {field.kind === "textarea" ? (
        <textarea {...common} rows={Math.min(8, Math.max(3, Math.ceil(value.length / 70)))} className={`${common.className} py-2.5`} />
      ) : (
        <input
          {...common}
          type={inputType[field.kind]}
          inputMode={field.kind === "number" || field.kind === "phone" ? "numeric" : undefined}
          className={`${common.className} min-h-11`}
        />
      )}
      {(error || field.hint) && (
        <p id={`${id}-desc`} className={`mt-1 text-xs ${error ? "font-bold text-ink" : "text-muted"}`}>
          {error ? `⚠ ${error}` : field.hint}
        </p>
      )}
    </div>
  );
}

function ListEditor({
  field,
  items,
  errors,
  onChange,
}: {
  field: ListField;
  items: Item[];
  errors: Errors;
  onChange: (items: Item[]) => void;
}) {
  const canAdd = field.max == null || items.length < field.max;
  const canRemove = items.length > (field.min ?? 0);
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  const listError = errors[field.name];

  return (
    <fieldset className="rounded-tile border border-line bg-mint-2 p-4">
      <legend className="px-1 text-sm font-bold text-forest">
        {field.label}{" "}
        <span className="font-semibold text-muted">
          ({items.length}
          {field.max ? ` / ${field.max}` : ""})
        </span>
      </legend>
      {listError && <p className="mb-2 text-xs font-bold text-ink">⚠ {mnMessage(listError)}</p>}
      <ol className="grid gap-3">
        {items.map((item, i) => (
          <li key={item._id} className="rounded-field border border-line bg-white p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-muted">
                {field.itemLabel} {i + 1}
              </span>
              <div className="flex gap-1">
                <IconButton label="Дээш зөөх" disabled={i === 0} onClick={() => move(i, -1)}>
                  <path d="m18 15-6-6-6 6" />
                </IconButton>
                <IconButton label="Доош зөөх" disabled={i === items.length - 1} onClick={() => move(i, 1)}>
                  <path d="m6 9 6 6 6-6" />
                </IconButton>
                <IconButton
                  label="Устгах"
                  disabled={!canRemove}
                  onClick={() => onChange(items.filter((_, j) => j !== i))}
                >
                  <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                </IconButton>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {field.itemFields.map((sf) => {
                const path = `${field.name}.${i}.${sf.name}`;
                return (
                  <div key={sf.name} className={sf.kind === "textarea" ? "sm:col-span-2" : undefined}>
                    <ScalarInput
                      field={sf}
                      id={`f-${item._id}-${sf.name}`}
                      value={item[sf.name] ?? ""}
                      error={errors[path] && mnMessage(errors[path])}
                      onChange={(v) => onChange(items.map((it, j) => (j === i ? { ...it, [sf.name]: v } : it)))}
                    />
                  </div>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
      <button
        type="button"
        disabled={!canAdd}
        onClick={() => {
          const item: Item = { _id: newId() };
          for (const sf of field.itemFields) item[sf.name] = "";
          onChange([...items, item]);
        }}
        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-brand-text bg-white px-4 text-sm font-bold text-brand-text hover:bg-mint disabled:cursor-not-allowed disabled:opacity-50"
      >
        + {field.itemLabel} нэмэх
      </button>
    </fieldset>
  );
}

function IconButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-11 items-center justify-center rounded-full border border-line text-ink hover:bg-mint-2 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  );
}

const serverErrors: Record<string, string> = {
  not_configured: "Supabase service role түлхүүр тохируулаагүй тул хадгалах боломжгүй.",
  unknown_section: "Ийм хэсэг алга.",
  server: "Хадгалж чадсангүй. Дахин оролдоно уу.",
  validation: "⚠ тэмдэглэгээтэй талбаруудыг засна уу.",
};

export function ContentEditor({ def, initial }: { def: SectionDef; initial: Record<string, unknown> }) {
  const [values, setValues] = useState<Values>(() => toValues(def, initial));
  const [baseline, setBaseline] = useState(() => JSON.stringify(toData(def, toValues(def, initial)).data));
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const statusRef = useRef<HTMLDivElement>(null);

  const dirty = useMemo(() => JSON.stringify(toData(def, values).data) !== baseline, [def, values, baseline]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const show = (kind: "ok" | "error", text: string) => {
    setStatus({ kind, text });
    requestAnimationFrame(() => statusRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const { data, errors: localErrors } = toData(def, values);
    if (Object.keys(localErrors).length) {
      setErrors(localErrors);
      show("error", serverErrors.validation);
      return;
    }
    startTransition(async () => {
      const res = await saveSection(def.key, data);
      if (res.ok) {
        setErrors({});
        setBaseline(JSON.stringify(data));
        show("ok", "Хадгалагдлаа. Сайт дээр шинэчлэгдсэн.");
      } else if (res.error === "validation") {
        setErrors(Object.fromEntries(res.issues.map((i) => [i.path, i.message])));
        show("error", serverErrors.validation);
      } else {
        show("error", serverErrors[res.error] ?? serverErrors.server);
      }
    });
  }

  function onReset() {
    if (!window.confirm(`"${def.title}" хэсгийн бүх засварыг устгаж, анхдагч текст рүү буцаах уу?`)) return;
    startTransition(async () => {
      const res = await resetSection(def.key);
      if (res.ok) {
        const v = toValues(def, res.data as Record<string, unknown>);
        setValues(v);
        setBaseline(JSON.stringify(toData(def, v).data));
        setErrors({});
        show("ok", "Анхдагч текст рүү буцаалаа.");
      } else {
        show("error", serverErrors[res.error] ?? serverErrors.server);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 grid gap-5 pb-28">
      <div className="grid gap-5 rounded-card border border-line bg-white p-5 sm:p-7">
        {def.fields.map((f) =>
          f.kind === "list" ? (
            <ListEditor
              key={f.name}
              field={f}
              items={values[f.name] as Item[]}
              errors={errors}
              onChange={(items) => setValues((v) => ({ ...v, [f.name]: items }))}
            />
          ) : (
            <ScalarInput
              key={f.name}
              field={f}
              id={`f-${f.name}`}
              value={values[f.name] as string}
              error={errors[f.name] && mnMessage(errors[f.name])}
              onChange={(val) => setValues((v) => ({ ...v, [f.name]: val }))}
            />
          ),
        )}
      </div>

      <div ref={statusRef} aria-live="polite">
        {status && (
          <p
            className={`rounded-tile px-4 py-3 text-sm font-semibold ${
              status.kind === "ok" ? "bg-mint text-brand-text" : "bg-sun-soft text-ink"
            }`}
          >
            {status.text}{" "}
            {status.kind === "ok" && (
              <Link href={def.previewHref} target="_blank" className="underline">
                Сайт дээр харах ↗
              </Link>
            )}
          </p>
        )}
      </div>

      {/* Доод талд наалддаг үйлдлийн мөр */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white/95 py-3 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-3 px-5 sm:px-8">
          <p className="text-sm text-muted">{dirty ? "Хадгалаагүй өөрчлөлт байна" : "Өөрчлөлт алга"}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onReset}
              disabled={pending}
              className="min-h-11 rounded-full border border-line px-4 text-sm font-bold text-muted hover:bg-disabled disabled:opacity-60"
            >
              Анхдагч руу буцаах
            </button>
            <Link
              href={def.previewHref}
              target="_blank"
              className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-bold text-brand-text hover:bg-mint-2"
            >
              Сайт дээр харах ↗
            </Link>
            <Button type="submit" disabled={pending || !dirty}>
              {pending ? "Хадгалж байна…" : "Хадгалах"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
