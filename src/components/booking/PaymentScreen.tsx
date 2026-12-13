"use client";
// Онлайн төлбөрийн дэлгэц: QR/апп холбоос, цаг хадгалах тоолуур, 4 сек тутам төлөв асуух.
import { useEffect, useRef, useState } from "react";
import type { PaymentSession, PaymentStatusResponse } from "@/types";
import type { SiteContent } from "@/lib/cms/schema";
import { fillTemplate } from "@/lib/cms/schema";
import { formatMnt } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";

const POLL_MS = 4000;

export function PaymentScreen({
  copy,
  bookingId,
  customerPhone,
  session,
  onPaid,
  onRetry,
}: {
  copy: SiteContent["payment"];
  bookingId: string;
  /** Төлөв асуух баталгаажуулалт (захиалагчийн утас) */
  customerPhone: string;
  session: PaymentSession;
  onPaid: () => void;
  /** Амжилтгүй/хугацаа дууссан үед цагаа дахин сонгох */
  onRetry: () => void;
}) {
  const [end, setEnd] = useState<"failed" | "expired" | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);

  // Тоолуур
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Төлөв асуух — таб нуугдсан үед зогсоно.
  useEffect(() => {
    if (end) return;
    let stopped = false;
    let inflight = false;
    async function poll() {
      if (stopped || inflight || document.hidden) return;
      inflight = true;
      try {
        // Утсыг URL-д биш биед явуулна (серверийн логт үлдэхгүй).
        const res = await fetch(`/api/payments/${encodeURIComponent(bookingId)}`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ phone: customerPhone }),
          cache: "no-store",
        });
        const data = (await res.json().catch(() => null)) as PaymentStatusResponse | null;
        if (stopped || !data || "error" in data) return;
        if (data.status === "paid") onPaid();
        else if (data.status === "failed" || data.status === "expired") setEnd(data.status);
      } catch {
        /* сүлжээний алдааг дараагийн удаа дахин оролдоно */
      } finally {
        inflight = false;
      }
    }
    const t = setInterval(poll, POLL_MS);
    const onVisible = () => !document.hidden && void poll();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearInterval(t);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [bookingId, customerPhone, end, onPaid]);

  const msLeft = Math.max(0, new Date(session.holdUntil).getTime() - now);
  const minutes = Math.ceil(msLeft / 60000);
  const mm = String(Math.floor(msLeft / 60000)).padStart(2, "0");
  const ss = String(Math.floor((msLeft % 60000) / 1000)).padStart(2, "0");
  const appHref = session.deeplink ?? session.redirectUrl;

  return (
    <section aria-labelledby="pay-title" className="mx-auto max-w-[560px] rounded-card border border-line bg-white p-6 text-center sm:p-10">
      <h2 id="pay-title" ref={headingRef} tabIndex={-1} className="font-display text-2xl font-bold text-forest outline-none sm:text-3xl">
        {copy.title}
      </h2>

      <p className="mt-4 text-[15px] text-muted">{copy.amountLabel}</p>
      <p className="font-display text-3xl font-extrabold text-forest">{formatMnt(session.amountMnt)}</p>

      {end ? (
        <>
          <p role="alert" className="mt-6 rounded-tile bg-sun-soft p-4 text-[15px] font-semibold text-ink">
            {end === "failed" ? copy.failedText : copy.expiredText}
          </p>
          <button type="button" onClick={onRetry} className={`${buttonClass("primary", "lg")} mt-6`}>
            {copy.retryLabel}
          </button>
        </>
      ) : (
        <div className="mt-6 flex flex-col gap-5">
          {/* Утсан дээр апп нээх товч нь QR-аас өмнө */}
          {appHref ? (
            <a
              href={appHref}
              className={`${buttonClass("primary", "lg")} order-first w-full sm:order-last sm:w-auto sm:self-center`}
            >
              {copy.openAppLabel}
            </a>
          ) : null}
          <div className="flex flex-col items-center gap-3">
            {session.qrImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={session.qrImage} alt="" width={224} height={224} className="size-56 rounded-tile border border-line bg-white p-2" />
            ) : session.qrText ? (
              <code className="max-w-full rounded-tile bg-mint-2 p-3 text-xs break-all text-ink select-all">{session.qrText}</code>
            ) : null}
            <p className="text-[15px] text-muted">{copy.qrHint}</p>
          </div>
          <p className="text-[15px] font-semibold text-forest" aria-live="polite">
            {copy.waitingText}
          </p>
          <p className="text-sm text-muted">
            {fillTemplate(copy.holdText, { minutes: String(minutes) })}{" "}
            <span className="font-mono font-semibold text-ink">
              {mm}:{ss}
            </span>
          </p>
        </div>
      )}
    </section>
  );
}
