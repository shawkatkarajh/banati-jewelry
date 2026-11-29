import { imageStorage } from "@/lib/storage";

/**
 * Streams a product photo from Netlify Blobs: /img/products/{productId}/{uuid}.jpg
 * Keys are unique per upload and never change, so the response is cached forever.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const { key: parts } = await params;
  if (!parts?.length || parts.some((p) => p === ".." || p === "." || p.includes("\\"))) {
    return new Response("Not found", { status: 404 });
  }
  const blob = await imageStorage().get(parts.join("/"));
  if (!blob) return new Response("Not found", { status: 404 });
  return new Response(blob.data, {
    headers: {
      "Content-Type": blob.metadata?.contentType || "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Length": String(blob.data.byteLength),
    },
  });
}
