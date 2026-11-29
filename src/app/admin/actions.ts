"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth, signOut } from "@/auth";
import { db } from "@/lib/db";
import { deleteImageBlobs } from "@/lib/images";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) throw new Error("unauthorized");
  return session.user;
}

/** Refresh every public page (home, collection, piece pages) so changes show immediately. */
function refreshPublicSite() {
  revalidatePath("/[locale]", "layout");
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70) || "piece";

async function uniqueSlug(base: string, excludeId?: string) {
  let slug = base;
  for (let n = 2; ; n++) {
    const clash = await db.product.findFirst({ where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) }, select: { id: true } });
    if (!clash) return slug;
    slug = `${base}-${n}`;
  }
}

const imageSchema = z.object({ key: z.string().min(1).max(300), width: z.number().int().positive(), height: z.number().int().positive() });

const productSchema = z.object({
  id: z.string().uuid(),
  nameAr: z.string().trim().min(1).max(120),
  nameEn: z.string().trim().min(1).max(120),
  descriptionAr: z.string().trim().max(1000).optional().default(""),
  descriptionEn: z.string().trim().max(1000).optional().default(""),
  categoryId: z.string().uuid(),
  karat: z.enum(["K18", "K21", "K24"]),
  weightGrams: z.number().positive().max(10000).nullable().optional(),
  isNew: z.boolean(),
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
  images: z.array(imageSchema).min(1).max(20),
});

export type SaveProductInput = z.input<typeof productSchema>;
export type SaveResult = { ok: true; id: string } | { ok: false; error: string; fields?: string[] };

export async function saveProduct(input: SaveProductInput): Promise<SaveResult> {
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "invalid", fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))] };
  }
  const p = parsed.data;
  // Photos must belong to this piece's folder in the store
  if (p.images.some((img) => !img.key.startsWith(`products/${p.id}/`))) return { ok: false, error: "invalid", fields: ["images"] };

  const existing = await db.product.findUnique({ where: { id: p.id }, include: { images: true } });
  const keep = new Set(p.images.map((i) => i.key));
  const removedKeys = existing?.images.filter((i) => !keep.has(i.blobKey)).map((i) => i.blobKey) ?? [];

  const data = {
    nameAr: p.nameAr,
    nameEn: p.nameEn,
    descriptionAr: p.descriptionAr || null,
    descriptionEn: p.descriptionEn || null,
    categoryId: p.categoryId,
    karat: p.karat,
    weightGrams: p.weightGrams ?? null,
    isNew: p.isNew,
    isFeatured: p.isFeatured,
    isPublished: p.isPublished,
  };

  await db.$transaction(async (tx) => {
    if (existing) {
      // The slug (URL) stays the same after creation, so links already shared keep working
      await tx.product.update({ where: { id: p.id }, data });
    } else {
      const maxOrder = await tx.product.aggregate({ _max: { order: true } });
      await tx.product.create({
        data: { id: p.id, slug: await uniqueSlug(slugify(p.nameEn)), order: (maxOrder._max.order ?? 0) + 10, ...data },
      });
    }
    await tx.productImage.deleteMany({ where: { productId: p.id, blobKey: { notIn: [...keep] } } });
    for (const [order, img] of p.images.entries()) {
      await tx.productImage.upsert({
        where: { blobKey: img.key },
        create: { productId: p.id, blobKey: img.key, width: img.width, height: img.height, order },
        update: { order },
      });
    }
  });

  await deleteImageBlobs(removedKeys);
  refreshPublicSite();
  revalidatePath("/admin", "layout");
  return { ok: true, id: p.id };
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return;
  const images = await db.productImage.findMany({ where: { productId: id }, select: { blobKey: true } });
  await db.product.delete({ where: { id } }); // images cascade; events keep their history (productId → null)
  await deleteImageBlobs(images.map((i) => i.blobKey));
  refreshPublicSite();
  revalidatePath("/admin", "layout");
}

export async function setPublished(id: string, isPublished: boolean) {
  await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return;
  await db.product.update({ where: { id }, data: { isPublished } });
  refreshPublicSite();
  revalidatePath("/admin", "layout");
}

/** Deletes a photo uploaded in the form but removed before the piece was saved. */
export async function discardUpload(productId: string, key: string) {
  await requireAdmin();
  if (!key.startsWith(`products/${productId}/`)) return;
  const inDb = await db.productImage.findUnique({ where: { blobKey: key }, select: { id: true } });
  if (!inDb) await deleteImageBlobs([key]);
}

export async function signOutAction() {
  await signOut({ redirectTo: "/admin/login" });
}
