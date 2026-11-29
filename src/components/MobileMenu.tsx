"use client";

import { AnimatePresence, motion, useIsPresent, type Variants } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useSettings } from "./SettingsProvider";
import { href, type Dictionary, type Locale } from "@/lib/i18n";
import { EASE } from "@/lib/motion";
import { buildGeneralWhatsAppLink } from "@/lib/whatsapp";
import BrandPill from "./BrandPill";
import LanguageToggle from "./LanguageToggle";
import { CloseIcon, InstagramIcon, PhoneIcon, WhatsAppIcon } from "./icons";

export const MOBILE_MENU_ID = "mobile-menu";

/**
 * The full-screen panel. useIsPresent turns false the moment the exit animation starts,
 * so a closing (fading) panel immediately stops catching taps meant for the page.
 */
function Panel({
  children,
  panelRef,
  label,
}: {
  children: ReactNode;
  panelRef: RefObject<HTMLDivElement | null>;
  label: string;
}) {
  const isPresent = useIsPresent();
  return (
    <motion.div
      id={MOBILE_MENU_ID}
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      initial="hidden"
      animate="show"
      exit="hidden"
      variants={{
        hidden: { opacity: 0, transition: { duration: 0.3, ease: EASE, when: "afterChildren" } },
        show: { opacity: 1, transition: { duration: 0.3, ease: EASE } },
      }}
      style={{ pointerEvents: isPresent ? "auto" : "none" }}
      className="fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-cream md:hidden"
    >
      {children}
    </motion.div>
  );
}

type Props = {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  dict: Dictionary;
  links: { href: string; label: string; active: boolean }[];
  /** The hamburger button; focus returns here when the menu closes. */
  triggerRef: RefObject<HTMLButtonElement | null>;
};

/**
 * Full-screen mobile menu.
 * Rendered into <body> through a portal: the sticky header uses backdrop-blur, and an
 * ancestor with backdrop-filter turns `position: fixed` into "fixed to that ancestor"
 * (iOS Safari), which is what made the old menu collapse and overlap the page.
 */
export default function MobileMenu({ open, onClose, locale, dict, links, triggerRef }: Props) {
  const settings = useSettings();
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => setMounted(true), []);

  // The menu only exists below md (768px). If the screen grows past that while it is open
  // (rotating a tablet, resizing a window), close it so the page doesn't stay scroll-locked.
  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia("(min-width: 768px)");
    if (mq.matches) {
      onClose();
      return;
    }
    const onChange = (e: MediaQueryListEvent) => e.matches && onClose();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [open, onClose]);

  // Scroll lock, Escape to close, focus management, and a flag that hides the floating WhatsApp button.
  useEffect(() => {
    const root = document.documentElement;
    if (!open) {
      if (wasOpen.current) triggerRef.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;

    root.dataset.menuOpen = "true";
    root.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    // Wait until the panel is visible (and focusable) before moving focus.
    // (setTimeout rather than requestAnimationFrame, which some browsers pause for background tabs.)
    const focusTimer = window.setTimeout(() => firstLinkRef.current?.focus({ preventScroll: true }), 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      // Trap focus inside the panel
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      delete root.dataset.menuOpen;
      root.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [open, onClose, triggerRef]);

  if (!mounted) return null;

  // Links slide in from the side they are aligned to: from the left in English, from the right in Arabic
  const fromX = locale === "ar" ? 24 : -24;
  const listVariants: Variants = {
    hidden: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
    show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } },
  };
  const linkVariants: Variants = {
    hidden: { opacity: 0, x: fromX, transition: { duration: 0.25, ease: EASE } },
    show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE } },
  };
  const footerVariants: Variants = {
    hidden: { opacity: 0, y: 12, transition: { duration: 0.2 } },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE, delay: 0.3 } },
  };

  return createPortal(
    <AnimatePresence>
      {open && (
    <Panel key="mobile-menu" panelRef={panelRef} label={dict.nav.openMenu}>
      {/* Header row, same layout as the page header */}
      <div className="border-b border-gold/20">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link href={href(locale)} onClick={onClose} className="min-w-0 rounded-full">
            <BrandPill
              size="sm"
              theme="light"
              title={dict.brand.name}
              subtitle={dict.brand.owner}
              logoAlt={dict.brand.logoAlt}
              hideSubtitleOnNarrow
            />
          </Link>
          <div className="flex items-center gap-2">
            <LanguageToggle locale={locale} label={dict.language.label} />
            <button
              type="button"
              onClick={onClose}
              aria-label={dict.nav.closeMenu}
              className="-me-1.5 flex h-11 w-11 items-center justify-center rounded-full text-charcoal transition hover:bg-gold/10"
            >
              <CloseIcon />
            </button>
          </div>
        </div>
      </div>

      {/* Links */}
      <nav aria-label={dict.nav.openMenu} className="container-page flex flex-1 flex-col pb-8 pt-4">
        <motion.ul className="flex flex-col" variants={listVariants}>
          {links.map((link, i) => (
            <motion.li key={link.href} variants={linkVariants}>
              <Link
                ref={i === 0 ? firstLinkRef : undefined}
                href={link.href}
                onClick={onClose}
                aria-current={link.active ? "page" : undefined}
                className={`flex min-h-[64px] items-center justify-between gap-3 border-b border-gold/20 py-3 font-heading text-[2rem] leading-tight outline-none focus-visible:text-gold-dark ${
                  link.active ? "text-gold-dark" : "text-charcoal"
                }`}
              >
                <span>{link.label}</span>
                {link.active && <span className="h-2 w-2 shrink-0 rounded-full bg-gold" aria-hidden="true" />}
              </Link>
            </motion.li>
          ))}
        </motion.ul>

        {/* Contact actions */}
        <motion.div className="mt-auto space-y-3 pt-10" variants={footerVariants}>
          <a
            href={buildGeneralWhatsAppLink(locale, settings.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-dark min-h-[52px] w-full"
          >
            <WhatsAppIcon />
            {dict.home.whatsapp}
          </a>
          <a
            href={settings.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline min-h-[52px] w-full"
          >
            <InstagramIcon />
            <span dir="ltr">{settings.instagram.handle}</span>
          </a>
          <div className="grid grid-cols-2 gap-3">
            {settings.phones.map((phone) => (
              <a
                key={phone.tel}
                href={`tel:${phone.tel}`}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-gold/30 bg-white/50 px-3 text-sm text-charcoal transition hover:border-gold"
              >
                <PhoneIcon className="h-4 w-4 shrink-0 text-gold-dark" />
                <span dir="ltr" className="whitespace-nowrap">
                  {phone.display}
                </span>
              </a>
            ))}
          </div>
        </motion.div>
      </nav>
    </Panel>
      )}
    </AnimatePresence>,
    document.body,
  );
}
