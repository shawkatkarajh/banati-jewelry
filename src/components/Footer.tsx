import Link from "next/link";
import { shop } from "@/config/shop";
import { href, type Dictionary, type Locale } from "@/lib/i18n";
import type { SiteSettings } from "@/lib/settings";
import { buildGeneralWhatsAppLink } from "@/lib/whatsapp";
import BrandPill from "./BrandPill";
import OpenStatus from "./OpenStatus";
import { Stagger, StaggerItem } from "./motion/Stagger";
import { InstagramIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from "./icons";

export default function Footer({ locale, dict, settings }: { locale: Locale; dict: Dictionary; settings: SiteSettings }) {
  const links = [
    { href: href(locale), label: dict.nav.home },
    { href: href(locale, "collection"), label: dict.nav.collection },
    { href: href(locale, "about"), label: dict.nav.about },
    { href: href(locale, "contact"), label: dict.nav.contact },
  ];

  return (
    <footer className="bg-charcoal pb-28 pt-16 text-cream/80 md:pb-12">
      <Stagger className="container-page grid gap-12 md:grid-cols-[1.4fr_1fr_1.2fr_1fr]">
        <StaggerItem>
          <Link
            href={href(locale)}
            className="inline-block max-w-full rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <BrandPill
              size="sm"
              theme="dark"
              logoPx={44}
              title={dict.brand.name}
              subtitle={dict.brand.footerSubtitle}
              logoAlt={dict.brand.logoAlt}
            />
          </Link>
        </StaggerItem>

        <StaggerItem>
          <h2 className="footer-title">{dict.footer.explore}</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-gold">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </StaggerItem>

        <StaggerItem>
          <h2 className="footer-title">{dict.footer.visit}</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a href={settings.mapUrl} target="_blank" rel="noopener noreferrer" className="flex gap-2.5 transition-colors hover:text-gold">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{settings.address[locale]}</span>
              </a>
            </li>
            <li>
              <OpenStatus locale={locale} variant="lineOnDark" />
            </li>
            {settings.phones.map((phone) => (
              <li key={phone.tel}>
                <a href={`tel:${phone.tel}`} className="flex items-center gap-2.5 transition-colors hover:text-gold">
                  <PhoneIcon className="h-4 w-4 shrink-0 text-gold" />
                  <span dir="ltr">{phone.display}</span>
                </a>
              </li>
            ))}
          </ul>
        </StaggerItem>

        <StaggerItem>
          <h2 className="footer-title">{dict.footer.follow}</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a href={settings.instagram.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 transition-colors hover:text-gold">
                <InstagramIcon className="h-4 w-4 text-gold" />
                <span dir="ltr">{settings.instagram.handle}</span>
              </a>
            </li>
            <li>
              <a
                href={buildGeneralWhatsAppLink(locale, settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 transition-colors hover:text-gold"
              >
                <WhatsAppIcon className="h-4 w-4 text-gold" />
                {dict.common.whatsapp}
              </a>
            </li>
          </ul>
        </StaggerItem>
      </Stagger>

      <div className="container-page mt-14 border-t border-cream/10 pt-6 text-xs text-cream/45">
        © {new Date().getFullYear()} {shop.name[locale]}. {dict.footer.rights}
      </div>
    </footer>
  );
}
