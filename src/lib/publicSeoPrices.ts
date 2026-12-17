import { prisma } from "@/lib/prisma";
import { comboPriceRangeFromRecord } from "@/lib/comboConfiguration";
import { publicPizzaReference, publicStartingPrice } from "@/lib/publicStartingPrice";

export const publicComboPricingInclude = {
  comboPizzaRules: { include: { sizes: { include: { size: true } }, flavors: { include: { product: true } } } },
  comboGroups: { include: { options: { include: { product: true } } } },
} as const;

type Product = Parameters<typeof comboPriceRangeFromRecord>[0] & { type: string; basePrice: unknown };

export async function publicSeoPrices(products: Product[]) {
  const needsPizza = products.some(p => p.type.startsWith("PIZZA_") || p.name.toLowerCase().includes("2 sabores"));
  const needsFlavors = products.some(p => p.type === "PIZZA_CUSTOM" || p.type === "PIZZA_TWO_FLAVORS" || p.name.toLowerCase().includes("2 sabores"));
  const [sizes, flavors] = await Promise.all([
    needsPizza ? prisma.pizzaSize.findMany({ where: { active: true }, select: { basePrice: true } }) : [],
    needsFlavors ? publicFlavorBases() : [],
  ]);
  const reference = publicPizzaReference(sizes, flavors);
  return products.map(product => {
    const range = product.type === "COMBO" ? comboPriceRangeFromRecord(product) : null;
    return publicStartingPrice({
      ...product, comboFinalMin: range?.finalMin, comboFinalMax: range?.finalMax,
    }, reference);
  });
}

// /api/catalog agrega los destacados aunque pertenezcan a otra categoría.
async function publicFlavorBases() {
  const categories = await prisma.category.findMany({
    where: { active: true, visibleInPos: true, slug: { not: "insumos" } },
    select: { id: true, slug: true },
  });
  const ids = categories.filter(c => !["combos", "destacados"].includes(c.slug)).map(c => c.id);
  return prisma.product.findMany({
    where: {
      active: true, visibleInPos: true, type: "PIZZA_SINGLE",
      OR: [{ category: { id: { in: ids } } }, ...(categories.some(c => c.slug === "destacados") ? [{ featured: true }] : [])],
    },
    select: { basePrice: true },
  });
}
