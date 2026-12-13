import { describe, expect, it } from "vitest";
import { purchaseValidationError, customPizzaStepTitles, pizzaHalfPanelClass, pizzaModeChoiceClass, pizzaIngredientPanelClass, pizzaIngredientChoiceClass } from "./pizzaHalfPresentation";
import { buildCustomPizzaConfiguration, type CustomPizzaDraftChoice } from "./customPizzaConfiguration";

describe("presentación de mitades", () => {
  it("mantiene el paso de tamaño, borde y modalidad; POS reúne las mitades y web las separa", () => {
    expect(customPizzaStepTitles("HALF_HALF", "steps")).toEqual(["Tamaño","Borde","Cómo la quieres","Ingredientes mitad 1","Ingredientes mitad 2"]);
    expect(customPizzaStepTitles("HALF_HALF", "columns")).toEqual(["Tamaño","Borde","Cómo la quieres","Ingredientes de ambas mitades"]);
    for (const mode of [null,"WHOLE"] as const) {
      expect(customPizzaStepTitles(mode,"steps")).toEqual(customPizzaStepTitles(mode,"columns"));
      expect(customPizzaStepTitles(mode,"steps")).toHaveLength(4);
    }
  });
  it("diferencia las mitades y conserva el contraste del selector", () => {
    for(const dark of [true,false]) {
      expect(pizzaHalfPanelClass(1,dark)).toContain("red");
      expect(pizzaHalfPanelClass(2,dark)).toContain("sky");
      expect(pizzaModeChoiceClass(true,dark)).toContain("text-white");
    }
  });
  it("conserva ingredientes independientes y cobro de la mitad con más ingredientes", () => {
    const draft:CustomPizzaDraftChoice={sizeId:1,crustId:1,mode:"HALF_HALF",wholeIngredientIds:[3],firstHalfIngredientIds:[1,2],secondHalfIngredientIds:[3]};
    const result=buildCustomPizzaConfiguration({product:{id:8,name:"Arma tu pizza",type:"PIZZA_CUSTOM",basePrice:null},draft,sizes:[{id:1,name:"Mediana",diameterCm:27,basePrice:15000}],crusts:[{id:1,name:"Tradicional",prices:[{sizeId:1,price:0}]}],ingredients:[{id:1,name:"Jamón",basePrice:2000},{id:2,name:"Piña",basePrice:3000},{id:3,name:"Tocineta",basePrice:7000}]});
    expect(result.estimatedUnitPrice).toBe(20000);
    expect(result.configuration.firstHalfIngredients.map(item=>item.productId)).toEqual([1,2]);
    expect(result.configuration.secondHalfIngredients.map(item=>item.productId)).toEqual([3]);
    expect(result.configuration.wholeIngredients).toEqual([]);
  });
});

it("comparte tarjetas y paneles de ingredientes sin imponer límites de selección",()=>{
 for(const half of [undefined,1,2] as const){
  expect(pizzaIngredientChoiceClass(half,false,true)).toContain("bg-white/5");
  expect(pizzaIngredientChoiceClass(half,true,true)).toContain("text-white");
 }
 expect(pizzaIngredientChoiceClass(1,true,true)).toContain("bg-red-700");
 expect(pizzaIngredientChoiceClass(2,true,true)).toContain("bg-sky-700");
 expect(pizzaIngredientPanelClass(undefined,true)).toContain("emerald");
 expect(pizzaIngredientPanelClass(1,true)).toContain("red");
 expect(pizzaIngredientPanelClass(2,true)).toContain("sky");
});


describe("validación de la configuración operativa",()=>{
  it("no modifica ni añade reglas al resultado del constructor",()=>{
    const result={estimatedUnitPrice:30900};
    expect(purchaseValidationError(()=>result)).toBeUndefined();
    expect(result.estimatedUnitPrice).toBe(30900);
  });
  it("expone el error del constructor existente y bloquea una configuración incompleta",()=>{
    expect(purchaseValidationError(()=>{throw new Error("Selecciona el borde.");})).toBe("Selecciona el borde.");
    expect(purchaseValidationError(()=>{throw new Error("");})).toBe("Revisa la configuración.");
    expect(purchaseValidationError(()=>{throw null;})).toBe("Revisa la configuración.");
  });
});
