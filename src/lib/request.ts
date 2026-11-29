import { createHash } from "node:crypto";

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

/** Client IP as seen by Netlify (never stored raw: only hashed). */
export function clientIp(headers: Headers): string {
  return (
    headers.get("x-nf-client-connection-ip") ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown"
  );
}

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|preview|headless|lighthouse|pingdom|monitor|curl|wget|python|axios|node-fetch/i;
export const isBot = (ua: string) => !ua || BOT.test(ua);

export const isMobile = (ua: string) => /mobile|android|iphone|ipad|ipod/i.test(ua);

/** Anonymous visitor id: sha256(ip + user agent + salt that changes every day). No cookies, no raw IP. */
export function visitorId(headers: Headers, date = new Date()): string {
  const day = date.toISOString().slice(0, 10);
  const salt = sha256(`${process.env.AUTH_SECRET ?? "banati"}:${day}`);
  return sha256(`${clientIp(headers)}|${headers.get("user-agent") ?? ""}|${salt}`);
}
