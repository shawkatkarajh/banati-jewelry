"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { track } from "@/lib/track";

/**
 * Site-wide analytics:
 *  - PAGE_VIEW on every route change (the external referrer is sent with the first one only)
 *  - WHATSAPP_CLICK on any link to WhatsApp; product buttons carry data-product-id
 */
export default function Tracker() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    track({ type: "PAGE_VIEW", referrer: first.current ? document.referrer || null : null });
    first.current = false;
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || !/^https:\/\/(api\.whatsapp\.com|wa\.me)\//.test(a.href)) return;
      const productId = a.closest<HTMLElement>("[data-product-id]")?.dataset.productId ?? null;
      track({ type: "WHATSAPP_CLICK", productId });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
