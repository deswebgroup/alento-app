// Solo presentación pública. El configurador y el servidor calculan el cobro.
type Base = { basePrice: unknown };
type Product = Base & {
  type: string;
  name: string;
  comboFinalMin?: number | null;
  comboFinalMax?: number | null;
};

export function publicPizzaReference(sizes: Base[], flavors: Base[]) {
  const amounts = sizes.map(size => Number(size.basePrice)).filter(Number.isFinite);
  const dough = amounts.length ? Math.min(...amounts) : null;
  const extras = flavors.map(item => Number(item.basePrice ?? 0)).filter(Number.isFinite);
  const complete = dough == null ? [] : extras.map(extra => dough + extra).filter(n => n > 0);
  return {
    dough,
    custom: complete.length ? Math.min(...complete) : 14900,
    twoFlavors: dough != null && extras.length ? dough + Math.min(...extras) : null,
  };
}

export function publicStartingPrice(product: Product, reference: ReturnType<typeof publicPizzaReference>) {
  const base = product.basePrice == null ? null : Number(product.basePrice);
  if (product.type === "COMBO") {
    const amount = product.comboFinalMin ?? null;
    return { amount, from: amount != null && product.comboFinalMax != null && product.comboFinalMax > amount };
  }
  if (product.type === "PIZZA_CUSTOM") return { amount: reference.custom, from: true };
  if (product.type === "PIZZA_TWO_FLAVORS" || product.name.toLowerCase().includes("2 sabores")) {
    return { amount: reference.twoFlavors, from: true };
  }
  if (product.type === "PIZZA_SINGLE") {
    return { amount: reference.dough == null ? null : reference.dough + (base ?? 0), from: true };
  }
  return { amount: base, from: false };
}
