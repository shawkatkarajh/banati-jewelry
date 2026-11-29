import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { shop } from "@/config/shop";
import { getAdminDict, getAdminLocale } from "@/lib/admin-i18n";
import { signOutAction } from "../actions";
import LanguageSwitch from "../LanguageSwitch";
import PanelNav from "./PanelNav";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  const locale = await getAdminLocale();
  const t = getAdminDict(locale);

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <header className="sticky top-0 z-30 border-b border-gold/20 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
          <Link href="/admin" className="flex items-center gap-2">
            <Image src={shop.logo} alt="" width={64} height={64} className="h-8 w-8 rounded-full object-cover" />
            <span className="font-heading text-lg">{t.brand}</span>
            <span className="hidden rounded-full bg-gold-light/60 px-2 py-0.5 text-[0.65rem] font-semibold text-gold-dark sm:inline">{t.panel}</span>
          </Link>
          <div className="flex items-center gap-2">
            <PanelNav t={t.nav} variant="top" />
            <LanguageSwitch label={t.nav.language} />
            <form action={signOutAction}>
              <button type="submit" className="rounded-full px-3 py-1.5 text-xs text-charcoal-soft hover:text-charcoal">
                {t.nav.signOut}
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      {/* Phone: bottom tab bar (thumb-friendly) */}
      <PanelNav t={t.nav} variant="bottom" />
    </div>
  );
}
