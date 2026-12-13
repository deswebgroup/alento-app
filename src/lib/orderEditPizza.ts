import type { CustomPizzaOrderConfiguration } from "./orderConfiguration";

export function isCustomPizzaConfiguration(value: unknown): value is CustomPizzaOrderConfiguration {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const raw = value as Partial<CustomPizzaOrderConfiguration>;
  const validId = (id: unknown) => typeof id === "number" && Number.isSafeInteger(id) && id > 0;
  return raw.kind === "PIZZA_CUSTOM" && raw.schemaVersion === 1
    && validId(raw.productId) && validId(raw.size?.id) && validId(raw.crust?.id)
    && (raw.mode === "WHOLE" || raw.mode === "HALF_HALF")
    && [raw.wholeIngredients, raw.firstHalfIngredients, raw.secondHalfIngredients].every(
      list => Array.isArray(list) && list.every(item => item && validId(item.productId)),
    );
}
export function editablePizzaProducts<T extends {id:number; name:string; type:string}>(products: T[]): T[] {
  const unique = new Map<number,T>();
  for (const product of products) {
    if (["PIZZA_CUSTOM","PIZZA_SINGLE","PIZZA_TWO_FLAVORS"].includes(product.type)) unique.set(product.id,product);
  }
  return [...unique.values()].sort((a,b) =>
    Number(b.type === "PIZZA_CUSTOM") - Number(a.type === "PIZZA_CUSTOM") || a.name.localeCompare(b.name,"es"));
}
export function isCustomPizzaItemConfiguration(value:unknown) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value) && (value as {kind?:unknown}).kind === "PIZZA_CUSTOM");
}
