import { describe, expect, it } from "vitest";
import { DEFAULT_DISPLAY_SETTINGS, MAX_SLIDE_BYTES, MAX_ORIGINAL_BYTES, displayImageUrl, parseDisplaySettings, presentKitchenDisplayOrders, type DisplayOrderInput } from "@/lib/kitchenDisplay";

const now = new Date("2026-12-14T18:00:00Z");
const order: DisplayOrderInput = {
  id: 99, sequenceNumber: 142, source: "POS", status: "PREPARING", fulfillmentType: "STORE", scheduledFor: null,
  items: [{ product: { category: { slug: "pizzas" } } }],
};
describe("pantalla cliente (proyección de solo lectura)", () => {
  it("reutiliza el código comercial y solo devuelve los tres campos permitidos", () => {
    expect(presentKitchenDisplayOrders([order], now, 30)).toEqual([{ code: "POS-0142", fulfillmentType: "STORE", stage: "PREPARING" }]);
  });
  it("mapea las tres etapas reales y excluye domicilios, finalizados, cancelados y borradores", () => {
    const rows: DisplayOrderInput[] = [
      { ...order, status: "CONFIRMED", sequenceNumber: 1 },
      { ...order, status: "PREPARED", sequenceNumber: 2 },
      { ...order, status: "READY", fulfillmentType: "PICKUP", source: "WEB", sequenceNumber: 3 },
      { ...order, fulfillmentType: "DELIVERY" },
      { ...order, status: "COMPLETED" }, { ...order, status: "CANCELED" }, { ...order, status: "DRAFT" },
    ];
    expect(presentKitchenDisplayOrders(rows, now, 30).map(row => row.stage)).toEqual(["PREPARING", "PREPARED", "READY"]);
  });
  it("respeta ventana configurable y no anuncia preparación de bebidas", () => {
    const scheduled = { ...order, scheduledFor: new Date("2026-12-14T18:45:00Z") };
    expect(presentKitchenDisplayOrders([scheduled], now, 30)).toEqual([]);
    expect(presentKitchenDisplayOrders([scheduled], now, 45)).toHaveLength(1);
    const beverage = { ...order, items: [{ product: { category: { slug: "bebidas" } } }] };
    expect(presentKitchenDisplayOrders([beverage], now, 30)).toEqual([]);
    expect(presentKitchenDisplayOrders([{ ...beverage, status: "READY" }], now, 30)).toHaveLength(1);
  });
});
describe("configuración de pantalla cliente", () => {
  const slide = { id: "test", active: true, imageUrl: "data:image/webp;base64,AAAA" };
  it("acepta configuración vacía y orden de diapositivas", () => {
    expect(parseDisplaySettings(DEFAULT_DISPLAY_SETTINGS)).toEqual(DEFAULT_DISPLAY_SETTINGS);
    expect(parseDisplaySettings({ seconds: 8, slides: [slide] })).toEqual({ seconds: 8, slides: [slide] });
  });
  it("acepta hasta un MiB decodificado, sin rechazar el WebP anterior", () => {
    const imageUrl = "data:image/webp;base64," + Buffer.alloc(MAX_SLIDE_BYTES).toString("base64");
    expect(parseDisplaySettings({ seconds: 10, slides: [{ ...slide, imageUrl }] })).not.toBeNull();
    const tooLarge = "data:image/webp;base64," + Buffer.alloc(MAX_SLIDE_BYTES + 1).toString("base64");
    expect(parseDisplaySettings({ seconds: 10, slides: [{ ...slide, imageUrl: tooLarge }] })).toBeNull();
  });
  it("acepta originales 4K y conserva promociones anteriores sin aceptar URLs arbitrarias", () => {
    const original = { sha256: "a".repeat(64), filename: "campaña.png", contentType: "image/png", sizeBytes: MAX_ORIGINAL_BYTES, width: 3840, height: 2160 };
    const next = { id: "original", active: true, original, imageUrl: displayImageUrl(original.sha256) };
    expect(parseDisplaySettings({ seconds: 10, slides: [slide, next] })).toEqual({ seconds: 10, slides: [slide, next] });
    expect(parseDisplaySettings({ seconds: 10, slides: [{ ...next, imageUrl: "https://example.com/other.png" }] })).toBeNull();
    expect(parseDisplaySettings({ seconds: 10, slides: [{ ...next, original: { ...original, sizeBytes: MAX_ORIGINAL_BYTES + 1 } }] })).toBeNull();
    expect(parseDisplaySettings({ seconds: 10, slides: [{ ...next, original: { ...original, width: 9000 } }] })).toBeNull();
  });
  it("rechaza URLs externas, SVG, duplicados, tiempos inválidos y exceso de imágenes", () => {
    expect(parseDisplaySettings({ seconds: 0, slides: [] })).toBeNull();
    expect(parseDisplaySettings({ seconds: 10, slides: [slide, slide] })).toBeNull();
    for (const imageUrl of ["https://example.com/promo.jpg", "data:image/svg+xml;base64,AAAA", "data:image/webp;base64," + "A".repeat(4 * Math.ceil((MAX_SLIDE_BYTES + 3) / 3))]) {
      expect(parseDisplaySettings({ seconds: 10, slides: [{ ...slide, imageUrl }] })).toBeNull();
    }
    expect(parseDisplaySettings({ seconds: 10, slides: Array.from({ length: 7 }, (_, index) => ({ ...slide, id: String(index) })) })).toBeNull();
  });
});
