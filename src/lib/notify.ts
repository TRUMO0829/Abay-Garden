import "server-only";
import { getSiteUrl } from "@/lib/site-url";

/**
 * Шинэ захиалга / түрээсийн хүсэлтийн мэдэгдэл операторт.
 * Env тохируулсан сувгаар явна (аль нь ч байхгүй бол юу ч хийхгүй):
 *  - Telegram: TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
 *  - Имэйл (Resend): RESEND_API_KEY + NOTIFY_EMAIL_TO (+ NOTIFY_EMAIL_FROM, анхдагч onboarding@resend.dev)
 * Хэзээ ч throw хийхгүй — захиалгын хариуг саатуулахгүйн тулд `after(() => notifyX(...))` (next/server)-ээр дуудна.
 * Эзэмшигч: abay-garden-website-architecture.
 */

export interface BookingNotice {
  id: string;
  serviceTitle: string;
  date: string;
  slotLabel: string;
  name: string;
  phone: string;
  /** Дэлгэрэнгүй хаяг */
  district: string;
  areaM2?: number | null;
  note?: string | null;
}

export interface RentalNotice {
  id: string;
  item: string;
  date: string;
  days: number;
  name: string;
  phone: string;
  note?: string | null;
}

const siteUrl = () => {
  const u = getSiteUrl();
  return u.includes("localhost") ? "" : u;
};

export function isNotifyConfigured(): boolean {
  return Boolean(
    (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) ||
      (process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL_TO),
  );
}

async function send(subject: string, lines: string[]): Promise<void> {
  const body = [subject, "", ...lines].join("\n");
  const jobs: Promise<unknown>[] = [];
  const { TELEGRAM_BOT_TOKEN: tg, TELEGRAM_CHAT_ID: chat, RESEND_API_KEY: rk, NOTIFY_EMAIL_TO: to } = process.env;
  if (tg && chat) {
    jobs.push(
      fetch(`https://api.telegram.org/bot${tg}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: chat, text: body, disable_web_page_preview: true }),
        signal: AbortSignal.timeout(8000),
      }).then((r) => {
        if (!r.ok) throw new Error(`telegram ${r.status}`);
      }),
    );
  }
  if (rk && to) {
    jobs.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${rk}` },
        body: JSON.stringify({
          from: process.env.NOTIFY_EMAIL_FROM ?? "Abay Garden <onboarding@resend.dev>",
          to: to.split(",").map((s) => s.trim()),
          subject,
          text: body,
        }),
        signal: AbortSignal.timeout(8000),
      }).then((r) => {
        if (!r.ok) throw new Error(`resend ${r.status}`);
      }),
    );
  }
  const results = await Promise.allSettled(jobs);
  for (const r of results) if (r.status === "rejected") console.error("[notify]", String(r.reason));
}

export async function notifyNewBooking(b: BookingNotice): Promise<void> {
  try {
    await send(`🌿 Шинэ захиалга: ${b.serviceTitle}`, [
      `Өдөр: ${b.date}, ${b.slotLabel}`,
      `Нэр: ${b.name}`,
      `Утас: ${b.phone}`,
      `Хаяг: ${b.district}`,
      ...(b.areaM2 ? [`Талбай: ${b.areaM2} м²`] : []),
      ...(b.note ? [`Тэмдэглэл: ${b.note}`] : []),
      ...(siteUrl() ? ["", `${siteUrl()}/admin`] : []),
    ]);
  } catch (e) {
    console.error("[notify]", e);
  }
}

export async function notifyRentalRequest(r: RentalNotice): Promise<void> {
  try {
    await send(`🛠 Түрээсийн хүсэлт: ${r.item}`, [
      `Өдөр: ${r.date}, ${r.days} хоног`,
      `Нэр: ${r.name}`,
      `Утас: ${r.phone}`,
      ...(r.note ? [`Тэмдэглэл: ${r.note}`] : []),
      ...(siteUrl() ? ["", `${siteUrl()}/admin/rentals`] : []),
    ]);
  } catch (e) {
    console.error("[notify]", e);
  }
}
