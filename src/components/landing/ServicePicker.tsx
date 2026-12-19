"use client";
import { useId, useState, type ComponentType } from "react";
import { LinkButton, buttonClass } from "@/components/ui/Button";
import { CheckIcon, GrassIcon, PestIcon, SprayIcon, SprayerIcon, ToolIcon, TreeIcon, TruckIcon } from "@/components/site/icons";
import type { SiteContent } from "@/lib/cms/schema";

type Props = { content: SiteContent["services"]; servicePrices: SiteContent["booking"]["servicePrices"] };

/** Захиалгын үйлчилгээний id → icon (бодис, бодис/сав, хадах, зүлэг, мод) */
const iconById: Record<string, ComponentType<{ size?: number }>> = {
  spray: SprayIcon,
  self: SprayerIcon,
  mow: ToolIcon,
  lawn: GrassIcon,
  tree: TreeIcon,
  pest: PestIcon,
  haul: TruckIcon,
};
const fallbackIcons = [SprayIcon, SprayerIcon, ToolIcon, GrassIcon, TreeIcon, PestIcon, TruckIcon];

export function ServicePicker({ content, servicePrices }: Props) {
  const name = useId();
  const [selected, setSelected] = useState<number | null>(null);
  const chosen = selected === null ? null : content.items[selected];
  const service = chosen?.bookingService ?? "";
  const href = service ? `/zahialga?service=${service}` : "/zahialga";

  return (
    <div className="flex flex-col gap-5">
      {content.selectHint ? <p className="text-[17px] font-semibold text-muted">{content.selectHint}</p> : null}
      <fieldset>
        <legend className="sr-only">{content.title}</legend>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {content.items.map((card, i) => {
            const Icon = iconById[card.bookingService] ?? fallbackIcons[i % fallbackIcons.length];
            const selectable = card.bookingService !== "";
            const active = selected === i;
            // Үнэ: карт өөрийн `price` → үгүй бол захиалгын үйлчилгээний үнэ
            const price = card.price || servicePrices.find((p) => p.service === card.bookingService)?.text || "";
            return (
              <li key={i}>
                <label
                  className={`relative flex h-full min-h-11 flex-col gap-3.5 rounded-card border-2 bg-white p-7 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-forest ${
                    selectable ? "cursor-pointer hover:border-brand-text" : ""
                  } ${active ? "border-brand-text bg-mint" : "border-line"}`}
                >
                  <input
                    type="radio"
                    name={name}
                    className="sr-only"
                    disabled={!selectable}
                    checked={active}
                    onChange={() => setSelected(i)}
                  />
                  {active ? (
                    <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-brand-text px-3 py-1 text-sm font-bold text-white">
                      <CheckIcon size={16} />
                      {content.selectedLabel}
                    </span>
                  ) : null}
                  <div className="flex size-[52px] items-center justify-center rounded-tile bg-mint text-brand-text">
                    <Icon size={26} />
                  </div>
                  <h3 className="font-display text-[19px] leading-snug font-bold text-forest">{card.title}</h3>
                  <p className="text-base leading-relaxed text-muted">{card.text}</p>
                  {price ? (
                    <div className="mt-auto border-t border-line pt-3.5">
                      {content.priceLabel ? (
                        <p className="text-[13px] font-bold tracking-wide text-brand-text uppercase">{content.priceLabel}</p>
                      ) : null}
                      <p className="mt-1 text-base leading-snug font-bold text-forest">{price}</p>
                    </div>
                  ) : null}
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
      <div aria-live="polite">
        {chosen ? (
          <LinkButton href={href} size="lg">
            {content.bookLabel}
          </LinkButton>
        ) : (
          <span aria-disabled="true" className={buttonClass("primary", "lg", "pointer-events-none")}>
            {content.bookLabel}
          </span>
        )}
      </div>
    </div>
  );
}
