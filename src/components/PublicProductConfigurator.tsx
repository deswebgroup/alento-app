"use client";

import { useMemo, useRef, useState } from "react";
import {
  buildComboConfiguration,
  estimateComboPrice,
  completeComboIngredients,
  completeComboIngredientSection,
  comboIngredientSections,
  type ComboIngredientDraft,
} from "@/lib/comboConfiguration";
import {
  buildPizzaConfiguration,
  estimatePizzaPrice,
  isTwoFlavorPizzaProduct,
  pizzaCrustPrice,
} from "@/lib/pizzaConfiguration";
import PublicPurchaseHeader from "@/components/PublicPurchaseHeader";
import { buildPublicComboSteps, type PublicComboStep } from "@/lib/publicPurchaseFlow";
import { publicPizzaStepTitles, publicPurchaseShellClass } from "@/lib/pizzaHalfPresentation";
import { PublicPurchaseChoice as ChoiceButton, PublicPurchaseFooter, PublicPurchaseOptional } from "@/components/PublicPurchaseControls";
import PizzaHalfIndicator from "@/components/PizzaHalfIndicator";
import ComboIngredientPicker from "@/components/ComboIngredientPicker";
import type { PublicCartItem } from "@/lib/publicCart";

type ProductType =
  | "STANDARD"
  | "PIZZA_SINGLE"
  | "PIZZA_TWO_FLAVORS"
  | "PIZZA_CUSTOM"
  | "COMBO"
  | "MODIFIER"
  | "INTERNAL";

type Size = {
  id: number;
  name: string;
  diameterCm: number;
  basePrice: number;
  fixedComboPrice?: number | null;
};

type Crust = {
  id: number;
  name: string;
  prices: { sizeId: number; price: number }[];
};

type Modifier = {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  basePrice: number;
};

type Product = {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  imageUrl2: string | null;
  type: ProductType;
  basePrice: number | null;
  featured: boolean;
  comboDiscount?: number;
  comboPizzaRules?: Array<{
    id: number;
    quantity: number;
    ingredientCount?: number;
    ingredients?: Array<{ id: number; name: string; basePrice: number; imageUrl?: string | null }>;
    sizes: Size[];
    flavors: Array<{
      id: number;
      name: string;
      description?: string | null;
      basePrice: number;
      imageUrl: string | null;
    }>;
  }>;
  comboGroups?: Array<{
    id: number;
    kind: string;
    name: string;
    minSelections: number;
    maxSelections: number;
    options: Array<{
      id: number;
      productId: number;
      productName: string;
      productType: ProductType;
      basePrice: number;
      imageUrl: string | null;
      quantity: number;
      priceDelta: number;
    }>;
  }>;
};

type Catalog = {
  pizzaFlavors: Product[];
  sizes: Size[];
  crusts: Crust[];
  modifiers: Modifier[];
};

type ComboStep = PublicComboStep<NonNullable<Product["comboPizzaRules"]>[number], NonNullable<Product["comboGroups"]>[number]>;

function money(value: number) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function isTwoFlavorPizza(product: Product) {
  return isTwoFlavorPizzaProduct(product);
}

function crustPriceForSize(crust: Crust, sizeId: number | null) {
  return pizzaCrustPrice(crust, sizeId);
}

export default function PublicProductConfigurator({
  product,
  catalog,
  onClose,
  onAdd,
}: {
  product: Product;
  catalog: Catalog;
  onClose: () => void;
  onAdd: (item: PublicCartItem) => void;
}) {
  const twoFlavors = isTwoFlavorPizza(product);
  const isCombo = product.type === "COMBO";

  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const contentRef = useRef<HTMLDivElement | null>(null);

  const [sizeId, setSizeId] = useState<number | null>(null);
  const [firstFlavorId, setFirstFlavorId] = useState<number | null>(
    twoFlavors ? null : product.type === "PIZZA_SINGLE" ? product.id : null,
  );
  const [secondFlavorId, setSecondFlavorId] = useState<number | null>(null);
  const [crustId, setCrustId] = useState<number | null>(() => {
    const traditional = catalog.crusts.find((crust) =>
      crust.name
        .trim()
        .toLocaleLowerCase("es")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .includes("tradicional"),
    );

    return traditional?.id ?? null;
  });
  const [modifierIds, setModifierIds] = useState<number[]>([]);

  const [comboPizzaSelections, setComboPizzaSelections] = useState<
    Record<string, { sizeId: number | null; flavorId: number | null }>
  >(() => {
    const initial: Record<
      string,
      { sizeId: number | null; flavorId: number | null }
    > = {};

    for (const rule of product.comboPizzaRules ?? []) {
      for (let unit = 0; unit < rule.quantity; unit += 1) {
        const key = String(rule.id) + ":" + String(unit);
        initial[key] = {
          sizeId: rule.sizes.length === 1 ? rule.sizes[0].id : null,
          flavorId: rule.flavors.length === 1 ? rule.flavors[0].id : null,
        };
      }
    }

    return initial;
  });
  const [comboIngredientSelections, setComboIngredientSelections] = useState<Record<string, ComboIngredientDraft>>({});
  const [comboGroupSelections, setComboGroupSelections] = useState<
    Record<number, number[]>
  >(() => {
    const initial: Record<number, number[]> = {};

    for (const group of product.comboGroups ?? []) {
      if (
        group.options.length === 1 &&
        group.minSelections === 1 &&
        group.maxSelections === 1
      ) {
        initial[group.id] = [group.options[0].productId];
      }
    }

    return initial;
  });

  const pizzaSteps = publicPizzaStepTitles(twoFlavors);

  const comboSteps = useMemo(() => isCombo ? buildPublicComboSteps(product.comboPizzaRules ?? [], product.comboGroups ?? [], comboIngredientSelections) : [],
    [isCombo, product.comboGroups, product.comboPizzaRules, comboIngredientSelections]);

  const totalSteps = isCombo ? comboSteps.length : pizzaSteps.length;
  const activeComboStep = isCombo ? comboSteps[step] : null;

  function showError(message: string) {
    setError(message);
  }

  function goToStep(nextStep: number) {
    setStep(Math.max(0, Math.min(totalSteps - 1, nextStep)));
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (isCombo && contentRef.current) contentRef.current.scrollTop = 0;
        else contentRef.current?.scrollTo({top: 0, behavior: "smooth"});
      });
    });
  }

  function nextPizza() {
    setError("");
    if (step < totalSteps - 1) goToStep(step + 1);
  }

  function comboSelectionKey(
    rule: NonNullable<Product["comboPizzaRules"]>[number],
    unit: number,
  ) {
    return String(rule.id) + ":" + String(unit);
  }

  function validateComboStep(current: ComboStep | null) {
    if (!current) return true;

    if (current.kind === "combo-size") {
      const key = comboSelectionKey(current.rule, current.unit);
      if (!comboPizzaSelections[key]?.sizeId) {
        showError("Selecciona el tamaño de la pizza antes de continuar.");
        return false;
      }
    }

    if (current.kind === "combo-flavor") {
      const key = comboSelectionKey(current.rule, current.unit);
      if (current.rule.ingredientCount) {
        if (!completeComboIngredientSection(comboIngredientSelections[key] ?? {}, current.ingredientSection ?? 0, current.rule.ingredientCount, current.rule.ingredients ?? [])) {
          showError("Completa los ingredientes de esta sección antes de continuar.");
          return false;
        }
        return true;
      }
      if (!comboPizzaSelections[key]?.flavorId) {
        showError("Selecciona el sabor de la pizza antes de continuar.");
        return false;
      }
    }

    if (current.kind === "combo-group") {
      const selected = comboGroupSelections[current.group.id] ?? [];
      if (selected.length < current.group.minSelections) {
        const missing = current.group.minSelections - selected.length;
        showError(
          missing === 1
            ? "Selecciona 1 opción más de " + current.group.name + "."
            : "Selecciona " + String(missing) + " opciones más de " + current.group.name + ".",
        );
        return false;
      }
    }

    return true;
  }

  function nextCombo() {
    setError("");
    if (!validateComboStep(activeComboStep)) return;
    if (step < totalSteps - 1) goToStep(step + 1);
  }

  function back() {
    setError("");
    goToStep(step - 1);
  }

  function toggleModifier(modifierId: number) {
    setModifierIds((current) =>
      current.includes(modifierId)
        ? current.filter((id) => id !== modifierId)
        : [...current, modifierId],
    );
  }

  function toggleComboGroupOption(
    group: NonNullable<Product["comboGroups"]>[number],
    productId: number,
  ) {
    setError("");
    setComboGroupSelections((current) => {
      const selected = current[group.id] ?? [];

      if (selected.includes(productId)) {
        return {
          ...current,
          [group.id]: selected.filter((id) => id !== productId),
        };
      }

      if (group.maxSelections <= 1) {
        return { ...current, [group.id]: [productId] };
      }

      if (selected.length >= group.maxSelections) {
        setError(
          "Puedes seleccionar máximo " +
            String(group.maxSelections) +
            " opciones en " +
            group.name +
            ".",
        );
        return current;
      }

      return { ...current, [group.id]: [...selected, productId] };
    });
  }

  const pizzaPrice = useMemo(() => {
    if (isCombo) return 0;

    return estimatePizzaPrice({
      product,
      draft: {
        sizeId,
        firstFlavorId,
        secondFlavorId,
        crustId,
        modifierIds,
      },
      sizes: catalog.sizes,
      flavors: catalog.pizzaFlavors,
      crusts: catalog.crusts,
      modifiers: catalog.modifiers,
    });
  }, [
    catalog.crusts,
    catalog.modifiers,
    catalog.pizzaFlavors,
    catalog.sizes,
    crustId,
    firstFlavorId,
    isCombo,
    modifierIds,
    product,
    secondFlavorId,
    sizeId,
  ]);

  const comboPrice = useMemo(() => {
    if (!isCombo) return 0;

    const pizzas = (product.comboPizzaRules ?? []).flatMap((rule) =>
      Array.from({ length: rule.quantity }, (_, unit) => {
        const selection =
          comboPizzaSelections[comboSelectionKey(rule, unit)];

        const fallbackSize = [...rule.sizes].sort(
          (a, b) => a.basePrice - b.basePrice,
        )[0];
        const fallbackFlavor = [...rule.flavors].sort(
          (a, b) => a.basePrice - b.basePrice,
        )[0];

        return {
          ruleId: rule.id,
          ...(comboIngredientSelections[comboSelectionKey(rule, unit)] ?? {}),
          sizeId: selection?.sizeId ?? (rule.ingredientCount ? [...rule.sizes].sort((a,b) => (a.fixedComboPrice ?? Infinity) - (b.fixedComboPrice ?? Infinity))[0]?.id : fallbackSize?.id) ?? null,
          flavorCount: 1 as const,
          firstFlavorId:
            selection?.flavorId ?? fallbackFlavor?.id ?? null,
          secondFlavorId: null,
        };
      }),
    );

    const groupSelections: Record<number, number[]> = {};
    for (const group of product.comboGroups ?? []) {
      const selected = comboGroupSelections[group.id] ?? [];
      const remaining = group.options
        .filter((option) => !selected.includes(option.productId))
        .sort(
          (a, b) =>
            (a.basePrice + a.priceDelta) *
              Math.max(1, a.quantity) -
            (b.basePrice + b.priceDelta) *
              Math.max(1, b.quantity),
        );

      const needed = Math.max(
        0,
        group.minSelections - selected.length,
      );

      groupSelections[group.id] = [
        ...selected,
        ...remaining
          .slice(0, needed)
          .map((option) => option.productId),
      ];
    }

    return estimateComboPrice({
      product,
      pizzas,
      groupSelections,
    });
  }, [
    comboGroupSelections,
    comboIngredientSelections,
    comboPizzaSelections,
    isCombo,
    product,
  ]);

  function addPizzaToCart() {
    setError("");

    try {
      const result = buildPizzaConfiguration({
        product,
        draft: {
          sizeId,
          firstFlavorId,
          secondFlavorId,
          crustId,
          modifierIds,
        },
        sizes: catalog.sizes,
        flavors: catalog.pizzaFlavors,
        crusts: catalog.crusts,
        modifiers: catalog.modifiers,
      });

      onAdd({
        key:
          "pizza-" +
          String(Date.now()) +
          "-" +
          Math.random().toString(36).slice(2),
        productId: product.id,
        name: product.name,
        imageUrl: product.imageUrl,
        detail: result.summary,
        unitPrice: result.estimatedUnitPrice,
        quantity: 1,
        configuration: result.configuration,
        notes: note.trim().slice(0, 120) || undefined,
      });
    } catch (configError) {
      const message =
        configError instanceof Error
          ? configError.message
          : "No fue posible configurar la pizza.";

      if (message.includes("tamaño")) setStep(0);
      else if (message.includes("primer sabor")) setStep(1);
      else if (message.includes("dos sabores") || message.includes("sabores")) {
        setStep(twoFlavors ? 2 : step);
      } else if (message.includes("borde")) {
        setStep(0);
      }

      showError(message);
    }
  }

  function addComboToCart() {
    setError("");

    for (let index = 0; index < comboSteps.length; index += 1) {
      if (!validateComboStep(comboSteps[index])) {
        goToStep(index);
        return;
      }
    }

    try {
      const pizzas = (product.comboPizzaRules ?? []).flatMap((rule) =>
        Array.from({ length: rule.quantity }, (_, unit) => {
          const selected =
            comboPizzaSelections[comboSelectionKey(rule, unit)];

          return {
            ruleId: rule.id,
            ...(comboIngredientSelections[comboSelectionKey(rule, unit)] ?? {}),
            sizeId: selected?.sizeId ?? null,
            flavorCount: 1 as const,
            firstFlavorId: selected?.flavorId ?? null,
            secondFlavorId: null,
          };
        }),
      );

      const result = buildComboConfiguration({
        product,
        pizzas,
        groupSelections: comboGroupSelections,
      });

      onAdd({
        key:
          "combo-" +
          String(Date.now()) +
          "-" +
          Math.random().toString(36).slice(2),
        productId: product.id,
        name: product.name,
        imageUrl: product.imageUrl,
        detail: result.summary,
        unitPrice: result.estimatedUnitPrice,
        quantity: 1,
        configuration: result.configuration,
        notes:
          (product.comboPizzaRules ?? []).some(
            (rule) => rule.quantity > 0,
          )
            ? note.trim().slice(0, 120) || undefined
            : undefined,
      });
    } catch (configError) {
      showError(
        configError instanceof Error
          ? configError.message
          : "No fue posible configurar el combo.",
      );
    }
  }

  function renderPizzaStep(stage = step) {
    if (stage === 0) {
      return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {catalog.sizes.map((size) => (
            <ChoiceButton
              key={size.id}
              selected={sizeId === size.id}
              compact
              title={size.name}
              detail={String(size.diameterCm) + " cm"}
              onClick={() => {
                setError("");
                setSizeId(size.id);
                const currentCrust = catalog.crusts.find(
                  (item) => item.id === crustId,
                );
                if (
                  currentCrust &&
                  crustPriceForSize(currentCrust, size.id) == null
                ) {
                  setCrustId(null);
                }
              }}
            />
          ))}
        </div>
      );
    }

    if (twoFlavors && (stage === 1 || stage === 2)) {
      const first = stage === 1;
      const currentId = first ? firstFlavorId : secondFlavorId;

      return (
        <>
          <div className="mb-3"><PizzaHalfIndicator activeHalf={first ? 1 : 2} flavor firstSelection={catalog.pizzaFlavors.find(flavor => flavor.id === firstFlavorId)?.name}/></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {catalog.pizzaFlavors.map((flavor) => {
              const disabled = !first && firstFlavorId === flavor.id;
              return (
                <ChoiceButton
                  key={flavor.id}
                  disabled={disabled}
                  selected={currentId === flavor.id}
                  half={first ? 1 : 2}
                  title={flavor.name}
                  detail={
                    disabled
                      ? "Ya elegido como primer sabor"
                      : flavor.description || undefined
                  }
                  imageUrl={flavor.imageUrl}
                  onClick={() => {
                    setError("");
                    if (first) {
                      setFirstFlavorId(flavor.id);
                      if (secondFlavorId === flavor.id) {
                        setSecondFlavorId(null);
                      }
                    } else {
                      setSecondFlavorId(flavor.id);
                    }
                  }}
                />
              );
            })}
          </div>


        </>
      );
    }

    if (stage === 3) {
      return (
        <div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {catalog.crusts.map((crust) => {
              const price = crustPriceForSize(crust, sizeId);
              return (
                <ChoiceButton
                  key={crust.id}
                  disabled={price == null}
                  selected={crustId === crust.id}
                  compact
                  title={crust.name}
                  detail={
                    price == null
                      ? "No disponible para este tamaño"
                      : price > 0
                        ? "+" + money(price)
                        : "Incluido"
                  }
                  onClick={() => {
                    setError("");
                    setCrustId(crust.id);
                  }}
                />
              );
            })}
          </div>
        </div>
      );
    }

    if (stage === 4) {
      return (
        <div>
          {catalog.modifiers.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {catalog.modifiers.map((modifier) => (
                <ChoiceButton
                  key={modifier.id}
                  selected={modifierIds.includes(modifier.id)}
                  title={modifier.name}
                  detail={"+" + money(modifier.basePrice)}
                  onClick={() => toggleModifier(modifier.id)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[15px] border border-white/10 bg-black/20 p-3 text-[11px] text-white/40">
              No hay ingredientes extra disponibles.
            </div>
          )}
        </div>
      );
    }

    return null;
  }

  function renderComboStep() {
    const current = activeComboStep;
    if (!current) return null;

    if (current.kind === "combo-size") {
      if (!current.rule.sizes.length) return <p role="status" className="text-[14px] text-white/85">No hay tamaños disponibles para esta pizza.</p>;
      const key = comboSelectionKey(current.rule, current.unit);
      const selection = comboPizzaSelections[key];

      return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {current.rule.sizes.map((size) => (
            <ChoiceButton
              key={size.id}
              selected={selection?.sizeId === size.id}
              compact
              title={size.name}
              detail={String(size.diameterCm) + " cm" + (current.rule.ingredientCount && size.fixedComboPrice != null ? " · " + money(size.fixedComboPrice) : "")}
              onClick={() => {
                setError("");
                setComboPizzaSelections((state) => ({
                  ...state,
                  [key]: {
                    sizeId: size.id,
                    flavorId: state[key]?.flavorId ?? null,
                  },
                }));
              }}
            />
          ))}
        </div>
      );
    }

    if (current.kind === "combo-flavor") {
      const key = comboSelectionKey(current.rule, current.unit);
      const selection = comboPizzaSelections[key];
      if (current.rule.ingredientCount) {
        return <ComboIngredientPicker theme="dark" stepSection={current.ingredientSection ?? 0} count={current.rule.ingredientCount} ingredients={current.rule.ingredients ?? []} value={comboIngredientSelections[key] ?? {}} onChange={value => { setError(""); setComboIngredientSelections(state => ({...state, [key]: value})); }}/>;

      }

      if (!current.rule.flavors.length) return <p role="status" className="text-[14px] text-white/85">No hay sabores disponibles para esta pizza.</p>;
      return (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {current.rule.flavors.map((flavor) => (
              <ChoiceButton
                key={flavor.id}
                selected={selection?.flavorId === flavor.id}
                title={flavor.name}
                detail={flavor.description || undefined}
                imageUrl={flavor.imageUrl}
                onClick={() => {
                  setError("");
                  setComboPizzaSelections((state) => ({
                    ...state,
                    [key]: {
                      sizeId: state[key]?.sizeId ?? null,
                      flavorId: flavor.id,
                    },
                  }));
                }}
              />
            ))}
          </div>


        </>
      );
    }

    if (current.kind === "combo-group") {
      const selected = comboGroupSelections[current.group.id] ?? [];
      if (!current.group.options.length) return <p role="status" className="text-[14px] text-white/85">No hay opciones disponibles para esta selección.</p>;

      return (
        <div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {current.group.options.map((option) => (
              <ChoiceButton
                key={option.id}
                selected={selected.includes(option.productId)}
                title={option.productName}
                detail={
                  option.quantity > 1
                    ? "Incluye ×" + String(option.quantity)
                    : "Incluido"
                }
                imageUrl={option.imageUrl}
                onClick={() =>
                  toggleComboGroupOption(current.group, option.productId)
                }
              />
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-[18px] border border-emerald-400/20 bg-emerald-400/10 p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-300">
          Listo para agregar
        </p>
        <p className="mt-1 text-[12px] leading-5 text-white/65">
          Este combo ya tiene sus opciones incluidas seleccionadas.
        </p>
      </div>
    );
  }

  const currentTitle = isCombo
    ? activeComboStep?.title ?? "Compra Asistida"
    : pizzaSteps[step];

  const selectedSize = catalog.sizes.find((size) => size.id === sizeId);
  const selectedFirstFlavor = catalog.pizzaFlavors.find(
    (flavor) => flavor.id === firstFlavorId,
  );
  const selectedSecondFlavor = catalog.pizzaFlavors.find(
    (flavor) => flavor.id === secondFlavorId,
  );
  const selectedCrust = catalog.crusts.find(
    (crust) => crust.id === crustId,
  );

  const stepHeading = (() => {
    const normalized = currentTitle.toLocaleLowerCase("es");
    if (activeComboStep?.kind === "combo-group" && /antojo|acompañante/i.test(currentTitle)) return "Elige tu acompañante";
    if (activeComboStep?.kind === "combo-group" && /bebida/i.test(currentTitle)) return "Elige tu bebida";

    if (activeComboStep?.kind === "combo-flavor" && activeComboStep.rule.ingredientCount && comboIngredientSelections[comboSelectionKey(activeComboStep.rule, activeComboStep.unit)]?.mode === "HALF_HALF") return activeComboStep.ingredientSection === 1 ? "Elige la segunda mitad" : "Elige la primera mitad";
    if (normalized.includes("primera mitad") || normalized.includes("primer sabor")) return "Elige la primera mitad";
    if (normalized.includes("segunda mitad") || normalized.includes("segundo sabor")) return "Elige la segunda mitad";
    if (normalized.includes("sabor")) return "Elige el sabor";
    if (normalized.includes("tamaño")) return "Elige el tamaño";
    if (normalized.includes("borde")) return "Elige tu borde";
    if (normalized.includes("ingredientes")) return isCombo ? "Elige tus ingredientes" : "Personaliza tu pizza";
    if (normalized.includes("nota")) return "Indicaciones para cocina";
    if (normalized.includes("listo")) return "Tu combo está listo";

    return "Elige " + currentTitle.toLocaleLowerCase("es");
  })();

  const stepHint = (() => {
    if (activeComboStep?.kind === "combo-flavor" && activeComboStep.rule.ingredientCount) return "";
    if (
      activeComboStep?.kind === "combo-group"
    ) {
      const min = activeComboStep.group.minSelections;
      const max = activeComboStep.group.maxSelections;
      return min === max
        ? `Selecciona ${min} opción${min === 1 ? "" : "es"}`
        : `Selecciona de ${min} a ${max} opciones`;
    }

    if (
      currentTitle.toLocaleLowerCase("es").includes("nota") ||
      currentTitle.toLocaleLowerCase("es").includes("ingredientes")
    ) {
      return "Opcional";
    }

    return "";
  })();

  const selectionSummary = (() => {
    const lines: Array<{ label: string; value: string }> = [];

    if (isCombo) {
      let pizzaNumber = 0;

      for (const rule of product.comboPizzaRules ?? []) {
        for (let unit = 0; unit < rule.quantity; unit += 1) {
          pizzaNumber += 1;
          const selection =
            comboPizzaSelections[comboSelectionKey(rule, unit)];
          const size = rule.sizes.find(
            (item) => item.id === selection?.sizeId,
          );
          const flavor = rule.flavors.find(
            (item) => item.id === selection?.flavorId,
          );
          const prefix =
            (product.comboPizzaRules ?? []).reduce(
              (sum, item) => sum + item.quantity,
              0,
            ) > 1
              ? `Pizza ${pizzaNumber} · `
              : "";

          if (size?.name) {
            lines.push({ label: prefix + "Tamaño", value: size.name });
          }
          if (rule.ingredientCount) {
            for (const section of comboIngredientSections(comboIngredientSelections[comboSelectionKey(rule, unit)] ?? {})) {
              const names = (rule.ingredients ?? []).filter(item => section.ids.includes(item.id)).map(item => item.name);
              if (names.length) lines.push({label: prefix + section.label, value: names.join(" + ")});
            }
          } else if (flavor?.name) {
            lines.push({ label: prefix + "Sabor", value: flavor.name });
          }
        }
      }

      for (const group of product.comboGroups ?? []) {
        const selected = comboGroupSelections[group.id] ?? [];
        const names = group.options
          .filter((option) => selected.includes(option.productId))
          .map((option) => option.productName);

        if (names.length) {
          lines.push({
            label: group.name,
            value: names.join(", "),
          });
        }
      }

      return lines.length ? { label: "Tu combo", lines } : null;
    }

    if (selectedSize?.name) {
      lines.push({ label: "Tamaño", value: selectedSize.name });
    }

    if (selectedFirstFlavor?.name) {
      lines.push({
        label: twoFlavors ? "Sabor 1" : "Sabor",
        value: selectedFirstFlavor.name,
      });
    }

    if (selectedSecondFlavor?.name) {
      lines.push({ label: "Sabor 2", value: selectedSecondFlavor.name });
    }

    if (selectedCrust?.name) {
      lines.push({ label: "Borde", value: selectedCrust.name });
    }

    const selectedModifiers = catalog.modifiers
      .filter((modifier) => modifierIds.includes(modifier.id))
      .map((modifier) => modifier.name);

    if (selectedModifiers.length) {
      lines.push({
        label: "Adicionales",
        value: selectedModifiers.join(", "),
      });
    }

    return lines.length
      ? {
          label: twoFlavors ? "Tu pizza" : "Tu elección",
          lines,
        }
      : null;
  })();

  const finalStep = step === totalSteps - 1;
  const ingredientStep = activeComboStep?.kind === "combo-flavor" && activeComboStep.rule.ingredientCount ? activeComboStep : null;
  const ingredientDraft = ingredientStep ? comboIngredientSelections[comboSelectionKey(ingredientStep.rule, ingredientStep.unit)] ?? {} : {};
  const ingredientStepReady = !ingredientStep || completeComboIngredientSection(ingredientDraft, ingredientStep.ingredientSection ?? 0, ingredientStep.rule.ingredientCount ?? 0, ingredientStep.rule.ingredients ?? []);
  const pizzaPriceVisible = twoFlavors
    ? Boolean(
        firstFlavorId &&
          secondFlavorId &&
          firstFlavorId !== secondFlavorId &&
          sizeId,
      )
    : Boolean(sizeId && selectedCrust && crustPriceForSize(selectedCrust, sizeId) != null);

  const finalReady = isCombo
    ? comboSteps.every((current) => {
        if (current.kind === "combo-size") {
          return Boolean(
            comboPizzaSelections[
              comboSelectionKey(current.rule, current.unit)
            ]?.sizeId,
          );
        }
        if (current.kind === "combo-flavor") {
          if (current.rule.ingredientCount) return completeComboIngredients(comboIngredientSelections[comboSelectionKey(current.rule, current.unit)] ?? {}, current.rule.ingredientCount, current.rule.ingredients ?? []);
          return Boolean(
            comboPizzaSelections[
              comboSelectionKey(current.rule, current.unit)
            ]?.flavorId,
          );
        }
        if (current.kind === "combo-group") {
          const selected = comboGroupSelections[current.group.id] ?? [];
          return (
            selected.length >= current.group.minSelections &&
            selected.length <= current.group.maxSelections
          );
        }
        return true;
      })
    : Boolean(
        sizeId &&
          selectedCrust && crustPriceForSize(selectedCrust, sizeId) != null &&
          (!twoFlavors ||
            (firstFlavorId &&
              secondFlavorId &&
              firstFlavorId !== secondFlavorId)),
      );

  const validCrust = Boolean(sizeId && selectedCrust && crustPriceForSize(selectedCrust, sizeId) != null);
  const currentReady = isCombo
    ? activeComboStep?.kind === "combo-size" ? Boolean(comboPizzaSelections[comboSelectionKey(activeComboStep.rule, activeComboStep.unit)]?.sizeId)
      : ingredientStep ? ingredientStepReady
      : activeComboStep?.kind === "combo-flavor" ? Boolean(comboPizzaSelections[comboSelectionKey(activeComboStep.rule, activeComboStep.unit)]?.flavorId)
      : activeComboStep?.kind === "combo-group" ? (comboGroupSelections[activeComboStep.group.id] ?? []).length >= activeComboStep.group.minSelections && (comboGroupSelections[activeComboStep.group.id] ?? []).length <= activeComboStep.group.maxSelections
      : true
    : step === 0 ? Boolean(sizeId && validCrust)
      : step === 1 ? Boolean(firstFlavorId)
      : Boolean(secondFlavorId && secondFlavorId !== firstFlavorId);
  const readyToAdvance = currentReady && (!finalStep || finalReady);
  const hint = readyToAdvance ? undefined : isCombo
    ? activeComboStep?.kind === "combo-size" ? "Elige el tamaño para continuar."
      : ingredientStep ? "Completa los ingredientes de esta sección."
      : "Elige las opciones que faltan."
    : !sizeId ? "Elige el tamaño." : !validCrust ? "Elige un borde disponible." : "Elige el sabor de esta mitad.";
  const hasPizza = !isCombo || (product.comboPizzaRules ?? []).some(rule => rule.quantity > 0);

  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center bg-black/78 backdrop-blur-[6px] md:items-center md:p-5"
      onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={product.name} className={publicPurchaseShellClass}>
        <PublicPurchaseHeader name={product.name} current={step} total={totalSteps} title={currentTitle} onClose={onClose}/>
        <div ref={contentRef} className="alento-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          <h3 className="text-[21px] font-extrabold leading-tight text-white">{stepHeading}</h3>
          {stepHint && <p className="mt-1 text-[14px] text-white/85">{stepHint}</p>}
          <div className="mt-4">{isCombo ? renderComboStep() : renderPizzaStep()}</div>
          {!isCombo && step === 0 && sizeId && <div className="mt-3 space-y-2">
            <PublicPurchaseOptional title="Borde" value={validCrust ? selectedCrust?.name : "Elige un borde"} required={!validCrust}>{renderPizzaStep(3)}</PublicPurchaseOptional>
            {!twoFlavors && catalog.modifiers.length > 0 && <PublicPurchaseOptional title="Ingredientes extra" value={modifierIds.length ? String(modifierIds.length) + " elegidos" : "Opcional"}>{renderPizzaStep(4)}</PublicPurchaseOptional>}
          </div>}
          {finalStep && hasPizza && (isCombo || sizeId) && <div className="mt-3"><PublicPurchaseOptional title="Agregar una nota" value={note.trim() ? "Nota escrita" : "Opcional"}>
            <textarea aria-label="Nota para cocina" value={note} maxLength={120} onChange={event=>setNote(event.target.value)} placeholder="Ej. Pizza bien dorada" className="min-h-24 w-full rounded-xl border border-white/25 bg-black/25 p-3 text-[14px] text-white placeholder:text-white/60"/>
          </PublicPurchaseOptional></div>}
          {finalStep && finalReady && selectionSummary && <details className="mt-3 rounded-xl border border-white/20 px-3 py-2 text-[13px]">
            <summary className="min-h-12 cursor-pointer py-3 font-bold">Ver mi elección</summary>
            {selectionSummary.lines.map((line,index)=><p key={index} className="py-1 text-white/85">{line.label}: <b>{line.value}</b></p>)}
          </details>}
          {error && <p role="alert" className="mt-3 rounded-xl border border-red-400/50 bg-red-500/10 p-3 text-[14px] text-red-200">{error}</p>}
        </div>
        <PublicPurchaseFooter price={isCombo ? (comboPrice > 0 || finalReady ? money(comboPrice) : undefined) : pizzaPriceVisible ? money(pizzaPrice) : undefined}
          priceLabel={isCombo ? finalReady ? "Total" : comboPrice > 0 ? "Desde" : "Elige tus opciones para ver el precio" : pizzaPriceVisible ? finalReady ? "Total" : "Precio estimado" : "Elige tus opciones para ver el precio"}
          summary={!isCombo && selectedSize ? [selectedSize.name, validCrust ? selectedCrust?.name : null].filter(Boolean).join(" · ") : undefined}
          hint={hint} ready={readyToAdvance} final={finalStep} onBack={step > 0 ? back : undefined}
          onAction={finalStep ? isCombo ? addComboToCart : addPizzaToCart : isCombo ? nextCombo : nextPizza}/>
      </div>
    </div>
  );
}
