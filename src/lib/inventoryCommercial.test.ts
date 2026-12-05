import {describe,it,expect} from "vitest";
import {authorizedFlavorIds} from "./inventoryCommercial";
describe("catálogo autorizado",()=>{
 it("reconoce diferencias de tildes, espacios y mayúsculas sin activar variantes",()=>{
 expect([...authorizedFlavorIds([{id:1,name:" HAWAIANA  CLASICA "},{id:2,name:"Hawaiana Chick"},{id:3,name:"Fiesta Pepperoni"},{id:4,name:"Chicharrona"},{id:5,name:"Pollo & Champiñón"}])].sort()).toEqual([1,3,4]);
 });
 it("no activa coincidencias ambiguas",()=>{
 expect(authorizedFlavorIds([{id:1,name:"Hawaiana Clásica"},{id:2,name:"Hawaiana Clasica"}]).size).toBe(0);
 });
});
