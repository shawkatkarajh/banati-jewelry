import Image from "next/image";
import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { getAdminDict, getAdminLocale } from "@/lib/admin-i18n";
import { db } from "@/lib/db";
import { imagePath } from "@/lib/images";
import { karatLabel } from "@/lib/products";
import RowActions from "./RowActions";

type Props = { searchParams: Promise<{ q?: string; category?: string }> };

export default async function ProductsPage({ searchParams }: Props) {
  const locale = await getAdminLocale();
  const t = getAdminDict(locale);
  const { q = "", category = "" } = await searchParams;
  const query = q.trim().slice(0, 100);

  const where: Prisma.ProductWhereInput = {
    ...(category ? { categoryId: category } : {}),
    ...(query
      ? { OR: [{ nameAr: { contains: query, mode: "insensitive" } }, { nameEn: { contains: query, mode: "insensitive" } }] }
      : {}),
  };

  const [products, categories] = await Promise.all([
    db.product.findMany({
      where,
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      include: { category: true, images: { orderBy: { order: "asc" }, take: 1 } },
    }),
    db.category.findMany({ orderBy: { order: "asc" } }),
  ]);

  // Counters per piece, aggregated in SQL
  const counts = await db.event.groupBy({
    by: ["productId", "type"],
    where: { productId: { in: products.map((p) => p.id) }, type: { in: ["PRODUCT_VIEW", "WHATSAPP_CLICK", "LIKE", "UNLIKE"] } },
    _count: { _all: true },
  });
  const stat = (id: string, type: string) => counts.find((c) => c.productId === id && c.type === type)?._count._all ?? 0;
  const statsFor = (id: string) => ({
    views: stat(id, "PRODUCT_VIEW"),
    whatsapp: stat(id, "WHATSAPP_CLICK"),
    likes: Math.max(0, stat(id, "LIKE") - stat(id, "UNLIKE")),
  });
  const name = (p: { nameAr: string; nameEn: string }) => (locale === "ar" ? p.nameAr : p.nameEn);
  const catTitle = (c: { titleAr: string; titleEn: string }) => (locale === "ar" ? c.titleAr : c.titleEn);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-3xl">{t.products.title}</h1>
        <Link href="/admin/products/new" className="btn btn-dark h-11">
          + {t.products.add}
        </Link>
      </div>

      <form className="mt-5 flex flex-col gap-2 sm:flex-row" role="search">
        <input
          name="q"
          defaultValue={query}
          placeholder={t.products.search}
          className="h-11 flex-1 rounded-full border border-gold/30 bg-white/70 px-4 text-base outline-none focus:border-gold"
        />
        <select name="category" defaultValue={category} className="h-11 rounded-full border border-gold/30 bg-white/70 px-4 text-sm">
          <option value="">{t.products.allCategories}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {catTitle(c)}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-outline h-11">
          🔍
        </button>
      </form>

      {products.length === 0 ? (
        <p className="py-16 text-center text-charcoal-soft">{t.products.empty}</p>
      ) : (
        <>
          {/* Phone: cards */}
          <ul className="mt-5 space-y-3 md:hidden">
            {products.map((p) => {
              const s = statsFor(p.id);
              return (
                <li key={p.id} className="rounded-3xl border border-gold/20 bg-white/70 p-3 shadow-soft">
                  <div className="flex gap-3">
                    <Thumb blobKey={p.images[0]?.blobKey} />
                    <div className="min-w-0 flex-1">
                      <Link href={`/admin/products/${p.id}`} className="block truncate font-medium">
                        {name(p)}
                      </Link>
                      <p className="mt-0.5 text-xs text-charcoal-soft">
                        {catTitle(p.category)} · <span dir="ltr">{karatLabel(p.karat)}</span>
                      </p>
                      <Status published={p.isPublished} t={t.products} />
                      <p className="mt-1.5 text-xs text-charcoal-soft">
                        👁 {s.views} · 💬 {s.whatsapp} · ♥ {s.likes}
                      </p>
                    </div>
                  </div>
                  <RowActions id={p.id} published={p.isPublished} t={t.products} />
                </li>
              );
            })}
          </ul>

          {/* Desktop: table */}
          <div className="mt-5 hidden overflow-hidden rounded-3xl border border-gold/20 bg-white/70 shadow-soft md:block">
            <table className="w-full text-sm">
              <thead className="bg-cream-dark/60 text-xs text-charcoal-soft">
                <tr>
                  {[t.products.photo, t.products.name, t.products.category, t.products.karat, t.products.status, t.products.views, t.products.whatsapp, t.products.likes, ""].map((h, i) => (
                    <th key={i} className="px-3 py-3 text-start font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const s = statsFor(p.id);
                  return (
                    <tr key={p.id} className="border-t border-gold/10">
                      <td className="px-3 py-2">
                        <Thumb blobKey={p.images[0]?.blobKey} small />
                      </td>
                      <td className="px-3 py-2 font-medium">
                        <Link href={`/admin/products/${p.id}`} className="hover:text-gold-dark">
                          {name(p)}
                        </Link>
                      </td>
                      <td className="px-3 py-2">{catTitle(p.category)}</td>
                      <td className="px-3 py-2" dir="ltr">
                        {karatLabel(p.karat)}
                      </td>
                      <td className="px-3 py-2">
                        <Status published={p.isPublished} t={t.products} />
                      </td>
                      <td className="px-3 py-2 tabular-nums">{s.views}</td>
                      <td className="px-3 py-2 tabular-nums">{s.whatsapp}</td>
                      <td className="px-3 py-2 tabular-nums">{s.likes}</td>
                      <td className="px-3 py-2">
                        <RowActions id={p.id} published={p.isPublished} t={t.products} compact />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function Thumb({ blobKey, small }: { blobKey?: string; small?: boolean }) {
  const size = small ? "h-12 w-10" : "h-20 w-16";
  return blobKey ? (
    <Image src={imagePath(blobKey)} alt="" width={128} height={160} className={`${size} shrink-0 rounded-xl object-cover`} />
  ) : (
    <div className={`${size} shrink-0 rounded-xl bg-cream-dark`} />
  );
}

function Status({ published, t }: { published: boolean; t: { published: string; hidden: string } }) {
  return (
    <span
      className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[0.7rem] font-medium ${
        published ? "bg-emerald-100 text-emerald-800" : "bg-charcoal/10 text-charcoal-soft"
      }`}
    >
      {published ? t.published : t.hidden}
    </span>
  );
}
