import { configurationKind, isRecord } from "./orderConfiguration";
import { presentComboOrderConfiguration, presentOrderItemConfiguration } from "./orderPresentation";

export type KitchenVoiceMode = "tone" | "summary" | "detail";
export type KitchenSpeechItem = { productName: string; quantity: number; preparedQuantity: number; configuration: unknown; notes?: string | null };
export type KitchenAnnouncement = { id: number; code: string; summary: string; detail: string };

// Shared with the visible kitchen combo groups; do not announce drinks.
export function isKitchenComboGroup(group: { kind: string; label: string }) {
  const kind = group.kind.toLocaleLowerCase("es");
  const label = group.label.toLocaleLowerCase("es");
  return !(kind.includes("bebida") || kind.includes("beverage") || label.includes("bebida") || label.includes("gaseosa"));
}

function clean(value: string) {
  return value.replace(/½\s*/g, "").replace(/\s*\+\s*/g, ", ").replace(/\s*·\s*/g, ", ").trim();
}

function pizzaCount(count: number, size: string) {
  const pluralSizes: Record<string,string> = {personal:"personales", mediana:"medianas", grande:"grandes", extra:"extra"};
  const sizeText = size.trim();
  return count === 1 ? ["Una pizza",sizeText].filter(Boolean).join(" ") :
    [count + " pizzas",pluralSizes[sizeText.toLowerCase()] ?? sizeText].filter(Boolean).join(" ");
}

function productCount(count: number, name: string) {
  return count === 1 ? "Una orden de " + name : count + " órdenes de " + name;
}

export function buildKitchenAnnouncement(code: string, items: KitchenSpeechItem[], mode: "summary" | "detail"): string {
  const parts: string[] = ["Nuevo pedido " + code.replace(/^[A-Z]+-/i, "").replace(/^0+(?=\d)/, "")];
  for (const item of items) {
    const count = Math.max(0, item.quantity - (item.preparedQuantity || 0));
    if (!Number.isSafeInteger(count) || count === 0) continue;
    const kind = configurationKind(item.configuration);
    const combo = presentComboOrderConfiguration(item.configuration);
    if (combo) {
      for (const pizza of combo.pizzas) {
        const half = pizza.mode === "HALF_HALF" || (pizza.flavorNames?.length ?? 0) > 1;
        const details = [pizzaCount(count,pizza.sizeName), half ? "mitad y mitad" : ""];
        if (mode === "detail") {
          if (pizza.mode === "HALF_HALF") {
            if (pizza.firstHalfIngredients?.length) details.push("primera mitad, " + pizza.firstHalfIngredients.join(", "));
            if (pizza.secondHalfIngredients?.length) details.push("segunda mitad, " + pizza.secondHalfIngredients.join(", "));
          } else if (pizza.flavorNames?.length === 2) {
            details.push("primera mitad, " + pizza.flavorNames[0], "segunda mitad, " + pizza.flavorNames[1]);
          } else if (pizza.flavor) details.push(clean(pizza.flavor));
        }
        parts.push(details.filter(Boolean).join(", "));
      }
      // Quantities come from the stored selections, not from splitting display strings.
      if (isRecord(item.configuration) && Array.isArray(item.configuration.groups)) {
        for (const group of item.configuration.groups) {
          if (!isRecord(group) || !isKitchenComboGroup({kind:typeof group.kind==="string"?group.kind:"",label:typeof group.name==="string"?group.name:""}) || !Array.isArray(group.selections)) continue;
          for (const selection of group.selections) {
            if (!isRecord(selection) || typeof selection.name !== "string" || !selection.name.trim()) continue;
            const quantity = Number(selection.quantity);
            parts.push(productCount(count * (Number.isSafeInteger(quantity) && quantity > 0 ? quantity : 1), selection.name.trim()));
          }
        }
      }
    } else if (kind === "PIZZA" || kind === "PIZZA_CUSTOM") {
      const details = presentOrderItemConfiguration(item.configuration);
      const size = details.find(d=>d.label==="Tamaño")?.value.split(" · ")[0] ?? "";
      const crust = details.find(d=>d.label==="Borde")?.value;
      const flavors = details.filter(d=>d.label.startsWith("Sabor"));
      const half = details.some(d=>d.label==="Forma" && d.value==="Mitad y mitad") || flavors.length===2;
      const description = [pizzaCount(count,size),crust?"borde "+crust:"",half?"mitad y mitad":""];
      if (mode==="detail") {
        for (const d of details) {
          if (d.label==="Sabor 1") description.push((half?"primera mitad, ":"")+clean(d.value));
          else if (d.label==="Sabor 2") description.push("segunda mitad, "+clean(d.value));
          else if (d.label==="Mitad 1" || d.label==="Mitad 2") description.push((d.label==="Mitad 1"?"primera mitad, ":"segunda mitad, ")+clean(d.value));
          else if (d.label==="Ingredientes") description.push(clean(d.value));
          else if (d.label==="Extra") description.push("extra, "+clean(d.value).replace(" × "," unidades de "));
        }
      }
      parts.push(description.filter(Boolean).join(", "));
    } else {
      parts.push(productCount(count,item.productName));
    }
    if (item.notes?.trim()) parts.push(mode==="detail"?"Nota, "+item.notes.trim():"Revisar nota de preparación");
  }
  if (parts.length===1) parts.push("Revisar la pantalla de Cocina");
  return parts.join(". ") + ".";
}

// A null baseline means first successful load, not an incoming order.
export function newKitchenAnnouncements(previous: ReadonlySet<number> | null, current: KitchenAnnouncement[]) {
  if (!previous) return [];
  const seen = new Set(previous);
  return current.filter(order => {
    if (seen.has(order.id)) return false;
    seen.add(order.id);
    return true;
  });
}

export const KITCHEN_VOICE_SAMPLE: KitchenAnnouncement = {
  id:0, code:"1010",
  summary:"Prueba de audio. Nuevo pedido 1010. Una pizza extra, borde mozzarella. Una orden de palitos con queso. Una orden de canelones.",
  detail:"Prueba de audio. Nuevo pedido 1010. Una pizza extra, borde mozzarella, mitad y mitad. Primera mitad, Chicharrona. Segunda mitad, Hawaiana Clásica. Una orden de palitos con queso. Una orden de canelones.",
};
