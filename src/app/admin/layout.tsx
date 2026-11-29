import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, Tajawal } from "next/font/google";
import "../globals.css";
import { getAdminLocale } from "@/lib/admin-i18n";

const tajawal = Tajawal({ subsets: ["arabic", "latin"], weight: ["400", "500", "700"], variable: "--font-tajawal", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });

// The admin area is private: never indexed, never cached
export const metadata: Metadata = {
  title: "Banati Admin",
  robots: { index: false, follow: false, nocache: true },
};
export const viewport: Viewport = { themeColor: "#FAF7F2", width: "device-width", initialScale: 1 };
export const dynamic = "force-dynamic";

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getAdminLocale();
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${tajawal.variable} ${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-cream text-charcoal antialiased">{children}</body>
    </html>
  );
}
