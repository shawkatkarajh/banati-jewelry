import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { storeProductImage, UploadError } from "@/lib/images";

export const runtime = "nodejs";

/**
 * Upload one product photo (multipart: file, productId). Admins only (also enforced by middleware).
 * Returns { key, width, height, url }.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const productId = String(form?.get("productId") ?? "");
  if (!(file instanceof File)) return NextResponse.json({ error: "bad_type" }, { status: 400 });

  try {
    const img = await storeProductImage(productId, file);
    return NextResponse.json({ ...img, url: `/img/${img.key}` });
  } catch (err) {
    if (err instanceof UploadError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("[upload]", err);
    return NextResponse.json({ error: "upload" }, { status: 500 });
  }
}
