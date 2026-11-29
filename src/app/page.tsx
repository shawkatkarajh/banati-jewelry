import type { Metadata } from "next";
import { shop } from "@/config/shop";
import { buildMetadata } from "@/lib/metadata";
import { defaultLocale, LOCALE_STORAGE_KEY } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

// "/" sends visitors to /ar/ (default) or /en/ if they chose English before.
// It keeps full SEO/Open Graph tags so sharing the bare domain still looks good.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...buildMetadata(defaultLocale),
  robots: { index: false, follow: true },
};

const script = `(function(){var l;try{l=localStorage.getItem(${JSON.stringify(LOCALE_STORAGE_KEY)})}catch(e){}location.replace('/'+(l==='en'?'en':'${defaultLocale}')+location.search+location.hash)})();`;

export default function RootRedirect() {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ background: "#FAF7F2", color: "#1F1B1A", fontFamily: "system-ui, sans-serif" }}>
        <script dangerouslySetInnerHTML={{ __html: script }} />
        <noscript>
          <meta httpEquiv="refresh" content={`0; url=/${defaultLocale}`} />
        </noscript>
        <p style={{ textAlign: "center", marginTop: "40vh" }}>
          <a href={`/${defaultLocale}`}>{shop.name.ar}</a> · <a href="/en">{shop.name.en}</a>
        </p>
      </body>
    </html>
  );
}
