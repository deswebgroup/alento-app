import { describe, expect, it } from "vitest";
import { buildKitchenAnnouncement, isKitchenComboGroup, newKitchenAnnouncements, KITCHEN_VOICE_SAMPLE } from "./kitchenSpeech";
import { createKitchenAudioQueue, type KitchenAudioTask } from "./kitchenAudio";

const pizza = {productName:"Chicharrona",quantity:2,preparedQuantity:0,configuration:{kind:"PIZZA",size:{name:"Extra",diameterCm:41},crust:{name:"Mozzarella"},flavors:[{name:"Chicharrona",portion:0.5},{name:"Hawaiana Clásica",portion:0.5}],modifiers:[{name:"Jamón",quantity:2}]},notes:"Poca salsa"};
const custom = {productName:"Arma Tu Pizza",quantity:1,preparedQuantity:0,configuration:{kind:"PIZZA_CUSTOM",size:{name:"Mediana"},crust:{name:"Cheddar"},mode:"HALF_HALF",firstHalfIngredients:[{name:"Pollo"}],secondHalfIngredients:[{name:"Piña"}],billableIngredientCount:1,ingredientCharge:5000}};
const combo = {productName:"Combo Navideño",quantity:2,preparedQuantity:0,configuration:{kind:"COMBO",pizzas:[{size:{name:"Grande"},mode:"HALF_HALF",firstHalfIngredients:[{name:"Tocineta"}],secondHalfIngredients:[{name:"Jamón"}]}],groups:[{kind:"ANTOJO",name:"Antojo",selections:[{name:"Canelones",quantity:2}]},{kind:"BEVERAGE",name:"Bebida",selections:[{name:"Sprite",quantity:1}]}]}};
const item = (name: string, quantity=1) => ({productName:name,quantity,preparedQuantity:0,configuration:{kind:"STANDARD"}});
const announcement = (id:number) => ({...KITCHEN_VOICE_SAMPLE,id});

describe("anuncios de Cocina",()=>{
  it("anuncia código comercial, cantidades y tamaño/borde sin sabores en modo resumido",()=>{
    const result=buildKitchenAnnouncement("POS-1010",[pizza,custom,item("Palitos con queso"),item("Canelones")],"summary");
    for(const part of ["Nuevo pedido 1010","2 pizzas extra, borde Mozzarella","Una pizza Mediana, borde Cheddar","Una orden de Palitos con queso","Una orden de Canelones","Revisar nota de preparación"]) expect(result).toContain(part);
    expect(result).not.toContain("Chicharrona");
    expect(result).not.toContain("Poca salsa");
  });
  it("en modo detallado mantiene mitades, extras y notas sin información financiera",()=>{
    const result=buildKitchenAnnouncement("POS-1010",[pizza,custom],"detail");
    for(const part of ["primera mitad, Chicharrona","segunda mitad, Hawaiana Clásica","primera mitad, Pollo","segunda mitad, Piña","extra, 2 unidades de Jamón","Nota, Poca salsa"]) expect(result).toContain(part);
    expect(result).not.toContain("5.000");
    expect(result).not.toContain("Ingredientes cobrados");
  });
  it("descompone combos multiplicando cantidades y excluyendo grupos de bebida",()=>{
    const result=buildKitchenAnnouncement("WEB-1011",[combo],"detail");
    expect(result).toContain("2 pizzas grandes");
    expect(result).toContain("primera mitad, Tocineta");
    expect(result).toContain("segunda mitad, Jamón");
    expect(result).toContain("4 órdenes de Canelones");
    expect(result).not.toContain("Sprite");
    expect(result).not.toContain("Combo Navideño");
    expect(isKitchenComboGroup({kind:"BEVERAGE",label:"Opción"})).toBe(false);
    expect(isKitchenComboGroup({kind:"OTHER",label:"Gaseosa"})).toBe(false);
    expect(isKitchenComboGroup({kind:"ANTOJO",label:"Acompañante"})).toBe(true);
  });
  it("preserva sabores históricos de combo y no inventa borde",()=>{
    const legacy={...combo,quantity:1,configuration:{kind:"COMBO",pizzas:[{size:{name:"Mediana"},flavor:{name:"Napolitana"}}],groups:[]}};
    const result=buildKitchenAnnouncement("WEB-0010",[legacy],"detail");
    expect(result).toBe("Nuevo pedido 10. Una pizza Mediana, Napolitana.");
    expect(result).not.toContain("borde");
  });
  it("solo anuncia unidades pendientes y usa fallback para configuraciones incompletas",()=>{
    const result=buildKitchenAnnouncement("POS-0001",[{...pizza,preparedQuantity:1},{...item("Palitos con queso"),preparedQuantity:1},{...item("Especialidad histórica"),configuration:null}],"summary");
    expect(result).toContain("Una pizza Extra");
    expect(result).not.toContain("Palitos con queso");
    expect(result).toContain("Especialidad histórica");
    expect(buildKitchenAnnouncement("POS-0001",[{...pizza,preparedQuantity:2}],"summary")).toContain("Revisar la pantalla");
  });
  it("no repite al refrescar, no anuncia el primer listado y admite varios ingresos y reingreso",()=>{
    const rows=[announcement(1),announcement(2),announcement(2),announcement(3)];
    expect(newKitchenAnnouncements(null,rows)).toEqual([]);
    expect(newKitchenAnnouncements(new Set([1]),rows).map(row=>row.id)).toEqual([2,3]);
    expect(newKitchenAnnouncements(new Set([1,2,3]),rows)).toEqual([]);
    expect(newKitchenAnnouncements(new Set(),[announcement(1)]).map(row=>row.id)).toEqual([1]);
  });
});

describe("cola de audio de Cocina",()=>{
  const task=(text:string):KitchenAudioTask=>({text,mode:"summary",volume:1});
  it("serializa, cancela sin perder el siguiente uso y no reproduce la cola cancelada",async()=>{
    const calls:string[]=[];
    const release:Array<()=>void>=[];
    const queue=createKitchenAudioQueue(async(entry,signal)=>{
      calls.push(entry.text);
      await new Promise<void>(resolve=>{release.push(resolve);signal.addEventListener("abort",()=>resolve(),{once:true});});
    });
    queue.enqueue(task("1010"));queue.enqueue(task("1011"));queue.enqueue(task("1012"));
    expect(calls).toEqual(["1010"]);
    release.shift()?.();
    await Promise.resolve();await Promise.resolve();
    expect(calls).toEqual(["1010","1011"]);
    queue.stop();
    await Promise.resolve();await Promise.resolve();
    expect(calls).toEqual(["1010","1011"]);
    queue.enqueue(task("1013"));
    expect(calls).toEqual(["1010","1011","1013"]);
    queue.stop();
  });
  it("no bloquea pedidos siguientes por un error de reproducción",async()=>{
    const calls:string[]=[];
    const queue=createKitchenAudioQueue(async(entry)=>{calls.push(entry.text);if(entry.text==="a")throw new Error("Audio no disponible");});
    queue.enqueue(task("a"));queue.enqueue(task("b"));
    await Promise.resolve();await Promise.resolve();
    expect(calls).toEqual(["a","b"]);
  });
});
