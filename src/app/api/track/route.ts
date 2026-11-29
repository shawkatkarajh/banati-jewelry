import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { isBot, isMobile, visitorId } from "@/lib/request";

const schema = z.object({
  type: z.enum(["PAGE_VIEW", "PRODUCT_VIEW", "WHATSAPP_CLICK", "LIKE", "UNLIKE"]),
  productId: z.string().uuid().optional().nullable(),
  path: z.string().max(500).startsWith("/"),
  locale: z.enum(["ar", "en"]),
  referrer: z.string().max(1000).optional().nullable(),
});

// Admins browsing their own site shouldn't count (Auth.js session cookie present)
const ADMIN_COOKIES = ["authjs.session-token", "__Secure-authjs.session-token"];

/** Keeps only an external referrer's host (e.g. "instagram.com"); internal or missing → null. */
function referrerHost(ref: string | null | undefined, selfHost: string | null): string | null {
  if (!ref) return null;
  try {
    const host = new URL(ref).hostname.replace(/^(www\.|m\.|l\.|lm\.)/, "");
    if (!host || (selfHost && host === selfHost.replace(/^www\./, "").split(":")[0])) return null;
    return host.slice(0, 200);
  } catch {
    return null;
  }
}

/** Public, anonymous event collector for the site analytics. Always answers 204 quickly. */
export async function POST(req: NextRequest) {
  const done = new NextResponse(null, { status: 204 });
  const ua = req.headers.get("user-agent") ?? "";
  if (isBot(ua) || ADMIN_COOKIES.some((c) => req.cookies.has(c))) return done;

  let body: unknown;
  try {
    // sendBeacon posts text/plain, fetch posts JSON: read as text either way
    body = JSON.parse(await req.text());
  } catch {
    return done;
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return done;
  const e = parsed.data;
  if (e.type !== "PAGE_VIEW" && !e.productId) return done;

  try {
    await db.event.create({
      data: {
        type: e.type,
        productId: e.productId ?? null,
        path: e.path,
        locale: e.locale,
        visitorId: visitorId(req.headers),
        referrer: e.type === "PAGE_VIEW" ? referrerHost(e.referrer, req.headers.get("host")) : null,
        device: isMobile(ua) ? "MOBILE" : "DESKTOP",
      },
    });
  } catch (err) {
    // Unknown product id (deleted piece) or database hiccup: tracking must never break the site
    console.error("[track]", err instanceof Error ? err.message : err);
  }
  return done;
}
