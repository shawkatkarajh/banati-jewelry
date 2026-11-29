export default function SectionHeading({
  eyebrow,
  title,
  children,
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: string;
  children?: React.ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <Tag className="mt-2 font-heading text-3xl leading-tight text-charcoal sm:text-4xl md:text-[2.75rem]">{title}</Tag>
      <span className="mx-auto mt-5 block h-px w-14 bg-gold" aria-hidden="true" />
      {children && <div className="mt-5 text-charcoal-soft">{children}</div>}
    </div>
  );
}
