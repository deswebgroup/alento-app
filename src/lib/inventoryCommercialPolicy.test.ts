import {describe,it,expect} from "vitest";
import {commercialRecipeMapping,commercialTotals,commercialReturnsStock,combinedMilli,mappedCommercialIds} from "./inventoryCommercialPolicy";
const items=[
 {id:1,name:"Masa personal",unit:"unidad",category:"Preparaciones",autoCommercial:true},
 {id:2,name:"Queso",unit:"g",category:"Ingredientes",autoCommercial:true},
 {id:3,name:"Caja",unit:"unidad",category:"Empaques",autoCommercial:true},
 {id:4,name:"Otro",unit:"g",category:"Ingredientes",autoCommercial:false},
];
const row=(itemId:number,quantity:number,unit:string,phase="PRODUCTION")=>({itemId,quantity,unit,phase,mode:"ADD",condition:"ALL"});
const base={kind:"BASE",sizeId:10,targetId:0,confirmed:true,lines:[row(1,1,"unidad"),row(2,80.125,"g"),row(3,1,"unidad","PACKAGING"),row(4,10,"g")]};
const side={kind:"SIDE",sizeId:0,targetId:20,confirmed:true,lines:[row(1,2,"unidad"),row(2,15,"g")]};
const mapping=()=>commercialRecipeMapping([base,side],items,new Set([10]),new Set([20]));
describe("descuento comercial por pedido",()=>{
 it("solo bases y acompañantes vigentes confirmados y seleccionados",()=>{
  expect(mappedCommercialIds(mapping())).toEqual([1,2,3]);
  expect(commercialRecipeMapping([{...base,kind:"FLAVOR"}, {...side,confirmed:false}],items,new Set([10]),new Set([20]))).toEqual({});
  expect(commercialRecipeMapping([{...base,lines:[{...base.lines[0],condition:"STORE"}]}],items,new Set([10]),new Set())).toEqual({});
 });
 it("mitades, pizzas personalizadas y multiplicidad de combos sin duplicar sabores",()=>{
  const config={kind:"PIZZA",size:{id:10},flavors:[{},{}]};
  expect(commercialTotals([{productId:99,quantity:2,configuration:config},{productId:98,quantity:1,configuration:{...config,kind:"PIZZA_CUSTOM"}}],mapping())).toEqual({"1":3000,"2":240375,"3":3000});
  expect(commercialTotals([{productId:99,quantity:2,configuration:{kind:"COMBO",pizzas:[{size:{id:10}},{size:{id:10}}],groups:[{selections:[{productId:20,quantity:3}]}]}}],mapping())).toEqual({"1":16000,"2":410500,"3":4000});
 });
 it("acompañante directo y cantidades exactas junto a bebidas",()=>{
  expect(commercialTotals([{productId:20,quantity:2,configuration:{kind:"STANDARD"}}],mapping())).toEqual({"1":4000,"2":30000});
  expect(combinedMilli({"9":2},{"2":80125})).toEqual({"9":2000,"2":80125});
  expect(commercialReturnsStock("CONFIRMED")).toBe(true);
  expect(commercialReturnsStock("PREPARING")).toBe(false);
  expect(commercialReturnsStock("PREPARED")).toBe(false);
 });
});

describe("especialidades autorizadas",()=>{
 const flavor={kind:"FLAVOR",sizeId:10,targetId:31,confirmed:true,lines:[row(2,30,"g"),row(4,60,"g")]};
 const second={...flavor,targetId:32,lines:[row(4,40,"g")]};
 const build=(recipes=[base,flavor,second])=>commercialRecipeMapping(recipes,items,new Set([10]),new Set(),true,new Set([31,32]),[1]);
 const pizza=(flavors:{productId:number;portion:number}[])=>({kind:"PIZZA",size:{id:10},flavors});
 it("suma queso extra y referencias nuevas sin duplicar la base",()=>{
  expect(commercialTotals([{quantity:1,productId:31,configuration:pizza([{productId:31,portion:1}])}],build())).toEqual({"1":1000,"2":110125,"3":1000,"4":60000});
 });
 it("dos mitades y combos aplican fracciones y base una vez",()=>{
  const config=pizza([{productId:31,portion:.5},{productId:32,portion:.5}]);
  expect(commercialTotals([{quantity:2,productId:99,configuration:{kind:"COMBO",pizzas:[config],groups:[]}}],build())).toEqual({"1":2000,"2":190250,"3":2000,"4":100000});
 });
 it("no activa sabores no autorizados, borradores o sin base confirmada",()=>{
  expect(build([base,{...flavor,targetId:99}])["FLAVOR:10:99"]).toBeUndefined();
  expect(build([base,{...flavor,confirmed:false}])["FLAVOR:10:31"]).toBeUndefined();
  expect(build([flavor])["FLAVOR:10:31"]).toBeUndefined();
  expect(build([base,{...flavor,lines:[row(1,1,"unidad")]}])["FLAVOR:10:31"]).toBeUndefined();
 });
 it("mapa histórico sin especialidades no agrega consumos nuevos",()=>{
  expect(commercialTotals([{quantity:1,productId:31,configuration:pizza([{productId:31,portion:1}])}],mapping())).toEqual({"1":1000,"2":80125,"3":1000});
 });
});

describe("regresión de pizza grande con una mitad autorizada",()=>{
 it("descuenta jamón y piña al 50% aunque el otro sabor no esté habilitado",()=>{
  const refs=[...items,{id:5,name:"Jamón",unit:"g",category:"Ingredientes",autoCommercial:false},{id:6,name:"Piña",unit:"g",category:"Ingredientes",autoCommercial:false}];
  const large={...base,sizeId:36};
  const hawaiian={kind:"FLAVOR",sizeId:36,targetId:51,confirmed:true,lines:[row(5,100,"g"),row(6,120,"g")]};
  const chicken={...hawaiian,targetId:52,lines:[row(4,90,"g")]};
  const map=commercialRecipeMapping([large,hawaiian,chicken],refs,new Set([36]),new Set(),true,new Set([51]),[1]);
  const halves=[{productId:51,portion:.5},{productId:52,portion:.5}];
  for(const flavors of [halves,[...halves].reverse()]){
   const configuration={kind:"PIZZA",size:{id:36},flavors};
   expect(commercialTotals([{productId:99,quantity:1,configuration}],map)).toEqual({"1":1000,"2":80125,"3":1000,"5":50000,"6":60000});
  }
  expect(commercialTotals([{productId:99,quantity:1,configuration:{kind:"COMBO",pizzas:[{size:{id:36},flavors:halves}],groups:[]}}],map)).toEqual({"1":1000,"2":80125,"3":1000,"5":50000,"6":60000});
 });
});


it("combo de ingredientes consume base y acompañante, no recetas de sabores",()=>{
 const configuration={kind:"COMBO",pizzas:[{size:{id:10},ingredients:[{productId:31},{productId:32}]}],groups:[{kind:"ANTOJO",selections:[{productId:20,quantity:1}]}]};
 expect(commercialTotals([{quantity:1,productId:99,configuration}],{...mapping(),"FLAVOR:10:31":{"4":10000}})).toEqual({"1":3000,"2":95125,"3":1000});
});

it("combo mitad y mitad de ingredientes conserva consumo de base y acompañante",()=>{
 const configuration={kind:"COMBO",pizzas:[{mode:"HALF_HALF",size:{id:10},ingredients:[],firstHalfIngredients:[{productId:31},{productId:32}],secondHalfIngredients:[{productId:31},{productId:33}]}],groups:[{kind:"ANTOJO",selections:[{productId:20,quantity:1}]}]};
 expect(commercialTotals([{quantity:1,productId:99,configuration}],mapping())).toEqual({"1":3000,"2":95125,"3":1000});
});
