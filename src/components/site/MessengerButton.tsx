// Эзэмшигч: abay-garden-b5 — хөвөгч Messenger товч (Footer-оос render хийгдэнэ → бүх хуудсанд).
import { MessengerIcon } from "./icons";

export function MessengerButton({ url, label }: { url: string; label: string }) {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="group fixed right-4 bottom-24 z-50 inline-flex size-14 items-center justify-center rounded-full bg-forest text-cream shadow-lg ring-2 ring-cream transition-colors hover:bg-forest-2 sm:right-6 sm:bottom-6"
    >
      <MessengerIcon size={26} />
      <span className="pointer-events-none absolute right-full mr-3 hidden rounded-full bg-ink px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-cream group-hover:block group-focus-visible:block">
        {label}
      </span>
    </a>
  );
}
