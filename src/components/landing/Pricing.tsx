import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getSiteContent } from "@/lib/cms/get-content";
import { formatMnt } from "@/lib/format";

/** `hideHeading` — /une дээр PageHeader гарчгийг харуулдаг тул; subtitle жижиг мөрөөр үлдэнэ */
export async function Pricing({ hideHeading = false }: { hideHeading?: boolean }) {
  const { pricing } = await getSiteContent();
  const hasTable = pricing.items.length > 0;

  return (
    <section id="pricing" className="scroll-mt-4 bg-mint-2">
      <Container className={`grid gap-8 ${hideHeading ? "py-12 sm:py-16" : "py-16 sm:py-[88px]"} ${hasTable ? "lg:grid-cols-[1.6fr_1fr]" : ""}`}>
        <div className="min-w-0">
          {hideHeading ? (
            pricing.subtitle ? <p className="mb-4 text-[17px] font-semibold text-muted">{pricing.subtitle}</p> : null
          ) : (
            <SectionHeading
              eyebrow={pricing.eyebrow}
              title={pricing.title}
              subtitle={pricing.subtitle || undefined}
              className={hasTable ? "mb-7!" : "mb-0!"}
            />
          )}
          {hasTable ? (
            <dl className="overflow-hidden rounded-card border border-line bg-white">
              {pricing.items.map((p, i) => (
                <div
                  key={i}
                  className="flex items-baseline justify-between gap-4 border-b border-line px-5 py-5 text-[17px] last:border-b-0 sm:px-7"
                >
                  <dt>{p.label}</dt>
                  <dd className="font-bold whitespace-nowrap text-forest">{formatMnt(p.priceMnt)}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        <div className={`grid min-w-0 content-start gap-5 ${hasTable ? "" : "md:grid-cols-2"}`}>
          <div className="flex flex-col gap-2.5 rounded-card bg-sun p-7 text-ink">
            <h3 className="font-display text-lg font-bold">{pricing.regionalTitle}</h3>
            {pricing.regionalNote ? <p className="text-base leading-normal">{pricing.regionalNote}</p> : null}
            {pricing.regionalItems.length > 0 ? (
              <ul className="mt-1">
                {pricing.regionalItems.map((r, i) => (
                  <li
                    key={i}
                    className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-t border-ink/15 py-3 text-base first:border-t-0 first:pt-1 last:pb-0"
                  >
                    <span className="min-w-0 flex-1 font-semibold [overflow-wrap:anywhere]">{r.label}</span>
                    {r.priceMnt > 0 ? <span className="font-bold whitespace-nowrap">{formatMnt(r.priceMnt)}</span> : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </Container>
      {pricing.orgItems.length > 0 ? (
        <Container id="org-prices" className="scroll-mt-4 pb-12 sm:pb-16">
          <h2 className="font-display text-2xl font-bold text-forest">{pricing.orgTitle}</h2>
          {pricing.orgSubtitle ? <p className="mt-2 text-[17px] text-muted">{pricing.orgSubtitle}</p> : null}

          <div className="mt-6 hidden overflow-hidden rounded-card border border-line bg-white sm:block">
            <table className="w-full text-left text-[17px]">
              <thead className="bg-forest text-cream">
                <tr>
                  <th scope="col" className="px-5 py-4 font-bold">{pricing.orgColService}</th>
                  <th scope="col" className="px-5 py-4 font-bold">{pricing.orgColUnit}</th>
                  <th scope="col" className="px-5 py-4 text-right font-bold whitespace-nowrap">{pricing.orgColPrice}</th>
                </tr>
              </thead>
              <tbody>
                {pricing.orgItems.map((o, i) => (
                  <tr key={i} className="border-t border-line">
                    <td className="px-5 py-4 font-semibold">{o.label}</td>
                    <td className="px-5 py-4 text-muted">{o.unit}</td>
                    <td className="px-5 py-4 text-right font-bold whitespace-nowrap text-forest">{formatMnt(o.priceMnt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="mt-6 grid gap-3 sm:hidden">
            {pricing.orgItems.map((o, i) => (
              <li key={i} className="rounded-card border border-line bg-white px-5 py-4">
                <p className="text-[17px] font-bold text-forest">{o.label}</p>
                <p className="text-[15px] text-muted">{o.unit}</p>
                <p className="mt-3 text-[18px] font-bold text-forest">{formatMnt(o.priceMnt)}</p>
              </li>
            ))}
          </ul>

          {pricing.orgNotes.length > 0 ? (
            <div className="mt-6">
              <h3 className="font-display text-lg font-bold text-forest">{pricing.orgNotesTitle}</h3>
              <ul className="mt-3 list-disc space-y-2 pl-6 text-base leading-normal marker:text-brand-text">
                {pricing.orgNotes.map((n, i) => (
                  <li key={i}>{n.text}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </Container>
      ) : null}
    </section>
  );
}
