"use client";

import { usePathname, useRouter } from "next/navigation";
import { LOCALE_STORAGE_KEY, type Locale } from "@/lib/i18n";
import { startRouteProgress } from "@/lib/motion";

export default function LanguageToggle({
  locale,
  label,
  className = "",
}: {
  locale: Locale;
  label: string;
  className?: string;
}) {
  const pathname = usePathname() || `/${locale}`;
  const router = useRouter();

  const switchTo = (target: Locale) => {
    if (target === locale) return;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, target);
    } catch {
      /* storage may be blocked; switching still works */
    }
    const path = pathname.replace(/^\/(ar|en)(?=\/|$)/, `/${target}`).replace(/(.)\/+$/, "$1");
    startRouteProgress();
    router.push(path + window.location.search);
  };

  const options: { value: Locale; text: string }[] = [
    { value: "ar", text: "ع" },
    { value: "en", text: "EN" },
  ];

  return (
    <div
      role="group"
      aria-label={label}
      dir="ltr"
      className={`inline-flex items-center rounded-full border border-gold/40 bg-white/60 p-0.5 text-xs font-medium ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === locale;
        return (
          <button
            key={opt.value}
            type="button"
            lang={opt.value}
            aria-pressed={active}
            onClick={() => switchTo(opt.value)}
            // The ::before extends the tap area to 44px tall without making the pill bigger
            className={`relative min-w-[2.5rem] rounded-full px-2.5 py-1.5 transition-colors duration-300 before:absolute before:inset-x-0 before:-inset-y-2 before:content-[''] ${
              active ? "bg-charcoal text-cream" : "text-charcoal-soft hover:text-charcoal"
            }`}
          >
            {opt.text}
          </button>
        );
      })}
    </div>
  );
}
