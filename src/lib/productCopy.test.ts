import { describe, expect, it } from "vitest";
import { productCopy } from "./productCopy";
import { productSeoPath } from "./seo";

const pizza = { name: "Chicharrona", type: "PIZZA_SINGLE", description: "Masa artesanal madurada, Base De Tomate de la casa y Queso Mozzarella, Chicharron Carnudo y Platano Maduro." };
describe("Ficha pública móvil", () => {
  it("muestra la receta acordada y conserva la URL", () => {
    const copy = productCopy(pizza);
    expect(copy.label).toBe("Pizza Chicharrona");
    expect(copy.body).toBe("Chicharrón carnudo y plátano maduro sobre masa artesanal madurada, con base de tomate de la casa y queso mozzarella importado.");
    expect(copy.description).toContain(copy.body);
    expect(copy.alt).toContain("chicharrón y plátano maduro");
    expect(productSeoPath(1, pizza.name)).toBe("/menu/1-chicharrona");
  });
  it("prioriza los cambios posteriores del catálogo", () => {
    const copy = productCopy({ ...pizza, description: "Nueva receta con tomate." });
    expect(copy.body).toBe("Nueva receta con tomate.");
    expect(copy.alt).not.toContain("plátano");
  });
  it("no atribuye la mozzarella importada a otras pizzas", () => {
    expect(productCopy({ ...pizza, name: "Otra" }).body).not.toContain("importado");
  });
  it("distingue las presentaciones aunque falte descripción", () => {
    const copies = ["Coca Cola 400ML", "Coca Cola 1.5LT"].map(name => productCopy({ name, type: "STANDARD" }));
    expect(copies[0].description).toContain("Coca-Cola 400 ml");
    expect(copies[1].title).toContain("1,5 L");
  });
  it("mantiene el contenido personalizado en promociones", () => {
    expect(productCopy({name: "Combo", type: "COMBO", description: "Pizza con dos ingredientes."}).body).toBe("Pizza con dos ingredientes.");
  });
});
