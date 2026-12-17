// Эзэмшигч: abay-garden-41. Цаг агаарын анхааруулга (spray/self). Текст хоосон бол юу ч харуулахгүй.
export function WeatherNotice({ title, text, className = "" }: { title: string; text: string; className?: string }) {
  if (!text.trim()) return null;
  return (
    <div role="note" className={`flex gap-3 rounded-tile border border-sun bg-sun-soft p-4 text-left sm:p-5 ${className}`}>
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className="mt-0.5 shrink-0 text-forest"
      >
        <path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9" />
        <path d="M16 14v6M8 14v6M12 16v6" />
      </svg>
      <div>
        {title ? <p className="font-display text-base font-bold text-forest">{title}</p> : null}
        <p className={`text-[15px] text-ink ${title ? "mt-1" : ""}`}>{text}</p>
      </div>
    </div>
  );
}
