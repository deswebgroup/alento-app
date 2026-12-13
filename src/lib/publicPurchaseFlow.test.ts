import { describe, expect, it } from "vitest";
import { buildPublicComboSteps } from "./publicPurchaseFlow";
import { publicPizzaStepTitles, publicCustomPizzaStepTitles, customPizzaStepTitles } from "./pizzaHalfPresentation";
describe("compra guiada pública",()=>{
  it("las pizzas tradicionales no obligan a recorrer opciones extra",()=>expect(publicPizzaStepTitles(false)).toEqual(["Tamaño"]));
  it("dos sabores conserva ambas mitades",()=>expect(publicPizzaStepTitles(true)).toEqual(["Tamaño","Primera mitad","Segunda mitad"]));
  it("personalizada completa o sin modalidad conserva dos pasos",()=>{
    expect(publicCustomPizzaStepTitles(null)).toEqual(["Tamaño","Ingredientes"]);
    expect(publicCustomPizzaStepTitles("WHOLE")).toEqual(["Tamaño","Ingredientes"]);
  });
  it("personalizada mitad y mitad agrega solo la segunda selección",()=>expect(publicCustomPizzaStepTitles("HALF_HALF")).toEqual(["Tamaño","Primera mitad","Segunda mitad"]));
  it("POS no reduce ni altera sus pasos",()=>expect(customPizzaStepTitles("HALF_HALF","columns")).toEqual(["Tamaño","Borde","Cómo la quieres","Ingredientes de ambas mitades"]));
});

describe("pasos de combos desde catálogo",()=>{
  const pizza={id:1,quantity:1,sizes:[1,2,3],flavors:[],ingredientCount:2};
  const side={id:2,name:"Acompañante",minSelections:1,maxSelections:1,options:[1,2]};
  const drink={id:3,name:"Bebida",minSelections:1,maxSelections:1,options:[1,2,3,4,5]};
  const keys=(steps: {key:string}[])=>steps.map(step=>step.key);
  it("cuatro pasos completa y cinco por mitades, sin paso de notas",()=>{
    expect(keys(buildPublicComboSteps([pizza],[side,drink],{}))).toEqual(["size:1:0","flavor:1:0","group:2","group:3"]);
    expect(keys(buildPublicComboSteps([pizza],[side,drink],{"1:0":{mode:"HALF_HALF"}}))).toEqual(["size:1:0","flavor:1:0","second-half:1:0","group:2","group:3"]);
  });
  it("conserva la selección de bebida en un combo sin pizzas",()=>expect(keys(buildPublicComboSteps([],[drink],{}))).toEqual(["group:3"]));
  it("omite opciones fijas pero permite revisar el combo",()=>expect(keys(buildPublicComboSteps([{...pizza,sizes:[1],flavors:[1],ingredientCount:undefined}],[{...side,options:[1]}],{}))).toEqual(["ready"]));
  it("conserva cada unidad en combos de varias pizzas",()=>expect(keys(buildPublicComboSteps([{...pizza,quantity:2}],[],{"1:1":{mode:"HALF_HALF"}}))).toEqual(["size:1:0","flavor:1:0","size:1:1","flavor:1:1","second-half:1:1"]));
  it("no oculta una decisión obligatoria sin opciones disponibles",()=>{
    expect(keys(buildPublicComboSteps([{...pizza,sizes:[],ingredientCount:undefined,flavors:[]}],[{...drink,options:[]}],{}))).toEqual(["size:1:0","flavor:1:0","group:3"]);
    expect(keys(buildPublicComboSteps([],[{...drink,options:[],minSelections:0}],{}))).toEqual(["ready"]);
  });
});
