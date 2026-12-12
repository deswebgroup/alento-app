import { describe, expect, it } from "vitest";
import { buildComboConfiguration, createComboDraft, comboPriceRange, comboPriceRangeFromRecord, unavailableComboIds, comboIngredientSections, completeComboIngredientSection, completeComboIngredients, type ComboIngredientDraft, type ComboCatalogProduct } from "./comboConfiguration";
import { presentComboOrderConfiguration } from "./orderPresentation";
const product: ComboCatalogProduct = { id: 5, name: "Combo", comboDiscount: 0, comboPizzaRules: [{ id: 2, quantity: 1, ingredientCount: 2, flavors: [], ingredients: [{id: 101,name:"Pepperoni",basePrice:3000},{id:102,name:"Tocineta",basePrice:5000},{id:103,name:"Piña",basePrice:1000}], sizes: [{id:27,name:"Mediana",diameterCm:27,basePrice:20000,fixedComboPrice:41900},{id:36,name:"Grande",diameterCm:36,basePrice:30000,fixedComboPrice:56900},{id:41,name:"Extra",diameterCm:41,basePrice:40000,fixedComboPrice:71900}] }], comboGroups:[{id:3,kind:"ANTOJO",name:"Antojo",minSelections:1,maxSelections:1,options:[{id:1,productId:70,productName:"Palitos",basePrice:14900,quantity:1,priceDelta:0},{id:2,productId:72,productName:"Canelones",basePrice:14900,quantity:1,priceDelta:0}]},{id:4,kind:"BEBIDA",name:"Bebida",minSelections:1,maxSelections:1,options:[{id:3,productId:71,productName:"Gaseosa 1,5 L",basePrice:7900,quantity:1,priceDelta:0}]}] };
describe("constructor de combos",()=>{
 it("mantiene precio por tamaño independientemente de ingredientes y acompañante",()=>{
  for(const size of product.comboPizzaRules![0].sizes){
   const draft=createComboDraft(product);
   for(const ingredientIds of [[101,102],[102,103]]) for(const side of [70,72]){
    const result=buildComboConfiguration({product,pizzas:[{...draft.pizzas[0],sizeId:size.id,ingredientIds}],groupSelections:{3:[side],4:[71]}});
    expect(result.estimatedUnitPrice).toBe(size.fixedComboPrice);
    expect(result.configuration.pizzas[0].ingredients?.map(x=>x.productId)).toEqual(ingredientIds);
    expect(result.configuration.pizzas[0].flavor).toBeUndefined();
    expect(presentComboOrderConfiguration(result.configuration)?.pizzas[0].ingredients).toHaveLength(2);
    expect(result.summary).not.toContain("½");
   }
  }
 });
 it("conserva cálculo y snapshot de especialidades",()=>{
  const legacy:ComboCatalogProduct={...product,comboDiscount:5000,comboPizzaRules:[{id:2,quantity:1,flavors:[{id:90,name:"Hawaiana",basePrice:5000}],sizes:[{id:27,name:"Mediana",diameterCm:27,basePrice:20000}]}]};
  const draft=createComboDraft(legacy);
  const result=buildComboConfiguration({product:legacy,...draft});
  expect(result.estimatedUnitPrice).toBe(42800);
  expect(result.configuration.pizzas[0].flavor?.name).toBe("Hawaiana");
  expect(result.configuration.pizzas[0].ingredients).toBeUndefined();
 });
});

describe("combos configurables por mitades", () => {
  const draft = createComboDraft(product);
  it("permite dos ingredientes en cada mitad sin cambiar precio", () => {
    const result = buildComboConfiguration({product, ...draft, pizzas:[{...draft.pizzas[0], mode:"HALF_HALF", firstHalfIngredientIds:[101,102], secondHalfIngredientIds:[102,103]}]});
    expect(result.estimatedUnitPrice).toBe(41900);
    expect(result.configuration.pizzas[0]).toMatchObject({mode:"HALF_HALF", ingredients:[], firstHalfIngredients:[{productId:101},{productId:102}],secondHalfIngredients:[{productId:102},{productId:103}]});
    expect(presentComboOrderConfiguration(result.configuration)?.pizzas[0]).toMatchObject({mode:"HALF_HALF",firstHalfIngredients:["Pepperoni","Tocineta"],secondHalfIngredients:["Tocineta","Piña"]});
    expect(result.summary).toContain("Mitad 2: Tocineta + Piña");
  });
  it("respeta cantidad configurada distinta de dos", () => {
    const custom = {...product, comboPizzaRules:[{...product.comboPizzaRules![0], ingredientCount:3}]};
    const result = buildComboConfiguration({product:custom,...draft,pizzas:[{...draft.pizzas[0],ingredientIds:[101,102,103]}]});
    expect(result.estimatedUnitPrice).toBe(41900);
    expect(result.configuration.pizzas[0].ingredients).toHaveLength(3);
  });
  it("rechaza mitades incompletas, repetidas o con ingrediente fuera del catálogo", () => {
    for(const secondHalfIngredientIds of [[101],[101,101],[101,999]]) {
      expect(()=>buildComboConfiguration({product,...draft,pizzas:[{...draft.pizzas[0],mode:"HALF_HALF",firstHalfIngredientIds:[101,102],secondHalfIngredientIds}]})).toThrow("ingredientes");
    }
  });
});

describe("precio comercial de combos",()=>{
  const antojo:ComboCatalogProduct={...product,name:"Combo Antojo",comboPizzaRules:[],comboDiscount:2900};
  it("Antojo cobra 19.900 en catálogo y configurador, no 14.900",()=>{
    expect(comboPriceRange(antojo)).toEqual({regularMin:22800,regularMax:22800,finalMin:19900,finalMax:19900});
    expect(buildComboConfiguration({product:antojo,...createComboDraft(antojo)}).estimatedUnitPrice).toBe(19900);
  });
  it("ignora basePrice almacenado y opciones inactivas; respeta cantidades y recargos",()=>{
    const record={id:1,name:"Antojo",basePrice:19900,comboDiscount:7900,comboPizzaRules:[],comboGroups:antojo.comboGroups!.map(group=>({...group,options:group.options.map(option=>({...option,product:{id:option.productId,name:option.productName,basePrice:option.basePrice,active:true}}))}))};
    expect(comboPriceRangeFromRecord(record)?.finalMin).toBe(14900);
    expect(comboPriceRangeFromRecord({...record,comboDiscount:2900})?.finalMin).toBe(19900);
    const updated={...record,comboDiscount:2900,comboGroups:record.comboGroups.map(group=>group.kind==="BEBIDA"?{...group,options:[{...group.options[0],quantity:2,priceDelta:1000},{...group.options[0],product:{...group.options[0].product,basePrice:100,active:false}}]}:group)};
    expect(comboPriceRangeFromRecord(updated)?.finalMin).toBe(29800);
  });
  it("mantiene precios fijos Navideño y descuento de especialidades",()=>{
    expect(comboPriceRange(product)).toMatchObject({finalMin:41900,finalMax:71900});
    const legacy:ComboCatalogProduct={...product,comboDiscount:5000,comboPizzaRules:[{id:2,quantity:1,flavors:[{id:90,name:"Hawaiana",basePrice:5000}],sizes:[{id:27,name:"Mediana",diameterCm:27,basePrice:20000}]}]};
    expect(comboPriceRange(legacy)?.finalMin).toBe(buildComboConfiguration({product:legacy,...createComboDraft(legacy)}).estimatedUnitPrice);
  });
});

it("detecta opciones ocultas sin cambiar la selección activa ni reactivar productos",()=>{
 const selected=[1,2,3,4,5,6,7];
 const active=[1,2,3,4,5].map(id=>({id}));
 const unavailable=unavailableComboIds(selected,active);
 expect(unavailable).toEqual([6,7]);
 expect(selected.filter(id=>!unavailable.includes(id))).toEqual([1,2,3,4,5]);
 expect(unavailableComboIds(selected,[])).toEqual(selected);
 expect(unavailableComboIds([1],active)).toEqual([]);
});

describe("pasos de ingredientes en compra asistida", () => {
 const catalog = product.comboPizzaRules![0].ingredients!;
 it("completa usa una sola sección, mitades agregan exactamente una sección", () => {
  expect(comboIngredientSections({}).map(s=>s.label)).toEqual(["Ingredientes"]);
  expect(comboIngredientSections({mode:"HALF_HALF"}).map(s=>s.label)).toEqual(["Mitad 1","Mitad 2"]);
 });
 it("permite avanzar a la segunda mitad sin exigir completarla antes", () => {
  const draft:ComboIngredientDraft={mode:"HALF_HALF",firstHalfIngredientIds:[101,102],secondHalfIngredientIds:[]};
  expect(completeComboIngredientSection(draft,0,2,catalog)).toBe(true);
  expect(completeComboIngredientSection(draft,1,2,catalog)).toBe(false);
  expect(completeComboIngredients(draft,2,catalog)).toBe(false);
  const completed={...draft,secondHalfIngredientIds:[102,103]};
  expect(completeComboIngredients(completed,2,catalog)).toBe(true);
  expect(comboIngredientSections(completed)[0].ids).toEqual([101,102]);
 });
 it("cambiar modalidad conserva las selecciones y no valida secciones ocultas", () => {
  const draft:ComboIngredientDraft={mode:"HALF_HALF",ingredientIds:[101,103],firstHalfIngredientIds:[101,102],secondHalfIngredientIds:[102,103]};
  const whole:ComboIngredientDraft={...draft,mode:"WHOLE"};
  expect(completeComboIngredients(whole,2,catalog)).toBe(true);
  expect(completeComboIngredientSection(whole,1,2,catalog)).toBe(false);
  expect(comboIngredientSections({...whole,mode:"HALF_HALF"})).toEqual(comboIngredientSections(draft));
 });
 it("rechaza duplicados, inactivos y cantidad incorrecta de la sección actual", () => {
  for(const ids of [[101,101],[101,999],[101],[101,102,103]]) expect(completeComboIngredientSection({ingredientIds:ids},0,2,catalog)).toBe(false);
  expect(completeComboIngredientSection({ingredientIds:[101,102,103]},0,3,catalog)).toBe(true);
 });
});
