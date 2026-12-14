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
export const MAX_DISPLAY_SLIDES = 6;
export const MAX_SLIDE_BYTES = 1024 * 1024;
export const SLIDE_DATA_PREFIX = "data:image/webp;base64,";
export const MAX_SLIDE_LENGTH = SLIDE_DATA_PREFIX.length + 4 * Math.ceil(MAX_SLIDE_BYTES / 3);
export const MAX_DISPLAY_BODY_BYTES = MAX_DISPLAY_SLIDES * MAX_SLIDE_LENGTH + 8192;
export const DISPLAY_ROTATION_OPTIONS = [5, 8, 10, 15, 20, 30] as const;
export type DisplaySlide = { id: string; imageUrl: string; active: boolean };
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
        typeof slide.active !== "boolean" || typeof slide.imageUrl !== "string" ||
        slide.imageUrl.length > MAX_SLIDE_LENGTH ||
        !/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(slide.imageUrl)) return null;
    const encoded = slide.imageUrl.slice(SLIDE_DATA_PREFIX.length);
    const padding = encoded.endsWith("==") ? 2 : encoded.endsWith("=") ? 1 : 0;
    if (encoded.length % 4 !== 0 || encoded.length / 4 * 3 - padding > MAX_SLIDE_BYTES) return null;
    ids.add(slide.id);
    slides.push({ id: slide.id, imageUrl: slide.imageUrl, active: slide.active });
  }
  return { seconds: input.seconds as number, slides };
}
