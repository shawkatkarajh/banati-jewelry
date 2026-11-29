import Link from "next/link";
import { getDictionary, href, type Locale } from "@/lib/i18n";

/** Category pills. Each is a link (?category=...), so filtering works with the back button and is shareable. */
export default function CategoryFilter({
  active,
  locale,
  categories,
}: {
  active: string;
  locale: Locale;
  categories: { slug: string; label: string }[];
}) {
  const dict = getDictionary(locale);
  const base = href(locale, "collection");
  const options = [
    { value: "all", label: dict.collection.all, url: base },
    ...categories.map((c) => ({ value: c.slug, label: c.label, url: `${base}?category=${encodeURIComponent(c.slug)}` })),
  ];

  return (
    <nav aria-label={dict.collection.filterLabel} className="no-scrollbar -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap sm:justify-center">
        {options.map((opt) => {
          const isActive = opt.value === active;
          return (
            <li key={opt.value}>
              <Link
                href={opt.url}
                scroll={false}
                replace
                aria-current={isActive ? "true" : undefined}
                className={`block whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors duration-300 ${
                  isActive
                    ? "border-charcoal bg-charcoal text-cream"
                    : "border-gold/40 bg-white/50 text-charcoal-soft hover:border-gold hover:text-charcoal"
                }`}
              >
                {opt.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
