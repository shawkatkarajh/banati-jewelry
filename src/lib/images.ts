import { randomUUID } from "node:crypto";
import { imageStorage } from "@/lib/storage";
import { absoluteUrl } from "@/lib/site";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MAX_SIDE = 2000;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);

export class UploadError extends Error {}

function isHeic(file: { type: string; name: string }) {
  return /image\/hei[cf]/.test(file.type) || /\.(heic|heif)$/i.test(file.name);
}

/**
 * Validates, converts (HEIC → JPG), auto-rotates, resizes (max 2000px long side) and
 * compresses an uploaded photo, then stores it in Netlify Blobs under
 * products/{productId}/{uuid}.jpg. Returns the blob key and final size.
 */
export async function storeProductImage(productId: string, file: File) {
  if (!/^[0-9a-f-]{36}$/i.test(productId)) throw new UploadError("Invalid product id");
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError("too_large");
  // Phones sometimes send HEIC with an empty or generic type: trust the extension too
  if (!ALLOWED.has(file.type) && !isHeic(file)) throw new UploadError("bad_type");

  let input: Buffer = Buffer.from(await file.arrayBuffer());
  if (isHeic(file)) {
    // sharp's prebuilt binaries can't decode HEIC (iPhone photos), so convert to JPG first
    const { default: convert } = await import("heic-convert");
    input = Buffer.from(await convert({ buffer: input, format: "JPEG", quality: 0.92 }));
  }

  // Loaded on demand so pages that only need imagePath() never load the native module
  const { default: sharp } = await import("sharp");
  const { data, info } = await sharp(input)
    .rotate() // apply the phone's EXIF orientation
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });

  const key = `products/${productId}/${randomUUID()}.jpg`;
  await imageStorage().put(key, data, {
    contentType: "image/jpeg",
    width: info.width,
    height: info.height,
    originalName: file.name.slice(0, 200),
  });
  return { key, width: info.width, height: info.height };
}

export async function deleteImageBlobs(keys: string[]) {
  await Promise.all(keys.map((key) => imageStorage().delete(key).catch((err) => console.error("[images] delete failed", key, err))));
}

/** Public URL path of a stored image (served by app/img/[...key]/route.ts). */
export function imagePath(blobKey: string) {
  return `/img/${blobKey}`;
}

/**
 * 1200×630 JPG for WhatsApp/Facebook previews, cropped by the Netlify Image CDN.
 * Absolute URL, as crawlers require.
 */
export function ogImageUrl(blobKey: string) {
  return absoluteUrl(`/.netlify/images?url=${encodeURIComponent(imagePath(blobKey))}&w=1200&h=630&fit=cover&fm=jpg&q=80`);
}
