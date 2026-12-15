import sharp from "sharp";
import { inspectDisplayOriginal } from "@/lib/kitchenDisplayOriginals";

export const PUBLIC_VISUAL_VARIANTS = {
  small: { width: 1080, height: 2160, quality: 92, maxBytes: 2 * 1024 * 1024 },
  standard: { width: 1920, height: 2160, quality: 94, maxBytes: 3 * 1024 * 1024 },
  high: { width: 3840, height: 4320, quality: 95, maxBytes: 5 * 1024 * 1024 },
} as const;

export async function preparePublicVisual(bytes: Buffer, contentType: string, filename: string) {
  // Same static-format, decoding, pixel and byte validation as TV. Only derivatives are encoded.
  const original = await inspectDisplayOriginal(bytes, contentType, filename);
  async function variant(key: keyof typeof PUBLIC_VISUAL_VARIANTS) {
    const options = PUBLIC_VISUAL_VARIANTS[key];
    for (const quality of [options.quality, 88, 80, 70, 55]) {
      const result = await sharp(bytes, { failOn: "error", limitInputPixels: 16_777_216 })
        .rotate().resize({ width: options.width, height: options.height, fit: "inside", withoutEnlargement: true })
        .webp({ quality, effort: 4 }).toBuffer();
      if (result.length <= options.maxBytes) return result;
    }
    throw new Error("VARIANT_TOO_LARGE");
  }
  const small = await variant("small");
  const standard = await variant("standard");
  const high = await variant("high");
  return { original, small, standard, high, storedBytes: bytes.length + small.length + standard.length + high.length };
}
