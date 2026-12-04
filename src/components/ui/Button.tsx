import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

type Variant = "primary" | "sun" | "outline-light" | "light";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  // bg-brand дээр цагаан текст 3.7:1 — 4.5:1 хангахгүй тул brand-text (≈5.4:1) ашиглана
  primary: "bg-brand-text text-white hover:bg-forest",
  sun: "bg-sun text-ink hover:brightness-95",
  "outline-light": "border-2 border-brand-light text-cream hover:bg-forest-2",
  light: "bg-cream text-forest hover:bg-white",
};

const sizes: Record<Size, string> = {
  md: "min-h-11 px-5 text-[15px]",
  lg: "min-h-14 px-7 text-[17px]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `inline-flex items-center justify-center gap-2 rounded-full font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${extra}`;
}

type ButtonProps = ComponentPropsWithoutRef<"button"> & { variant?: Variant; size?: Size };

export function Button({ variant, size, className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}

type LinkButtonProps = ComponentPropsWithoutRef<typeof Link> & { variant?: Variant; size?: Size };

export function LinkButton({ variant, size, className = "", ...props }: LinkButtonProps) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
