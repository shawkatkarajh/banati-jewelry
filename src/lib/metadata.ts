import type { Metadata } from "next";
import { shop } from "@/config/shop";
import { getDictionary, href, type Locale } from "@/lib/i18n";
import { getPublicImageSize } from "@/lib/image-size";
import { absoluteUrl } from "@/lib/site";

type Options = {
  /** Page name, shown as "{title} · {site title}" */
  title?: string;
  /** Use this exact title instead (e.g. "{piece} | Banati Jewelry") */
  fullTitle?: string;
  description?: string;
  path?: string;
  image?: string;
  /** Pixel size of `image` when it's a remote URL (local files are measured automatically) */
  imageSize?: { width: number; height: number };
  imageAlt?: string;
};

/**
 * Bilingual SEO + Open Graph tags: what WhatsApp, Instagram and Facebook show for a shared link.
 * All URLs are absolute (built from NEXT_PUBLIC_SITE_URL), so crawlers never have to guess.
 */
export function buildMetadata(locale: Locale, opts: Options = {}): Metadata {
  const dict = getDictionary(locale);
  const siteTitle = dict.meta.title;
  const title = opts.fullTitle ?? (opts.title ? `${opts.title} · ${siteTitle}` : siteTitle);
  const description = opts.description ?? dict.meta.description;
  const path = opts.path ?? "";
  const pageUrl = absoluteUrl(href(locale, path));
  const other: Locale = locale === "ar" ? "en" : "ar";

  // Link previews do not support SVG, so fall back to the shared OG image.
  const useOwnImage = opts.image && !opts.image.toLowerCase().endsWith(".svg");
  const imagePath = useOwnImage ? opts.image! : shop.ogImage;
  const isRemote = /^https?:\/\//.test(imagePath);
  // Local files: read the real size. Remote images: the caller says how big they are.
  const size = isRemote ? (opts.imageSize ?? null) : getPublicImageSize(imagePath);
  const image = {
    url: isRemote ? imagePath : absoluteUrl(imagePath),
    ...(size ?? {}),
    alt: opts.imageAlt ?? title,
  };

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: pageUrl,
      languages: {
        ar: absoluteUrl(href("ar", path)),
        en: absoluteUrl(href("en", path)),
        "x-default": absoluteUrl(href("ar", path)),
      },
    },
    openGraph: {
      type: "website",
      siteName: siteTitle,
      title,
      description,
      url: pageUrl,
      locale: locale === "ar" ? "ar_LB" : "en_US",
      alternateLocale: other === "ar" ? "ar_LB" : "en_US",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}
