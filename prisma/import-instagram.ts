/**
 * Adds the categories and pieces from data/instagram-products.json that are missing.
 * Add-only: existing categories, pieces, photos and admin users are never changed.
 *
 *   npx tsx prisma/import-instagram.ts          shows the target database and what would be added
 *   npx tsx prisma/import-instagram.ts --write  adds them
 *
 * Live site: netlify.toml runs this with --on-request in every build. It does nothing unless the Netlify
 * environment variable IMPORT_INSTAGRAM is "yes". Remove the variable after the import, otherwise a
 * piece deleted in the admin would come back with the next build.
 */
import { config } from "dotenv";
config({ path: [".env.local", ".env"], quiet: true }); // variables that are already set win

import { PrismaPg } from "@prisma/adapter-pg";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import instagram from "../data/instagram-products.json";
import { PrismaClient, type Karat } from "../src/generated/prisma/client";
import { imageStorage } from "../src/lib/storage";

if (process.argv.includes("--on-request") && process.env.IMPORT_INSTAGRAM !== "yes") {
  console.log("Instagram import not requested (IMPORT_INSTAGRAM is not \"yes\"): skipped");
  process.exit(0);
}

const url = process.env.DATABASE_URL || process.env.NETLIFY_DB_URL;
if (!url) throw new Error("Set DATABASE_URL (or NETLIFY_DB_URL) first");
const target = new URL(url);
const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname);
const write = process.argv.includes("--write") || process.argv.includes("--on-request");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

async function main() {
  console.log(`Database: ${target.pathname.slice(1)} on ${target.hostname} (${isLocal ? "LOCAL" : "REMOTE"})`);

  const [categories, products, admins] = await Promise.all([
    db.category.findMany(),
    db.product.findMany({ select: { slug: true, order: true } }),
    db.adminUser.count(),
  ]);
  const categoryIds = new Map(categories.map((c) => [c.slug, c.id]));
  const existing = new Set(products.map((p) => p.slug));
  const newCategories = instagram.categories.filter((c) => !categoryIds.has(c.slug));
  const newProducts = instagram.products.filter((p) => !existing.has(p.slug));

  console.log(`Already there: ${categories.length} categories, ${products.length} pieces, ${admins} admin user(s)`);
  console.log(`To add: ${newCategories.length} categories (${newCategories.map((c) => c.slug).join(", ") || "none"}), ${newProducts.length} pieces`);
  for (const c of instagram.categories) {
    const current = categories.find((x) => x.slug === c.slug);
    if (current && (current.titleAr !== c.titleAr || current.titleEn !== c.titleEn)) {
      console.log(`Title differs, left as is: ${c.slug} is "${current.titleEn}", the file says "${c.titleEn}"`);
    }
  }
  if (!write) return console.log("\nNothing was written. Run again with --write to add them.");
  // Otherwise storage falls back to this computer and the live photos would be broken
  const liveStore = process.env.NETLIFY_BLOBS_CONTEXT || (process.env.NETLIFY_SITE_ID && process.env.NETLIFY_AUTH_TOKEN);
  if (!isLocal && !liveStore) {
    throw new Error("Remote database, but Netlify Blobs is not reachable from here: the photos would not reach the live site");
  }

  let categoryOrder = Math.max(0, ...categories.map((c) => c.order));
  for (const { slug, titleAr, titleEn } of newCategories) {
    const c = await db.category.create({ data: { slug, titleAr, titleEn, order: (categoryOrder += 10) } });
    categoryIds.set(slug, c.id);
  }

  const firstOrder = Math.max(0, ...products.map((p) => p.order));
  // Dated back so the automatic 14-day "New" badge stays off
  const createdAt = new Date(Date.now() - 30 * 864e5);
  const queue = newProducts.map((p, i) => ({ p, order: firstOrder + (i + 1) * 10 }));

  async function worker() {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const { p, order } = job;
      const id = randomUUID();
      const images = [];
      for (const [i, src] of p.images.entries()) {
        const file = path.join(process.cwd(), "public", src.replace(/^\/+/, ""));
        const { data, info } = await sharp(await readFile(file))
          .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
          .jpeg({ quality: 82, mozjpeg: true })
          .toBuffer({ resolveWithObject: true });
        const blobKey = `products/${id}/${randomUUID()}.jpg`;
        await imageStorage().put(blobKey, data, { contentType: "image/jpeg", width: info.width, height: info.height, originalName: path.basename(file) });
        images.push({ blobKey, width: info.width, height: info.height, order: i });
      }
      // Created last, together with its photos: an interrupted run never leaves a piece without photos
      await db.product.create({
        data: {
          id,
          slug: p.slug,
          nameAr: p.nameAr,
          nameEn: p.nameEn,
          karat: `K${p.karat.replace(/\D/g, "")}` as Karat,
          weightGrams: p.weightGrams,
          categoryId: categoryIds.get(p.category)!,
          isFeatured: p.featured,
          isNew: p.isNew,
          order,
          createdAt,
          images: { create: images },
        },
      });
    }
  }
  await Promise.all(Array.from({ length: 5 }, worker));
  console.log(`\nAdded ${newCategories.length} categories and ${newProducts.length} pieces.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
