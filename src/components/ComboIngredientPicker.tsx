"use client";

import { comboIngredientSections, type ComboIngredientDraft } from "@/lib/comboConfiguration";
import PizzaHalfIndicator from "@/components/PizzaHalfIndicator";
import { pizzaHalfPanelClass, pizzaModeChoiceClass } from "@/lib/pizzaHalfPresentation";
import type { CustomPizzaMode } from "@/lib/orderConfiguration";

export default function ComboIngredientPicker({ value, count, ingredients, onChange, theme = "light", stepSection }: {
  value: ComboIngredientDraft;
  count: number;
  ingredients: { id: number; name: string }[];
  onChange: (value: ComboIngredientDraft) => void;
  theme?: "light" | "dark";
  // Public wizard: render a single section. POS keeps the simultaneous layout.
  stepSection?: 0 | 1;
}) {
  const mode = value.mode ?? "WHOLE";
  const dark = theme === "dark";
  const sections = comboIngredientSections(value);
  const firstNames = sections[0]?.ids.map(id => ingredients.find(item => item.id === id)?.name).filter(Boolean) ?? [];
  return <div className="space-y-3">
    {stepSection !== 1 && <div className="grid grid-cols-2 gap-2">
      {(["WHOLE", "HALF_HALF"] as const).map((option: CustomPizzaMode) => <button key={option} type="button" aria-pressed={mode === option} onClick={() => onChange({...value, mode: option})} className={`min-h-12 rounded-xl border p-2 alento-ui-control ${pizzaModeChoiceClass(mode === option, dark)}`}>{option === "WHOLE" ? "Completa" : "Mitad y mitad"}</button>)}
    </div>}
    {mode === "HALF_HALF" && <PizzaHalfIndicator theme={theme} activeHalf={stepSection === undefined ? undefined : stepSection === 0 ? 1 : 2} firstSelection={firstNames.join(" + ")}/>}
    <p className={`alento-ui-body ${dark ? "text-white/80" : "text-neutral-600"}`}>Selecciona {count} ingredientes diferentes {mode === "WHOLE" ? "para toda la pizza" : stepSection === undefined ? "en cada mitad" : "para esta mitad"}. Sin recargo.</p>
    <div className={mode === "HALF_HALF" && stepSection === undefined ? "grid gap-3 lg:grid-cols-2" : "space-y-3"}>
      {sections.map(({label, ids}, index) => {
        if (stepSection !== undefined && index !== stepSection) return null;
        const field = mode === "WHOLE" ? "ingredientIds" : index === 0 ? "firstHalfIngredientIds" : "secondHalfIngredientIds";
        return <section key={field} className={`min-w-0 rounded-xl border p-3 ${mode === "WHOLE" ? dark ? "border-emerald-500/40 bg-emerald-500/10" : "border-emerald-200 bg-emerald-50" : pizzaHalfPanelClass(index === 0 ? 1 : 2, dark)}`}>
          <div className="mb-2 flex items-center justify-between gap-2 alento-ui-status"><span>{mode === "WHOLE" ? "Pizza completa" : label}</span><span>{ids.length}/{count}</span></div>
          <div className="grid grid-cols-2 gap-2">{ingredients.map(item => {
            const selected = ids.includes(item.id);
            return <button type="button" key={item.id} aria-pressed={selected} disabled={!selected && ids.length >= count} onClick={() => onChange({...value, mode, [field]: selected ? ids.filter(id => id !== item.id) : [...ids, item.id]})} className={`min-h-11 break-words rounded-lg border p-2 text-left alento-ui-control ${selected ? mode === "HALF_HALF" ? index === 0 ? "border-red-500 bg-red-700 text-white" : "border-sky-500 bg-sky-700 text-white" : "border-neutral-900 bg-neutral-900 text-white" : dark ? "border-white/20 bg-white/5 text-white" : "border-neutral-200 bg-white text-neutral-800"} disabled:opacity-40`}>{item.name}{selected ? " ✓" : ""}</button>;
          })}</div>
          {ingredients.length < count && <p role="status" className="mt-2 alento-ui-body">No hay suficientes ingredientes disponibles.</p>}
        </section>;
      })}
    </div>
  </div>;
}
