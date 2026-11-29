/**
 * All shop information lives here. Edit this file to change the name,
 * phones, address, links, or the main images used across the site.
 */
export const shop = {
  name: { en: "Banati Jewelry", ar: "بناتي للمجوهرات" },
  owner: { en: "Youssef El Halabi", ar: "يوسف الحلبي" },
  tagline: { en: "Timeless gold pieces", ar: "قطع ذهب ما بتنتهي موضتها" },
  address: {
    en: "Ain El-Sikka Square, Bourj Al-Barajneh, Beirut, Lebanon",
    ar: "ساحة عين السكة، برج البراجنة، بيروت، لبنان",
  },

  // Location
  mapUrl: "https://maps.google.com/?q=33.840107,35.506580",
  mapEmbedUrl: "https://maps.google.com/maps?q=33.840107,35.506580&z=17&output=embed",

  // Phones. `tel` is used for tap-to-call links, `display` is what visitors see.
  phones: [
    { display: "+961 71 150 012", tel: "+96171150012", whatsapp: true },
    { display: "+961 70 765 760", tel: "+96170765760", whatsapp: false },
  ],
  // Main WhatsApp number in international format, digits only (used for wa.me links)
  whatsappNumber: "96171150012",

  instagram: {
    url: "https://www.instagram.com/banati.jewelry/",
    handle: "@banati.jewelry",
  },

  coordinates: { lat: 33.840107, lng: 35.50658 },

  // Placeholder opening hours, used until "Shop settings" is filled in the Studio.
  // Up to two periods a day, e.g. [{ open: "10:00", close: "14:00" }, { open: "16:00", close: "20:00" }]
  hours: [
    { day: "mon", closed: false, periods: [{ open: "10:00", close: "20:00" }] },
    { day: "tue", closed: false, periods: [{ open: "10:00", close: "20:00" }] },
    { day: "wed", closed: false, periods: [{ open: "10:00", close: "20:00" }] },
    { day: "thu", closed: false, periods: [{ open: "10:00", close: "20:00" }] },
    { day: "fri", closed: false, periods: [{ open: "10:00", close: "20:00" }] },
    { day: "sat", closed: false, periods: [{ open: "10:00", close: "20:00" }] },
    { day: "sun", closed: true, periods: [] },
  ],

  // The live website address is set in .env (NEXT_PUBLIC_SITE_URL), see src/lib/site.ts

  // Main images (files live in /public)
  logo: "/images/logo.jpg", // square image (600x600); shown with rounded corners
  heroImage: "/images/hero.jpg", // a photo; shown behind the home page title with a dark overlay
  aboutImage: "/images/about.jpg",
  ogImage: "/og-image.jpg", // 1200x630 JPG/PNG shown when the link is shared

  // Fallback categories (used until Sanity is connected). Names are in src/locales/*.json under "categories".
  categories: [
    { slug: "rings", image: "/images/categories/rings.jpg" },
    { slug: "bracelets", image: "/images/categories/bracelets.jpg" },
    { slug: "necklaces", image: "/images/categories/necklaces.jpg" },
    { slug: "initials", image: "/images/categories/initials.svg" },
    { slug: "olive", image: "/images/categories/olive.jpg" },
    { slug: "ounces", image: "/images/categories/ounces.jpg" },
  ],
} as const;
