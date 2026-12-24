export type ReferenceProduct = { type: string; name: string; basePrice: number | null };
export function isTwoFlavorReference(product: ReferenceProduct) {
  return product.type === "PIZZA_TWO_FLAVORS" || product.name.toLowerCase().includes("2 sabores");
}
export function publicReferencePrice(product: ReferenceProduct, sizes: number[], flavors: number[]): number | null {
  const minSize = sizes.length ? Math.min(...sizes) : 0;
  if (product.type === "PIZZA_CUSTOM") {
    if (!sizes.length) return null;
    const prices = flavors.map(price => minSize + price).filter(price => Number.isFinite(price) && price > 0);
    return prices.length ? Math.min(...prices) : null;
  }
  if (isTwoFlavorReference(product)) return sizes.length && flavors.length ? minSize + Math.min(...flavors) : null;
  if (product.type === "PIZZA_SINGLE") return sizes.length ? minSize + (product.basePrice ?? 0) : null;
  return product.basePrice;
}
