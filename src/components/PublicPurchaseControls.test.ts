import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PublicPurchaseChoice, PublicPurchaseOptional, OperatorPurchaseShell, OperatorPurchaseSection, PurchaseSelectionPanel } from "./PublicPurchaseControls";

describe("presentación oficial de compra guiada", () => {
  const choice = {title: "Bebida", selected: false, onClick: () => {}};

  it("usa una imagen cuadrada completa para productos ilustrados", () => {
    const html = renderToStaticMarkup(createElement(PublicPurchaseChoice, {...choice, imageUrl: "/producto.png"}));
    expect(html).toContain("aspect-square");
    expect(html).toContain("object-contain");
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain("Bebida");
  });

  it("no reserva una imagen vacía para opciones de texto", () => {
    const html = renderToStaticMarkup(createElement(PublicPurchaseChoice, {...choice, title: "Mediana", compact: true}));
    expect(html).not.toContain("aspect-square");
    expect(html).not.toContain("<img");
    expect(html).toContain("Mediana");
  });

  it("conserva selección, deshabilitado y color de la segunda mitad", () => {
    const html = renderToStaticMarkup(createElement(PublicPurchaseChoice, {...choice, selected: true, disabled: true, half: 2}));
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('disabled=""');
    expect(html).toContain("border-sky-400");
  });

  it("usa el mismo desplegable rojo con icono y flecha en todas las variantes", () => {
    for (const kind of ["crust", "extras", "note", "review"] as const) {
      const html = renderToStaticMarkup(createElement(PublicPurchaseOptional, {kind, title: "Opciones"}, "Contenido"));
      expect(html).toContain("<details");
      expect(html).toContain("<summary");
      expect(html).toContain("from-[#a4111c]");
      expect(html).toContain("rotate-180");
      expect(html).toContain("lucide-chevron-down");
      expect(html).not.toContain('open=""');
      if (kind === "review") expect(html).not.toContain("Opcional");
    }
  });

  it("mantiene abierto el borde obligatorio y conserva el valor visible", () => {
    const html = renderToStaticMarkup(createElement(PublicPurchaseOptional, {kind:"crust", title:"Borde", value:"Elige un borde", required:true}, "Tradicional"));
    expect(html).toContain('open=""');
    expect(html).toContain("Elige un borde");
    expect(html).toContain("Tradicional");
  });
});


describe("sistema de configuración operativa", () => {
  const choice = {title:"Chicharrona", selected:true, onClick:()=>{}};
  it("comparte tarjetas claras con estado accesible y color independiente por mitad", () => {
    const first = renderToStaticMarkup(createElement(PublicPurchaseChoice,{...choice,theme:"light",half:1}));
    const second = renderToStaticMarkup(createElement(PublicPurchaseChoice,{...choice,theme:"light",half:2}));
    expect(first).toContain("bg-red-50");
    expect(second).toContain("bg-sky-50");
    expect(first).toContain('aria-pressed="true"');
    expect(second).toContain('aria-pressed="true"');
  });
  it("mantiene imágenes cuadradas en la variante clara y estado no disponible", () => {
    const html=renderToStaticMarkup(createElement(PublicPurchaseChoice,{...choice,theme:"light",disabled:true,imageUrl:"/producto.png"}));
    expect(html).toContain("aspect-square");
    expect(html).toContain("object-contain");
    expect(html).toContain('disabled=""');
  });
  it("mantiene las opciones operativas visibles en una sección fija",()=>{
    const html=renderToStaticMarkup(createElement(OperatorPurchaseSection,{title:"Bebida",detail:"Sprite"},"Opciones"));
    expect(html).toContain("<section");
    expect(html).toContain("Sprite");
    expect(html).toContain("Opciones");
    expect(html).not.toContain("<details");
    expect(html).not.toContain("<summary");
    expect(html).not.toContain("lucide-chevron-down");
  });
  it("mantiene los desplegables de la compra pública",()=>{
    const html=renderToStaticMarkup(createElement(PublicPurchaseOptional,{kind:"crust",title:"Borde",value:"Tradicional"},"Opciones"));
    expect(html).toContain("<details");
    expect(html).toContain("lucide-chevron-down");
  });
  it("muestra conteos por mitad sin mezclar selecciones",()=>{
    const first=renderToStaticMarkup(createElement(PurchaseSelectionPanel,{title:"Mitad 1",half:1,count:"3",summary:"Jamón, Pollo, Piña"},"Ingredientes"));
    const second=renderToStaticMarkup(createElement(PurchaseSelectionPanel,{title:"Mitad 2",half:2,count:"2/2",summary:"Tocineta, Cebolla"},"Ingredientes"));
    expect(first).toContain("bg-[#b91c2c]");
    expect(second).toContain("bg-[#245d98]");
    expect(second).toContain("2/2");
    expect(first).toContain("Jamón, Pollo, Piña");
    expect(first).not.toContain("Tocineta");
    for (const html of [first,second]) {
      expect(html).toContain("<section");
      expect(html).toContain("Ingredientes");
      expect(html).not.toContain("<details");
      expect(html).not.toContain("<summary");
      expect(html).not.toContain("lucide-chevron-down");
    }
  });
  it("presenta un solo paso operativo y deshabilita la confirmación incompleta",()=>{
    const base={name:"Combo",actionLabel:"Guardar cambios",price:"$ 41.900",onClose:()=>{},onAction:()=>{}};
    const blocked=renderToStaticMarkup(createElement(OperatorPurchaseShell,{...base,validationError:"Completa la selección."},"Opciones"));
    const ready=renderToStaticMarkup(createElement(OperatorPurchaseShell,base,"Opciones"));
    expect(blocked).toContain("Precio estimado");
    expect(blocked).toContain("Completa la selección.");
    expect(blocked).toContain('disabled=""');
    expect(ready).toContain("Guardar cambios");
    expect(ready).not.toContain('disabled=""');
    expect(ready).not.toContain("progressbar");
  });
});
