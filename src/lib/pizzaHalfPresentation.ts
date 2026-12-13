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

// Shared public purchase presentation, with no pricing or quantity rules.
export const publicPurchasePrimaryClass = "h-11 rounded-full bg-[linear-gradient(135deg,#e21a22,#ff2933)] px-3 sm:px-5 text-[10px] font-black uppercase tracking-[0.04em] text-white shadow-[0_10px_24px_rgba(226,26,34,.20)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50";
export const publicPurchaseConfirmClass = "h-11 rounded-full bg-[linear-gradient(135deg,#e21a22,#ff2933)] px-3 sm:px-5 text-[10px] font-black uppercase tracking-[0.04em] text-white shadow-[0_10px_24px_rgba(226,26,34,.22)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/35 disabled:shadow-none";
export const publicPurchaseBackClass = "h-11 min-w-11 rounded-full border border-white/[0.13] bg-white/[0.035] px-3 text-[10px] font-bold text-white/62 transition hover:bg-white/[0.07] hover:text-white sm:px-4";
export const publicPurchaseFooterClass = "shrink-0 border-t border-white/[0.08] bg-[#090a0b]/96 px-5 py-4 backdrop-blur-xl sm:px-6";

export function pizzaIngredientPanelClass(half: PizzaHalf | undefined, dark: boolean) {
  return half === undefined
    ? dark ? "border-emerald-500/40 bg-emerald-500/10" : "border-emerald-200 bg-emerald-50"
    : pizzaHalfPanelClass(half, dark);
}

export function pizzaIngredientChoiceClass(half: PizzaHalf | undefined, selected: boolean, dark: boolean) {
  return "min-h-11 break-words rounded-lg border p-2 text-left alento-ui-control disabled:opacity-40 " + (
    selected
      ? half === 1 ? "border-red-500 bg-red-700 text-white"
        : half === 2 ? "border-sky-500 bg-sky-700 text-white"
        : "border-neutral-900 bg-neutral-900 text-white"
      : dark ? "border-white/20 bg-white/5 text-white" : "border-neutral-200 bg-white text-neutral-800"
  );
}
