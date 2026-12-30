import { href, type Locale } from "@/lib/i18n";

/**
 * Public address of the live site, from NEXT_PUBLIC_SITE_URL (.env locally, or the
 * Netlify environment variables for builds on Netlify). Read at build time.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://charming-frangipane-cd4ffe.netlify.app").replace(/\/+$/, "");

/** Absolute URL of a page path, e.g. absoluteUrl("/og-image.jpg") */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Absolute URL of a product page, e.g. https://charming-frangipane-cd4ffe.netlify.app/ar/collection/gold-ring-stack
 * (no trailing slash, matching the site's canonical URLs, so WhatsApp's crawler gets it without a redirect).
 */
export function getProductUrl(slug: string, locale: Locale): string {
  return absoluteUrl(href(locale, `collection/${slug}`));
}
