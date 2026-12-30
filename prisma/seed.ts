/**
 * Seeds the database: the categories and pieces from data/instagram-products.json, plus
 * the few older pieces in prisma/seed-data/products.json (photos uploaded to Netlify Blobs)
 * and one admin user from ADMIN_EMAIL / ADMIN_PASSWORD.
 *
 *   npm run db:seed
 *
 * Safe to run again: categories/pieces are matched by slug, photos are only uploaded for
 * pieces that have none, a weight entered in the admin is kept, and the admin password is updated to ADMIN_PASSWORD.
 */
import { config } from "dotenv";
config({ path: [".env.local", ".env"], quiet: true });

import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { PrismaClient, type Karat } from "../src/generated/prisma/client";
import { imageStorage } from "../src/lib/storage";
import instagram from "../data/instagram-products.json";
import olderPieces from "./seed-data/products.json";

const url = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL;
if (!url) throw new Error("Set DATABASE_URL (or NETLIFY_DATABASE_URL) first");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

/** Instagram pieces first, then the older pieces that aren't on that list. */
const products = [
  ...instagram.products.map((p) => ({
    slug: p.slug,
    nameAr: p.nameAr,
    nameEn: p.nameEn,
    descriptionAr: null,
    descriptionEn: null,
    category: p.category,
    karat: p.karat,
    weightGrams: p.weightGrams as number | null,
    featured: p.featured,
    isNew: p.isNew,
    images: p.images,
  })),
  ...olderPieces.map((p) => ({
    slug: p.id,
    nameAr: p.name.ar,
    nameEn: p.name.en,
    descriptionAr: p.description.ar || null,
    descriptionEn: p.description.en || null,
    category: p.category,
    karat: p.karat,
    weightGrams: null,
    featured: p.featured,
    isNew: false,
    images: p.images,
  })),
];

/** Older sample pieces that show the same item as an Instagram piece: hidden, not deleted. */
const REPLACED_SLUGS = [
  "gold-ring-stack",
  "ruby-diamond-link-bracelets",
  "cuban-lock-bracelet",
  "everyday-bangle-stack",
  "perfect-bracelet-stack",
  "mens-leather-bracelets",
  "layered-link-necklaces",
  "diamond-choker-pendants",
  "gold-coin-necklace",
  "olive-pendants",
  "olive-charm-necklace",
  "gold-ounce",
];

/** Imported pieces aren't new arrivals: date them back so the automatic 14-day "New" badge stays off. */
const IMPORTED_AT = new Date(Date.now() - 30 * 864e5);

async function main() {
  // 1. Categories
  const categoryIds = new Map<string, string>();
  for (const [i, { slug, titleAr, titleEn }] of instagram.categories.entries()) {
    const c = await db.category.upsert({
      where: { slug },
      create: { slug, titleAr, titleEn, order: (i + 1) * 10 },
      update: { titleAr, titleEn, order: (i + 1) * 10 },
    });
    categoryIds.set(slug, c.id);
    console.log(`✓ category ${slug}`);
  }

  // 2. Pieces + photos
  for (const [i, p] of products.entries()) {
    const data = {
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      descriptionAr: p.descriptionAr,
      descriptionEn: p.descriptionEn,
      karat: `K${p.karat.replace(/\D/g, "")}` as Karat,
      categoryId: categoryIds.get(p.category)!,
      isFeatured: p.featured,
      isNew: p.isNew,
      isPublished: true,
      order: (i + 1) * 10,
    };
    const product = await db.product.upsert({
      where: { slug: p.slug },
      create: { slug: p.slug, ...data, weightGrams: p.weightGrams, createdAt: IMPORTED_AT },
      update: data,
      include: { images: true },
    });

    if (product.images.length === 0) {
      for (const [order, src] of p.images.entries()) {
        const file = path.join(process.cwd(), "public", src.replace(/^\/+/, ""));
        // Same processing as admin uploads: max 2000px, JPG (SVG placeholders are rendered to JPG)
        const { data: jpg, info } = await sharp(await readFile(file), { density: 200 })
          .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
          .flatten({ background: "#FAF7F2" })
          .jpeg({ quality: 82, mozjpeg: true })
          .toBuffer({ resolveWithObject: true });
        const key = `products/${product.id}/${randomUUID()}.jpg`;
        await imageStorage().put(key, jpg, { contentType: "image/jpeg", width: info.width, height: info.height, originalName: path.basename(file) });
        await db.productImage.create({ data: { productId: product.id, blobKey: key, width: info.width, height: info.height, order } });
      }
      console.log(`✓ piece ${p.slug} (${p.images.length} photo${p.images.length === 1 ? "" : "s"} uploaded)`);
    } else {
      console.log(`✓ piece ${p.slug} (photos already there)`);
    }
  }

  const hidden = await db.product.updateMany({
    where: { slug: { in: REPLACED_SLUGS }, isPublished: true },
    data: { isPublished: false, isFeatured: false },
  });
  console.log(`✓ ${hidden.count} older duplicate piece(s) hidden`);

  // 3. Admin user
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters");
    const passwordHash = await bcrypt.hash(password, 12);
    await db.adminUser.upsert({
      where: { email },
      create: { email, passwordHash, name: process.env.ADMIN_NAME || "Youssef El Halabi" },
      update: { passwordHash },
    });
    console.log(`✓ admin user ${email}`);
  } else {
    console.log("! ADMIN_EMAIL / ADMIN_PASSWORD not set: no admin user created");
  }
}

main()
  .then(() => console.log("\nSeed complete."))
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
