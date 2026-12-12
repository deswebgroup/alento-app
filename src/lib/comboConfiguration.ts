import type { ComboOrderConfiguration, CustomPizzaMode } from "@/lib/orderConfiguration";

export type ComboDraftChoice = {
  ruleId: number;
  sizeId: number | null;
  flavorCount: 1 | 2;
  firstFlavorId: number | null;
  secondFlavorId: number | null;
  ingredientIds?: number[];
  mode?: CustomPizzaMode;
  firstHalfIngredientIds?: number[];
  secondHalfIngredientIds?: number[];
};

export const MAX_COMBO_INGREDIENTS = 6;
export function validComboIngredientCount(count: number) {
  return Number.isInteger(count) && count >= 1 && count <= MAX_COMBO_INGREDIENTS;
}
export type ComboIngredientDraft = Pick<ComboDraftChoice, "mode" | "ingredientIds" | "firstHalfIngredientIds" | "secondHalfIngredientIds">;
export function comboIngredientSections(draft: ComboIngredientDraft) {
  return draft.mode === "HALF_HALF"
    ? [{ label: "Mitad 1", ids: draft.firstHalfIngredientIds ?? [] }, { label: "Mitad 2", ids: draft.secondHalfIngredientIds ?? [] }]
    : [{ label: "Ingredientes", ids: draft.ingredientIds ?? [] }];
}
export function completeComboIngredients(draft: ComboIngredientDraft, count: number, catalog: {id:number}[]) {
  return validComboIngredientCount(count) && (draft.mode === undefined || draft.mode === "WHOLE" || draft.mode === "HALF_HALF") &&
    comboIngredientSections(draft).every(({ids}) => ids.length === count && new Set(ids).size === count && ids.every(id => catalog.some(item => item.id === id)));
}
export type ComboCatalogSize = {
  id: number;
  name: string;
  diameterCm: number;
  basePrice: number;
  fixedComboPrice?: number | null;
};

export type ComboCatalogFlavor = {
  id: number;
  name: string;
  basePrice: number;
};

export type ComboCatalogRule = {
  id: number;
  quantity: number;
  sizes: ComboCatalogSize[];
  flavors: ComboCatalogFlavor[];
  ingredientCount?: number;
  ingredients?: ComboCatalogFlavor[];
};

export type ComboCatalogOption = {
  id: number;
  productId: number;
  productName: string;
  basePrice: number;
  quantity: number;
  priceDelta: number;
};

export type ComboCatalogGroup = {
  id: number;
  kind: string;
  name: string;
  minSelections: number;
  maxSelections: number;
  options: ComboCatalogOption[];
};

export type ComboCatalogProduct = {
  id: number;
  name: string;
  comboDiscount?: number;
  comboPizzaRules?: ComboCatalogRule[];
  comboGroups?: ComboCatalogGroup[];
};

export function createComboDraft(product: ComboCatalogProduct) {
  const pizzas: ComboDraftChoice[] = [];

  for (const rule of product.comboPizzaRules ?? []) {
    for (let index = 0; index < rule.quantity; index += 1) {
      pizzas.push({
        ruleId: rule.id,
        sizeId: rule.sizes[0]?.id ?? null,
        flavorCount: 1,
        firstFlavorId: rule.flavors[0]?.id ?? null,
        secondFlavorId: null,
        ...(rule.ingredientCount ? { ingredientIds: [] } : {}),
      });
    }
  }

  const groupSelections: Record<number, number[]> = {};
  for (const group of product.comboGroups ?? []) {
    groupSelections[group.id] = group.options
      .slice(0, group.minSelections)
      .map((option) => option.productId);
  }

  return { pizzas, groupSelections };
}

export function estimateComboPrice(input: {
  product: ComboCatalogProduct;
  pizzas: ComboDraftChoice[];
  groupSelections: Record<number, number[]>;
}) {
  const ingredientRule = input.product.comboPizzaRules?.find(rule => (rule.ingredientCount ?? 0) > 0);
  if (ingredientRule) {
    const selected = input.pizzas.find(pizza => pizza.ruleId === ingredientRule.id);
    const price = ingredientRule.sizes.find(size => size.id === selected?.sizeId)?.fixedComboPrice;
    return typeof price === "number" && Number.isFinite(price) && price > 0 ? price : 0;
  }
  let regular = 0;

  for (const choice of input.pizzas) {
    const rule = input.product.comboPizzaRules?.find(
      (item) => item.id === choice.ruleId,
    );
    if (!rule) continue;

    const sizePrice =
      rule.sizes.find((item) => item.id === choice.sizeId)?.basePrice ?? 0;
    const flavorIds =
      choice.flavorCount === 2
        ? [choice.firstFlavorId, choice.secondFlavorId]
        : [choice.firstFlavorId];
    const flavorPrices = flavorIds.map(
      (id) =>
        rule.flavors.find((item) => item.id === id)?.basePrice ?? 0,
    );

    regular +=
      sizePrice +
      (flavorPrices.length ? Math.max(...flavorPrices) : 0);
  }

  for (const group of input.product.comboGroups ?? []) {
    for (const productId of input.groupSelections[group.id] ?? []) {
      const option = group.options.find(
        (item) => item.productId === productId,
      );
      if (option) {
        regular +=
          (option.basePrice + option.priceDelta) *
          Math.max(1, option.quantity);
      }
    }
  }

  return Math.max(0, regular - (input.product.comboDiscount ?? 0));
}

export function buildComboConfiguration(input: {
  product: ComboCatalogProduct;
  pizzas: ComboDraftChoice[];
  groupSelections: Record<number, number[]>;
}) {
  const rules = input.product.comboPizzaRules ?? [];
  const ingredientRule = rules.find(rule => (rule.ingredientCount ?? 0) > 0);
  if (ingredientRule && (rules.length !== 1 || ingredientRule.quantity !== 1 || !validComboIngredientCount(ingredientRule.ingredientCount ?? 0) || input.pizzas.length !== 1 || input.pizzas[0].ruleId !== ingredientRule.id || (input.product.comboDiscount ?? 0) !== 0)) {
    throw new Error("Configuración inválida del combo de ingredientes.");
  }
  if (
    input.pizzas.some(
      (pizza) =>
        !pizza.sizeId ||
        (!ingredientRule && (!pizza.firstFlavorId ||
        (pizza.flavorCount === 2 && !pizza.secondFlavorId))),
    )
  ) {
    throw new Error("Completa todas las pizzas del combo.");
  }

  if (
    input.pizzas.some(
      (pizza) =>
        !ingredientRule && pizza.flavorCount === 2 &&
        pizza.firstFlavorId === pizza.secondFlavorId,
    )
  ) {
    throw new Error("Los dos sabores de una pizza deben ser diferentes.");
  }

  if (ingredientRule) {
    const groups = input.product.comboGroups ?? [];
    if (groups.length !== 2 || !["ANTOJO", "BEBIDA"].every(kind => groups.filter(group => group.kind === kind && group.minSelections === 1 && group.maxSelections === 1).length === 1)) throw new Error("El combo debe incluir un acompañante y una bebida.");
  }
  for (const group of input.product.comboGroups ?? []) {
    const selected = input.groupSelections[group.id] ?? [];
    const count = selected.length;
    if (count < group.minSelections || count > group.maxSelections || (ingredientRule && new Set(selected).size !== count)) {
      throw new Error(`Completa la selección de ${group.name}.`);
    }
  }

  const pizzas: ComboOrderConfiguration["pizzas"] = input.pizzas.map(
    (choice) => {
      const rule = input.product.comboPizzaRules?.find(
        (item) => item.id === choice.ruleId,
      );
      if (!rule) {
        throw new Error(
          "Una regla del combo ya no está disponible. Vuelve a seleccionar el combo.",
        );
      }

      const size = rule.sizes.find(
        (item) => item.id === choice.sizeId,
      );
      if ((rule.ingredientCount ?? 0) > 0) {
        const count = rule.ingredientCount ?? 0;
        const mode = choice.mode ?? "WHOLE";
        if (!completeComboIngredients(choice, count, rule.ingredients ?? [])) {
          throw new Error("Selecciona exactamente " + (count === 2 ? "dos" : count) + " ingredientes diferentes y disponibles " + (mode === "HALF_HALF" ? "en cada mitad." : "en la pizza."));
        }
        const snapshot = (ids: number[]) => ids.map(id => {
          const item = rule.ingredients!.find(ingredient => ingredient.id === id)!;
          return { productId: item.id, name: item.name, unitPrice: item.basePrice };
        });
        const price = size?.fixedComboPrice;
        if (!size || typeof price !== "number" || !Number.isSafeInteger(price) || price <= 0) throw new Error("El tamaño o precio del combo ya no está disponible.");
        return { ruleId: rule.id, size: { id: size.id, name: size.name, diameterCm: size.diameterCm, basePrice: size.basePrice }, mode, ingredients: mode === "WHOLE" ? snapshot(choice.ingredientIds ?? []) : [], ...(mode === "HALF_HALF" ? { firstHalfIngredients: snapshot(choice.firstHalfIngredientIds ?? []), secondHalfIngredients: snapshot(choice.secondHalfIngredientIds ?? []) } : {}), fixedComboPrice: price };
      }
      const flavorIds =
        choice.flavorCount === 2
          ? [choice.firstFlavorId!, choice.secondFlavorId!]
          : [choice.firstFlavorId!];
      const selectedFlavors = flavorIds.map((flavorId) =>
        rule.flavors.find((item) => item.id === flavorId),
      );

      if (!size || selectedFlavors.some((flavor) => !flavor)) {
        throw new Error(
          "Un tamaño o sabor del combo ya no está disponible.",
        );
      }

      const flavors = selectedFlavors.map((flavor) => ({
        productId: flavor!.id,
        name: flavor!.name,
        portion: choice.flavorCount === 2 ? 0.5 : 1,
        basePrice: flavor!.basePrice,
      }));

      return {
        ruleId: rule.id,
        size: {
          id: size.id,
          name: size.name,
          diameterCm: size.diameterCm,
          basePrice: size.basePrice,
        },
        flavor: flavors[0],
        flavors,
      };
    },
  );

  const groups: ComboOrderConfiguration["groups"] = [];
  for (const group of input.product.comboGroups ?? []) {
    const selections: ComboOrderConfiguration["groups"][number]["selections"] =
      [];

    for (const productId of input.groupSelections[group.id] ?? []) {
      const option = group.options.find(
        (item) => item.productId === productId,
      );
      if (!option) {
        throw new Error(
          `Una opción de ${group.name} ya no está disponible.`,
        );
      }

      selections.push({
        optionId: option.id,
        productId: option.productId,
        name: option.productName,
        quantity: Math.max(1, option.quantity),
        unitPrice: option.basePrice,
        priceDelta: option.priceDelta,
      });
    }

    groups.push({
      groupId: group.id,
      kind: group.kind,
      name: group.name,
      selections,
    });
  }

  const configuration: ComboOrderConfiguration = {
    schemaVersion: 1,
    kind: "COMBO",
    comboProductId: input.product.id,
    comboName: input.product.name,
    comboDiscount: input.product.comboDiscount ?? 0,
    pizzas,
    groups,
  };

  const summary = [
    ...pizzas.map((pizza, index) => {
      if (pizza.mode === "HALF_HALF") return `Pizza ${index + 1}: ${pizza.size.name} · Mitad 1: ${pizza.firstHalfIngredients?.map(item => item.name).join(" + ")} · Mitad 2: ${pizza.secondHalfIngredients?.map(item => item.name).join(" + ")}`;
      if (pizza.ingredients) return `Pizza ${index + 1}: ${pizza.size.name} · ${pizza.ingredients.map(item => item.name).join(" + ")}`;
      const flavors = pizza.flavors?.length
        ? pizza.flavors
        : [pizza.flavor];
      const flavorText =
        flavors.length > 1
          ? flavors
              .map((flavor) => `½ ${flavor?.name ?? ""}`)
              .join(" + ")
          : flavors[0]?.name ?? "";
      return `Pizza ${index + 1}: ${pizza.size.name} ${flavorText}`;
    }),
    ...groups.map(
      (group) =>
        `${group.name}: ${group.selections
          .map((selection) =>
            `${selection.quantity > 1 ? `${selection.quantity}× ` : ""}${selection.name}`,
          )
          .join(", ")}`,
    ),
  ].join(" · ");

  return {
    configuration,
    summary,
    estimatedUnitPrice: estimateComboPrice(input),
  };
}
