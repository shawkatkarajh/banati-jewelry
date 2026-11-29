import { shop } from "@/config/shop";
import { normalizeHours, type DayHours, type WeeklyHours } from "@/lib/hours";
import type { Locale } from "@/lib/i18n";

export type Phone = { display: string; tel: string; whatsapp: boolean };

/** Shop contact details and opening hours (edit them in src/config/shop.ts). */
export type SiteSettings = {
  phones: Phone[];
  whatsappNumber: string;
  instagram: { url: string; handle: string };
  address: Record<Locale, string>;
  coordinates: { lat: number; lng: number };
  mapUrl: string;
  mapEmbedUrl: string;
  hours: WeeklyHours;
};

const { lat, lng } = shop.coordinates;

const settings: SiteSettings = {
  phones: shop.phones.map((p) => ({ ...p })),
  whatsappNumber: shop.whatsappNumber,
  instagram: { url: shop.instagram.url, handle: shop.instagram.handle },
  address: { ar: shop.address.ar, en: shop.address.en },
  coordinates: { lat, lng },
  mapUrl: `https://maps.google.com/?q=${lat},${lng}`,
  mapEmbedUrl: `https://maps.google.com/maps?q=${lat},${lng}&z=17&output=embed`,
  hours: normalizeHours(shop.hours as unknown as DayHours[]),
};

export async function getSiteSettings(): Promise<SiteSettings> {
  return settings;
}
