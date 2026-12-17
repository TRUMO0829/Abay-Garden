// Эзэмшигч: abay-garden-b5 — inline stroke SVG icon-ууд (emoji ашиглахгүй).
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 24, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function PhoneIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
    </Svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </Svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M18 6 6 18M6 6l12 12" />
    </Svg>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 6L2 7" />
    </Svg>
  );
}

export function MapPinIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
      <circle cx="12" cy="10" r="3" />
    </Svg>
  );
}

export function FacebookIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </Svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  );
}

/** Шарилжны бодис — навч + дусал */
export function SprayIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 22V12" />
      <path d="M12 12C12 7 8 4 3 4c0 5 4 8 9 8z" />
      <path d="M12 14c0-4 3-7 9-7 0 4-3 7-9 7z" />
    </Svg>
  );
}

/** Хадах, зүлэг — өвс */
export function GrassIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M2 21h20" />
      <path d="M6 21c0-5-1-8-3-10" />
      <path d="M10 21c0-6 1-10 4-13" />
      <path d="M14 21c0-4 2-7 5-8" />
      <path d="M18 21c0-2 1-4 3-5" />
    </Svg>
  );
}

/** Мод засах — мод */
export function TreeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 22v-6" />
      <path d="M12 2 6 10h3l-4 6h14l-4-6h3z" />
    </Svg>
  );
}

/** Модны шавжны бодис — мод + дусал */
export function TruckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M1 4h13v11H1z" />
      <path d="M14 8h4l4 4v3h-8z" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </Svg>
  );
}

export function PestIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9 22v-5" />
      <path d="M9 3 4 10h3l-3 5h10l-3-5h3z" />
      <path d="M19 3c-1.5 2-2.5 3.2-2.5 4.5a2.5 2.5 0 0 0 5 0C21.5 6.2 20.5 5 19 3z" />
    </Svg>
  );
}

/** Тоног төхөөрөмж — түлхүүр */
export function ToolIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z" />
    </Svg>
  );
}

export function MessengerIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 2C6.5 2 2 6.1 2 11.2c0 2.9 1.4 5.4 3.7 7.1V22l3.4-1.9c.9.3 1.9.4 2.9.4 5.5 0 10-4.1 10-9.2S17.5 2 12 2z" />
      <path d="m7 13 3-3 3 2 4-3-3 4-3-2z" />
    </Svg>
  );
}

export function StarIcon({ filled, ...props }: IconProps & { filled?: boolean }) {
  return (
    <Svg {...props} fill={filled ? "currentColor" : "none"}>
      <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
    </Svg>
  );
}

export function FileIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M8 13h8M8 17h5" />
    </Svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20 6 9 17l-5-5" />
    </Svg>
  );
}

/** Бодис цацагч (нурууны сав + хошуу) */
export function SprayerIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="5" y="6" width="9" height="15" rx="2" />
      <path d="M8 6V3h3v3M14 10h3l3-3M17 10v8M7 11h5" />
    </Svg>
  );
}
