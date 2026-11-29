/**
 * Product photo storage: Netlify Blobs store "product-images".
 *
 * - On Netlify, and locally under `netlify dev`, the Blobs context is provided automatically.
 * - From your own computer to the live store (e.g. for the seed script): set NETLIFY_SITE_ID
 *   and NETLIFY_AUTH_TOKEN.
 * - Plain `next dev` without Netlify: files go to .data/blobs/ (development only).
 */
import { getStore, type Store } from "@netlify/blobs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

export const STORE_NAME = "product-images";

export type BlobMetadata = { contentType: string; width: number; height: number; originalName: string };

type Storage = {
  put(key: string, data: Buffer, metadata: BlobMetadata): Promise<void>;
  get(key: string): Promise<{ data: ArrayBuffer; metadata: BlobMetadata } | null>;
  delete(key: string): Promise<void>;
};

function netlifyStorage(store: Store): Storage {
  return {
    async put(key, data, metadata) {
      // Copy into a standalone ArrayBuffer (Node Buffers can share a larger pool)
      const body = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
      await store.set(key, body, { metadata });
    },
    async get(key) {
      const res = await store.getWithMetadata(key, { type: "arrayBuffer" });
      return res ? { data: res.data, metadata: res.metadata as BlobMetadata } : null;
    },
    async delete(key) {
      await store.delete(key);
    },
  };
}

const LOCAL_ROOT = path.join(process.cwd(), ".data", "blobs", STORE_NAME);
const localPath = (key: string) => path.join(LOCAL_ROOT, ...key.split("/").filter((p) => p && p !== ".." && p !== "."));

const localStorage: Storage = {
  async put(key, data, metadata) {
    const file = localPath(key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, data);
    await writeFile(`${file}.meta.json`, JSON.stringify(metadata));
  },
  async get(key) {
    try {
      const file = localPath(key);
      const [buf, meta] = await Promise.all([readFile(file), readFile(`${file}.meta.json`, "utf8")]);
      return { data: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, metadata: JSON.parse(meta) };
    } catch {
      return null;
    }
  },
  async delete(key) {
    const file = localPath(key);
    await rm(file, { force: true });
    await rm(`${file}.meta.json`, { force: true });
  },
};

let cached: Storage | null = null;

export function imageStorage(): Storage {
  if (cached) return cached;
  const siteID = process.env.NETLIFY_SITE_ID;
  const token = process.env.NETLIFY_AUTH_TOKEN;
  if (siteID && token) {
    cached = netlifyStorage(getStore({ name: STORE_NAME, siteID, token, consistency: "strong" }));
    return cached;
  }
  try {
    cached = netlifyStorage(getStore({ name: STORE_NAME, consistency: "strong" }));
  } catch (err) {
    if (process.env.NODE_ENV === "production" && process.env.NETLIFY) throw err;
    console.warn("[storage] Netlify Blobs not available here; using .data/blobs (development only)");
    cached = localStorage;
  }
  return cached;
}
