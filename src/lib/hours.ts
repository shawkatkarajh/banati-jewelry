/**
 * Opening hours, always evaluated in the shop's time zone (Asia/Beirut),
 * never the visitor's own clock.
 */
export const SHOP_TIME_ZONE = "Asia/Beirut";

export const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type DayKey = (typeof DAY_KEYS)[number];

export type Period = { open: string; close: string };
export type DayHours = { day: DayKey; closed: boolean; periods: Period[] };
export type WeeklyHours = DayHours[];

export type HoursStatus =
  | { isOpen: true; closingSoon: boolean; closesAt: string }
  | { isOpen: false; nextOpen: { day: DayKey; time: string; when: "today" | "tomorrow" | "later" } | null };

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
};

/** Current weekday and minutes since midnight in Beirut. */
export function beirutNow(date = new Date()): { day: DayKey; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SHOP_TIME_ZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const day = get("weekday").toLowerCase().slice(0, 3) as DayKey;
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** Normalise any schedule into 7 days in Mon→Sun order, with periods sorted. */
export function normalizeHours(hours: Partial<DayHours>[] | null | undefined): WeeklyHours {
  return DAY_KEYS.map((day) => {
    const found = hours?.find((d) => d?.day === day);
    const periods = (found?.periods ?? [])
      .filter((p): p is Period => Boolean(p?.open && p?.close))
      .sort((a, b) => toMinutes(a.open) - toMinutes(b.open));
    return { day, closed: Boolean(found?.closed) || periods.length === 0, periods };
  });
}

/** Is the shop open right now (Beirut time)? If not, when does it open next? */
export function getHoursStatus(hours: WeeklyHours, date = new Date(), soonMinutes = 30): HoursStatus {
  const { day, minutes } = beirutNow(date);
  const todayIndex = DAY_KEYS.indexOf(day);
  const today = hours[todayIndex];

  if (!today.closed) {
    for (const p of today.periods) {
      const open = toMinutes(p.open);
      const close = toMinutes(p.close);
      if (minutes >= open && minutes < close) {
        return { isOpen: true, closingSoon: close - minutes <= soonMinutes, closesAt: p.close };
      }
    }
    // Later today? (e.g. between a morning and an evening period)
    const later = today.periods.find((p) => toMinutes(p.open) > minutes);
    if (later) return { isOpen: false, nextOpen: { day, time: later.open, when: "today" } };
  }

  for (let offset = 1; offset <= 7; offset++) {
    const d = hours[(todayIndex + offset) % 7];
    if (!d.closed && d.periods.length) {
      return { isOpen: false, nextOpen: { day: d.day, time: d.periods[0].open, when: offset === 1 ? "tomorrow" : "later" } };
    }
  }
  return { isOpen: false, nextOpen: null };
}

/** "20:00" → "8:00 PM" (en) / "8:00 مسا" (ar) */
export function formatTime(hhmm: string, locale: "ar" | "en"): string {
  const [h, m] = hhmm.split(":").map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const time = `${h12}:${String(m || 0).padStart(2, "0")}`;
  if (locale === "en") return `${time} ${h < 12 ? "AM" : "PM"}`;
  const period = h < 12 ? "الصبح" : h < 17 ? "بعد الضهر" : "مسا";
  return `${time} ${period}`;
}

const SCHEMA_DAYS: Record<DayKey, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

/** schema.org openingHoursSpecification for the LocalBusiness JSON-LD. */
export function toOpeningHoursSpecification(hours: WeeklyHours) {
  return hours.flatMap((d) =>
    d.closed
      ? []
      : d.periods.map((p) => ({
          "@type": "OpeningHoursSpecification",
          dayOfWeek: `https://schema.org/${SCHEMA_DAYS[d.day]}`,
          opens: p.open,
          closes: p.close,
        })),
  );
}
