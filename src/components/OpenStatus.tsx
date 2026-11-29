"use client";

import { useEffect, useState } from "react";
import { formatTime, getHoursStatus, type HoursStatus } from "@/lib/hours";
import { format, getDictionary, type Locale } from "@/lib/i18n";
import { useSettings } from "./SettingsProvider";

type Variant = "chip" | "line" | "lineOnDark";

/**
 * "Open now / Closed" status, computed in Beirut time.
 * The server renders a neutral placeholder; the real status is computed after mount
 * (so server and browser never disagree) and refreshed every minute.
 */
export default function OpenStatus({ locale, variant = "line", className = "" }: { locale: Locale; variant?: Variant; className?: string }) {
  const { hours } = useSettings();
  const dict = getDictionary(locale);
  const [status, setStatus] = useState<HoursStatus | null>(null);

  useEffect(() => {
    const update = () => setStatus(getHoursStatus(hours));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, [hours]);

  let dot = "bg-charcoal/25";
  let text = dict.hours.loading;
  if (status?.isOpen) {
    dot = status.closingSoon ? "bg-amber-500" : "bg-emerald-500";
    const closes = format(dict.hours.closesAt, { time: formatTime(status.closesAt, locale) });
    text = `${status.closingSoon ? dict.hours.closingSoon : dict.hours.openNow} · ${closes}`;
  } else if (status) {
    dot = variant === "lineOnDark" ? "bg-cream/40" : "bg-charcoal/35";
    const next = status.nextOpen;
    const opens = next
      ? format(
          next.when === "today" ? dict.hours.opensToday : next.when === "tomorrow" ? dict.hours.opensTomorrow : dict.hours.opensOn,
          { time: formatTime(next.time, locale), day: dict.hours.days[next.day] },
        )
      : "";
    text = opens ? `${dict.hours.closed} · ${opens}` : dict.hours.closed;
  }

  const base =
    variant === "chip"
      ? "rounded-full border border-gold/30 bg-white/70 px-3 py-1.5 text-xs text-charcoal"
      : variant === "lineOnDark"
        ? "text-sm text-cream/80"
        : "text-sm text-charcoal";

  return (
    <p
      className={`inline-flex items-center gap-2 ${base} ${className}`}
      // Announce changes politely (e.g. when it switches to "Closing soon")
      aria-live="polite"
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
        {status?.isOpen && !status.closingSoon && (
          <span className="absolute inset-0 rounded-full bg-emerald-500 opacity-40 motion-safe:animate-ping [animation-duration:2.5s]" />
        )}
        <span className={`relative h-2.5 w-2.5 rounded-full ${dot}`} />
      </span>
      <span className={status ? "" : "opacity-60"}>{text}</span>
    </p>
  );
}
