"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AdminDict } from "@/lib/admin-i18n";

export default function PanelNav({ t, variant }: { t: AdminDict["nav"]; variant: "top" | "bottom" }) {
  const pathname = usePathname();
  const items = [
    { href: "/admin", label: t.dashboard, icon: "M4 19V9m6 10V5m6 14v-7m4 7H2", active: pathname === "/admin" },
    { href: "/admin/products", label: t.products, icon: "M4 6h16M4 12h16M4 18h10", active: pathname.startsWith("/admin/products") },
    { href: "/ar", label: t.viewSite, icon: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6", active: false, external: true },
  ];

  if (variant === "top") {
    return (
      <nav className="hidden items-center gap-1 md:flex">
        {items.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            target={i.external ? "_blank" : undefined}
            className={`rounded-full px-3 py-1.5 text-sm ${i.active ? "bg-charcoal text-cream" : "text-charcoal-soft hover:text-charcoal"}`}
          >
            {i.label}
          </Link>
        ))}
      </nav>
    );
  }
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-gold/20 bg-cream/95 backdrop-blur md:hidden">
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          target={i.external ? "_blank" : undefined}
          className={`flex min-h-[60px] flex-col items-center justify-center gap-1 text-xs ${i.active ? "text-gold-dark" : "text-charcoal-soft"}`}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d={i.icon} />
          </svg>
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
