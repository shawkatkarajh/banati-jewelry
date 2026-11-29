"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { EASE } from "@/lib/motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { href, type Dictionary, type Locale } from "@/lib/i18n";
import { buildGeneralWhatsAppLink } from "@/lib/whatsapp";
import BrandPill from "./BrandPill";
import LanguageToggle from "./LanguageToggle";
import MobileMenu, { MOBILE_MENU_ID } from "./MobileMenu";
import OpenStatus from "./OpenStatus";
import { useSettings } from "./SettingsProvider";
import { MenuIcon, WhatsAppIcon } from "./icons";

const strip = (p: string) => p.replace(/\/+$/, "") || "/";

export default function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const pathname = usePathname() || "";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { whatsappNumber } = useSettings();

  const links = [
    { href: href(locale), label: dict.nav.home },
    { href: href(locale, "collection"), label: dict.nav.collection },
    { href: href(locale, "about"), label: dict.nav.about },
    { href: href(locale, "contact"), label: dict.nav.contact },
  ];

  const isActive = (link: string) => {
    const current = strip(pathname);
    const target = strip(link);
    return target === strip(href(locale)) ? current === target : current.startsWith(target);
  };

  const closeMenu = useCallback(() => setOpen(false), []);

  // Close on route change (link tapped, language switched, back button)
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /*
   * Scrolled state (after 40px): a blurred cream bar fades in and shrinks (scaleY 0.875,
   * from the top), and the row moves up to stay centred in it. The header itself keeps
   * its height, so nothing below shifts. Only opacity and transform animate.
   */
  return (
    <header className="sticky top-0 z-40">
      <div
        aria-hidden="true"
        className={`absolute inset-0 origin-top border-b border-gold/20 bg-[rgba(250,247,242,0.85)] shadow-[0_8px_24px_-16px_rgba(31,27,26,0.35)] backdrop-blur-[12px] transition-[opacity,transform] duration-300 ease-out motion-reduce:!scale-y-100 ${
          scrolled ? "scale-y-[0.875] opacity-100" : "opacity-0"
        }`}
      />
      <div
        className={`container-page relative flex h-16 items-center justify-between gap-4 transition-transform duration-300 ease-out motion-reduce:!translate-y-0 md:h-20 ${
          scrolled ? "-translate-y-1 md:-translate-y-[5px]" : ""
        }`}
      >
        <Link
          href={href(locale)}
          className={`min-w-0 rounded-full transition-transform duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream motion-reduce:!scale-100 ltr:origin-left rtl:origin-right ${
            scrolled ? "scale-[0.94]" : ""
          }`}
        >
          <BrandPill
            size="sm"
            theme="light"
            title={dict.brand.name}
            subtitle={dict.brand.owner}
            logoAlt={dict.brand.logoAlt}
            hideSubtitleOnNarrow
            priority
          />
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {links.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-1 text-sm transition-colors duration-300 ${
                  active ? "text-charcoal" : "text-charcoal-soft hover:text-charcoal"
                }`}
              >
                {link.label}
                {/* One shared underline that slides to the active link */}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute inset-x-0 -bottom-0.5 h-px bg-gold"
                    transition={{ duration: 0.45, ease: EASE }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          <LanguageToggle locale={locale} label={dict.language.label} />
          {/* Live status, only on wide screens (the header is busy below 1280px) */}
          <OpenStatus locale={locale} variant="chip" className="hidden xl:inline-flex" />
          <a
            href={buildGeneralWhatsAppLink(locale, whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-dark hidden !px-4 !py-2 md:inline-flex"
          >
            <WhatsAppIcon className="h-4 w-4" />
            {dict.common.whatsapp}
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls={MOBILE_MENU_ID}
            aria-haspopup="dialog"
            aria-label={dict.nav.openMenu}
            className="-me-1.5 flex h-11 w-11 items-center justify-center rounded-full text-charcoal transition hover:bg-gold/10 md:hidden"
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      <MobileMenu
        open={open}
        onClose={closeMenu}
        locale={locale}
        dict={dict}
        links={links.map((link) => ({ ...link, active: isActive(link.href) }))}
        triggerRef={menuButtonRef}
      />
    </header>
  );
}
