import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PublicCartLine from "./PublicCartLine";
import PosCartLine from "./PosCartLine";
import type { CustomPizzaOrderConfiguration, ComboOrderConfiguration, StandardOrderConfiguration } from "@/lib/orderConfiguration";

const size = {id:1,name:"Mediana",diameterCm:27,basePrice:15000};
const crust = {id:1,name:"Tradicional",price:0};
const ingredients = (...names: string[]) => names.map((name,index)=>({productId:index+1,name,unitPrice:5000}));
const configuration: CustomPizzaOrderConfiguration = {
  schemaVersion:1,kind:"PIZZA_CUSTOM",productId:42,productName:"Arma Tu Pizza",size,crust,
  mode:"HALF_HALF",wholeIngredients:[],firstHalfIngredients:ingredients("Jamón","Pollo","Piña"),
  secondHalfIngredients:ingredients("Cebolla","Champiñón"),billableIngredientCount:3,ingredientCharge:15000,
};
const item = {key:"test",productId:42,name:"Arma Tu Pizza",detail:"Detalle anterior",unitPrice:26900,quantity:2,configuration,notes:"Poca salsa"};
const noop = () => {};
const publicProps = {item:{...item,imageUrl:"/pizza.png"},price:"$ 53.800",adjustableQuantity:false,onRemove:noop,onChangeQuantity:noop};
const posProps = {item,imageUrl:"/pizza.png",editable:true,onEdit:noop,onChangeQty:noop};

describe("tarjeta integral de carrito cliente y POS",()=>{
  it("conserva detalles completos, contadores y nota en ambos temas",()=>{
    const dark = renderToStaticMarkup(createElement(PublicCartLine,publicProps));
    const light = renderToStaticMarkup(createElement(PosCartLine,posProps));
    for (const html of [dark,light]) {
      for (const value of ["Mediana","Borde Tradicional","Mitad 1","Mitad 2","Jamón, Pollo, Piña","Cebolla, Champiñón","3 ingredientes seleccionados","2 ingredientes seleccionados","Poca salsa","object-contain"]) expect(html).toContain(value);
      expect(html).not.toContain("Ingredientes cobrados");
    }
    expect(dark).toContain("bg-[linear-gradient(145deg,#19191b,#111)]");
    expect(light).toContain("bg-red-50");
    expect(light).toContain("bg-sky-50");
    expect(light).toContain("minmax(min(100%,140px),1fr)");
  });
  it("compacta solo la variante operativa sin reducir áreas táctiles por defecto",()=>{
    const dark = renderToStaticMarkup(createElement(PublicCartLine,publicProps));
    const light = renderToStaticMarkup(createElement(PosCartLine,posProps));
    expect(light).toContain("h-12 w-12 bg-neutral-100");
    expect(light).toContain("h-[26px] min-w-[26px]");
    expect(light).toContain("rounded-xl border-neutral-300 bg-white p-2");
    expect(light).toContain("min-h-12 min-w-12");
    expect(light).toContain("[@media(pointer:fine)]:min-h-8");
    expect(light).toContain("[@media(pointer:fine)]:h-8");
    expect(light).not.toContain(">Ingredientes<");
    expect(light).toContain("3 ingredientes seleccionados");
    expect(light).toContain("Poca salsa");
    expect(dark).toContain("h-8 min-w-8 alento-ui-title");
    expect(dark).toContain(">Ingredientes<");
    expect(dark).not.toContain("[@media(pointer:fine)]:h-8");
  });
  it("conserva acciones diferentes y evita un botón que envuelva otros controles",()=>{
    const dark = renderToStaticMarkup(createElement(PublicCartLine,publicProps));
    const light = renderToStaticMarkup(createElement(PosCartLine,posProps));
    expect(dark).toContain("Eliminar Arma Tu Pizza");
    expect(dark).not.toContain("Editar Arma Tu Pizza");
    expect(dark).not.toContain("Aumentar cantidad");
    expect(light).toContain("Editar Arma Tu Pizza");
    expect(light).toContain("Disminuir cantidad de Arma Tu Pizza");
    expect(light).toContain("Aumentar cantidad de Arma Tu Pizza");
    expect(light).not.toContain("Eliminar Arma Tu Pizza");
    expect(light).not.toContain('role="button"');
    expect(light).toContain("53.800");
  });
  it("muestra grupos de combo sin confundirlos con ingredientes",()=>{
    const combo: ComboOrderConfiguration = {schemaVersion:1,kind:"COMBO",comboProductId:9,comboName:"Combo Antojo",comboDiscount:2900,pizzas:[],groups:[{groupId:1,kind:"ANTOJO",name:"Antojo",selections:[{optionId:1,productId:2,name:"Palitos con queso",quantity:1,unitPrice:14900,priceDelta:0}]}]};
    const html=renderToStaticMarkup(createElement(PosCartLine,{...posProps,item:{...item,name:"Combo Antojo",configuration:combo}}));
    expect(html).toContain("Acompañante");
    expect(html).toContain("Palitos con queso");
    expect(html).not.toContain("ingredientes seleccionados");
  });
  it("mantiene producto simple sin edición ni descripción redundante y sin imagen falsa",()=>{
    const standard: StandardOrderConfiguration = {schemaVersion:1,kind:"STANDARD",productId:3,productName:"Sprite"};
    const html=renderToStaticMarkup(createElement(PosCartLine,{...posProps,imageUrl:null,editable:false,item:{...item,name:"Sprite",detail:"Producto",configuration:standard}}));
    expect(html).toContain("Sprite");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("Editar Sprite");
    expect(html).not.toContain(">Producto<");
    expect(html).toContain("Aumentar cantidad de Sprite");
  });
});
