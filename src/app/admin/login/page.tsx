import Image from "next/image";
import { shop } from "@/config/shop";
import { getAdminDict, getAdminLocale } from "@/lib/admin-i18n";
import LanguageSwitch from "../LanguageSwitch";
import LoginForm from "./LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const locale = await getAdminLocale();
  const t = getAdminDict(locale);
  const { callbackUrl } = await searchParams;
  // Only allow returning to an admin page (no open redirects)
  const next = callbackUrl && new URL(callbackUrl, "http://x").pathname.startsWith("/admin") ? new URL(callbackUrl, "http://x").pathname : "/admin";

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-4 flex justify-end">
          <LanguageSwitch label={t.nav.language} />
        </div>
        <div className="rounded-[2rem] border border-gold/20 bg-white/80 p-7 shadow-soft">
          <div className="flex flex-col items-center text-center">
            <Image src={shop.logo} alt="" width={160} height={160} priority className="h-20 w-20 rounded-full object-cover shadow-[0_0_0_1px_rgba(201,169,110,0.7)]" />
            <h1 className="mt-4 font-heading text-2xl">{t.login.title}</h1>
            <p className="mt-1 text-sm text-charcoal-soft">{t.login.subtitle}</p>
          </div>
          <LoginForm t={t.login} next={next} />
        </div>
      </div>
    </main>
  );
}
