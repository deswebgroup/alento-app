import {describe,it,expect,vi} from "vitest";
import {authorizedFlavorIds,commercialCatalog,commercialDiscountActive} from "./inventoryCommercial";
describe("catálogo autorizado",()=>{
 it("reconoce diferencias de tildes, espacios y mayúsculas sin activar variantes",()=>{
 expect([...authorizedFlavorIds([{id:1,name:" HAWAIANA  CLASICA "},{id:2,name:"Hawaiana Chick"},{id:3,name:"Fiesta Pepperoni"},{id:4,name:"Chicharrona"},{id:5,name:"Pollo & Champiñón"}])].sort()).toEqual([1,3,4]);
 });
 it("no activa coincidencias ambiguas",()=>{
 expect(authorizedFlavorIds([{id:1,name:"Hawaiana Clásica"},{id:2,name:"Hawaiana Clasica"}]).size).toBe(0);
 });
});

import type {Prisma} from "@prisma/client";
import {commercialTotals} from "./inventoryCommercialPolicy";
import {beverageDeltas} from "./inventoryBeveragePolicy";
describe("captura comercial desde catálogo hasta diferencias de inventario",()=>{
 it("factura dos productos, toma las opciones de sabor por ID y descuenta solo la mitad autorizada",async()=>{
  const row=(itemId:number,quantity:number,unit:string)=>({itemId,quantity,unit,condition:"ALL",mode:"ADD",phase:"PRODUCTION"});
  const recipe=(kind:string,targetId:number,lines:unknown[])=>({kind,targetId,sizeId:36,confirmed:true,lines});
  const products=[{id:51,name:"Hawaiana Clásica"},{id:52,name:"Pollo & Champiñón"},{id:53,name:"Fiesta Pepperoni"}];
  const items=[{id:1,name:"Masa",category:"Preparaciones",unit:"unidad",autoCommercial:true},...["Jamón","Piña","Pepperoni"].map((name,i)=>({id:i+2,name,category:"Ingredientes",unit:"g",autoCommercial:false}))];
  const findProducts=vi.fn(async(args:{where:{type:string;category:{active?:boolean}}})=>args.where.type==="STANDARD"?[]:args.where.category.active?[]:products);
  const tx={inventoryPizzaRecipe:{findMany:async()=>[recipe("BASE",0,[row(1,1,"unidad")]),recipe("FLAVOR",51,[row(2,100,"g"),row(3,120,"g")]),recipe("FLAVOR",53,[row(4,137,"g")]),recipe("FLAVOR",52,[row(4,90,"g")])]},inventoryItem:{findMany:async()=>items},pizzaSize:{findMany:async()=>[{id:36}]},product:{findMany:findProducts},inventoryProductionRecipe:{findUnique:async()=>({config:{outputs:[{itemId:1}]}})}} as unknown as Prisma.TransactionClient;
  const catalog=await commercialCatalog(tx);
  expect(catalog.active["FLAVOR:36:51"]).toEqual({"2":100000,"3":120000});
  expect(await commercialDiscountActive(tx,2)).toBe(true);
  const lines=[{productId:53,quantity:1,configuration:{kind:"PIZZA",size:{id:36},flavors:[{productId:53,portion:1}]}},{productId:99,quantity:1,configuration:{kind:"PIZZA",size:{id:36},flavors:[{productId:51,portion:.5},{productId:52,portion:.5}]}}];
  const applied=commercialTotals(lines,catalog.active);
  expect(applied).toEqual({"1":2000,"2":50000,"3":60000,"4":137000});
  expect(beverageDeltas({},applied)).toEqual(expect.arrayContaining([{itemId:1,delta:-2000},{itemId:2,delta:-50000},{itemId:3,delta:-60000},{itemId:4,delta:-137000}]));
  expect(beverageDeltas(applied,applied)).toEqual([]);
 });
});
