"use client";

import { useState } from "react";
import { comboIngredientSections, type ComboIngredientDraft } from "@/lib/comboConfiguration";
import PizzaHalfIndicator from "@/components/PizzaHalfIndicator";
import { PublicPurchaseChoice, PurchaseSelectionPanel } from "@/components/PublicPurchaseControls";
import { pizzaIngredientPanelClass, pizzaIngredientChoiceClass, pizzaModeChoiceClass } from "@/lib/pizzaHalfPresentation";
import type { CustomPizzaMode } from "@/lib/orderConfiguration";

export default function ComboIngredientPicker({ value, count, ingredients, onChange, theme = "light", stepSection, operator = false, ingredientCatalog }: {
  value: ComboIngredientDraft;
  count: number;
  ingredients: { id: number; name: string }[];
  onChange: (value: ComboIngredientDraft) => void;
  theme?: "light" | "dark";
  // Public wizard: render a single section. POS keeps the simultaneous layout.
  stepSection?: 0 | 1;
  operator?: boolean;
  ingredientCatalog?: {id: number; ingredientGroupId?: number | null; ingredientGroupName?: string | null; ingredientGroupSortOrder?: number | null}[];
}) {
  const [query, setQuery] = useState("");
  const [groupFilter, setGroupFilter] = useState<number | "ALL" | "UNGROUPED">("ALL");
  const mode = value.mode ?? "WHOLE";
  const dark = theme === "dark";
  const sections = comboIngredientSections(value);
  const firstNames = sections[0]?.ids.map(id => ingredients.find(item => item.id === id)?.name).filter(Boolean) ?? [];
  const metadata = new Map((ingredientCatalog ?? []).map(item=>[item.id,item]));
  const groupMap = new Map<number, {id:number;name:string;sortOrder:number}>();
  if (operator) for (const ingredient of ingredients) {
    const item=metadata.get(ingredient.id);
    if(item?.ingredientGroupId != null && item.ingredientGroupName) groupMap.set(item.ingredientGroupId,{id:item.ingredientGroupId,name:item.ingredientGroupName,sortOrder:item.ingredientGroupSortOrder??9999});
  }
  const groups=[...groupMap.values()].sort((a,b)=>a.sortOrder-b.sortOrder||a.name.localeCompare(b.name,"es-CO"));
  const hasUngrouped=ingredients.some(item=>!metadata.get(item.id)?.ingredientGroupId || !groupMap.has(metadata.get(item.id)!.ingredientGroupId!));
  const visible = operator ? ingredients.filter(item => {
    const groupId=metadata.get(item.id)?.ingredientGroupId;
    const groupMatches=groupFilter==="ALL" || groupFilter==="UNGROUPED" && (groupId==null || !groupMap.has(groupId)) || groupFilter===groupId;
    return groupMatches && item.name.toLocaleLowerCase("es-CO").includes(query.trim().toLocaleLowerCase("es-CO"));
  }) : ingredients;
  return <div className="space-y-3">
    {stepSection !== 1 && <div className="grid grid-cols-2 gap-2">
      {(["WHOLE", "HALF_HALF"] as const).map((option: CustomPizzaMode) => (operator || dark && stepSection !== undefined) ? <PublicPurchaseChoice theme={theme} key={option} selected={mode===option} title={option==="WHOLE"?"Completa":"Mitad y mitad"} onClick={()=>onChange({...value,mode:option})}/> : <button key={option} type="button" aria-pressed={mode === option} onClick={() => onChange({...value, mode: option})} className={`min-h-12 rounded-xl border p-2 alento-ui-control ${pizzaModeChoiceClass(mode === option, dark)}`}>{option === "WHOLE" ? "Completa" : "Mitad y mitad"}</button>)}
    </div>}
    {!operator && mode === "HALF_HALF" && <PizzaHalfIndicator theme={theme} activeHalf={stepSection === undefined ? undefined : stepSection === 0 ? 1 : 2} firstSelection={firstNames.join(" + ")}/>}
    <p className={`alento-ui-body ${dark ? "text-white/80" : "text-neutral-600"}`}>Selecciona {count} ingredientes diferentes {mode === "WHOLE" ? "para toda la pizza" : stepSection === undefined ? "en cada mitad" : "para esta mitad"}. Sin recargo.</p>
    {operator && <input aria-label="Buscar ingrediente" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Buscar ingrediente..." className="min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-3 alento-ui-body text-neutral-950"/>}
    {operator && groups.length>0 && <div className="flex flex-wrap gap-2">
      {([{id:"ALL",name:"Todos"},...groups,...(hasUngrouped?[{id:"UNGROUPED",name:"Sin categoría"}]:[])] as {id:number|"ALL"|"UNGROUPED";name:string}[]).map(group=><button key={group.id} type="button" aria-pressed={groupFilter===group.id} onClick={()=>setGroupFilter(group.id)} className={"min-h-12 rounded-full border px-3 alento-ui-control "+(groupFilter===group.id?"border-red-700 bg-red-700 text-white":"border-neutral-300 bg-white text-neutral-700")}>{group.name}</button>)}
    </div>}
    <div className={mode === "HALF_HALF" && stepSection === undefined ? operator ? "grid gap-3 md:grid-cols-2" : "grid gap-3 lg:grid-cols-2" : "space-y-3"}>
      {sections.map(({label, ids}, index) => {
        if (stepSection !== undefined && index !== stepSection) return null;
        const field = mode === "WHOLE" ? "ingredientIds" : index === 0 ? "firstHalfIngredientIds" : "secondHalfIngredientIds";
        if (operator) return <PurchaseSelectionPanel key={field} title={mode === "WHOLE" ? "Pizza completa" : label} half={mode === "WHOLE" ? undefined : index === 0 ? 1 : 2} count={ids.length + "/" + count} summary={ids.map(id => ingredients.find(item=>item.id===id)?.name ?? "No disponible").join(", ") || undefined}>
          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">{visible.map(item => {
            const selected = ids.includes(item.id);
            return <PublicPurchaseChoice key={item.id} theme="light" selected={selected} half={mode==="WHOLE"?undefined:index===0?1:2} disabled={!selected && ids.length>=count} title={item.name} onClick={()=>onChange({...value,mode,[field]:selected?ids.filter(id=>id!==item.id):[...ids,item.id]})}/>;
          })}</div>
          {!visible.length && <p role="status" className="alento-ui-body">No hay ingredientes para esta búsqueda.</p>}
          {ingredients.length < count && <p role="status" className="alento-ui-body">No hay suficientes ingredientes disponibles.</p>}
        </PurchaseSelectionPanel>;
        return <section key={field} className={`min-w-0 rounded-xl border p-3 ${pizzaIngredientPanelClass(mode === "WHOLE" ? undefined : index === 0 ? 1 : 2, dark)}`}>
          <div className="mb-2 flex items-center justify-between gap-2 alento-ui-status"><span>{mode === "WHOLE" ? "Pizza completa" : label}</span><span>{ids.length}/{count}</span></div>
          <div className="grid grid-cols-2 gap-2">{ingredients.map(item => {
            const selected = ids.includes(item.id);
            if (dark && stepSection !== undefined) return <PublicPurchaseChoice key={item.id} selected={selected} half={mode==="WHOLE"?undefined:index===0?1:2} disabled={!selected && ids.length>=count} title={item.name} onClick={()=>onChange({...value,mode,[field]:selected?ids.filter(id=>id!==item.id):[...ids,item.id]})}/>;
            return <button type="button" key={item.id} aria-pressed={selected} disabled={!selected && ids.length >= count} onClick={() => onChange({...value, mode, [field]: selected ? ids.filter(id => id !== item.id) : [...ids, item.id]})} className={pizzaIngredientChoiceClass(mode === "WHOLE" ? undefined : index === 0 ? 1 : 2, selected, dark)}>{item.name}{selected ? " ✓" : ""}</button>;
          })}</div>
          {ingredients.length < count && <p role="status" className="mt-2 alento-ui-body">No hay suficientes ingredientes disponibles.</p>}
        </section>;
      })}
    </div>
  </div>;
}
