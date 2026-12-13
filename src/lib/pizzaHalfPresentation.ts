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
export const publicPurchasePrimaryClass = "min-h-12 rounded-xl bg-[#c91823] px-4 text-[15px] font-bold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-[#343438] disabled:text-white/65";
export const publicPurchaseConfirmClass = publicPurchasePrimaryClass;
export const publicPurchaseBackClass = "min-h-12 min-w-12 rounded-xl border border-white/30 bg-[#212124] px-3 text-xl font-bold text-white focus-visible:outline-2 focus-visible:outline-white";
export const publicPurchaseFooterClass = "shrink-0 border-t border-white/15 bg-[#101012] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6";
export const publicPurchaseShellClass = "flex max-h-[96dvh] w-full flex-col overflow-hidden rounded-t-[24px] border border-white/15 bg-[#141416] font-sans text-white shadow-2xl md:max-w-[760px] md:rounded-[24px]";

export function publicPizzaStepTitles(twoFlavors: boolean) {
  return twoFlavors ? ["Tamaño", "Primera mitad", "Segunda mitad"] : ["Tamaño"];
}

export function publicCustomPizzaStepTitles(mode: CustomPizzaMode | null) {
  return mode === "HALF_HALF" ? ["Tamaño", "Primera mitad", "Segunda mitad"] : ["Tamaño", "Ingredientes"];
}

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


// Present the existing canonical builder validation, without copying business rules.
export function purchaseValidationError(build: () => unknown): string | undefined {
  try { build(); return undefined; }
  catch (error) { return error instanceof Error ? error.message || "Revisa la configuración." : "Revisa la configuración."; }
}
