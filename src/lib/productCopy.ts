import { slugifySeo } from "./seo";

type Product = { name: string; type: string; description?: string | null };
const recipes: Record<string, [string, string, string]> = {
  chicharrona: ["Chicharrón carnudo y plátano maduro", "Chicharrón carnudo y plátano maduro", "chicharrón y plátano maduro"],
  "hawaiana-clasica": ["combinada con Jamón en cuadros y Piña", "Jamón en cuadros y piña", "jamón y piña"],
  napolitana: ["cubierta con rodajas de Tomate, Extra Queso y Orégano", "Rodajas de tomate, extra queso y orégano", "tomate, extra queso y orégano"],
  "pollo-y-champinon": ["cubierta con Pollo Desmechado y Champiñones", "Pollo desmechado y champiñones", "pollo desmechado y champiñones"],
  "fiesta-pepperoni": ["cubierta con doble porción de Pepperoni", "Doble porción de pepperoni", "doble pepperoni y doble mozzarella"],
  tropical: ["Piña, Ciruela y Cerezas", "Piña, ciruela y cerezas", "piña, ciruela y cerezas"],
  "carnes-tradicional": ["Salami, Jamón, Chorizo y Carne Desmechada", "Salami, jamón, chorizo y carne desmechada", "salami, jamón, chorizo y carne"],
  "criolla-tradicional": ["Cebolla, Tocineta, Chorizo y Maíz Tierno", "Cebolla, tocineta, chorizo y maíz tierno", "tocineta, chorizo, cebolla y maíz"],
  "hawaiana-chick": ["Tocineta, Pollo Desmechado, Piña y Salsa BBQ", "Tocineta, pollo desmechado, piña y salsa BBQ", "pollo, tocineta, piña y salsa BBQ"],
  "la-paisa": ["Chicharrón Carnudo, Chorizo, Frijol y Plátano Maduro", "Chicharrón carnudo, chorizo, frijol y plátano maduro", "chicharrón, chorizo, frijol y plátano"],
  vegetariana: ["Rodajas De Tomate, Champiñones, Cebolla y Pimentón", "Rodajas de tomate, champiñones, cebolla y pimentón", "tomate, champiñones, cebolla y pimentón"],
  "mexicana-especial": ["Salami, Chorizo, Maíz Tierno, Cebolla y Jalapeño", "Salami, chorizo, maíz tierno, cebolla y jalapeño", "salami, chorizo, maíz, cebolla y jalapeño"],
};

function productDetails(product: Product, key: string) {
  const source = product.description?.trim().replace(/\s+/g, " ") ?? "";
  const recipe = recipes[key];
  if (recipe && product.type === "PIZZA_SINGLE") {
    const cheese = key === "fiesta-pepperoni" ? "doble porción de queso mozzarella" : "queso mozzarella";
    const base = "Masa artesanal madurada, base de tomate de la casa y " + cheese;
    // Una receta editada en el catálogo tiene prioridad sobre el texto editorial.
    if (slugifySeo(source) === slugifySeo(base + ", " + recipe[0])) {
      return {
        body: key === "chicharrona" ? "Chicharrón carnudo y plátano maduro sobre masa artesanal madurada, con base de tomate de la casa y queso mozzarella importado." : recipe[1] + " sobre " + base.toLowerCase() + ".",
        photo: " con " + recipe[2],
      };
    }
  }
  if (source && slugifySeo(source) !== key) return { body: source, photo: "" };
  if (product.type === "PIZZA_CUSTOM") return { body: "Elige el tamaño, el borde y tus ingredientes. Puedes armar una pizza completa o combinar dos mitades.", photo: "" };
  if (product.type === "PIZZA_TWO_FLAVORS" || key === "pizza-2-sabores") return { body: "Elige el tamaño y el borde, y combina dos sabores de la carta, uno para cada mitad.", photo: "" };
  return { body: /\d\s*(ml|lt|l)$/i.test(product.name) ? "Agrega esta bebida a tu pedido de pizza, combo o antojo." : "Consulta las opciones disponibles y haz tu pedido en línea.", photo: "" };
}

export function productCopy(product: Product) {
  const name = product.name.trim().replace(/1\.5LT\b/i, "1,5 L").replace(/(\d)ML\b/i, "$1 ml").replace(/^Coca Cola\b/i, "Coca-Cola");
  const label = product.type === "PIZZA_SINGLE" && !/^pizza\b/i.test(name) ? "Pizza " + name : name;
  const { body, photo } = productDetails(product, slugifySeo(product.name));
  const title = label + " en Kennedy, Bogotá";
  const summary = label + ". " + body;
  const local = " Pide en Kennedy, Bogotá.";
  const description = summary.length <= 160 - local.length ? summary + local :
    summary.length <= 170 ? summary : summary.slice(0, 156).replace(/\s+\S*$/, "") + "…";
  return { label, title, description, body, alt: label + photo + " de Alentó Pizza" };
}
