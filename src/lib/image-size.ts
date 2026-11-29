import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Reads the pixel size of a JPEG or PNG in /public at build time (server only).
 * Used to declare og:image:width/height so link previews render on the first share.
 * Returns null for other formats or unreadable files.
 */
export function getPublicImageSize(publicPath: string): { width: number; height: number } | null {
  try {
    const buf = readFileSync(path.join(process.cwd(), "public", publicPath.replace(/^\/+/, "")));
    // PNG: width/height in the IHDR chunk
    if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    // JPEG: walk the markers to the first start-of-frame (SOF0..SOF15, excluding DHT/JPG/DAC)
    if (buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2;
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) {
          i++;
          continue;
        }
        const marker = buf[i + 1];
        const length = buf.readUInt16BE(i + 2);
        const isSOF = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
        if (isSOF) return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
        i += 2 + length;
      }
    }
  } catch {
    /* fall through */
  }
  return null;
}
