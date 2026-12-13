import type { CustomPizzaMode } from "@/lib/orderConfiguration";

// Solo presentación y navegación: no interviene en el cálculo ni el snapshot.
export type PizzaHalf = 1 | 2;
export type PizzaHalfLayout = "steps" | "columns";

export function customPizzaStepTitles(mode: CustomPizzaMode | null, layout: PizzaHalfLayout) {
  const base = ["Tamaño", "Borde", "Cómo la quieres"];
  if (mode !== "HALF_HALF") return [...base, "Ingredientes"];
  return layout === "columns"
    ? [...base, "Ingredientes de ambas mitades"]
    : [...base, "Ingredientes mitad 1", "Ingredientes mitad 2"];
}

export function pizzaModeChoiceClass(selected: boolean, dark: boolean) {
  if (selected) return dark
    ? "border-red-500 bg-red-600 text-white"
    : "border-neutral-900 bg-neutral-900 text-white";
  return dark
    ? "border-white/20 bg-white/5 text-white"
    : "border-neutral-300 bg-white text-neutral-800 hover:border-neutral-500";
}

export function pizzaHalfPanelClass(half: PizzaHalf, dark: boolean) {
  return half === 1
    ? dark ? "border-red-500/40 bg-red-500/10" : "border-red-200 bg-red-50"
    : dark ? "border-sky-500/40 bg-sky-500/10" : "border-sky-200 bg-sky-50";
}
