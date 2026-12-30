import type { Metadata, Viewport } from "next";
import { Amiri, Inter, Playfair_Display, Tajawal } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import WhatsAppButton from "@/components/WhatsAppButton";
import MotionProvider from "@/components/motion/MotionProvider";
import RouteProgress from "@/components/motion/RouteProgress";
import Tracker from "@/components/analytics/Tracker";
import { shop } from "@/config/shop";
import { getDictionary, getDir, isLocale, locales } from "@/lib/i18n";
import { buildMetadata } from "@/lib/metadata";
import { absoluteUrl, SITE_URL } from "@/lib/site";
import { toOpeningHoursSpecification } from "@/lib/hours";
import { getSiteSettings } from "@/lib/settings";
import { SettingsProvider } from "@/components/SettingsProvider";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const amiri = Amiri({ subsets: ["arabic", "latin"], weight: ["400", "700"], variable: "--font-amiri", display: "swap" });
const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-tajawal",
  display: "swap",
});

// No `dynamicParams = false` here: on Netlify it made these pages return 404 once the admin refreshed
// them (revalidatePath). Unknown languages are handled by notFound() in the layout below.
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: shop.name[locale],
    authors: [{ name: shop.owner[locale] }],
    icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
    ...buildMetadata(locale),
  };
}

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const settings = await getSiteSettings();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    name: `${shop.name.en} | ${shop.name.ar}`,
    url: absoluteUrl(`/${locale}`),
    image: absoluteUrl(shop.ogImage),
    telephone: settings.phones.map((p) => p.tel),
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address.en,
      addressLocality: "Bourj Al-Barajneh, Beirut",
      addressCountry: "LB",
    },
    geo: { "@type": "GeoCoordinates", latitude: settings.coordinates.lat, longitude: settings.coordinates.lng },
    openingHoursSpecification: toOpeningHoursSpecification(settings.hours),
    sameAs: [settings.instagram.url],
  };

  return (
    <html
      lang={locale}
      dir={getDir(locale)}
      className={`${playfair.variable} ${inter.variable} ${amiri.variable} ${tajawal.variable}`}
    >
      <body className="flex min-h-screen flex-col">
        {/* If JavaScript is off, show everything that would otherwise wait to animate in */}
        <noscript>
          <style>{`[data-motion],[data-fade-img]{opacity:1!important;transform:none!important;clip-path:none!important}`}</style>
        </noscript>
        <RouteProgress />
        <Tracker />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-charcoal focus:px-4 focus:py-2 focus:text-cream"
        >
          {dict.nav.home}
        </a>
        <SettingsProvider value={settings}>
          <MotionProvider>
            <Header locale={locale} dict={dict} />
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer locale={locale} dict={dict} settings={settings} />
          </MotionProvider>
        </SettingsProvider>
        <WhatsAppButton label={dict.whatsapp.floating} locale={locale} number={settings.whatsappNumber} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
