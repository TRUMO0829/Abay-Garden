import type { ComponentPropsWithoutRef } from "react";

/** max-width 1240px, хажуугийн padding 32px (утсан дээр 20px) */
export function Container({ className = "", ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={`mx-auto w-full max-w-[1240px] px-5 sm:px-8 ${className}`} {...props} />;
}
