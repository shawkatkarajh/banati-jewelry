import Link from "next/link";
import { href, type Locale } from "@/lib/i18n";
import { ArrowIcon } from "./icons";
import FadeImage from "./motion/FadeImage";

export default function CategoryCard({
  slug,
  image,
  label,
  locale,
}: {
  slug: string;
  image: string;
  label: string;
  locale: Locale;
}) {
  return (
    <Link
      href={`${href(locale, "collection")}?category=${slug}`}
      className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-[#F3ECE4] shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
    >
      <FadeImage
        src={image}
        alt=""
        fill
        sizes="(min-width: 1024px) 25vw, (min-width: 768px) 30vw, 50vw"
        className="object-cover group-hover:scale-[1.04] motion-reduce:!scale-100"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/15 via-35% to-transparent to-60%" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 sm:p-5">
        <h3 className="font-heading text-lg leading-tight text-cream sm:text-2xl">{label}</h3>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream/90 text-charcoal transition-transform duration-500 ease-out group-hover:translate-x-0.5 motion-reduce:transform-none rtl:group-hover:-translate-x-0.5">
          <ArrowIcon className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
