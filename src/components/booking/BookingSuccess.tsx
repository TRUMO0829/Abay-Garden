"use client";
// Эзэмшигч: abay-garden-41. Амжилттай илгээсний дараах дэлгэц.
import { useEffect, useRef } from "react";
import { LinkButton } from "@/components/ui/Button";
import { WeatherNotice } from "./WeatherNotice";
import { formatDate } from "@/lib/format";
import { fillTemplate, type SiteContent } from "@/lib/cms/schema";

export function BookingSuccess({
  title,
  text,
  newBookingLabel,
  backLabel,
  phone,
  phoneDisplay,
  bookingId,
  serviceTitle,
  date,
  slotLabel,
  name,
  secondSpray,
  weatherNotice,
  onReset,
  form,
}: {
  title: string;
  /** `{name}` placeholder-тэй */
  text: string;
  newBookingLabel: string;
  backLabel: string;
  phone: string;
  phoneDisplay: string;
  bookingId: string;
  serviceTitle: string;
  date: string;
  slotLabel: string;
  name: string;
  secondSpray?: { title: string; text: string; cta: string; href: string } | null;
  /** spray/self үед цаг агаарын анхааруулга */
  weatherNotice?: { title: string; text: string } | null;
  onReset: () => void;
  form: SiteContent["bookingForm"];
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <section aria-labelledby="success-title" className="mx-auto max-w-[640px] rounded-card border border-line bg-white p-6 text-center sm:p-10">
      <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-mint text-brand-text">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>
      <h2 id="success-title" ref={headingRef} tabIndex={-1} className="font-display text-2xl font-bold text-forest outline-none sm:text-3xl">
        {title}
      </h2>
      <p className="mt-3 text-[17px] text-muted">
        {fillTemplate(text, { name })}
      </p>

      <dl className="mt-6 grid gap-3 rounded-tile bg-mint-2 p-5 text-left sm:grid-cols-3">
        <Item label={form.summaryService} value={serviceTitle} />
        <Item label={form.summaryDate} value={formatDate(date)} />
        <Item label={form.summarySlot} value={slotLabel} />
      </dl>
      <p className="mt-4 text-sm text-muted">
        {form.bookingNumberLabel} <span className="font-mono font-semibold text-ink">{bookingId.slice(0, 8).toUpperCase()}</span>
      </p>
      <p className="mt-1 text-sm text-muted">
        Асуух зүйл байвал:{" "}
        <a href={`tel:${phone}`} className="font-bold text-forest underline hover:text-brand-text">
          {phoneDisplay}
        </a>
      </p>

      {secondSpray ? (
        <div className="mt-6 rounded-tile border border-sun bg-sun-soft p-5 text-left">
          <h3 className="font-display text-lg font-bold text-forest">{secondSpray.title}</h3>
          <p className="mt-2 text-[15px] text-ink">{secondSpray.text}</p>
          <LinkButton href={secondSpray.href} variant="sun" className="mt-4">
            {secondSpray.cta}
          </LinkButton>
        </div>
      ) : null}

      {weatherNotice ? <WeatherNotice title={weatherNotice.title} text={weatherNotice.text} className="mt-4" /> : null}

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <LinkButton href="/" variant="primary">
          {backLabel.replace(/^←\s*/, "")}
        </LinkButton>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-forest bg-white px-5 text-[15px] font-bold text-forest transition-colors hover:bg-mint"
        >
          {newBookingLabel}
        </button>
      </div>
    </section>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[13px] font-bold tracking-wide text-brand-text uppercase">{label}</dt>
      <dd className="mt-0.5 font-semibold text-ink">{value}</dd>
    </div>
  );
}
