import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BranchesMap } from "./BranchesMap";
import { OutletsMap } from "./OutletsMap";
import { getSiteContent } from "@/lib/cms/get-content";

export async function Branches() {
  const { branches, zones } = await getSiteContent();
  const { outlets } = branches;
  if (branches.items.length === 0 && outlets.length === 0) return null;

  return (
    <section id="branches" className="scroll-mt-4 py-16 sm:py-[88px]">
      <Container>
        <SectionHeading eyebrow={branches.eyebrow} title={branches.title} />
        {branches.items.length > 0 && <BranchesMap items={branches.items} mapHint={branches.mapHint} noPhoneLabel={branches.noPhoneLabel} />}
        {outlets.length > 0 && (
          <div className={branches.items.length > 0 ? "mt-12" : undefined}>
            <OutletsMap title={branches.outletsTitle} outlets={outlets} mapHint={branches.outletsMapHint} zones={zones} zoomText={branches} />
          </div>
        )}
      </Container>
    </section>
  );
}
