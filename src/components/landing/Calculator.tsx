"use client";
import { useId, useState } from "react";
import { LinkButton } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Container } from "@/components/ui/Container";
import type { SiteContent } from "@/lib/cms/schema";
import { estimateCost } from "@/lib/calculator";
import { formatMnt } from "@/lib/format";

type Props = { content: SiteContent["calculator"]; ctaLabel: string };

const choice =
  "flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-field border-2 px-4 text-[15px] font-bold transition-colors has-[:checked]:border-brand-text has-[:checked]:bg-mint has-[:checked]:text-forest has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-forest border-line bg-white text-muted";

export function Calculator({ content, ctaLabel }: Props) {
  const id = useId();
  const [area, setArea] = useState(String(content.defaultAreaM2));
  const [sprays, setSprays] = useState<1 | 2>(2);
  const [mode, setMode] = useState<"crew" | "self">("crew");
  const [includeTool, setIncludeTool] = useState(false);

  const est = estimateCost(content, { areaM2: Number(area), sprays, mode, includeTool });
  const rows = [
    { label: content.chemicalLabel, value: est.chemicalMnt, show: true },
    { label: content.laborLabel, value: est.laborMnt, show: mode === "crew" },
    { label: content.toolLineLabel, value: est.toolMnt, show: mode === "self" && includeTool },
  ];

  return (
    <section id="calculator" className="scroll-mt-4 py-16 sm:py-[72px]">
      <Container>
        <SectionHeading eyebrow={content.eyebrow} title={content.title} subtitle={content.intro} />
        <div className="grid gap-6 rounded-card border border-line bg-white p-6 sm:p-8 lg:grid-cols-[1.3fr_1fr] lg:gap-10">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor={`${id}-area`} className="font-bold text-forest">
                {content.areaLabel}
              </label>
              <input
                id={`${id}-area`}
                type="number"
                inputMode="numeric"
                min={1}
                step={50}
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="min-h-12 rounded-field border-2 border-line bg-cream px-4 text-lg font-bold text-ink focus:border-brand-text focus:outline-none"
              />
            </div>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 font-bold text-forest">{content.spraysLabel}</legend>
              <div className="flex gap-3">
                {([1, 2] as const).map((n) => (
                  <label key={n} className={choice}>
                    <input type="radio" name={`${id}-sprays`} className="sr-only" checked={sprays === n} onChange={() => setSprays(n)} />
                    {n} {content.sprayUnit}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 font-bold text-forest">{content.whoLabel}</legend>
              <div className="flex flex-col gap-3 sm:flex-row">
                <label className={choice}>
                  <input type="radio" name={`${id}-mode`} className="sr-only" checked={mode === "crew"} onChange={() => setMode("crew")} />
                  {content.crewLabel}
                </label>
                <label className={choice}>
                  <input type="radio" name={`${id}-mode`} className="sr-only" checked={mode === "self"} onChange={() => setMode("self")} />
                  {content.selfLabel}
                </label>
              </div>
            </fieldset>

            {mode === "self" ? (
              <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={includeTool}
                  onChange={(e) => setIncludeTool(e.target.checked)}
                  className="size-5 accent-brand-text"
                />
                {content.toolLabel} (+{formatMnt(content.toolPriceMnt)})
              </label>
            ) : null}
          </div>

          <div className="flex flex-col gap-4 rounded-tile bg-forest p-6 text-cream" aria-live="polite">
            <dl className="flex flex-col gap-3">
              {rows
                .filter((r) => r.show)
                .map((r) => (
                  <div key={r.label} className="flex justify-between gap-4 text-[17px]">
                    <dt className="text-on-forest">{r.label}</dt>
                    <dd className="font-bold whitespace-nowrap">{formatMnt(r.value)}</dd>
                  </div>
                ))}
              {est.discountMnt > 0 ? (
                <div className="flex justify-between gap-4 text-[17px]">
                  <dt className="text-sun">{content.discountLineLabel} {est.discountPercent}%</dt>
                  <dd className="font-bold whitespace-nowrap text-sun">−{formatMnt(est.discountMnt)}</dd>
                </div>
              ) : null}
              <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-white/15 pt-4">
                <dt className="font-bold">{content.totalLabel}</dt>
                <dd className="font-display text-3xl font-extrabold whitespace-nowrap text-sun">{formatMnt(est.totalMnt)}</dd>
              </div>
            </dl>
            {est.discountMnt === 0 && content.discountLabel ? (
              <p className="text-sm leading-relaxed font-semibold text-sun">{content.discountLabel}</p>
            ) : null}
            <p className="text-sm leading-relaxed text-on-forest">{content.note}</p>
            <LinkButton href="/zahialga" variant="sun" size="lg" className="mt-auto font-extrabold">
              {ctaLabel}
            </LinkButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
