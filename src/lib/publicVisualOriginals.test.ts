import { createHash } from "node:crypto";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { preparePublicVisual, PUBLIC_VISUAL_VARIANTS } from "@/lib/publicVisualOriginals";

describe("public visual originals and derivatives", () => {
  it("preserves a 4K PNG and produces bounded, proportional WebP derivatives", async () => {
    const bytes = await sharp({ create: { width: 3840, height: 2160, channels: 3, background: "#d42418" } }).png().toBuffer();
    const hash = createHash("sha256").update(bytes).digest("hex");
    const result = await preparePublicVisual(bytes, "image/png", "campaign.png");
    expect(result.original).toMatchObject({ sha256: hash, width: 3840, height: 2160, sizeBytes: bytes.length, contentType: "image/png" });
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(hash);
    for (const key of ["small", "standard", "high"] as const) {
      const metadata = await sharp(result[key]).metadata();
      expect(metadata.format).toBe("webp");
      expect(metadata.width).toBe(PUBLIC_VISUAL_VARIANTS[key].width);
      expect(Math.abs(metadata.height! - PUBLIC_VISUAL_VARIANTS[key].width * 9 / 16)).toBeLessThanOrEqual(1);
      expect(result[key].length).toBeLessThanOrEqual(PUBLIC_VISUAL_VARIANTS[key].maxBytes);
    }
  }, 30000);
  it("does not upscale a smaller file and rejects forged formats", async () => {
    const bytes = await sharp({ create: { width: 480, height: 960, channels: 3, background: "#f99" } }).jpeg().toBuffer();
    const result = await preparePublicVisual(bytes, "image/jpeg", "portrait.jpg");
    expect(await sharp(result.high).metadata()).toMatchObject({ width: 480, height: 960 });
    await expect(preparePublicVisual(bytes, "image/png", "fake.png")).rejects.toThrow();
  }, 30000);
});
