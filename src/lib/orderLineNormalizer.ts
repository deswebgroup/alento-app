import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isRecord } from "@/lib/orderConfiguration";
import { buildComboConfiguration, validComboIngredientCount } from "@/lib/comboConfiguration";

export type OrderLineInput = {
  productId: number;
  quantity: number;
  configuration?: unknown;
};

export type NormalizedOrderLine = {
  product: Awaited<ReturnType<typeof prisma.product.findUnique>> & {
    id: number;
    name: string;
    type: string;
    couponEligible: boolean;
  };
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  eligible: boolean;
  configuration: Prisma.InputJsonValue;
};

function money(value: number) {
  return Math.round(value);
}

function numberId(value: unknown) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function positiveQuantity(value: unknown, fallback = 1) {
  const parsed = Math.floor(Number(value ?? fallback));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

async function normalizeStandardLine(
  product: NonNullable<Awaited<ReturnType<typeof prisma.product.findUnique>>>,
  quantity: number,
): Promise<NormalizedOrderLine> {
  if (product.basePrice == null) throw new Error(`${product.name} no tiene precio configurado.`);
  const unitPrice = money(Number(product.basePrice));
  return {
    product: product as NormalizedOrderLine["product"],
    quantity,
    unitPrice,
    lineTotal: unitPrice * quantity,
    eligible: product.type !== "COMBO" && product.couponEligible,
    configuration: {
      schemaVersion: 1,
      kind: "STANDARD",
      productId: product.id,
      productName: product.name,
    },
  };
}

async function normalizePizzaLine(
  product: NonNullable<Awaited<ReturnType<typeof prisma.product.findUnique>>>,
  quantity: number,
  configuration: unknown,
): Promise<NormalizedOrderLine> {
  if (!isRecord(configuration) || String(configuration.kind).toUpperCase() !== "PIZZA") {
    throw new Error(`${product.name} necesita configuración estructurada de pizza.`);
  }

  const sizeRaw = isRecord(configuration.size) ? configuration.size : null;
  const sizeId = numberId(sizeRaw?.id);
  if (!sizeId) throw new Error(`${product.name}: tamaño inválido.`);
  const size = await prisma.pizzaSize.findFirst({ where: { id: sizeId, active: true } });
  if (!size) throw new Error(`${product.name}: el tamaño seleccionado ya no está disponible.`);

  const flavorsRaw = Array.isArray(configuration.flavors) ? configuration.flavors : [];
  const expectedFlavorCount = product.type === "PIZZA_TWO_FLAVORS" ? 2 : 1;
  if (flavorsRaw.length !== expectedFlavorCount) throw new Error(`${product.name}: cantidad de sabores inválida.`);

  const flavorIds = flavorsRaw.map((flavor) => isRecord(flavor) ? numberId(flavor.productId) : null);
  if (flavorIds.some((id) => !id)) throw new Error(`${product.name}: sabor inválido.`);
  if (new Set(flavorIds).size !== flavorIds.length) throw new Error(`${product.name}: los sabores deben ser diferentes.`);

  const flavors = await prisma.product.findMany({
    where: { id: { in: flavorIds as number[] }, active: true, visibleInPos: true, type: "PIZZA_SINGLE" },
  });
  if (flavors.length !== flavorIds.length) throw new Error(`${product.name}: uno de los sabores ya no está disponible.`);
  if (product.type === "PIZZA_SINGLE" && flavorIds[0] !== product.id) throw new Error(`${product.name}: el sabor no corresponde al producto.`);

  const crustRaw = isRecord(configuration.crust) ? configuration.crust : null;
  const crustId = numberId(crustRaw?.id);
  if (!crustId) throw new Error(`${product.name}: borde inválido.`);
  const crust = await prisma.pizzaCrust.findFirst({
    where: { id: crustId, active: true },
    include: { prices: { where: { sizeId: size.id } } },
  });
  if (!crust || !crust.prices[0]) throw new Error(`${product.name}: el borde no tiene precio para ese tamaño.`);
  const crustPrice = money(Number(crust.prices[0].price));

  const modifiersRaw = Array.isArray(configuration.modifiers) ? configuration.modifiers : [];
  const modifierIds = modifiersRaw.map((modifier) => isRecord(modifier) ? numberId(modifier.productId) : null);
  if (modifierIds.some((id) => !id)) throw new Error(`${product.name}: ingrediente extra inválido.`);
  const uniqueModifierIds = [...new Set(modifierIds as number[])];
  const modifiers = uniqueModifierIds.length
    ? await prisma.product.findMany({ where: { id: { in: uniqueModifierIds }, active: true, type: "MODIFIER" } })
    : [];
  if (modifiers.length !== uniqueModifierIds.length) throw new Error(`${product.name}: uno de los ingredientes extra ya no está disponible.`);

  const modifierSnapshots = modifiersRaw.map((raw) => {
    const record = raw as Record<string, unknown>;
    const id = numberId(record.productId)!;
    const modifier = modifiers.find((item) => item.id === id)!;
    const modifierQuantity = positiveQuantity(record.quantity, 1);
    const modifierPrice = money(Number(modifier.basePrice ?? 0));
    return { productId: modifier.id, name: modifier.name, quantity: modifierQuantity, unitPrice: modifierPrice };
  });

  const flavorSnapshots = flavorIds.map((id, index) => {
    const flavor = flavors.find((item) => item.id === id)!;
    return {
      productId: flavor.id,
      name: flavor.name,
      portion: expectedFlavorCount === 2 ? 0.5 : 1,
      basePrice: money(Number(flavor.basePrice ?? 0)),
      position: index + 1,
    };
  });

  const flavorPrice = Math.max(...flavorSnapshots.map((flavor) => flavor.basePrice));
  const modifiersPrice = modifierSnapshots.reduce((sum, modifier) => sum + modifier.unitPrice * modifier.quantity, 0);
  const unitPrice = money(Number(size.basePrice)) + flavorPrice + crustPrice + modifiersPrice;

  return {
    product: product as NormalizedOrderLine["product"],
    quantity,
    unitPrice,
    lineTotal: unitPrice * quantity,
    eligible: product.couponEligible,
    configuration: {
      schemaVersion: 1,
      kind: "PIZZA",
      productId: product.id,
      productName: product.name,
      size: { id: size.id, name: size.name, diameterCm: size.diameterCm, basePrice: money(Number(size.basePrice)) },
      flavors: flavorSnapshots,
      crust: { id: crust.id, name: crust.name, price: crustPrice },
      modifiers: modifierSnapshots,
    },
  };
}

async function normalizeCustomPizzaLine(
  product: NonNullable<Awaited<ReturnType<typeof prisma.product.findUnique>>>,
  quantity: number,
  configuration: unknown,
): Promise<NormalizedOrderLine> {
  if (
    !isRecord(configuration) ||
    String(configuration.kind).toUpperCase() !== "PIZZA_CUSTOM"
  ) {
    throw new Error(`${product.name} necesita configuración estructurada de Arma Tu Pizza.`);
  }

  const sizeRaw = isRecord(configuration.size) ? configuration.size : null;
  const sizeId = numberId(sizeRaw?.id);
  if (!sizeId) throw new Error(`${product.name}: tamaño inválido.`);

  const size = await prisma.pizzaSize.findFirst({
    where: { id: sizeId, active: true },
  });
  if (!size) {
    throw new Error(`${product.name}: el tamaño seleccionado ya no está disponible.`);
  }

  const crustRaw = isRecord(configuration.crust) ? configuration.crust : null;
  const crustId = numberId(crustRaw?.id);
  if (!crustId) throw new Error(`${product.name}: borde inválido.`);

  const crust = await prisma.pizzaCrust.findFirst({
    where: { id: crustId, active: true },
    include: { prices: { where: { sizeId: size.id } } },
  });
  if (!crust || !crust.prices[0]) {
    throw new Error(`${product.name}: el borde no tiene precio para ese tamaño.`);
  }

  const mode = String(configuration.mode ?? "").toUpperCase();
  if (mode !== "WHOLE" && mode !== "HALF_HALF") {
    throw new Error(`${product.name}: selecciona completa o mitad y mitad.`);
  }

  const idsFrom = (value: unknown) => {
    if (!Array.isArray(value)) return [];
    const ids = value
      .map((item) => (isRecord(item) ? numberId(item.productId) : numberId(item)))
      .filter((id): id is number => Boolean(id));
    return [...new Set(ids)];
  };

  const wholeIds = mode === "WHOLE" ? idsFrom(configuration.wholeIngredients) : [];
  const firstHalfIds =
    mode === "HALF_HALF" ? idsFrom(configuration.firstHalfIngredients) : [];
  const secondHalfIds =
    mode === "HALF_HALF" ? idsFrom(configuration.secondHalfIngredients) : [];

  const allIds = [...new Set([...wholeIds, ...firstHalfIds, ...secondHalfIds])];
  const ingredients = allIds.length
    ? await prisma.product.findMany({
        where: {
          id: { in: allIds },
          active: true,
          type: "MODIFIER",
          category: { slug: "ingredientes" },
        },
      })
    : [];

  if (ingredients.length !== allIds.length) {
    throw new Error(`${product.name}: uno de los ingredientes ya no está disponible.`);
  }

  const snapshotList = (ids: number[]) =>
    ids.map((id) => {
      const ingredient = ingredients.find((item) => item.id === id)!;
      return {
        productId: ingredient.id,
        name: ingredient.name,
        unitPrice: money(Number(ingredient.basePrice ?? 0)),
      };
    });

  const wholeIngredients = snapshotList(wholeIds);
  const firstHalfIngredients = snapshotList(firstHalfIds);
  const secondHalfIngredients = snapshotList(secondHalfIds);

  const totalFor = (items: typeof wholeIngredients) =>
    items.reduce((sum, item) => sum + item.unitPrice, 0);

  let billableIngredientCount = 0;
  let ingredientCharge = 0;

  if (mode === "WHOLE") {
    billableIngredientCount = wholeIngredients.length;
    ingredientCharge = totalFor(wholeIngredients);
  } else if (firstHalfIngredients.length > secondHalfIngredients.length) {
    billableIngredientCount = firstHalfIngredients.length;
    ingredientCharge = totalFor(firstHalfIngredients);
  } else if (secondHalfIngredients.length > firstHalfIngredients.length) {
    billableIngredientCount = secondHalfIngredients.length;
    ingredientCharge = totalFor(secondHalfIngredients);
  } else {
    billableIngredientCount = firstHalfIngredients.length;
    ingredientCharge = Math.max(
      totalFor(firstHalfIngredients),
      totalFor(secondHalfIngredients),
    );
  }

  const crustPrice = money(Number(crust.prices[0].price));
  const unitPrice =
    money(Number(size.basePrice)) +
    crustPrice +
    ingredientCharge;

  return {
    product: product as NormalizedOrderLine["product"],
    quantity,
    unitPrice,
    lineTotal: unitPrice * quantity,
    eligible: product.couponEligible,
    configuration: {
      schemaVersion: 1,
      kind: "PIZZA_CUSTOM",
      productId: product.id,
      productName: product.name,
      size: {
        id: size.id,
        name: size.name,
        diameterCm: size.diameterCm,
        basePrice: money(Number(size.basePrice)),
      },
      crust: {
        id: crust.id,
        name: crust.name,
        price: crustPrice,
      },
      mode,
      wholeIngredients,
      firstHalfIngredients,
      secondHalfIngredients,
      billableIngredientCount,
      ingredientCharge,
    },
  };
}

async function normalizeComboLine(
  product: NonNullable<Awaited<ReturnType<typeof prisma.product.findUnique>>>,
  quantity: number,
  configuration: unknown,
): Promise<NormalizedOrderLine> {
  if (!isRecord(configuration) || String(configuration.kind).toUpperCase() !== "COMBO") {
    throw new Error(`${product.name} necesita configuración estructurada de combo.`);
  }

  const combo = await prisma.product.findFirst({
    where: { id: product.id, active: true, type: "COMBO" },
    include: {
      comboPizzaRules: {
        orderBy: { sortOrder: "asc" },
        include: { sizes: { include: { size: true } }, flavors: { include: { product: true } } },
      },
      comboGroups: {
        orderBy: { sortOrder: "asc" },
        include: { options: { orderBy: { sortOrder: "asc" }, include: { product: true } } },
      },
    },
  });
  if (!combo) throw new Error(`${product.name} ya no está disponible.`);

  const pizzasRaw = Array.isArray(configuration.pizzas) ? configuration.pizzas : [];
  const expectedPizzaCount = combo.comboPizzaRules.reduce((sum, rule) => sum + rule.quantity, 0);
  if (pizzasRaw.length !== expectedPizzaCount) throw new Error(`${product.name}: la cantidad de pizzas del combo no coincide.`);

  // La nueva modalidad usa el mismo constructor que POS y web; solo IDs del cliente.
  const ingredientRule = combo.comboPizzaRules.find(rule => rule.ingredientCount > 0);
  if (ingredientRule) {
    if (combo.comboPizzaRules.length !== 1 || ingredientRule.quantity !== 1 || !validComboIngredientCount(ingredientRule.ingredientCount) || Number(combo.comboDiscount ?? 0) !== 0) throw new Error("Configuración inválida del combo de ingredientes.");
    const raw = pizzasRaw[0];
    if (!isRecord(raw) || numberId(raw.ruleId) !== ingredientRule.id || !isRecord(raw.size)) throw new Error("Completa la pizza del combo.");
    const mode = raw.mode === undefined ? "WHOLE" : raw.mode;
    if (mode !== "WHOLE" && mode !== "HALF_HALF") throw new Error("Modalidad de pizza inválida.");
    const count = ingredientRule.ingredientCount;
    const readIds = (value: unknown) => {
      if (!Array.isArray(value)) throw new Error("Completa los ingredientes del combo.");
      const ids = value.map(item => isRecord(item) ? numberId(item.productId) : null);
      if (ids.length !== count || ids.some(id => !id) || new Set(ids).size !== count) throw new Error("Selecciona exactamente " + (count === 2 ? "dos" : count) + " ingredientes diferentes por sección.");
      return ids as number[];
    };
    const ingredientIds = mode === "WHOLE" ? readIds(raw.ingredients) : [];
    const firstHalfIngredientIds = mode === "HALF_HALF" ? readIds(raw.firstHalfIngredients) : [];
    const secondHalfIngredientIds = mode === "HALF_HALF" ? readIds(raw.secondHalfIngredients) : [];
    const allIds = [...new Set([...ingredientIds, ...firstHalfIngredientIds, ...secondHalfIngredientIds])];
    const ingredients = await prisma.product.findMany({ where: { id: { in: allIds }, active: true, type: "MODIFIER", category: { slug: "ingredientes" }, OR: [{ ingredientGroupId: null }, { ingredientGroup: { is: { active: true } } }] } });
    const groupsRaw = Array.isArray(configuration.groups) ? configuration.groups : [];
    const groupSelections: Record<number, number[]> = {};
    if (groupsRaw.length !== combo.comboGroups.length) throw new Error("Completa los componentes del combo.");
    for (const group of combo.comboGroups) {
      const matches = groupsRaw.filter(item => isRecord(item) && numberId(item.groupId) === group.id);
      const rawGroup = matches[0];
      if (matches.length !== 1 || !isRecord(rawGroup) || !Array.isArray(rawGroup.selections)) throw new Error("Selección de combo inválida.");
      const ids = rawGroup.selections.map(item => isRecord(item) ? numberId(item.productId) : null);
      if (ids.some(id => !id)) throw new Error("Selección de combo inválida.");
      groupSelections[group.id] = ids as number[];
    }
    const result = buildComboConfiguration({
      product: { id: combo.id, name: combo.name, comboDiscount: 0, comboPizzaRules: [{ id: ingredientRule.id, quantity: 1, ingredientCount: count, flavors: [], ingredients: ingredients.map(item => ({ id: item.id, name: item.name, basePrice: money(Number(item.basePrice ?? 0)) })), sizes: ingredientRule.sizes.filter(item => item.size.active).map(item => ({ id: item.size.id, name: item.size.name, diameterCm: item.size.diameterCm, basePrice: money(Number(item.size.basePrice)), fixedComboPrice: item.fixedComboPrice == null ? null : Number(item.fixedComboPrice) })) }], comboGroups: combo.comboGroups.map(group => ({ id: group.id, kind: group.kind, name: group.name, minSelections: group.minSelections, maxSelections: group.maxSelections, options: group.options.filter(option => option.product.active).map(option => ({ id: option.id, productId: option.productId, productName: option.product.name, basePrice: money(Number(option.product.basePrice ?? 0)), quantity: option.quantity, priceDelta: money(Number(option.priceDelta)) })) })) },
      pizzas: [{ ruleId: ingredientRule.id, sizeId: numberId(raw.size.id), mode, ingredientIds, firstHalfIngredientIds, secondHalfIngredientIds, flavorCount: 1, firstFlavorId: null, secondFlavorId: null }],
      groupSelections,
    });
    return { product: product as NormalizedOrderLine["product"], quantity, unitPrice: result.estimatedUnitPrice, lineTotal: result.estimatedUnitPrice * quantity, eligible: false, configuration: result.configuration as unknown as Prisma.InputJsonValue };
  }

  const pizzaSnapshots: Prisma.InputJsonObject[] = [];
  let regularPrice = 0;
  let pizzaCursor = 0;
  for (const rule of combo.comboPizzaRules) {
    for (let index = 0; index < rule.quantity; index += 1) {
      const raw = pizzasRaw[pizzaCursor++];
      if (!isRecord(raw)) throw new Error(`${product.name}: pizza de combo inválida.`);
      const rawSize = isRecord(raw.size) ? raw.size : raw;
      const sizeId = numberId(rawSize.id ?? raw.sizeId);
      const rawFlavors =
        Array.isArray(raw.flavors) && raw.flavors.length
          ? raw.flavors
          : [isRecord(raw.flavor) ? raw.flavor : raw];

      if (rawFlavors.length < 1 || rawFlavors.length > 2) {
        throw new Error(`${product.name}: una pizza del combo debe tener uno o dos sabores.`);
      }

      const flavorIds = rawFlavors.map((rawFlavor) =>
        isRecord(rawFlavor)
          ? numberId(rawFlavor.productId ?? rawFlavor.flavorId)
          : null,
      );

      if (
        flavorIds.some((id) => !id) ||
        new Set(flavorIds).size !== flavorIds.length
      ) {
        throw new Error(`${product.name}: los sabores de una pizza del combo no son válidos.`);
      }

      const sizeOption = rule.sizes.find((item) => item.sizeId === sizeId);
      const flavorOptions = (flavorIds as number[]).map((flavorId) =>
        rule.flavors.find((item) => item.productId === flavorId),
      );

      if (
        !sizeOption ||
        !sizeOption.size.active ||
        flavorOptions.some(
          (flavorOption) => !flavorOption || !flavorOption.product.active,
        )
      ) {
        throw new Error(`${product.name}: una pizza contiene tamaño o sabor no permitido.`);
      }

      const sizePrice = money(Number(sizeOption.size.basePrice));
      const flavorSnapshots = flavorOptions.map((flavorOption, flavorIndex) => ({
        productId: flavorOption!.product.id,
        name: flavorOption!.product.name,
        portion: flavorOptions.length === 2 ? 0.5 : 1,
        basePrice: money(Number(flavorOption!.product.basePrice ?? 0)),
        position: flavorIndex + 1,
      }));
      const flavorPrice = Math.max(
        ...flavorSnapshots.map((flavor) => Number(flavor.basePrice)),
      );

      regularPrice += sizePrice + flavorPrice;
      pizzaSnapshots.push({
        ruleId: rule.id,
        size: {
          id: sizeOption.size.id,
          name: sizeOption.size.name,
          diameterCm: sizeOption.size.diameterCm,
          basePrice: sizePrice,
        },
        flavor: flavorSnapshots[0],
        flavors: flavorSnapshots,
      });
    }
  }

  const groupsRaw = Array.isArray(configuration.groups) ? configuration.groups : [];
  const groupSnapshots: Prisma.InputJsonObject[] = [];
  for (const group of combo.comboGroups) {
    const rawGroup = groupsRaw.find((raw) => isRecord(raw) && Number(raw.groupId) === group.id);
    const selectionsRaw = rawGroup && isRecord(rawGroup) && Array.isArray(rawGroup.selections) ? rawGroup.selections : [];
    if (selectionsRaw.length < group.minSelections || selectionsRaw.length > group.maxSelections) {
      throw new Error(`${product.name}: selección inválida en ${group.name}.`);
    }
    const selectionSnapshots: Prisma.InputJsonObject[] = [];
    for (const rawSelection of selectionsRaw) {
      if (!isRecord(rawSelection)) throw new Error(`${product.name}: opción de combo inválida.`);
      const productId = numberId(rawSelection.productId);
      const option = group.options.find((item) => item.productId === productId);
      if (!option || !option.product.active) throw new Error(`${product.name}: una opción de ${group.name} ya no está permitida.`);
      const optionQuantity = positiveQuantity(option.quantity, 1);
      const unitPrice = money(Number(option.product.basePrice ?? 0));
      const priceDelta = money(Number(option.priceDelta));
      regularPrice += (unitPrice + priceDelta) * optionQuantity;
      selectionSnapshots.push({
        optionId: option.id,
        productId: option.product.id,
        name: option.product.name,
        quantity: optionQuantity,
        unitPrice,
        priceDelta,
      });
    }
    groupSnapshots.push({ groupId: group.id, kind: group.kind, name: group.name, selections: selectionSnapshots });
  }

  const comboDiscount = money(Number(combo.comboDiscount ?? 0));
  const unitPrice = Math.max(0, regularPrice - comboDiscount);
  return {
    product: product as NormalizedOrderLine["product"],
    quantity,
    unitPrice,
    lineTotal: unitPrice * quantity,
    eligible: false,
    configuration: {
      schemaVersion: 1,
      kind: "COMBO",
      comboProductId: combo.id,
      comboName: combo.name,
      comboDiscount,
      pizzas: pizzaSnapshots,
      groups: groupSnapshots,
    },
  };
}

export async function normalizeOrderLine(line: OrderLineInput): Promise<NormalizedOrderLine> {
  const product = await prisma.product.findUnique({ where: { id: Number(line.productId) } });
  if (!product || !product.active || !product.visibleInPos) throw new Error("Uno de los productos ya no está disponible.");
  const quantity = positiveQuantity(line.quantity, 1);

  if (product.type === "PIZZA_SINGLE" || product.type === "PIZZA_TWO_FLAVORS") {
    return normalizePizzaLine(product, quantity, line.configuration);
  }
  if (product.type === "PIZZA_CUSTOM") {
    return normalizeCustomPizzaLine(product, quantity, line.configuration);
  }
  if (product.type === "COMBO") {
    return normalizeComboLine(product, quantity, line.configuration);
  }
  return normalizeStandardLine(product, quantity);
}
