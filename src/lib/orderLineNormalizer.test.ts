import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  productFindUnique: vi.fn(),
  productFindMany: vi.fn(),
  productFindFirst: vi.fn(),
  pizzaSizeFindFirst: vi.fn(),
  pizzaCrustFindFirst: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    product: {
      findUnique: mocks.productFindUnique,
      findMany: mocks.productFindMany,
      findFirst: mocks.productFindFirst,
    },
    pizzaSize: {
      findFirst: mocks.pizzaSizeFindFirst,
    },
    pizzaCrust: {
      findFirst: mocks.pizzaCrustFindFirst,
    },
  },
}));

import { normalizeOrderLine } from "@/lib/orderLineNormalizer";

const standardProduct = {
  id: 1,
  name: "Gaseosa",
  type: "STANDARD",
  basePrice: 4_500,
  active: true,
  visibleInPos: true,
  couponEligible: true,
};

const customPizzaProduct = {
  id: 10,
  name: "Arma Tu Pizza",
  type: "PIZZA_CUSTOM",
  basePrice: null,
  active: true,
  visibleInPos: true,
  couponEligible: true,
};

const size = {
  id: 20,
  name: "Personal",
  diameterCm: 22,
  basePrice: 14_900,
  active: true,
};

const crust = {
  id: 30,
  name: "Queso",
  active: true,
  prices: [{ price: 3_000 }],
};

describe("normalización canónica de líneas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("recalcula un producto estándar desde el catálogo y no desde el cliente", async () => {
    mocks.productFindUnique.mockResolvedValue(standardProduct);

    const result = await normalizeOrderLine({
      productId: standardProduct.id,
      quantity: 2,
    });

    expect(result.unitPrice).toBe(4_500);
    expect(result.lineTotal).toBe(9_000);
    expect(result.eligible).toBe(true);
    expect(result.configuration).toEqual({
      schemaVersion: 1,
      kind: "STANDARD",
      productId: 1,
      productName: "Gaseosa",
    });
  });

  it("respeta couponEligible=false incluso en un producto estándar", async () => {
    mocks.productFindUnique.mockResolvedValue({
      ...standardProduct,
      couponEligible: false,
    });

    const result = await normalizeOrderLine({
      productId: standardProduct.id,
      quantity: 1,
    });

    expect(result.eligible).toBe(false);
  });

  it("rechaza productos inactivos o que ya no son visibles en POS", async () => {
    mocks.productFindUnique.mockResolvedValue({
      ...standardProduct,
      active: false,
    });

    await expect(
      normalizeOrderLine({
        productId: standardProduct.id,
        quantity: 1,
      }),
    ).rejects.toThrow("Uno de los productos ya no está disponible.");
  });

  it("Arma Tu Pizza cobra la mitad con más ingredientes", async () => {
    mocks.productFindUnique.mockResolvedValue(customPizzaProduct);
    mocks.pizzaSizeFindFirst.mockResolvedValue(size);
    mocks.pizzaCrustFindFirst.mockResolvedValue(crust);
    mocks.productFindMany.mockResolvedValue([
      {
        id: 101,
        name: "Pepperoni",
        basePrice: 2_000,
        active: true,
        type: "MODIFIER",
      },
      {
        id: 102,
        name: "Jamón",
        basePrice: 1_500,
        active: true,
        type: "MODIFIER",
      },
      {
        id: 103,
        name: "Pollo",
        basePrice: 2_500,
        active: true,
        type: "MODIFIER",
      },
    ]);

    const result = await normalizeOrderLine({
      productId: customPizzaProduct.id,
      quantity: 2,
      configuration: {
        kind: "PIZZA_CUSTOM",
        size: { id: size.id },
        crust: { id: crust.id },
        mode: "HALF_HALF",
        firstHalfIngredients: [
          { productId: 101 },
          { productId: 102 },
        ],
        secondHalfIngredients: [{ productId: 103 }],
      },
    });

    expect(result.unitPrice).toBe(21_400);
    expect(result.lineTotal).toBe(42_800);

    const configuration = result.configuration as {
      billableIngredientCount: number;
      ingredientCharge: number;
    };

    expect(configuration.billableIngredientCount).toBe(2);
    expect(configuration.ingredientCharge).toBe(3_500);
  });

  it("en empate de ingredientes cobra la mitad de mayor valor", async () => {
    mocks.productFindUnique.mockResolvedValue(customPizzaProduct);
    mocks.pizzaSizeFindFirst.mockResolvedValue(size);
    mocks.pizzaCrustFindFirst.mockResolvedValue(crust);
    mocks.productFindMany.mockResolvedValue([
      {
        id: 101,
        name: "Pepperoni",
        basePrice: 2_000,
        active: true,
        type: "MODIFIER",
      },
      {
        id: 103,
        name: "Pollo",
        basePrice: 2_500,
        active: true,
        type: "MODIFIER",
      },
    ]);

    const result = await normalizeOrderLine({
      productId: customPizzaProduct.id,
      quantity: 1,
      configuration: {
        kind: "PIZZA_CUSTOM",
        size: { id: size.id },
        crust: { id: crust.id },
        mode: "HALF_HALF",
        firstHalfIngredients: [{ productId: 101 }],
        secondHalfIngredients: [{ productId: 103 }],
      },
    });

    expect(result.unitPrice).toBe(20_400);

    const configuration = result.configuration as {
      billableIngredientCount: number;
      ingredientCharge: number;
    };

    expect(configuration.billableIngredientCount).toBe(1);
    expect(configuration.ingredientCharge).toBe(2_500);
  });
});


describe("combo de dos ingredientes con precio fijo", () => {
  const product = { ...standardProduct, id: 50, name: "Combo Navideño", type: "COMBO", couponEligible: false, comboDiscount: 0 };
  const ingredients = [{ id: 101, name: "Pepperoni", basePrice: 3000 }, { id: 102, name: "Tocineta", basePrice: 8000 }];
  const groups = [
    { id: 3, kind: "ANTOJO", name: "Antojo", minSelections: 1, maxSelections: 1, options: [{ id: 31, productId: 70, quantity: 1, priceDelta: 0, product: { id: 70, name: "Canelones", active: true, basePrice: 14900 } }] },
    { id: 4, kind: "BEBIDA", name: "Bebida", minSelections: 1, maxSelections: 1, options: [{ id: 41, productId: 71, quantity: 1, priceDelta: 0, product: { id: 71, name: "Gaseosa 1,5 L", active: true, basePrice: 7900 } }] },
  ];
  const configuration = { kind: "COMBO", pizzas: [{ ruleId: 5, size: { id: 20, basePrice: 1 }, fixedComboPrice: 1, ingredients: [{ productId: 101, name: "Manipulado" }, { productId: 102 }] }], groups: [{ groupId: 3, selections: [{ productId: 70 }] }, { groupId: 4, selections: [{ productId: 71 }] }] };
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.productFindUnique.mockResolvedValue(product);
    mocks.productFindFirst.mockResolvedValue({ ...product, comboPizzaRules: [{ id: 5, quantity: 1, ingredientCount: 2, sizes: [{ sizeId: 20, fixedComboPrice: 41900, size }], flavors: [] }], comboGroups: groups });
    mocks.productFindMany.mockResolvedValue(ingredients);
  });
  it("recalcula con el precio fijo del catálogo y guarda IDs y nombres reales", async () => {
    const result = await normalizeOrderLine({ productId: 50, quantity: 2, configuration });
    expect(result.unitPrice).toBe(41900);
    expect(result.lineTotal).toBe(83800);
    expect(result.eligible).toBe(false);
    expect(result.configuration).toMatchObject({ kind: "COMBO", pizzas: [{ fixedComboPrice: 41900, ingredients: [{ productId: 101, name: "Pepperoni" }, { productId: 102, name: "Tocineta" }] }], groups: [{ selections: [{ productId: 70 }] }, { selections: [{ productId: 71 }] }] });
  });
  it("rechaza selección duplicada o incompleta", async () => {
    for (const selected of [[{ productId: 101 }], [{ productId: 101 }, { productId: 101 }], [{ productId: 101 }, { productId: 102 }, { productId: 103 }]]) {
      await expect(normalizeOrderLine({ productId: 50, quantity: 1, configuration: { ...configuration, pizzas: [{ ...configuration.pizzas[0], ingredients: selected }] } })).rejects.toThrow("dos ingredientes");
    }
  });
  it("rechaza un ingrediente que ya no está activo", async () => {
    mocks.productFindMany.mockResolvedValueOnce(ingredients.slice(0, 1));
    await expect(normalizeOrderLine({ productId: 50, quantity: 1, configuration })).rejects.toThrow("ingrediente");
  });
  it("rechaza acompañante omitido", async () => {
    await expect(normalizeOrderLine({ productId: 50, quantity: 1, configuration: { ...configuration, groups: configuration.groups.slice(1) } })).rejects.toThrow("componentes");
  });
  it("valida ambas mitades y conserva precio y snapshot desde catálogo", async () => {
    const pizza = {...configuration.pizzas[0], mode:"HALF_HALF", ingredients:[], firstHalfIngredients:[{productId:101},{productId:102}], secondHalfIngredients:[{productId:102},{productId:101}]};
    const result = await normalizeOrderLine({productId:50,quantity:1,configuration:{...configuration,pizzas:[pizza]}});
    expect(result.unitPrice).toBe(41900);
    expect(result.configuration).toMatchObject({pizzas:[{mode:"HALF_HALF", firstHalfIngredients:[{name:"Pepperoni"},{name:"Tocineta"}],secondHalfIngredients:[{name:"Tocineta"},{name:"Pepperoni"}]}]});
    await expect(normalizeOrderLine({productId:50,quantity:1,configuration:{...configuration,pizzas:[{...pizza,secondHalfIngredients:[{productId:101}]}]}})).rejects.toThrow("dos ingredientes");
  });
});

describe("Combo Antojo: precio de la configuración y no del producto",()=>{
  it("normaliza a 19.900 desde componentes y descuento vigentes",async()=>{
    vi.clearAllMocks();
    const product={...standardProduct,id:55,name:"Combo Antojo",type:"COMBO",basePrice:14900,comboDiscount:2900};
    mocks.productFindUnique.mockResolvedValue(product);
    mocks.productFindFirst.mockResolvedValue({...product,comboPizzaRules:[],comboGroups:[
      {id:3,kind:"ANTOJO",name:"Antojo",minSelections:1,maxSelections:1,options:[{id:31,productId:70,quantity:1,priceDelta:0,product:{id:70,name:"Palitos",active:true,basePrice:14900}}]},
      {id:4,kind:"BEBIDA",name:"Bebida",minSelections:1,maxSelections:1,options:[{id:41,productId:71,quantity:1,priceDelta:0,product:{id:71,name:"Gaseosa",active:true,basePrice:7900}}]}
    ]});
    const result=await normalizeOrderLine({productId:55,quantity:1,configuration:{kind:"COMBO",pizzas:[],groups:[{groupId:3,selections:[{productId:70}]},{groupId:4,selections:[{productId:71}]}]}});
    expect(result.unitPrice).toBe(19900);
  });
});
