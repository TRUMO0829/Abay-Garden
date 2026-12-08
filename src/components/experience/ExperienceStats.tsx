// Эзэмшигч: abay-garden-41. Ажлын тойм (landing/Stats.tsx-ээс хуулж тохируулсан).
import type { SiteContent } from "@/lib/cms/schema";

export function ExperienceStats({ stats }: { stats: SiteContent["stats"] }) {
  const count = stats.items.length + 1; // + нийт дүнгийн карт
  const lgCols = ["", "lg:grid-cols-1", "lg:grid-cols-2", "lg:grid-cols-3", "lg:grid-cols-4", "lg:grid-cols-5"][
    Math.min(count, 5)
  ];

  return (
    <dl className={`grid gap-5 sm:grid-cols-2 ${lgCols}`}>
      <div
        className={`flex flex-col gap-2 rounded-card bg-forest p-7 text-cream ${count % 2 === 1 ? "sm:col-span-2 lg:col-span-1" : ""}`}
      >
        <dt className="text-[15px] font-semibold text-on-forest-muted">{stats.totalLabel}</dt>
        <dd className="font-display text-[30px] leading-tight font-extrabold sm:text-[34px] lg:text-[28px] xl:text-[34px]">
          {stats.totalValue}
        </dd>
      </div>
      {stats.items.map((item, i) => (
        <div key={i} className="flex flex-col gap-2 rounded-card border border-line bg-white p-7">
          <dt className="text-[15px] font-semibold text-muted">{item.label}</dt>
          <dd className="font-display text-[26px] leading-tight font-bold text-forest sm:text-[30px] lg:text-[24px] xl:text-[30px]">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
