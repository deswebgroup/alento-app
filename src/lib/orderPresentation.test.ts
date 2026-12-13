import { describe, expect, it } from "vitest";
import { presentReceiptCombo, presentOrderItemConfiguration } from "./orderPresentation";

const size = { name: "Grande", diameterCm: 35 };
const names = (...values: string[]) => values.map((name) => ({ name }));
const whole = { size, ingredients: names("Jamón", "Piña") };
const half = {
  size, mode: "HALF_HALF",
  firstHalfIngredients: names("Chicharrón carnudo", "Plátano maduro"),
  secondHalfIngredients: names("Pollo desmechado", "Champiñón"),
};
const legacy = { size, flavor: { name: "Hawaiana" } };
const combo = (pizzas: unknown[], groups: unknown[] = []) => ({ kind: "COMBO", pizzas, groups });

describe("presentReceiptCombo", () => {
  it("separates halves and preserves group quantities and snapshot names", () => {
    const configuration = combo([half], [
      { name: "Antojo", selections: [{ name: "Canelones", quantity: 2 }] },
      { name: "Bebida", selections: [{ name: "Quatro toronja 1.5LT" }] },
    ]);
    expect(presentReceiptCombo(configuration)).toEqual({
      pizzas: [{
        title: "Pizza Grande", mode: "Mitad y mitad", flavor: "",
        blocks: [
          { label: "Mitad 1", ingredients: ["Chicharrón carnudo", "Plátano maduro"] },
          { label: "Mitad 2", ingredients: ["Pollo desmechado", "Champiñón"] },
        ],
      }],
      groups: [
        { label: "Acompañante", values: ["2 × Canelones"] },
        { label: "Bebida", values: ["Quatro toronja 1.5LT"] },
      ],
    });
    expect(presentOrderItemConfiguration(configuration)[1].label).toBe("Antojo");
  });

  it("uses one ingredient block for historical whole custom combos", () => {
    expect(presentReceiptCombo(combo([whole]))?.pizzas[0]).toEqual({
      title: "Pizza Grande", mode: "Pizza completa", flavor: "",
      blocks: [{ label: "Ingredientes", ingredients: ["Jamón", "Piña"] }],
    });
  });

  it("keeps multiple pizzas and legacy flavor snapshots in mixed combos", () => {
    const result = presentReceiptCombo(combo([whole, legacy, { size, flavors: names("Pollo", "Pepperoni") }]));
    expect(result?.pizzas.map((pizza) => pizza.title)).toEqual(["Pizza 1 Grande", "Pizza 2 Grande", "Pizza 3 Grande"]);
    expect(result?.pizzas[1].flavor).toBe("Hawaiana");
    expect(result?.pizzas[2].flavor).toBe("½ Pollo + ½ Pepperoni");
    expect(result?.pizzas[1].blocks).toEqual([]);
  });

  it("leaves traditional combos, snapshots and other products on the current path", () => {
    expect(presentReceiptCombo(combo([legacy]))).toBeNull();
    expect(presentReceiptCombo(combo([{ size, flavors: names("Pollo", "Pepperoni") }]))).toBeNull();
    expect(presentReceiptCombo({ kind: "PIZZA_CUSTOM" })).toBeNull();
    expect(presentReceiptCombo({ kind: "POS_SNAPSHOT", detail: "Pizza: Grande" })).toBeNull();
    expect(presentReceiptCombo(null)).toBeNull();
  });

  it("does not invent ingredients for incomplete historical halves", () => {
    expect(presentReceiptCombo(combo([{ size, mode: "HALF_HALF" }]))?.pizzas[0].blocks).toEqual([
      { label: "Mitad 1", ingredients: [] },
      { label: "Mitad 2", ingredients: [] },
    ]);
  });
});
