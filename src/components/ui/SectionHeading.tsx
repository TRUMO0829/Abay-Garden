/** Хэсгийн гарчиг: жижиг томоор бичсэн шошго + Montserrat гарчиг */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  className = "",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div className={`mb-10 ${className}`}>
      <p className="mb-2 text-[15px] font-bold tracking-wider text-brand-text uppercase">{eyebrow}</p>
      <h2 className="font-display text-3xl leading-tight font-bold text-forest sm:text-[40px]">{title}</h2>
      {subtitle ? <p className="mt-3 text-[17px] text-muted">{subtitle}</p> : null}
    </div>
  );
}
