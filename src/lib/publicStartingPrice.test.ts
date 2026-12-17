import { describe, expect, it } from "vitest";
import { publicPizzaReference, publicStartingPrice } from "./publicStartingPrice";
import { estimateCustomPizzaPrice } from "./customPizzaConfiguration";

const sizes = [{ basePrice: 25000 }, { basePrice: 12000 }];
const reference = publicPizzaReference(sizes, [{ basePrice: 2900 }]);
const custom = { id: 1, name: "Arma tu pizza", type: "PIZZA_CUSTOM", basePrice: 999 };
describe("Precios públicos y totales configurados", () => {
  it("elige el mínimo sin depender del orden ni mostrar solo la masa", () => {
    expect(publicStartingPrice(custom, reference)).toEqual({ amount: 14900, from: true });
    expect(publicStartingPrice(custom, publicPizzaReference([], []))).toEqual({ amount: 14900, from: true });
    expect(publicStartingPrice(custom, publicPizzaReference(sizes, [{ basePrice: 3900 }])).amount).toBe(15900);
    expect(publicStartingPrice({ ...custom, name: "Pizza", type: "PIZZA_SINGLE", basePrice: 3100 }, reference)).toEqual({ amount: 15100, from: true });
  });
  it("el total real usa tamaño, borde e ingredientes sin sumar la referencia", () => {
    for (const [wholeIngredientIds, total] of [[[1], 14900], [[1,2], 17900]] as [number[], number][]) {
      expect(estimateCustomPizzaPrice({
        product: custom, draft: { sizeId: 1, crustId: 1, mode: "WHOLE", wholeIngredientIds, firstHalfIngredientIds: [], secondHalfIngredientIds: [] },
        sizes: [{ id: 1, name: "Personal", diameterCm: 20, basePrice: 12000 }],
        crusts: [{ id: 1, name: "Tradicional", prices: [{ sizeId: 1, price: 0 }] }],
        ingredients: [{ id: 1, name: "Piña", basePrice: 2900 }, { id: 2, name: "Jamón", basePrice: 3000 }],
      })).toBe(total);
    }
  });
  it("distingue promociones variables, únicas y sin configuración", () => {
    const combo = { name: "Promoción", type: "COMBO", basePrice: 1000, comboFinalMin: 41900 };
    expect(publicStartingPrice({ ...combo, comboFinalMax: 71900 }, reference)).toEqual({ amount: 41900, from: true });
    expect(publicStartingPrice({ ...combo, comboFinalMax: 41900 }, reference)).toEqual({ amount: 41900, from: false });
    expect(publicStartingPrice({ ...combo, comboFinalMin: null }, reference).amount).toBeNull();
  });
  it("conserva los precios fijos", () => {
    expect(publicStartingPrice({ type: "STANDARD", name: "Bebida", basePrice: 7900 }, reference)).toEqual({ amount: 7900, from: false });
  });
});
