import { describe, expect, it } from "vitest";
import { presentPublicCartConfiguration, presentComboOrderConfiguration } from "./orderPresentation";

const size = { name: "Grande", diameterCm: 36 };
const crust = { name: "Bocadillo" };
const names = (...values: string[]) => values.map(name => ({ name }));
const present = (configuration: unknown, fallback = "Detalle anterior", name = "Producto") => presentPublicCartConfiguration(configuration, fallback, name);

describe("presentación del carrito público", () => {
  it("separa tamaño, borde, sabor y extras de una pizza tradicional", () => {
    const result = present({kind:"PIZZA", size, crust, flavors:[{name:"Hawaiana",portion:1}], modifiers:[{name:"Jamón",quantity:2}]});
    expect(result.specs).toEqual([{label:"Tamaño",value:"Grande · 36 cm"},{label:"Borde",value:"Bocadillo"},{label:"Forma",value:"Completa"}]);
    expect(result.sections[0].rows).toEqual([{label:"Sabor",value:"Hawaiana"},{label:"Ingredientes extra",value:"2 × Jamón"}]);
    expect(result.fallback).toBe("");
  });
  it("no repite el sabor cuando coincide con el nombre del producto", () => {
    expect(present({kind:"PIZZA",size,crust,flavors:[{name:"Hawaiana",portion:1}]}, "", "Hawaiana").sections).toEqual([]);
  });
  it("separa dos sabores sin partir nombres que contienen +", () => {
    expect(present({kind:"PIZZA",size,crust,flavors:[{name:"Chicharrona",portion:0.5},{name:"Pollo + Champiñón",portion:0.5}]}).sections[0].rows).toEqual([{label:"Mitad 1",value:"Chicharrona"},{label:"Mitad 2",value:"Pollo + Champiñón"}]);
  });
  it("muestra todos los ingredientes de Arma tu pizza completa sin datos de cobro internos", () => {
    const result = present({kind:"PIZZA_CUSTOM",size,crust,mode:"WHOLE",wholeIngredients:names("Carne desmechada","Jamón","Tocineta"),billableIngredientCount:3,ingredientCharge:10000});
    expect(result.sections[0].rows).toEqual([{label:"Ingredientes",value:"Carne desmechada, Jamón, Tocineta"}]);
    expect(JSON.stringify(result)).not.toContain("Ingredientes cobrados");
  });
  it("mantiene las mitades de Arma tu pizza independientes, incluso vacías", () => {
    expect(present({kind:"PIZZA_CUSTOM",size,crust,mode:"HALF_HALF",firstHalfIngredients:names("Jamón"),secondHalfIngredients:[]}).sections[0].rows).toEqual([{label:"Mitad 1",value:"Jamón"},{label:"Mitad 2",value:"Sin ingredientes"}]);
  });
  it("separa pizza, acompañante y bebida de un combo completo", () => {
    const result = present({kind:"COMBO",pizzas:[{size,ingredients:names("Jamón","Piña")}],groups:[{name:"Antojo",selections:[{name:"Palitos",quantity:2}]},{name:"Bebida",selections:names("Sprite")}]});
    expect(result.specs).toEqual([{label:"Tamaño",value:"Grande · 36 cm"},{label:"Forma",value:"Completa"}]);
    expect(result.sections).toEqual([{title:"Pizza",specs:[],rows:[{label:"Ingredientes",value:"Jamón, Piña"}]},{specs:[],rows:[{label:"Acompañante",value:"2 × Palitos"},{label:"Bebida",value:"Sprite"}]}]);
  });
  it("respeta combos históricos y múltiples pizzas con mitades de ingredientes o sabores", () => {
    const configuration = {kind:"COMBO",pizzas:[{size,flavor:{name:"Hawaiana"}},{size,mode:"HALF_HALF",firstHalfIngredients:names("Jamón"),secondHalfIngredients:names("Pollo")},{size,flavors:names("Pollo + Champiñón","Pepperoni")}]};
    const result = present(configuration);
    expect(result.sections.map(section=>section.title)).toEqual(["Pizza 1","Pizza 2","Pizza 3"]);
    expect(result.sections[0].rows).toEqual([{label:"Sabor",value:"Hawaiana"}]);
    expect(result.sections[1].rows).toEqual([{label:"Mitad 1",value:"Jamón"},{label:"Mitad 2",value:"Pollo"}]);
    expect(result.sections[2].rows).toEqual([{label:"Mitad 1",value:"Pollo + Champiñón"},{label:"Mitad 2",value:"Pepperoni"}]);
    expect(presentComboOrderConfiguration(configuration)?.pizzas[2].flavor).toBe("½ Pollo + Champiñón + ½ Pepperoni");
  });
  it("mantiene combos sin pizzas y grupos configurables", () => {
    expect(present({kind:"COMBO",groups:[{name:"Bebida",selections:names("Ginger")},{name:"Otra opción",selections:names("Canelones")}]}).sections[0].rows).toEqual([{label:"Bebida",value:"Ginger"},{label:"Otra opción",value:"Canelones"}]);
  });
  it("mantiene el detalle anterior para simples, históricos sin configuración y datos no reconocidos", () => {
    for (const configuration of [undefined,null,{kind:"STANDARD"},{kind:"OTHER"},{kind:"PIZZA"},{kind:"PIZZA_CUSTOM"},{kind:"COMBO"}]) {
      expect(present(configuration)).toEqual({specs:[],sections:[],fallback:"Detalle anterior"});
    }
  });
});
