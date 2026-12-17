import { prisma } from "@/lib/prisma";
import { publicReferencePrice, isTwoFlavorReference, type ReferenceProduct } from "@/lib/publicReferencePrice";
import { cache } from "react";
export const publicSeoProductWhere = {
  active: true, visibleInPos: true,
  category: { active: true, visibleInPos: true, slug: { notIn: ["insumos", "ingredientes"] } },
} satisfies import("@prisma/client").Prisma.ProductWhereInput;
export const getSeoPriceContext = cache(async () => {
  const [sizes, flavors] = await Promise.all([
    prisma.pizzaSize.findMany({ where: { active: true }, select: { basePrice: true } }),
    prisma.product.findMany({ where: { ...publicSeoProductWhere, type: "PIZZA_SINGLE" }, select: { basePrice: true } }),
  ]);
  return { sizes: sizes.map(s => Number(s.basePrice)), flavors: flavors.map(p => Number(p.basePrice ?? 0)) };
});
export function seoReference(product: ReferenceProduct, context: Awaited<ReturnType<typeof getSeoPriceContext>>, comboMax?: number | null) {
  const price = publicReferencePrice(product, context.sizes, context.flavors);
  const from = product.type === "PIZZA_SINGLE" || product.type === "PIZZA_CUSTOM" || isTwoFlavorReference(product) || (product.type === "COMBO" && comboMax != null && comboMax !== price);
  return { price: price != null && Number.isFinite(price) && price > 0 ? price : null, from };
}
