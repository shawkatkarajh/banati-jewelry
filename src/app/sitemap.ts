import type { MetadataRoute } from "next";
import { href, locales } from "@/lib/i18n";
import { getProductSlugs } from "@/lib/products";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

/** Public pages in both languages. /studio and /api are intentionally left out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getProductSlugs();
  const paths = ["", "collection", "about", "contact", ...slugs.map((s) => `collection/${s}`)];
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: absoluteUrl(href(locale, path)),
      changeFrequency: path.startsWith("collection/") ? ("weekly" as const) : ("monthly" as const),
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, absoluteUrl(href(l, path))])) },
    })),
  );
}
