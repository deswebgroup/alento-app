import { createHash } from "node:crypto";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { inspectDisplayOriginal } from "@/lib/kitchenDisplayOriginals";

describe("validación de originales de publicidad", () => {
  it.each(["png", "jpeg", "webp"] as const)("conserva exactamente los bytes de %s", async format => {
    const bytes = await sharp({ create: { width: 1920, height: 1080, channels: 3, background: "#e22a17" } }).toFormat(format).toBuffer();
    const hash = createHash("sha256").update(bytes).digest("hex");
    const result = await inspectDisplayOriginal(bytes, "image/" + format, "campaña." + format);
    expect(result).toEqual({ sha256: hash, filename: "campaña." + format, contentType: "image/" + format, sizeBytes: bytes.length, width: 1920, height: 1080 });
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(hash);
  });
  it("rechaza archivos inválidos, formato declarado falso y dimensiones excesivas", async () => {
    const png = await sharp({ create: { width: 32, height: 32, channels: 3, background: "#fff" } }).png().toBuffer();
    await expect(inspectDisplayOriginal(png, "image/jpeg", "fake.jpg")).rejects.toThrow();
    await expect(inspectDisplayOriginal(Buffer.from("no es imagen"), "image/png", "fake.png")).rejects.toThrow();
    const tooWide = await sharp({ create: { width: 8193, height: 1, channels: 3, background: "#fff" } }).png().toBuffer();
    await expect(inspectDisplayOriginal(tooWide, "image/png", "wide.png")).rejects.toThrow();
  });
});
