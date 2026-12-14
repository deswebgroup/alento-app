import { createHash } from "node:crypto";
import sharp from "sharp";
import { MAX_ORIGINAL_BYTES, MAX_ORIGINAL_DIMENSION, MAX_ORIGINAL_PIXELS, ORIGINAL_CONTENT_TYPES, parseOriginalImage, type OriginalImage } from "@/lib/kitchenDisplay";

// Se valida la decodificación, pero jamás se vuelve a codificar ni se modifica el archivo.
export async function inspectDisplayOriginal(bytes: Buffer, contentType: string, filename: string): Promise<OriginalImage> {
  if (!bytes.length || bytes.length > MAX_ORIGINAL_BYTES ||
      !ORIGINAL_CONTENT_TYPES.some(type => type === contentType)) throw new Error("INVALID");
  const image = sharp(bytes, { limitInputPixels: MAX_ORIGINAL_PIXELS, failOn: "error" });
  const info = await image.metadata();
  const format = info.format === "jpeg" ? "image/jpeg" : "image/" + info.format;
  if (format !== contentType || !info.width || !info.height ||
      info.width > MAX_ORIGINAL_DIMENSION || info.height > MAX_ORIGINAL_DIMENSION ||
      info.width * info.height > MAX_ORIGINAL_PIXELS || (info.pages ?? 1) !== 1) throw new Error("INVALID");
  await image.stats();
  // EXIF 5–8 intercambia los ejes en la reproducción del navegador.
  const swapped = [5, 6, 7, 8].includes(info.orientation ?? 1);
  const original = parseOriginalImage({
    sha256: createHash("sha256").update(bytes).digest("hex"),
    filename: filename.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 180) || "publicidad",
    contentType, sizeBytes: bytes.length,
    width: swapped ? info.height : info.width, height: swapped ? info.width : info.height,
  });
  if (!original) throw new Error("INVALID");
  return original;
}
