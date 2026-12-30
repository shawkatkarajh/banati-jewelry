"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { format, getDictionary, type Locale } from "@/lib/i18n";
import type { Product } from "@/lib/products";
import CategoryFilter from "./CategoryFilter";
import ProductCard from "./ProductCard";
import { Stagger, StaggerItem } from "./motion/Stagger";

type CategoryOption = { slug: string; label: string };

export function CollectionView({
  products,
  locale,
  categories,
  active,
}: {
  products: Product[];
  locale: Locale;
  categories: CategoryOption[];
  active: string;
}) {
  const dict = getDictionary(locale);
  const list = active === "all" ? products : products.filter((p) => p.category === active);
  const labels = Object.fromEntries(categories.map((c) => [c.slug, c.label]));
  const filterRef = useRef<HTMLDivElement>(null);

  // On phones the pill row scrolls sideways: keep the selected pill visible.
  useEffect(() => {
    const pill = filterRef.current?.querySelector<HTMLElement>('[aria-current="true"]');
    const row = pill?.closest("nav");
    // Only when the row actually overflows (phones), so desktop never jumps.
    if (!pill || !row || row.scrollWidth <= row.clientWidth) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pill.scrollIntoView({ inline: "center", block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [active]);

  return (
    <>
      <div ref={filterRef}>
        <CategoryFilter active={active} locale={locale} categories={categories} />
      </div>
      <p className="mt-8 text-center text-xs text-charcoal-soft" aria-live="polite">
        {format(dict.collection.count, { n: list.length })}
      </p>
      {list.length === 0 ? (
        <p className="py-20 text-center text-charcoal-soft">{dict.collection.empty}</p>
      ) : (
        // Keyed by category, so switching filters replays the staggered entrance.
        // amount 0: a share of this long list could be taller than a phone screen and never show
        <Stagger key={active} as="ul" amount={0} className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
          {list.map((product) => (
            <StaggerItem as="li" key={product.id}>
              <ProductCard product={product} locale={locale} categoryLabel={labels[product.category] ?? ""} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </>
  );
}

/** Reads ?category= from the URL. */
export default function CollectionBrowser({
  products,
  locale,
  categories,
}: {
  products: Product[];
  locale: Locale;
  categories: CategoryOption[];
}) {
  const param = useSearchParams().get("category");
  const active = param && categories.some((c) => c.slug === param) ? param : "all";
  return <CollectionView products={products} locale={locale} categories={categories} active={active} />;
}
