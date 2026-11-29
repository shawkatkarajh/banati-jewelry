import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

export const RANGES = ["today", "7", "30", "90"] as const;
export type Range = (typeof RANGES)[number];
export const rangeDays = (r: Range) => (r === "today" ? 1 : Number(r));

const TZ = "Asia/Beirut";

/** Start of the range: midnight (Beirut time) `days - 1` days ago. */
const sinceSql = (days: number) =>
  Prisma.sql`((date_trunc('day', now() AT TIME ZONE ${TZ}) - make_interval(days => ${days - 1}::int)) AT TIME ZONE ${TZ})`;

export type Totals = { visitors: number; pageViews: number; productViews: number; whatsapp: number; likes: number };
export type DayPoint = { day: string; visitors: number; whatsapp: number };
export type TopItem = { id: string; nameAr: string; nameEn: string; thumb: string | null; count: number };
export type Slice = { key: string; count: number };

export async function getDashboard(range: Range) {
  const days = rangeDays(range);
  const since = sinceSql(days);

  const [totals, daily, viewed, asked, liked, devices, locales, referrers] = await Promise.all([
    db.$queryRaw<Totals[]>`
      SELECT
        count(DISTINCT "visitorId")::int                                   AS "visitors",
        count(*) FILTER (WHERE "type" = 'PAGE_VIEW')::int                  AS "pageViews",
        count(*) FILTER (WHERE "type" = 'PRODUCT_VIEW')::int               AS "productViews",
        count(*) FILTER (WHERE "type" = 'WHATSAPP_CLICK')::int             AS "whatsapp",
        (count(*) FILTER (WHERE "type" = 'LIKE') - count(*) FILTER (WHERE "type" = 'UNLIKE'))::int AS "likes"
      FROM "Event" WHERE "createdAt" >= ${since}`,

    // One row per day (Beirut time), including days with no visits
    db.$queryRaw<DayPoint[]>`
      WITH days AS (
        SELECT generate_series(
          (now() AT TIME ZONE ${TZ})::date - ${days - 1}::int,
          (now() AT TIME ZONE ${TZ})::date,
          interval '1 day'
        )::date AS d
      ),
      agg AS (
        SELECT ("createdAt" AT TIME ZONE ${TZ})::date AS d,
               count(DISTINCT "visitorId")::int AS visitors,
               count(*) FILTER (WHERE "type" = 'WHATSAPP_CLICK')::int AS whatsapp
        FROM "Event" WHERE "createdAt" >= ${since}
        GROUP BY 1
      )
      SELECT to_char(days.d, 'YYYY-MM-DD') AS "day",
             coalesce(agg.visitors, 0)::int AS "visitors",
             coalesce(agg.whatsapp, 0)::int AS "whatsapp"
      FROM days LEFT JOIN agg ON agg.d = days.d
      ORDER BY days.d`,

    topBy(since, Prisma.sql`count(*) FILTER (WHERE e."type" = 'PRODUCT_VIEW')`),
    topBy(since, Prisma.sql`count(*) FILTER (WHERE e."type" = 'WHATSAPP_CLICK')`),
    topBy(since, Prisma.sql`(count(*) FILTER (WHERE e."type" = 'LIKE') - count(*) FILTER (WHERE e."type" = 'UNLIKE'))`),

    db.$queryRaw<Slice[]>`
      SELECT "device"::text AS "key", count(DISTINCT "visitorId")::int AS "count"
      FROM "Event" WHERE "createdAt" >= ${since} GROUP BY 1 ORDER BY 2 DESC`,

    db.$queryRaw<Slice[]>`
      SELECT "locale" AS "key", count(DISTINCT "visitorId")::int AS "count"
      FROM "Event" WHERE "createdAt" >= ${since} GROUP BY 1 ORDER BY 2 DESC`,

    db.$queryRaw<Slice[]>`
      SELECT CASE
               WHEN "referrer" IS NULL                                        THEN 'direct'
               WHEN "referrer" ILIKE '%instagram%'                            THEN 'instagram'
               WHEN "referrer" ILIKE '%google%'                               THEN 'google'
               WHEN "referrer" ILIKE '%whatsapp%' OR "referrer" ILIKE 'wa.me' THEN 'whatsapp'
               WHEN "referrer" ILIKE '%facebook%' OR "referrer" ILIKE 'fb.%'  THEN 'facebook'
               ELSE 'other'
             END AS "key",
             count(DISTINCT "visitorId")::int AS "count"
      FROM "Event" WHERE "type" = 'PAGE_VIEW' AND "createdAt" >= ${since}
      GROUP BY 1 ORDER BY 2 DESC`,
  ]);

  return { totals: totals[0], daily, viewed, asked, liked, devices, locales, referrers };
}

/** Top 10 pieces by a count expression, with name and first photo. */
function topBy(since: Prisma.Sql, measure: Prisma.Sql) {
  return db.$queryRaw<TopItem[]>`
    SELECT p."id", p."nameAr", p."nameEn",
           (SELECT i."blobKey" FROM "ProductImage" i WHERE i."productId" = p."id" ORDER BY i."order" LIMIT 1) AS "thumb",
           ${measure}::int AS "count"
    FROM "Event" e JOIN "Product" p ON p."id" = e."productId"
    WHERE e."createdAt" >= ${since}
    GROUP BY p."id"
    HAVING ${measure} > 0
    ORDER BY 5 DESC
    LIMIT 10`;
}
