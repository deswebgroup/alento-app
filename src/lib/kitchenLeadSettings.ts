import { prisma } from "@/lib/prisma";
import { ORDER_KITCHEN_LEAD_MINUTES } from "@/lib/orderScheduling";

export const KITCHEN_LEAD_KEY = "kitchen_preparation_settings";
export const KITCHEN_LEAD_OPTIONS = [15, 20, 25, 30, 35, 40, 45, 50, 60];

export async function readKitchenLeadMinutes() {
  const saved = await prisma.appSetting.findUnique({ where: { key: KITCHEN_LEAD_KEY }, select: { value: true } });
  const raw = saved?.value && typeof saved.value === "object" && !Array.isArray(saved.value)
    ? Number((saved.value as { leadMinutes?: unknown }).leadMinutes)
    : ORDER_KITCHEN_LEAD_MINUTES;
  return KITCHEN_LEAD_OPTIONS.includes(raw) ? raw : ORDER_KITCHEN_LEAD_MINUTES;
}
