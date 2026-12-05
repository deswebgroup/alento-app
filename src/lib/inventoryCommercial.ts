import type { Prisma } from "@prisma/client";
import { commercialRecipeMapping, mappedCommercialIds } from "@/lib/inventoryCommercialPolicy";
type Tx=Prisma.TransactionClient;
// Lista explícita de especialidades autorizadas; coincidencia exacta normalizada, nunca parcial.
export const enabledFlavorNames=["Fiesta Pepperoni","Chicharrona","Hawaiana Clásica"] as const;
const normalize=(name:string)=>name.normalize("NFD").replace(/\p{M}/gu,"").trim().replace(/\s+/g," ").toLocaleLowerCase("es-CO");
export function authorizedFlavorIds(flavors:{id:number;name:string}[]){
 const allowed=new Set<number>();
 for(const name of enabledFlavorNames){
  const matches=flavors.filter(f=>normalize(f.name)===normalize(name));
  if(matches.length===1)allowed.add(matches[0].id);
 }
 return allowed;
}
// Misma selección para configuración, indicador y captura de pedidos.
export async function commercialCatalog(tx:Tx){
 const [recipes,items,sizes,sides,flavors,dough]=await Promise.all([
  tx.inventoryPizzaRecipe.findMany({where:{confirmed:true,kind:{in:["BASE","SIDE","FLAVOR"]}},select:{kind:true,sizeId:true,targetId:true,confirmed:true,lines:true}}),
  tx.inventoryItem.findMany({select:{id:true,name:true,category:true,unit:true,autoCommercial:true,beverageLink:{select:{productId:true}}}}),
  tx.pizzaSize.findMany({where:{active:true},select:{id:true}}),
  tx.product.findMany({where:{active:true,type:"STANDARD",category:{slug:"antojos",active:true},variants:{none:{active:true}}},select:{id:true}}),
  tx.product.findMany({where:{active:true,type:"PIZZA_SINGLE",category:{slug:"pizzas"}},select:{id:true,name:true}}),
  tx.inventoryProductionRecipe.findUnique({where:{kind:"DOUGH"},select:{config:true}})
 ]);
 const sizeIds=new Set(sizes.map(s=>s.id)),sideIds=new Set(sides.map(s=>s.id));
 const allowed=authorizedFlavorIds(flavors);
 const outputs=(dough?.config as {outputs?:{itemId:number}[]}|null)?.outputs??[];
 const doughIds=outputs.map(o=>o.itemId);
 // Si no están vinculadas las masas, no activar especialidades sin su protección estructural.
 if(!doughIds.length)allowed.clear();
 return {items,eligible:commercialRecipeMapping(recipes,items,sizeIds,sideIds,false),active:commercialRecipeMapping(recipes,items,sizeIds,sideIds,true,allowed,doughIds)};
}

export async function commercialDiscountActive(tx:Tx,itemId:number){
 return mappedCommercialIds((await commercialCatalog(tx)).active).includes(itemId);
}
