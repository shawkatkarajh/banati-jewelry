import type { Locale } from "@/lib/i18n";
import { buildGeneralWhatsAppLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";

/**
 * Floating WhatsApp button shown on every page (general message, no product).
 * In English it sits higher, above the 64px "Powered by Netlify" badge in the bottom right corner.
 */
export default function WhatsAppButton({ label, locale, number }: { label: string; locale: Locale; number: string }) {
  return (
    <a
      href={buildGeneralWhatsAppLink(locale, number)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="floating-wa group fixed bottom-5 end-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lift transition-transform duration-300 hover:scale-105 active:scale-[0.97] motion-reduce:!scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 focus-visible:ring-offset-cream md:bottom-8 md:end-8 ltr:bottom-[4.75rem] md:ltr:bottom-[4.75rem]"
    >
      <span className="wa-pulse absolute inset-0 rounded-full bg-[#25D366]" aria-hidden="true" />
      <WhatsAppIcon className="relative h-7 w-7" />
    </a>
  );
}
