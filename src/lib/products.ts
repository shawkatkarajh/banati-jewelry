import "server-only";
import { cache } from "react";
import { shop } from "@/config/shop";
import instagram from "../../data/instagram-products.json";
import type { Karat } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import type { Locale } from "@/lib/i18n";
import { imagePath, ogImageUrl } from "@/lib/images";

export type Localized = Record<Locale, string>;

export type Product = {
  /** Database id (used for tracking and likes) */
  dbId: string;
  /** URL slug */
  id: string;
  /** Category slug */
  category: string;
  featured: boolean;
  karat: string;
  name: Localized;
  description: Localized;
  /** Image URLs (/img/...), first one is the card photo */
  images: string[];
  weight?: number;
  isNew: boolean;
  /** 1200×630 JPG for link previews (absolute URL via the Netlify Image CDN) */
  ogImage?: string;
  /** Total likes (likes minus unlikes) */
  likes: number;
};

export type Category = { slug: string; title: Localized; image: string };

export const karatLabel = (k: Karat) => k.replace(/^K/, "") + "K";

const NEW_FOR_DAYS = 14;

/** Net likes per product, aggregated in SQL. */
async function likeCounts(): Promise<Map<string, number>> {
  const rows = await db.event.groupBy({
    by: ["productId", "type"],
    where: { type: { in: ["LIKE", "UNLIKE"] }, productId: { not: null } },
    _count: { _all: true },
  });
  const map = new Map<string, number>();
  for (const r of rows) {
    const delta = r.type === "LIKE" ? r._count._all : -r._count._all;
    map.set(r.productId!, (map.get(r.productId!) ?? 0) + delta);
  }
  return map;
}

type Row = Awaited<ReturnType<typeof loadRows>>[number];

function loadRows(where: { slug?: string } = {}) {
  return db.product.findMany({
    where: { isPublished: true, ...where },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    include: { category: { select: { slug: true } }, images: { orderBy: { order: "asc" } } },
  });
}

function toProduct(p: Row, likes: Map<string, number>): Product {
  const recent = Date.now() - p.createdAt.getTime() < NEW_FOR_DAYS * 864e5;
  return {
    dbId: p.id,
    id: p.slug,
    category: p.category.slug,
    featured: p.isFeatured,
    karat: karatLabel(p.karat),
    name: { ar: p.nameAr, en: p.nameEn },
    description: { ar: p.descriptionAr ?? "", en: p.descriptionEn ?? "" },
    images: p.images.map((i) => imagePath(i.blobKey)),
    weight: p.weightGrams ?? undefined,
    isNew: p.isNew || recent,
    ogImage: p.images[0] ? ogImageUrl(p.images[0].blobKey) : undefined,
    likes: Math.max(0, likes.get(p.id) ?? 0),
  };
}

/** Database errors (e.g. no database configured yet) shouldn't crash the public site. */
async function safe<T>(label: string, run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run();
  } catch (err) {
    console.error(`[${label}] database query failed:`, err);
    return fallback;
  }
}

export const getProducts = cache(() =>
  safe(
    "products",
    async () => {
      const [rows, likes] = await Promise.all([loadRows(), likeCounts()]);
      return rows.map((r) => toProduct(r, likes)).filter((p) => p.images.length);
    },
    [] as Product[],
  ),
);

export const getProduct = cache((slug: string) =>
  safe(
    "product",
    async () => {
      const [rows, likes] = await Promise.all([loadRows({ slug }), likeCounts()]);
      return rows[0] ? toProduct(rows[0], likes) : undefined;
    },
    undefined as Product | undefined,
  ),
);

export const getProductSlugs = cache(() =>
  safe("slugs", async () => (await db.product.findMany({ where: { isPublished: true }, select: { slug: true } })).map((p) => p.slug), [] as string[]),
);

export const getCategories = cache(() =>
  safe(
    "categories",
    async () => {
      const [cats, products] = await Promise.all([db.category.findMany({ orderBy: { order: "asc" } }), getProducts()]);
      return cats.map((c) => ({
        slug: c.slug,
        title: { ar: c.titleAr, en: c.titleEn },
        // Cover: the category's "image" in data/instagram-products.json, else the first photo of one of its pieces
        image:
          instagram.categories.find((s) => s.slug === c.slug)?.image ??
          products.find((p) => p.category === c.slug)?.images[0] ??
          shop.heroImage,
      }));
    },
    [] as Category[],
  ),
);

export async function getFeaturedProducts(): Promise<Product[]> {
  return (await getProducts()).filter((p) => p.featured);
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const all = await getProducts();
  const sameCategory = all.filter((p) => p.category === product.category && p.id !== product.id);
  const others = all.filter((p) => p.category !== product.category && p.featured);
  return [...sameCategory, ...others].slice(0, limit);
}

export function categoryTitles(categories: Category[], locale: Locale): Record<string, string> {
  return Object.fromEntries(categories.map((c) => [c.slug, c.title[locale]]));
}
