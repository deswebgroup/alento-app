import { orderCode } from "@/lib/orderCode";
import { isInKitchenWindow } from "@/lib/orderScheduling";
import type { FulfillmentType, OrderStatus } from "@/lib/orderWorkflow";

export type DisplayStage = "PREPARING" | "PREPARED" | "READY";
export type DisplayOrder = { code: string; fulfillmentType: "STORE" | "PICKUP"; stage: DisplayStage };
export type DisplayOrderInput = {
  id: number; sequenceNumber: number | null; source: string; status: OrderStatus;
  fulfillmentType: FulfillmentType; scheduledFor: Date | string | null;
  items: { product: { category: { slug: string } | null } | null }[];
};

export function presentKitchenDisplayOrders(orders: DisplayOrderInput[], now: Date, leadMinutes: number): DisplayOrder[] {
  return orders.flatMap((order): DisplayOrder[] => {
    if (order.fulfillmentType !== "STORE" && order.fulfillmentType !== "PICKUP") return [];
    if (!isInKitchenWindow(order.scheduledFor, now, leadMinutes)) return [];
    const stage = order.status === "CONFIRMED" ? "PREPARING" : order.status;
    if (stage !== "PREPARING" && stage !== "PREPARED" && stage !== "READY") return [];
    if (stage === "PREPARING" && !order.items.some(item => item.product?.category?.slug !== "bebidas")) return [];
    return [{ code: orderCode(order.sequenceNumber ?? order.id, order.source), fulfillmentType: order.fulfillmentType, stage }];
  });
}

export const DISPLAY_SETTING_KEY = "kitchen.customer_display";
export const DISPLAY_ORIGINAL_SETTING_KEY = "kitchen.customer_display.v2";
export const DISPLAY_CONFIG_ENDPOINT = "/api/cocina/pantalla/configuracion";
export const MAX_ORIGINAL_BYTES = 20 * 1024 * 1024;
export const MAX_ORIGINAL_PIXELS = 16_777_216;
export const MAX_ORIGINAL_DIMENSION = 8192;
export const ORIGINAL_CONTENT_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
export type OriginalContentType = typeof ORIGINAL_CONTENT_TYPES[number];
export type OriginalImage = {
  sha256: string; filename: string; contentType: OriginalContentType;
  sizeBytes: number; width: number; height: number;
};
export function displayImageUrl(sha256: string) {
  return DISPLAY_CONFIG_ENDPOINT + "?image=" + sha256;
}
export function isDisplayImageHash(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
}
export function parseOriginalImage(value: unknown): OriginalImage | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Partial<OriginalImage>;
  if (!isDisplayImageHash(item.sha256) || typeof item.filename !== "string" ||
      !item.filename || item.filename.length > 180 ||
      !ORIGINAL_CONTENT_TYPES.some(type => type === item.contentType) ||
      typeof item.sizeBytes !== "number" || !Number.isInteger(item.sizeBytes) || item.sizeBytes < 1 || item.sizeBytes > MAX_ORIGINAL_BYTES ||
      typeof item.width !== "number" || !Number.isInteger(item.width) || item.width < 1 || item.width > MAX_ORIGINAL_DIMENSION ||
      typeof item.height !== "number" || !Number.isInteger(item.height) || item.height < 1 || item.height > MAX_ORIGINAL_DIMENSION ||
      item.width * item.height > MAX_ORIGINAL_PIXELS) return null;
  return { sha256: item.sha256, filename: item.filename, contentType: item.contentType as OriginalContentType, sizeBytes: item.sizeBytes, width: item.width, height: item.height };
}
export const MAX_DISPLAY_SLIDES = 6;
export const MAX_SLIDE_BYTES = 1024 * 1024;
export const SLIDE_DATA_PREFIX = "data:image/webp;base64,";
export const MAX_SLIDE_LENGTH = SLIDE_DATA_PREFIX.length + 4 * Math.ceil(MAX_SLIDE_BYTES / 3);
export const MAX_DISPLAY_BODY_BYTES = MAX_DISPLAY_SLIDES * MAX_SLIDE_LENGTH + 8192;
export const DISPLAY_ROTATION_OPTIONS = [5, 8, 10, 15, 20, 30] as const;
export type DisplaySlide = { id: string; imageUrl: string; active: boolean; original?: OriginalImage };
export type DisplaySettings = { seconds: number; slides: DisplaySlide[] };
export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = { seconds: 10, slides: [] };

export function parseDisplaySettings(value: unknown): DisplaySettings | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Partial<DisplaySettings>;
  if (!DISPLAY_ROTATION_OPTIONS.some(seconds => seconds === input.seconds) ||
      !Array.isArray(input.slides) || input.slides.length > MAX_DISPLAY_SLIDES) return null;
  const ids = new Set<string>();
  const slides: DisplaySlide[] = [];
  for (const slide of input.slides) {
    if (!slide || typeof slide !== "object" || typeof slide.id !== "string" ||
        !/^[a-zA-Z0-9_-]{1,64}$/.test(slide.id) || ids.has(slide.id) ||
        typeof slide.active !== "boolean" || typeof slide.imageUrl !== "string") return null;
    if (slide.original !== undefined) {
      const original = parseOriginalImage(slide.original);
      if (!original || slide.imageUrl !== displayImageUrl(original.sha256)) return null;
      ids.add(slide.id);
      slides.push({ id: slide.id, imageUrl: slide.imageUrl, active: slide.active, original });
      continue;
    }
    if (slide.imageUrl.length > MAX_SLIDE_LENGTH ||
        !/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(slide.imageUrl)) return null;
    const encoded = slide.imageUrl.slice(SLIDE_DATA_PREFIX.length);
    const padding = encoded.endsWith("==") ? 2 : encoded.endsWith("=") ? 1 : 0;
    if (encoded.length % 4 !== 0 || encoded.length / 4 * 3 - padding > MAX_SLIDE_BYTES) return null;
    ids.add(slide.id);
    slides.push({ id: slide.id, imageUrl: slide.imageUrl, active: slide.active });
  }
  return { seconds: input.seconds as number, slides };
}
