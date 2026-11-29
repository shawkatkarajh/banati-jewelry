"use client";

import { useRouter } from "next/navigation";
import { ADMIN_LOCALE_COOKIE } from "@/lib/admin-locale-cookie";

/** Switches the admin UI between Arabic and English (cookie), then reloads the page. */
export default function LanguageSwitch({ label }: { label: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        const current = document.documentElement.lang === "en" ? "en" : "ar";
        document.cookie = `${ADMIN_LOCALE_COOKIE}=${current === "en" ? "ar" : "en"}; path=/admin; max-age=31536000; samesite=lax`;
        router.refresh();
      }}
      className="rounded-full border border-gold/40 bg-white/60 px-3 py-1.5 text-xs font-medium hover:border-gold"
    >
      {label}
    </button>
  );
}
