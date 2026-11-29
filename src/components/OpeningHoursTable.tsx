"use client";

import { useEffect, useState } from "react";
import { beirutNow, formatTime, type DayKey } from "@/lib/hours";
import { getDictionary, type Locale } from "@/lib/i18n";
import { useSettings } from "./SettingsProvider";

/** Full weekly schedule; today (in Beirut) is highlighted after mount. */
export default function OpeningHoursTable({ locale }: { locale: Locale }) {
  const { hours } = useSettings();
  const dict = getDictionary(locale);
  const [today, setToday] = useState<DayKey | null>(null);

  useEffect(() => {
    const update = () => setToday(beirutNow().day);
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <table className="w-full text-sm">
      <caption className="sr-only">{dict.hours.title}</caption>
      <tbody>
        {hours.map((d) => {
          const isToday = d.day === today;
          return (
            <tr
              key={d.day}
              aria-current={isToday ? "date" : undefined}
              className={`border-b border-gold/15 last:border-0 ${isToday ? "bg-gold-light/40 font-medium text-charcoal" : "text-charcoal-soft"}`}
            >
              <th scope="row" className="py-2.5 ps-3 text-start font-[inherit]">
                {dict.hours.days[d.day]}
                {isToday && (
                  <span className="ms-2 rounded-full bg-gold px-2 py-0.5 text-[0.65rem] font-semibold text-charcoal">{dict.hours.today}</span>
                )}
              </th>
              <td className="py-2.5 pe-3 text-end">
                {d.closed ? (
                  <span className="text-rose-dark">{dict.hours.closedDay}</span>
                ) : (
                  <span className="inline-flex flex-wrap justify-end gap-x-3" dir="ltr">
                    {d.periods.map((p) => (
                      <span key={p.open} dir={locale === "ar" ? "rtl" : "ltr"} className="whitespace-nowrap">
                        {formatTime(p.open, locale)} – {formatTime(p.close, locale)}
                      </span>
                    ))}
                  </span>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
