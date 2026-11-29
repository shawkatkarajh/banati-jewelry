"use client";

export type TrackEvent = {
  type: "PAGE_VIEW" | "PRODUCT_VIEW" | "WHATSAPP_CLICK" | "LIKE" | "UNLIKE";
  productId?: string | null;
  referrer?: string | null;
};

/** Sends an analytics event without blocking navigation (sendBeacon, or fetch keepalive). */
export function track(event: TrackEvent) {
  if (typeof window === "undefined") return;
  const locale = document.documentElement.lang === "en" ? "en" : "ar";
  const payload = JSON.stringify({ ...event, path: window.location.pathname, locale });
  try {
    if (navigator.sendBeacon?.("/api/track", new Blob([payload], { type: "text/plain" }))) return;
  } catch {
    /* fall through to fetch */
  }
  fetch("/api/track", { method: "POST", body: payload, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {});
}
