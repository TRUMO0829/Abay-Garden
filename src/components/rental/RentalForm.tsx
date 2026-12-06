"use client";
// Эзэмшигч: abay-garden-41. Түрээсийн хүсэлтийн маягт: төхөөрөмж → өдөр, хоног → мэдээлэл → илгээх.
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import type { CreateRentalResponse } from "@/types";
import { rentalInputSchema, type RentalInput } from "@/lib/validation";
import { fillTemplate, type SiteContent } from "@/lib/cms/schema";
import { formatDate, formatMnt } from "@/lib/format";
import { LinkButton } from "@/components/ui/Button";

type Field = keyof RentalInput;
type Errors = Partial<Record<Field, string>>;

const FIELD_ORDER: Field[] = ["item", "date", "days", "name", "phone", "note"];
const MONGOLIAN = /[а-яөүё]/i;
const FALLBACK: Record<Field, string> = {
  item: "Төхөөрөмж сонгоно уу",
  date: "Өдөр сонгоно уу",
  days: "1–30 хоног оруулна уу",
  name: "Нэрээ 2–80 тэмдэгтээр оруулна уу",
  phone: "8 оронтой утасны дугаар оруулна уу",
  note: "Тайлбар 1000 тэмдэгтээс хэтрэхгүй байна",
};

function toErrors(issues: Record<string, string[] | undefined>): Errors {
  const out: Errors = {};
  for (const f of FIELD_ORDER) {
    const msg = issues[f]?.[0];
    if (msg) out[f] = MONGOLIAN.test(msg) ? msg : FALLBACK[f];
  }
  return out;
}

const fieldClass =
  "rounded-field border bg-white px-3.5 text-base text-ink placeholder:text-muted/70 focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-brand";

export function RentalForm({
  copy,
  items,
  itemsNote,
  phone,
  phoneDisplay,
  todayIso,
}: {
  copy: SiteContent["rental"];
  items: SiteContent["pricing"]["rentals"];
  itemsNote: string;
  phone: string;
  phoneDisplay: string;
  todayIso: string;
}) {
  const [item, setItem] = useState<string | null>(items[0]?.label ?? null);
  const [date, setDate] = useState("");
  const [days, setDays] = useState("1");
  const [name, setName] = useState("");
  const [tel, setTel] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ name: string } | null>(null);
  const submittingRef = useRef(false);

  if (items.length === 0) {
    return (
      <div className="max-w-[640px] rounded-card border border-line bg-white p-6 sm:p-8">
        <p className="text-[17px] text-ink">Түрээсийн төхөөрөмж одоогоор алга байна.</p>
        <p className="mt-2 text-[15px] text-muted">
          Дэлгэрэнгүйг утсаар лавлана уу:{" "}
          <a href={`tel:${phone}`} className="font-bold text-forest underline hover:text-brand-text">
            {phoneDisplay}
          </a>
        </p>
      </div>
    );
  }

  if (done) {
    return (
      <RentalSuccess
        title={copy.successTitle}
        text={fillTemplate(copy.successText, { name: done.name })}
        phone={phone}
        phoneDisplay={phoneDisplay}
        onReset={() => {
          setDone(null);
          setDate("");
          setDays("1");
          setNote("");
        }}
      />
    );
  }

  const selected = items.find((i) => i.label === item) ?? null;
  const daysNum = Number(days);
  const daysOk = Number.isInteger(daysNum) && daysNum >= 1 && daysNum <= 30;
  const total = selected && daysOk ? selected.priceMnt * daysNum : null;

  const clear = (f: Field) => setErrors((p) => (p[f] ? { ...p, [f]: undefined } : p));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submittingRef.current) return;
    setFormError(null);
    const honeypot = new FormData(e.currentTarget).get("website");

    const parsed = rentalInputSchema.safeParse({
      item: item ?? "",
      date,
      days,
      name,
      phone: tel,
      note: note.trim() === "" ? null : note,
    });
    const errs: Errors = parsed.success ? {} : toErrors(z.flattenError(parsed.error).fieldErrors);
    if (!errs.date && date && date < todayIso) errs.date = "Өнөөдрөөс хойших өдөр сонгоно уу";
    if (!parsed.success || Object.keys(errs).length) {
      setErrors(errs);
      const first = FIELD_ORDER.find((f) => errs[f]);
      if (first) document.getElementById(`r-${first}`)?.focus();
      return;
    }
    setErrors({});

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const res = await fetch("/api/rentals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.data, website: typeof honeypot === "string" ? honeypot : "" }),
      });
      const body = (await res.json().catch(() => null)) as CreateRentalResponse | null;
      const code = body && "error" in body ? body.error : null;

      if (res.status === 201 && body && "id" in body) {
        setDone({ name: parsed.data.name });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (res.status === 400 && body && "issues" in body) {
        const e2 = toErrors(body.issues);
        setErrors(e2);
        setFormError("Мэдээллээ шалгаад дахин илгээнэ үү.");
      } else if (code === "unknown_item") {
        setErrors({ item: "Энэ төхөөрөмж одоо түрээслэгдэхгүй байна. Хуудсаа дахин ачаална уу." });
        setFormError("Сонгосон төхөөрөмж олдсонгүй.");
      } else if (res.status === 429 || code === "rate_limited") {
        setFormError("Хэт олон хүсэлт илгээлээ, түр хүлээгээд дахин оролдоно уу.");
      } else {
        setFormError(`Хүсэлт илгээхэд алдаа гарлаа. Дахин оролдох эсвэл ${phoneDisplay} утсаар холбогдоно уу.`);
      }
    } catch {
      setFormError(`Сүлжээний алдаа гарлаа. Интернэтээ шалгаад дахин оролдох эсвэл ${phoneDisplay} утсаар холбогдоно уу.`);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const border = (f: Field) => (errors[f] ? "border-danger" : "border-field");
  const aria = (f: Field) => ({
    id: `r-${f}`,
    "aria-invalid": errors[f] ? true : undefined,
    "aria-describedby": errors[f] ? `r-${f}-error` : undefined,
  });

  return (
    <form noValidate onSubmit={onSubmit} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
      <div aria-hidden="true" className="pointer-events-none absolute -left-[10000px] size-px overflow-hidden">
        <label htmlFor="r-website">Вэбсайт</label>
        <input id="r-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        <Card id="r-step-item" title="1. Төхөөрөмж сонгох" hint={itemsNote} error={errors.item} errorId="r-item-error">
          <div id="r-item" tabIndex={-1} role="group" aria-labelledby="r-step-item" className="grid gap-3 outline-none sm:grid-cols-3">
            {items.map((i) => {
              const on = i.label === item;
              return (
                <button
                  key={i.label}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setItem(i.label);
                    clear("item");
                  }}
                  className={`flex min-h-11 flex-col items-start gap-1 rounded-tile border-2 px-[18px] py-4 text-left text-ink transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                    on ? "border-brand bg-mint" : "border-line bg-white hover:border-brand/50"
                  }`}
                >
                  <strong className="text-base">{i.label}</strong>
                  <span className="text-sm text-muted">{formatMnt(i.priceMnt)} / өдөр</span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card id="r-step-when" title="2. Өдөр, хугацаа">
          <div className="grid gap-4 sm:grid-cols-2">
            <Labeled label="Эхлэх өдөр" htmlFor="r-date" error={errors.date}>
              <input
                {...aria("date")}
                type="date"
                min={todayIso}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  clear("date");
                }}
                className={`${fieldClass} h-12 ${border("date")}`}
              />
            </Labeled>
            <Labeled label="Хоног (1–30)" htmlFor="r-days" error={errors.days}>
              <input
                {...aria("days")}
                type="number"
                inputMode="numeric"
                min={1}
                max={30}
                step={1}
                value={days}
                onChange={(e) => {
                  setDays(e.target.value);
                  clear("days");
                }}
                className={`${fieldClass} h-12 ${border("days")}`}
              />
            </Labeled>
          </div>
        </Card>

        <Card id="r-step-contact" title="3. Таны мэдээлэл">
          <div className="grid gap-4 sm:grid-cols-2">
            <Labeled label="Нэр" htmlFor="r-name" error={errors.name}>
              <input
                {...aria("name")}
                type="text"
                autoComplete="name"
                placeholder="Таны нэр"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clear("name");
                }}
                className={`${fieldClass} h-12 ${border("name")}`}
              />
            </Labeled>
            <Labeled label="Утас" htmlFor="r-phone" error={errors.phone}>
              <input
                {...aria("phone")}
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="8800-0000"
                value={tel}
                onChange={(e) => {
                  setTel(e.target.value);
                  clear("phone");
                }}
                className={`${fieldClass} h-12 ${border("phone")}`}
              />
            </Labeled>
            <Labeled label="Тэмдэглэл" optional htmlFor="r-note" error={errors.note} wide>
              <textarea
                {...aria("note")}
                rows={3}
                placeholder="Хаяг, хүргэлт, нэмэлт хүсэлт…"
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  clear("note");
                }}
                className={`${fieldClass} resize-y py-3 ${border("note")}`}
              />
            </Labeled>
          </div>
        </Card>
      </div>

      <aside aria-labelledby="r-summary" className="flex flex-col gap-[18px] rounded-card bg-forest p-6 text-cream sm:p-7 lg:sticky lg:top-6">
        <h2 id="r-summary" className="font-display text-xl font-bold">
          Хүсэлтийн хураангуй
        </h2>
        <Row label="Төхөөрөмж" value={selected?.label} />
        <Row label="Эхлэх өдөр" value={date ? formatDate(date) : undefined} />
        <Row label="Хугацаа" value={daysOk ? `${daysNum} хоног` : undefined} />
        <div className="flex items-baseline justify-between gap-3 border-t border-forest-2 pt-4">
          <span className="text-[15px] text-on-forest">
            {selected && daysOk ? `${formatMnt(selected.priceMnt)} × ${daysNum}` : "Нийт"}
          </span>
          <span className="font-display text-2xl font-extrabold text-sun" aria-live="polite">
            {total != null ? formatMnt(total) : "—"}
          </span>
        </div>
        {formError ? (
          <div role="alert" className="rounded-tile bg-sun-soft p-4 text-[15px] leading-normal font-semibold text-ink">
            {formError}
          </div>
        ) : null}
        <button
          type="submit"
          disabled={submitting}
          className="flex h-14 items-center justify-center gap-2 rounded-full bg-sun text-[17px] font-extrabold text-ink transition hover:brightness-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sun disabled:opacity-70"
        >
          {submitting ? (
            <>
              <svg className="size-5 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                <path d="M21 12a9 9 0 1 1-6.2-8.56" strokeLinecap="round" />
              </svg>
              Илгээж байна…
            </>
          ) : (
            copy.submitLabel
          )}
        </button>
      </aside>
    </form>
  );
}

function Card({
  id,
  title,
  hint,
  error,
  errorId,
  children,
}: {
  id: string;
  title: string;
  hint?: string;
  error?: string;
  errorId?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="rounded-card border border-line bg-white p-5 sm:p-7">
      <h2 id={id} className="font-display text-xl font-bold text-forest">
        {title}
      </h2>
      {hint ? <p className="mt-1 text-sm text-muted">{hint}</p> : null}
      <div className="mt-[18px]">{children}</div>
      {error ? (
        <p id={errorId} className="mt-3 text-[15px] font-semibold text-danger">
          {error}
        </p>
      ) : null}
    </section>
  );
}

function Labeled({
  label,
  htmlFor,
  error,
  optional,
  wide,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  optional?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <label htmlFor={htmlFor} className="text-[15px] font-semibold">
        {label}
        {optional ? <span className="font-normal text-muted"> (заавал биш)</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[13px] font-bold tracking-wide text-on-forest-muted uppercase">{label}</span>
      <span className="text-[17px] font-semibold">{value ?? "Сонгоогүй"}</span>
    </div>
  );
}

function RentalSuccess({
  title,
  text,
  phone,
  phoneDisplay,
  onReset,
}: {
  title: string;
  text: string;
  phone: string;
  phoneDisplay: string;
  onReset: () => void;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <section aria-labelledby="r-success" className="mx-auto max-w-[640px] rounded-card border border-line bg-white p-6 text-center sm:p-10">
      <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-mint text-brand-text">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>
      <h2 id="r-success" ref={ref} tabIndex={-1} className="font-display text-2xl font-bold text-forest outline-none sm:text-3xl">
        {title}
      </h2>
      <p className="mt-3 text-[17px] text-muted">{text}</p>
      <p className="mt-4 text-sm text-muted">
        Асуух зүйл байвал:{" "}
        <a href={`tel:${phone}`} className="font-bold text-forest underline hover:text-brand-text">
          {phoneDisplay}
        </a>
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <LinkButton href="/" variant="primary">
          Нүүр хуудас руу буцах
        </LinkButton>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-forest bg-white px-5 text-[15px] font-bold text-forest transition-colors hover:bg-mint"
        >
          Шинэ хүсэлт илгээх
        </button>
      </div>
    </section>
  );
}
