import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import CollectionBrowser, { CollectionView } from "@/components/CollectionBrowser";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/motion/Reveal";
import { getDictionary, isLocale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/metadata";
import { getCategories, getProducts } from "@/lib/products";

type Props = { params: Promise<{ locale: string }> };

// Refreshes from Sanity at most every 60s (and instantly via /api/revalidate)
export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildMetadata(locale, {
    title: dict.nav.collection,
    description: dict.collection.subtitle,
    path: "collection",
  });
}

export default async function CollectionPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const [products, categoryList] = await Promise.all([getProducts(), getCategories()]);
  const categories = categoryList.map((c) => ({ slug: c.slug, label: c.title[locale] }));

  return (
    <section className="container-page py-12 md:py-20">
      <Reveal>
        <SectionHeading as="h1" eyebrow={dict.collection.eyebrow} title={dict.collection.title}>
          <p>{dict.collection.subtitle}</p>
        </SectionHeading>
      </Reveal>
      <div className="mt-10">
        <Suspense fallback={<CollectionView products={products} locale={locale} categories={categories} active="all" />}>
          <CollectionBrowser products={products} locale={locale} categories={categories} />
        </Suspense>
      </div>
    </section>
  );
}
