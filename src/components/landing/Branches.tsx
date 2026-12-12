import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BranchesMap } from "./BranchesMap";
import { getSiteContent } from "@/lib/cms/get-content";

export async function Branches() {
  const { branches } = await getSiteContent();
  const { outlets } = branches;
  if (branches.items.length === 0 && outlets.length === 0) return null;

  return (
    <section id="branches" className="scroll-mt-4 py-16 sm:py-[88px]">
      <Container>
        <SectionHeading eyebrow={branches.eyebrow} title={branches.title} />
        {branches.items.length > 0 && <BranchesMap items={branches.items} mapHint={branches.mapHint} />}
        {outlets.length > 0 && (
          <div className={branches.items.length > 0 ? "mt-12" : undefined}>
            <h3 className="mb-5 text-xl font-bold text-forest">{branches.outletsTitle}</h3>
            <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {outlets.map((o, i) => (
                <li key={i} className="flex items-center gap-2.5 rounded-[14px] border border-line bg-white px-4 py-3 text-[15px] font-semibold text-forest">
                  <svg
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0 text-brand-text"
                  >
                    <path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                  {o.name}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </section>
  );
}
