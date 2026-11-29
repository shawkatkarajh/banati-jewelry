import Image from "next/image";
import Link from "next/link";
import { getAdminDict, getAdminLocale, type AdminDict } from "@/lib/admin-i18n";
import { getDashboard, RANGES, type Range, type Slice, type TopItem } from "@/lib/analytics";
import { imagePath } from "@/lib/images";
import DashboardChart from "./DashboardChart";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const locale = await getAdminLocale();
  const t = getAdminDict(locale);
  const { range: raw } = await searchParams;
  const range: Range = (RANGES as readonly string[]).includes(raw ?? "") ? (raw as Range) : "7";
  const d = await getDashboard(range);
  const nf = new Intl.NumberFormat(locale === "ar" ? "ar-LB" : "en-US");
  const conversion = d.totals.productViews ? d.totals.whatsapp / d.totals.productViews : 0;

  const cards = [
    { label: t.metrics.visitors, value: nf.format(d.totals.visitors) },
    { label: t.metrics.pageViews, value: nf.format(d.totals.pageViews) },
    { label: t.metrics.productViews, value: nf.format(d.totals.productViews) },
    { label: t.metrics.whatsapp, value: nf.format(d.totals.whatsapp), accent: true },
    { label: t.metrics.likes, value: nf.format(Math.max(0, d.totals.likes)) },
    {
      label: t.metrics.conversion,
      value: new Intl.NumberFormat(locale === "ar" ? "ar-LB" : "en-US", { style: "percent", maximumFractionDigits: 1 }).format(conversion),
      hint: t.metrics.conversionHint,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-3xl">{t.nav.dashboard}</h1>
        <nav className="flex rounded-full border border-gold/30 bg-white/70 p-1" aria-label="Range">
          {RANGES.map((r) => (
            <Link
              key={r}
              href={`/admin?range=${r}`}
              aria-current={r === range ? "page" : undefined}
              className={`rounded-full px-3 py-1.5 text-sm ${r === range ? "bg-charcoal text-cream" : "text-charcoal-soft"}`}
            >
              {t.ranges[r]}
            </Link>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {cards.map((c) => (
          <div key={c.label} className={`rounded-3xl border p-4 shadow-soft ${c.accent ? "border-emerald-200 bg-emerald-50" : "border-gold/20 bg-white/70"}`}>
            <p className="text-xs text-charcoal-soft">{c.label}</p>
            <p className="mt-1 font-heading text-3xl tabular-nums">{c.value}</p>
            {c.hint && <p className="mt-1 text-[0.65rem] text-charcoal-soft">{c.hint}</p>}
          </div>
        ))}
      </div>

      <section className="rounded-3xl border border-gold/20 bg-white/70 p-4 shadow-soft">
        <h2 className="mb-3 font-medium">{t.chart.title}</h2>
        <DashboardChart data={d.daily} labels={t.chart} locale={locale} />
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <TopList title={t.top.viewed} items={d.viewed} empty={t.top.empty} locale={locale} nf={nf} />
        <TopList title={t.top.liked} items={d.liked} empty={t.top.empty} locale={locale} nf={nf} />
        <TopList title={t.top.asked} items={d.asked} empty={t.top.empty} locale={locale} nf={nf} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Breakdown title={t.breakdown.device} slices={d.devices} label={(k) => (k === "MOBILE" ? t.breakdown.mobile : t.breakdown.desktop)} empty={t.top.empty} nf={nf} />
        <Breakdown title={t.breakdown.language} slices={d.locales} label={(k) => (k === "ar" ? t.breakdown.arabic : t.breakdown.english)} empty={t.top.empty} nf={nf} />
        <Breakdown
          title={t.breakdown.referrers}
          slices={d.referrers}
          label={(k) => t.sources[k as keyof AdminDict["sources"]] ?? k}
          empty={t.top.empty}
          nf={nf}
        />
      </div>
    </div>
  );
}

function TopList({ title, items, empty, locale, nf }: { title: string; items: TopItem[]; empty: string; locale: "ar" | "en"; nf: Intl.NumberFormat }) {
  return (
    <section className="rounded-3xl border border-gold/20 bg-white/70 p-4 shadow-soft">
      <h2 className="font-medium">{title}</h2>
      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-charcoal-soft">{empty}</p>
      ) : (
        <ol className="mt-3 space-y-2">
          {items.map((it, i) => (
            <li key={it.id}>
              <Link href={`/admin/products/${it.id}`} className="flex items-center gap-3 rounded-2xl p-1.5 hover:bg-cream-dark/60">
                <span className="w-4 text-center text-xs text-charcoal-soft tabular-nums">{i + 1}</span>
                {it.thumb ? (
                  <Image src={imagePath(it.thumb)} alt="" width={80} height={100} className="h-11 w-9 rounded-lg object-cover" />
                ) : (
                  <span className="h-11 w-9 rounded-lg bg-cream-dark" />
                )}
                <span className="min-w-0 flex-1 truncate text-sm">{locale === "ar" ? it.nameAr : it.nameEn}</span>
                <span className="text-sm font-semibold tabular-nums">{nf.format(it.count)}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Breakdown({ title, slices, label, empty, nf }: { title: string; slices: Slice[]; label: (key: string) => string; empty: string; nf: Intl.NumberFormat }) {
  const total = slices.reduce((s, x) => s + x.count, 0);
  return (
    <section className="rounded-3xl border border-gold/20 bg-white/70 p-4 shadow-soft">
      <h2 className="font-medium">{title}</h2>
      {total === 0 ? (
        <p className="py-6 text-center text-sm text-charcoal-soft">{empty}</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {slices.map((s) => {
            const pct = Math.round((s.count / total) * 100);
            return (
              <li key={s.key}>
                <div className="flex justify-between text-sm">
                  <span>{label(s.key)}</span>
                  <span className="tabular-nums text-charcoal-soft">
                    {nf.format(s.count)} · {pct}%
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-cream-dark">
                  <div className="h-full rounded-full bg-gold" style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
