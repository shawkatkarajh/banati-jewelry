"use client";

import { useAnimate } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ROUTE_PROGRESS_EVENT } from "@/lib/motion";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Thin gold bar at the top of the screen while a new page loads.
 * The App Router has no "navigation started" event, so this listens for clicks on
 * internal links (plus a custom event for code-driven navigation) and finishes when
 * the pathname changes. It only animates transform (scaleX) and opacity.
 *
 * It also smooth-scrolls same-page #anchor links. Normal page changes jump to the
 * top instantly (no smooth scroll), which the page fade-in hides.
 */
export default function RouteProgress() {
  const pathname = usePathname();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const running = useRef(false);
  const firstRender = useRef(true);
  const safety = useRef<number | undefined>(undefined);
  const finishRef = useRef<() => void>(() => {});

  useEffect(() => {
    const el = scope.current;
    if (!el) return;

    const finish = async () => {
      running.current = false;
      window.clearTimeout(safety.current);
      await animate(el, { scaleX: 1 }, { duration: 0.25, ease: "easeOut" });
      await animate(el, { opacity: 0 }, { duration: 0.4, ease: "easeOut" });
      animate(el, { scaleX: 0 }, { duration: 0 });
    };

    const start = () => {
      if (running.current) return;
      running.current = true;
      animate(el, { opacity: 1 }, { duration: 0.15 });
      animate(el, { scaleX: [0, 0.85] }, { duration: 6, ease: [0.1, 0.7, 0.3, 1] });
      // Never leave the bar hanging if a navigation is cancelled
      safety.current = window.setTimeout(finish, 8000);
    };

    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || a.hasAttribute("download")) return;
      if (a.target && a.target !== "_self") return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;

      if (url.pathname === window.location.pathname) {
        // Same page: smooth-scroll #anchor links; ignore filter (?category=) links
        if (url.hash && url.search === window.location.search) {
          const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
            history.replaceState(history.state, "", url.hash);
            if (target.tabIndex < 0 && !target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
            target.focus({ preventScroll: true });
          }
        }
        return;
      }
      start();
    };

    // Capture phase: runs before Next's <Link> handler, which calls preventDefault()
    document.addEventListener("click", onClick, true);
    window.addEventListener(ROUTE_PROGRESS_EVENT, start);
    finishRef.current = finish;
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(ROUTE_PROGRESS_EVENT, start);
      window.clearTimeout(safety.current);
    };
  }, [animate, scope]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const el = scope.current;
    if (!el) return;
    if (running.current) {
      finishRef.current();
    } else {
      // Back/forward buttons: no click to start from, so show a quick sweep
      running.current = true;
      animate(el, { opacity: 1, scaleX: [0, 0.6] }, { duration: 0.2 }).then(() => finishRef.current());
    }
  }, [pathname, animate, scope]);

  return (
    <div
      ref={scope}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[110] h-[2px] origin-left bg-gold opacity-0 rtl:origin-right"
      style={{ transform: "scaleX(0)" }}
    />
  );
}
