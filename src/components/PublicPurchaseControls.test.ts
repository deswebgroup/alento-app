import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PublicPurchaseChoice, PublicPurchaseOptional } from "./PublicPurchaseControls";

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
      const html = renderToStaticMarkup(createElement(PublicPurchaseOptional, {kind, title: "Opciones", children: "Contenido"}));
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
    const html = renderToStaticMarkup(createElement(PublicPurchaseOptional, {kind:"crust", title:"Borde", value:"Elige un borde", required:true, children:"Tradicional"}));
    expect(html).toContain('open=""');
    expect(html).toContain("Elige un borde");
    expect(html).toContain("Tradicional");
  });
});
