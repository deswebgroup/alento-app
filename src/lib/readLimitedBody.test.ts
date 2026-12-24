import { describe, expect, it } from "vitest";
import { BodyTooLarge, readLimitedBytes } from "@/lib/readLimitedBody";
describe("bounded image request reader", () => {
  it("accepts the exact maximum and rejects a streamed body above it", async () => {
    const body = new Uint8Array(16);
    expect((await readLimitedBytes(new Request("https://example.invalid", { method: "POST", body }), 16)).length).toBe(16);
    await expect(readLimitedBytes(new Request("https://example.invalid", { method: "POST", body }), 15)).rejects.toBeInstanceOf(BodyTooLarge);
  });
  it("rejects declared excess before reading", async () => {
    const request = new Request("https://example.invalid", { method: "POST", body: "x", headers: { "content-length": "21" } });
    await expect(readLimitedBytes(request, 20)).rejects.toBeInstanceOf(BodyTooLarge);
    expect(request.bodyUsed).toBe(false);
  });
});
