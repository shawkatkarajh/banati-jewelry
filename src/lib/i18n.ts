import ar from "@/locales/ar.json";
import en from "@/locales/en.json";

export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ar";
export const LOCALE_STORAGE_KEY = "banati-locale";

export type Dictionary = typeof en;

// Typing `ar` as Dictionary makes TypeScript flag any key missing from ar.json.
const dictionaries: Record<Locale, Dictionary> = { ar, en };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export function getDir(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

/** Replace {placeholders} in a translation string. */
export function format(template: string | undefined, vars: Record<string, string | number>): string {
  // A missing translation should never crash a page: fall back to an empty string
  if (typeof template !== "string") {
    if (process.env.NODE_ENV !== "production") console.warn("[i18n] format() called with a missing translation", vars);
    return "";
  }
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));
}

/** Build a locale-prefixed path without a trailing slash, e.g. href("ar", "collection") -> "/ar/collection" */
export function href(locale: Locale, path = ""): string {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return clean ? `/${locale}/${clean}` : `/${locale}`;
}
