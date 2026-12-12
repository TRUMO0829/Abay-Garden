// Эзэмшигч: abay-garden-41. Баруун талын (утсан дээр доод) хураангуй самбар.
import Link from "next/link";
import type { SiteContent } from "@/lib/cms/schema";
import type { Service } from "@/types";
import { formatDate, formatMnt } from "@/lib/format";

export function BookingSummary({
  title,
  priceLabel,
  priceNote,
  sprayNote,
  servicePriceText,
  orgNotesTitle,
  orgNotes,
  orgLinkLabel,
  estimate,
  submitLabel,
  service,
  date,
  slotLabel,
  regionLabel,
  region,
  form,
  calcCopy,
  ready,
  submitting,
  formError,
}: {
  title: string;
  priceLabel: string;
  priceNote: string;
  /** Зөвхөн spray үйлчилгээнд харагдана */
  sprayNote: string;
  /** priceMnt null үед «—»-ийн оронд харуулах үнийн текст */
  servicePriceText?: string | null;
  orgNotesTitle: string;
  orgNotes: { text: string }[];
  orgLinkLabel: string;
  /** Талбайгаар тооцсон урьдчилсан үнэ (байхгүй бол жишиг үнэ харуулна) */
  estimate?: { areaM2: number; totalMnt: number } | null;
  submitLabel: string;
  service: Service | null;
  date: string | null;
  slotLabel: string | null;
  regionLabel: string;
  region: string | null;
  form: SiteContent["bookingForm"];
  calcCopy: Pick<SiteContent["calculator"], "estimateLabel">;
  ready: boolean;
  submitting: boolean;
  formError: string | null;
}) {
  const showText = !estimate && service?.priceMnt == null && !!service && !!servicePriceText;
  return (
    <aside
      aria-labelledby="summary-title"
      className="flex flex-col gap-[18px] rounded-card bg-forest p-6 text-cream sm:p-7"
    >
      <h2 id="summary-title" className="font-display text-xl font-bold">
        {title}
      </h2>
      <SummaryRow label={form.summaryService} value={service?.title} empty={form.notSelected} />
      <SummaryRow label={form.summaryDate} value={date ? formatDate(date) : undefined} empty={form.notSelected} />
      <SummaryRow label={form.summarySlot} value={slotLabel ?? undefined} empty={form.notSelected} />
      <SummaryRow label={regionLabel} value={region ?? undefined} empty={form.notSelected} />
      <div className="flex items-baseline justify-between gap-3 border-t border-forest-2 pt-4">
        <span className="text-[15px] text-on-forest">
          {estimate ? `${calcCopy.estimateLabel} (${estimate.areaM2.toLocaleString("en-US")} м²)` : priceLabel}
        </span>
        <span
          className={`text-right font-display font-extrabold text-sun ${showText ? "text-[15px] leading-snug" : "text-2xl"}`}
          aria-live="polite"
        >
          {estimate ? formatMnt(estimate.totalMnt) : showText ? servicePriceText : service ? formatMnt(service.priceMnt) : "—"}
        </span>
      </div>
      <p className="text-sm leading-normal text-on-forest-muted">
        {priceNote}
      </p>
      {service?.id === "spray" ? <p className="-mt-2 text-sm leading-normal text-on-forest-muted">{sprayNote}</p> : null}

      {orgNotes.length > 0 ? (
        <div className="flex flex-col gap-2 border-t border-forest-2 pt-4">
          <h3 className="text-[15px] font-bold">{orgNotesTitle}</h3>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-normal text-on-forest-muted">
            {orgNotes.map((n, i) => (
              <li key={i}>{n.text}</li>
            ))}
          </ul>
          <Link
            href="/une#org-prices"
            className="mt-1 inline-flex min-h-11 items-center text-[15px] font-bold text-sun underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sun"
          >
            {orgLinkLabel}
          </Link>
        </div>
      ) : null}

      {formError ? (
        <div role="alert" className="rounded-tile bg-sun-soft p-4 text-[15px] leading-normal font-semibold text-ink">
          {formError}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={!ready || submitting}
        aria-describedby={!ready ? "submit-hint" : undefined}
        className={`flex h-14 items-center justify-center gap-2 rounded-full text-[17px] font-extrabold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sun ${
          ready ? "bg-sun text-ink hover:brightness-95 disabled:opacity-70" : "cursor-not-allowed bg-forest-2 text-on-forest-muted"
        }`}
      >
        {submitting ? (
          <>
            <svg className="size-5 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
              <path d="M21 12a9 9 0 1 1-6.2-8.56" strokeLinecap="round" />
            </svg>
            {form.sendingLabel}
          </>
        ) : (
          submitLabel
        )}
      </button>
      {!ready ? (
        <p id="submit-hint" className="-mt-2 text-center text-sm text-on-forest-muted">
          {form.selectPrompt}
        </p>
      ) : null}
    </aside>
  );
}

function SummaryRow({ label, value, empty }: { label: string; value?: string; empty: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[13px] font-bold tracking-wide text-on-forest-muted uppercase">{label}</span>
      <span className="text-[17px] font-semibold">{value ?? empty}</span>
    </div>
  );
}
