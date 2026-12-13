import { describe, expect, it } from "vitest";
import { editablePizzaProducts, isCustomPizzaConfiguration, isCustomPizzaItemConfiguration } from "./orderEditPizza";
import { buildCustomPizzaConfiguration } from "./customPizzaConfiguration";
describe("Arma Tu Pizza en edición de pedidos",()=>{
  const product = {id:10,name:"Arma Tu Pizza",type:"PIZZA_CUSTOM",basePrice:null};
  it("incluye pizzas personalizadas sin duplicados, antes de especialidades",()=>{
    expect(editablePizzaProducts([{id:2,name:"Hawaiana",type:"PIZZA_SINGLE"},product,{id:3,name:"Pizza 2 Sabores",type:"PIZZA_TWO_FLAVORS"},{id:4,name:"Combo",type:"COMBO"},product]).map(p=>p.id)).toEqual([10,2,3]);
  });
  it("recupera ambas mitades del snapshot real sin convertirlas en sabores",()=>{
    const result=buildCustomPizzaConfiguration({product,draft:{sizeId:1,crustId:1,mode:"HALF_HALF",wholeIngredientIds:[],firstHalfIngredientIds:[2,3],secondHalfIngredientIds:[3,4]},sizes:[{id:1,name:"Mediana",diameterCm:27,basePrice:15000}],crusts:[{id:1,name:"Tradicional",prices:[{sizeId:1,price:0}]}],ingredients:[{id:2,name:"Jamón",basePrice:3000},{id:3,name:"Piña",basePrice:2000},{id:4,name:"Pollo",basePrice:4000}]});
    expect(isCustomPizzaConfiguration(result.configuration)).toBe(true);
    expect(isCustomPizzaItemConfiguration(result.configuration)).toBe(true);
    expect(result.configuration.firstHalfIngredients.map(x=>x.productId)).toEqual([2,3]);
    expect(result.configuration.secondHalfIngredients.map(x=>x.productId)).toEqual([3,4]);
    expect(result.estimatedUnitPrice).toBe(21000);
    expect(isCustomPizzaConfiguration({...result.configuration, mode:"WHOLE",wholeIngredients:null})).toBe(false);
    expect(isCustomPizzaConfiguration({kind:"PIZZA_CUSTOM"})).toBe(false);
    expect(isCustomPizzaItemConfiguration({kind:"PIZZA"})).toBe(false);
  });
});
