import { format, getDictionary, type Locale } from "@/lib/i18n";
import type { Product } from "@/lib/products";
import { getProductUrl } from "@/lib/site";

// Emojis as Unicode escapes (not pasted characters), so no editor or encoding step can break them.
const WAVE = "\u{1F44B}"; // 👋
const SPARKLES = "\u{2728}"; // ✨
// First Strong Isolate … Pop Directional Isolate: keeps "21K" and the name in the right
// order inside Arabic text instead of jumping to the other side.
const FSI = "⁨";
const PDI = "⁩";

/**
 * https://api.whatsapp.com/send?phone=<number>&text=<message>
 * (api.whatsapp.com directly: the wa.me redirect breaks emoji on WhatsApp Desktop/Web).
 * The message is encoded exactly once, with encodeURIComponent.
 */
export function whatsappLink(number: string, message?: string): string {
  const params = `phone=${encodeURIComponent(number)}`;
  return message
    ? `https://api.whatsapp.com/send?${params}&text=${encodeURIComponent(message)}`
    : `https://api.whatsapp.com/send?${params}`;
}

/** The "Ask about this piece" message text (exported for testing). */
export function buildProductMessage(product: Product, locale: Locale): string {
  const dict = getDictionary(locale);
  const name = product.name[locale];
  const karat = format(dict.product.askKarat, { karat: product.karat });
  const item = locale === "ar" ? `${FSI}${name}${PDI} — ${FSI}${karat}${PDI}` : `${name} — ${karat}`;
  return [
    `${dict.product.askGreeting} ${WAVE}`,
    dict.product.askIntro,
    `${SPARKLES} ${item}`,
    "",
    // The URL alone on the last line, with nothing touching it, so WhatsApp links it and shows a preview
    getProductUrl(product.id, locale),
  ].join("\n");
}

/** "Ask about this piece" link for a product. */
export function buildProductWhatsAppLink(product: Product, locale: Locale, number: string): string {
  return whatsappLink(number, buildProductMessage(product, locale));
}

/** General link (no product) for the header, menu, footer, contact page and floating button. */
export function buildGeneralWhatsAppLink(locale: Locale, number: string): string {
  return whatsappLink(number, getDictionary(locale).whatsapp.defaultMessage);
}
