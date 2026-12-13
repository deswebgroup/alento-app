"use client";

import { useMemo, useRef, useState } from "react";
import type {
  CustomPizzaMode,
  CustomPizzaOrderConfiguration,
} from "@/lib/orderConfiguration";
import {
  buildCustomPizzaConfiguration,
  customPizzaBillableIngredientCount,
  estimateCustomPizzaPrice,
  type CustomPizzaDraftChoice,
} from "@/lib/customPizzaConfiguration";
import PublicPurchaseHeader from "@/components/PublicPurchaseHeader";
import { publicCustomPizzaStepTitles, publicPurchaseShellClass, publicPurchasePrimaryClass, publicPurchaseConfirmClass, publicPurchaseBackClass, publicPurchaseFooterClass, pizzaIngredientPanelClass } from "@/lib/pizzaHalfPresentation";
import { PublicPurchaseChoice, PublicPurchaseFooter, PublicPurchaseOptional, OperatorPurchaseShell, OperatorPurchaseSection, PurchaseSelectionPanel } from "@/components/PublicPurchaseControls";
import PizzaHalfIndicator from "@/components/PizzaHalfIndicator";
import { customPizzaStepTitles, pizzaHalfPanelClass, pizzaModeChoiceClass, type PizzaHalfLayout } from "@/lib/pizzaHalfPresentation";
import { purchaseValidationError } from "@/lib/pizzaHalfPresentation";
import { pizzaCrustPrice } from "@/lib/pizzaConfiguration";

type Product = {
  id: number;
  name: string;
  type: string;
  basePrice: number | null;
};

type Size = {
  id: number;
  name: string;
  diameterCm: number;
  basePrice: number;
};

type Crust = {
  id: number;
  name: string;
  prices: Array<{ sizeId: number; price: number }>;
};

type Ingredient = {
  id: number;
  name: string;
  imageUrl?: string | null;
  basePrice: number;
  ingredientGroupId?: number | null;
  ingredientGroupName?: string | null;
  ingredientGroupSlug?: string | null;
  ingredientGroupSortOrder?: number | null;
};

export type CustomPizzaConfiguratorCatalog = {
  sizes: Size[];
  crusts: Crust[];
  modifiers: Ingredient[];
};

export type CustomPizzaConfiguratorResult = ReturnType<
  typeof buildCustomPizzaConfiguration
>;

function money(value: number) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function defaultCrustId(crusts: Crust[], allowFallback = true) {
  const traditional = crusts.find((crust) =>
    crust.name
      .trim()
      .toLocaleLowerCase("es")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .includes("tradicional"),
  );
  return traditional?.id ?? (allowFallback ? crusts[0]?.id ?? null : null);
}

function ingredientIds(
  values: Array<{ productId: number }> | undefined,
) {
  return values?.map((item) => item.productId) ?? [];
}

export default function CustomPizzaConfigurator({
  product,
  catalog,
  initialConfiguration,
  theme = "dark",
  pricingMode = "operator",
  halfLayout = "steps",
  operatorLayout,
  actionLabel = "Agregar al carrito",
  kitchenNote = "",
  onKitchenNoteChange,
  onClose,
  onConfirm,
}: {
  product: Product;
  catalog: CustomPizzaConfiguratorCatalog;
  initialConfiguration?: CustomPizzaOrderConfiguration | null;
  theme?: "dark" | "light";
  pricingMode?: "customer" | "operator";
  halfLayout?: PizzaHalfLayout;
  operatorLayout?: "compact";
  actionLabel?: string;
  kitchenNote?: string;
  onKitchenNoteChange?: (note:string)=>void;
  onClose: () => void;
  onConfirm: (result: CustomPizzaConfiguratorResult) => void;
}) {
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [ingredientQuery, setIngredientQuery] = useState("");
  const [ingredientGroupFilter, setIngredientGroupFilter] = useState<
    number | "ALL" | "UNGROUPED"
  >("ALL");
  const contentRef = useRef<HTMLDivElement | null>(null);

  const [draft, setDraft] = useState<CustomPizzaDraftChoice>(() => ({
    sizeId: initialConfiguration?.size.id ?? null,
    crustId:
      initialConfiguration?.crust.id ?? defaultCrustId(catalog.crusts, pricingMode !== "customer"),
    mode: initialConfiguration?.mode ?? null,
    wholeIngredientIds: ingredientIds(
      initialConfiguration?.wholeIngredients,
    ),
    firstHalfIngredientIds: ingredientIds(
      initialConfiguration?.firstHalfIngredients,
    ),
    secondHalfIngredientIds: ingredientIds(
      initialConfiguration?.secondHalfIngredients,
    ),
  }));

  const isDark = theme === "dark";
  const publicFlow = pricingMode === "customer" && isDark;
  const compactOperator = pricingMode === "operator" && !isDark && operatorLayout === "compact";
  const steps = useMemo(() => publicFlow ? publicCustomPizzaStepTitles(draft.mode) : customPizzaStepTitles(draft.mode, halfLayout), [draft.mode, halfLayout, publicFlow]);
  const sideBySide = !publicFlow && halfLayout === "columns" && draft.mode === "HALF_HALF";
  const selectedSize = catalog.sizes.find(
    (size) => size.id === draft.sizeId,
  );
  const selectedCrust = catalog.crusts.find(
    (crust) => crust.id === draft.crustId,
  );
  const price = estimateCustomPizzaPrice({
    product,
    draft,
    sizes: catalog.sizes,
    crusts: catalog.crusts,
    ingredients: catalog.modifiers,
  });
  const billableCount = customPizzaBillableIngredientCount(draft);
  const selectedIngredientCount =
    draft.mode === "WHOLE"
      ? draft.wholeIngredientIds.length
      : draft.mode === "HALF_HALF"
        ? draft.firstHalfIngredientIds.length +
          draft.secondHalfIngredientIds.length
        : 0;
  const showCustomerPrice =
    pricingMode === "operator" || selectedIngredientCount > 0;

  const ingredientGroups = useMemo(() => {
    const byId = new Map<
      number,
      { id: number; name: string; sortOrder: number }
    >();

    for (const ingredient of catalog.modifiers) {
      if (
        ingredient.ingredientGroupId &&
        ingredient.ingredientGroupName
      ) {
        byId.set(ingredient.ingredientGroupId, {
          id: ingredient.ingredientGroupId,
          name: ingredient.ingredientGroupName,
          sortOrder: ingredient.ingredientGroupSortOrder ?? 9999,
        });
      }
    }

    return [...byId.values()].sort(
      (a, b) =>
        a.sortOrder - b.sortOrder ||
        a.name.localeCompare(b.name, "es"),
    );
  }, [catalog.modifiers]);

  const hasUngroupedIngredients = catalog.modifiers.some(
    (ingredient) => !ingredient.ingredientGroupId,
  );

  const goToStep = (next: number) => {
    setError("");
    setStep(Math.max(0, Math.min(steps.length - 1, next)));
    requestAnimationFrame(() => {
      if (publicFlow && contentRef.current) contentRef.current.scrollTop = 0;
      else contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  function setSize(sizeId: number) {
    const currentCrust = catalog.crusts.find(
      (crust) => crust.id === draft.crustId,
    );
    const nextCrustId =
      currentCrust &&
      pizzaCrustPrice(currentCrust, sizeId) != null
        ? draft.crustId
        : publicFlow ? null : catalog.crusts.find(
            (crust) => pizzaCrustPrice(crust, sizeId) != null,
          )?.id ?? null;
    setDraft({ ...draft, sizeId, crustId: nextCrustId });
    setError("");
  }

  function toggleIngredient(
    target:
      | "wholeIngredientIds"
      | "firstHalfIngredientIds"
      | "secondHalfIngredientIds",
    ingredientId: number,
  ) {
    const values = draft[target];
    setDraft({
      ...draft,
      [target]: values.includes(ingredientId)
        ? values.filter((id) => id !== ingredientId)
        : [...values, ingredientId],
    });
    setError("");
  }

  function next() {
    setError("");

    if (publicFlow) {
      if (step === 0 && (!draft.sizeId || !selectedCrust || pizzaCrustPrice(selectedCrust, draft.sizeId) == null)) { setError("Elige el tamaño y un borde disponible."); return; }
      if (step > 0 && !draft.mode) { setError("Elige completa o mitad y mitad."); return; }
      if (step < steps.length - 1) goToStep(step + 1);
      return;
    }

    if (step === 0 && !draft.sizeId) {
      setError("Selecciona el tamaño antes de continuar.");
      return;
    }
    if (step === 1 && !draft.crustId) {
      setError("Selecciona el borde antes de continuar.");
      return;
    }
    if (step === 2 && !draft.mode) {
      setError("Selecciona completa o mitad y mitad.");
      return;
    }

    if (step < steps.length - 1) goToStep(step + 1);
  }

  function confirm() {
    setError("");
    try {
      onConfirm(
        buildCustomPizzaConfiguration({
          product,
          draft,
          sizes: catalog.sizes,
          crusts: catalog.crusts,
          ingredients: catalog.modifiers,
        }),
      );
    } catch (configurationError) {
      const message =
        configurationError instanceof Error
          ? configurationError.message
          : "No fue posible armar la pizza.";
      setError(message);
      if (message.toLowerCase().includes("tamaño")) setStep(0);
      else if (message.toLowerCase().includes("borde")) setStep(publicFlow ? 0 : 1);
      else if (
        message.toLowerCase().includes("completa") ||
        message.toLowerCase().includes("mitad")
      )
        setStep(publicFlow ? 1 : 2);
    }
  }

  function ingredientFilters() {
    return <>
        <label className="mb-3 block">
          <span className="sr-only">Buscar ingrediente</span>
          <input
            value={ingredientQuery}
            onChange={(event) => setIngredientQuery(event.target.value)}
            placeholder="Buscar ingrediente..."
            className={
              (compactOperator ? "min-h-12 alento-ui-body " : publicFlow ? "min-h-12 text-[14px] " : "h-11 text-[12px] ") + "w-full rounded-[14px] border px-4 outline-none transition " +
              (isDark
                ? "border-white/10 bg-white/[0.04] text-white placeholder:text-white/25 focus:border-red-400/50"
                : "border-neutral-200 bg-white text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-400")
            }
          />
        </label>

        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setIngredientGroupFilter("ALL")}
            className={
              (compactOperator ? "min-h-12 alento-ui-control " : publicFlow ? "min-h-12 text-[13px] " : "text-[10px] ") + "rounded-full border px-3 py-2 font-bold transition " +
              (ingredientGroupFilter === "ALL"
                ? "border-[var(--brand-red)] bg-[var(--brand-red)] text-white"
                : isDark
                  ? "border-white/10 bg-white/[0.04] text-white/60"
                  : "border-neutral-200 bg-white text-neutral-600")
            }
          >
            Todos · {catalog.modifiers.length}
          </button>

          {ingredientGroups.map((group) => {
            const count = catalog.modifiers.filter(
              (ingredient) => ingredient.ingredientGroupId === group.id,
            ).length;
            return (
              <button
                type="button"
                key={group.id}
                onClick={() => setIngredientGroupFilter(group.id)}
                className={
                  (compactOperator ? "min-h-12 alento-ui-control " : publicFlow ? "min-h-12 text-[13px] " : "text-[10px] ") + "rounded-full border px-3 py-2 font-bold transition " +
                  (ingredientGroupFilter === group.id
                    ? "border-[var(--brand-red)] bg-[var(--brand-red)] text-white"
                    : isDark
                      ? "border-white/10 bg-white/[0.04] text-white/60"
                      : "border-neutral-200 bg-white text-neutral-600")
                }
              >
                {group.name} · {count}
              </button>
            );
          })}

          {hasUngroupedIngredients && (
            <button
              type="button"
              onClick={() => setIngredientGroupFilter("UNGROUPED")}
              className={
                (compactOperator ? "min-h-12 alento-ui-control " : publicFlow ? "min-h-12 text-[13px] " : "text-[10px] ") + "rounded-full border px-3 py-2 font-bold transition " +
                (ingredientGroupFilter === "UNGROUPED"
                  ? "border-[var(--brand-red)] bg-[var(--brand-red)] text-white"
                  : isDark
                    ? "border-white/10 bg-white/[0.04] text-white/60"
                    : "border-neutral-200 bg-white text-neutral-600")
              }
            >
              Sin categoría ·{" "}
              {
                catalog.modifiers.filter(
                  (ingredient) => !ingredient.ingredientGroupId,
                ).length
              }
            </button>
          )}
        </div>

    </>;
  }

  function ingredientGrid(
    target:
      | "wholeIngredientIds"
      | "firstHalfIngredientIds"
      | "secondHalfIngredientIds",
  ) {
    const selected = draft[target];
    const second = target === "secondHalfIngredientIds";
    const half = target === "wholeIngredientIds" ? undefined : second ? 2 : 1;
    const gridClass = publicFlow ? "grid grid-cols-2 gap-2" : sideBySide ? "grid grid-cols-1 gap-2 lg:grid-cols-2" : "grid grid-cols-2 gap-2 sm:grid-cols-3";

    const ingredientButton = (ingredient: Ingredient) => {
      const active = selected.includes(ingredient.id);
      if (publicFlow || compactOperator) return <PublicPurchaseChoice theme={theme} key={ingredient.id} selected={active} half={half} title={ingredient.name} detail={"+ " + money(ingredient.basePrice)} onClick={() => toggleIngredient(target, ingredient.id)}/>;
      return (
        <button
          type="button"
          key={ingredient.id}
          aria-pressed={active}
          onClick={() => toggleIngredient(target, ingredient.id)}
          className={
            (sideBySide ? "min-h-[52px] p-2 " : "min-h-[68px] p-3 ") + "min-w-0 rounded-[14px] border text-left transition " +
            (isDark
              ? active
                ? second ? "border-sky-400 bg-sky-500/15 text-white" : "border-red-400 bg-red-500/15 text-white"
                : "border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.07]"
              : active
                ? second ? "border-sky-400 bg-sky-50 text-neutral-950" : "border-red-300 bg-red-50 text-neutral-950"
                : "border-neutral-200 bg-white text-neutral-900 hover:border-neutral-300")
          }
        >
          <div className="flex items-start justify-between gap-2">
            <b className="min-w-0 break-words alento-ui-control leading-4">{ingredient.name}</b>
            <span
              className={
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black " +
                (active
                  ? second ? "bg-sky-700 text-white" : "bg-[var(--brand-red)] text-white"
                  : isDark
                    ? "border border-white/20 text-white/40"
                    : "border border-neutral-300 text-neutral-400")
              }
            >
              {active ? "✓" : "+"}
            </span>
          </div>
          <span
            className={
              "mt-1 block text-[10px] font-semibold " +
              (isDark ? "text-white/42" : "text-neutral-500")
            }
          >
            + {money(ingredient.basePrice)}
          </span>
        </button>
      );
    };

    const normalizedQuery = ingredientQuery
      .trim()
      .toLocaleLowerCase("es");
    const matchingIngredients = normalizedQuery
      ? catalog.modifiers.filter((ingredient) =>
          ingredient.name.toLocaleLowerCase("es").includes(normalizedQuery),
        )
      : catalog.modifiers;

    const visibleIngredients =
      ingredientGroupFilter === "ALL"
        ? matchingIngredients
        : ingredientGroupFilter === "UNGROUPED"
          ? matchingIngredients.filter(
              (ingredient) => !ingredient.ingredientGroupId,
            )
          : matchingIngredients.filter(
              (ingredient) =>
                ingredient.ingredientGroupId === ingredientGroupFilter,
            );

    return (
      <div>
        {ingredientGroupFilter === "ALL" ? (
          <div className="space-y-5">
            {ingredientGroups.map((group) => {
              const ingredients = matchingIngredients.filter(
                (ingredient) => ingredient.ingredientGroupId === group.id,
              );
              if (!ingredients.length) return null;
              return (
                <section key={group.id}>
                  <div className="mb-2 flex items-center gap-2">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.08em]">
                      {group.name}
                    </h4>
                    <span className={"alento-ui-micro " + muted}>
                      {ingredients.length}
                    </span>
                  </div>
                  <div className={gridClass}>
                    {ingredients.map(ingredientButton)}
                  </div>
                </section>
              );
            })}

            {hasUngroupedIngredients && (
              <section>
                <h4 className="mb-2 text-[11px] font-black uppercase tracking-[0.08em]">
                  Sin categoría
                </h4>
                <div className={gridClass}>
                  {matchingIngredients
                    .filter((ingredient) => !ingredient.ingredientGroupId)
                    .map(ingredientButton)}
                </div>
              </section>
            )}
          </div>
        ) : (
          <div className={gridClass}>
            {visibleIngredients.map(ingredientButton)}
          </div>
        )}

        {visibleIngredients.length === 0 && (
          <p className={"mt-3 rounded-xl border px-3 py-3 text-[11px] " + (isDark ? "border-white/10 bg-white/[0.03] text-white/40" : "border-neutral-200 bg-neutral-50 text-neutral-500")}>
            No encontramos ingredientes con esa búsqueda.
          </p>
        )}
      </div>
    );
  }

  const currentTitle = steps[step] ?? steps[0];
  const finalStep = step === steps.length - 1;
  const ready = Boolean(draft.sizeId && draft.crustId && draft.mode);
  const validPublicCrust = Boolean(draft.sizeId && selectedCrust && pizzaCrustPrice(selectedCrust, draft.sizeId) != null);

  const shell = isDark
    ? "border-white/[0.12] bg-[radial-gradient(circle_at_82%_0%,rgba(226,26,34,.12),transparent_24%),linear-gradient(180deg,#111214_0%,#0d0e10_100%)] text-white"
    : "border-neutral-200 bg-[#f7f5f2] text-neutral-950";
  const muted = isDark ? "text-white/40" : "text-neutral-500";
  const card = isDark
    ? "border-white/10 bg-white/[0.04]"
    : "border-neutral-200 bg-white";

  if (compactOperator) {
    const validationError = purchaseValidationError(() => buildCustomPizzaConfiguration({product, draft, sizes:catalog.sizes, crusts:catalog.crusts, ingredients:catalog.modifiers}));
    const ingredientNames = (ids: number[]) => ids.map(id=>catalog.modifiers.find(item=>item.id===id)?.name ?? "No disponible").join(", ");
    const targets = draft.mode === "HALF_HALF" ? (["firstHalfIngredientIds", "secondHalfIngredientIds"] as const) : (["wholeIngredientIds"] as const);
    return <OperatorPurchaseShell layered name={product.name} onClose={onClose} onAction={confirm} actionLabel={actionLabel} price={draft.sizeId ? money(price) : undefined} validationError={validationError} error={error}>
      <OperatorPurchaseSection title="Tamaño">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{catalog.sizes.map(size=><PublicPurchaseChoice key={size.id} theme="light" selected={draft.sizeId===size.id} title={size.name} detail={size.diameterCm+" cm · "+money(size.basePrice)} onClick={()=>setSize(size.id)}/>)}</div>
      </OperatorPurchaseSection>
      <OperatorPurchaseSection title="Forma de la pizza">
        <div className="grid grid-cols-2 gap-2">{(["WHOLE","HALF_HALF"] as const).map(mode=><PublicPurchaseChoice theme="light" key={mode} selected={draft.mode===mode} title={mode==="WHOLE"?"Completa":"Mitad y mitad"} onClick={()=>{setDraft({...draft,mode});setError("");}}/>)}</div>
      </OperatorPurchaseSection>
      {draft.mode && <OperatorPurchaseSection title="Ingredientes">
        {draft.mode==="HALF_HALF" && <PizzaHalfIndicator theme="light"/>}
        {ingredientFilters()}
        <div className={draft.mode==="HALF_HALF"?"grid gap-3 md:grid-cols-2":"space-y-2"}>
          {targets.map((target,index)=><PurchaseSelectionPanel key={target} half={draft.mode==="HALF_HALF"?index===0?1:2:undefined} title={draft.mode==="HALF_HALF"?"Mitad "+(index+1):"Pizza completa"} count={String(new Set(draft[target]).size)} summary={ingredientNames(draft[target])||undefined}>
            {ingredientGrid(target)}
          </PurchaseSelectionPanel>)}
        </div>
        {draft.mode==="HALF_HALF" && <p className="alento-ui-control text-neutral-700">Se cobra la mitad con más ingredientes; si tienen la misma cantidad, la de mayor valor.</p>}
      </OperatorPurchaseSection>}
      {draft.sizeId && <PublicPurchaseOptional theme="light" kind="crust" title="Borde" value={validPublicCrust ? selectedCrust?.name : "Elige un borde"} required={!validPublicCrust}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">{catalog.crusts.map(crust=>{const amount=pizzaCrustPrice(crust,draft.sizeId);return <PublicPurchaseChoice theme="light" key={crust.id} selected={draft.crustId===crust.id} disabled={amount==null} title={crust.name} detail={amount==null?"No disponible":amount===0?"Incluido":"+ "+money(amount)} onClick={()=>{setDraft({...draft,crustId:crust.id});setError("");}}/>;})}</div>
      </PublicPurchaseOptional>}
      {onKitchenNoteChange && <PublicPurchaseOptional theme="light" kind="note" title="Agregar una nota" value={kitchenNote.trim()?"Nota escrita":"Opcional"}>
        <input aria-label="Nota para cocina" maxLength={120} value={kitchenNote} onChange={event=>onKitchenNoteChange(event.target.value)} className="alento-input min-h-12 w-full rounded-xl bg-white px-3 alento-ui-body" placeholder="Ej. Ligera en salsa"/>
      </PublicPurchaseOptional>}
    </OperatorPurchaseShell>;
  }

  if (publicFlow) {
    const half = draft.mode === "HALF_HALF" ? step === 1 ? 1 : 2 : undefined;
    const target = half === 1 ? "firstHalfIngredientIds" : half === 2 ? "secondHalfIngredientIds" : "wholeIngredientIds";
    const currentReady = step === 0 ? validPublicCrust : Boolean(draft.mode && validPublicCrust);
    const title = step === 0 ? "Elige el tamaño" : half === 1 ? "Elige la primera mitad" : half === 2 ? "Elige la segunda mitad" : "Elige tus ingredientes";
    const ingredientNames = (ids: number[]) => ids.map(id=>catalog.modifiers.find(item=>item.id===id)?.name).filter(Boolean).join(", ") || "Sin ingredientes";
    return <div className="fixed inset-0 z-[175] flex items-end justify-center bg-black/78 backdrop-blur-[6px] md:items-center md:p-5" onMouseDown={event=>{if(event.target===event.currentTarget)onClose();}}>
      <div role="dialog" aria-modal="true" aria-label={product.name} className={publicPurchaseShellClass}>
        <PublicPurchaseHeader name={product.name} current={step} total={steps.length} title={currentTitle} onClose={onClose}/>
        <div ref={contentRef} className="alento-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          <h3 className="text-[21px] font-extrabold leading-tight">{title}</h3>
          {step === 0 ? <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{catalog.sizes.map(size=><PublicPurchaseChoice key={size.id} compact selected={draft.sizeId===size.id} title={size.name} detail={String(size.diameterCm)+" cm"} onClick={()=>setSize(size.id)}/>)}</div>
            {draft.sizeId && <PublicPurchaseOptional kind="crust" title="Borde" value={validPublicCrust ? selectedCrust?.name : "Elige un borde"} required={!validPublicCrust}>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{catalog.crusts.map(crust=>{const amount=pizzaCrustPrice(crust,draft.sizeId);return <PublicPurchaseChoice key={crust.id} compact selected={draft.crustId===crust.id} disabled={amount==null} title={crust.name} detail={amount==null?"No disponible":amount===0?"Incluido":"+ "+money(amount)} onClick={()=>{setDraft({...draft,crustId:crust.id});setError("");}}/>;})}</div>
            </PublicPurchaseOptional>}
          </div> : <div className="mt-4 space-y-3">
            {step===1 && <div className="grid grid-cols-2 gap-2">
              {(["WHOLE","HALF_HALF"] as const).map(mode=><PublicPurchaseChoice key={mode} selected={draft.mode===mode} title={mode==="WHOLE"?"Completa":"Mitad y mitad"} onClick={()=>{setDraft({...draft,mode});setError("");}}/>)}
            </div>}
            {draft.mode && <>
              {half && <PizzaHalfIndicator theme="dark" activeHalf={half} firstSelection={ingredientNames(draft.firstHalfIngredientIds)}/>}
              {ingredientFilters()}
              <section className={"min-w-0 rounded-xl border p-3 "+pizzaIngredientPanelClass(half,true)}>
                <div className="mb-2 flex items-center justify-between gap-2 text-[14px] font-bold"><span>{half ? "Mitad "+half : "Pizza completa"}</span><span>{draft[target].length} elegidos</span></div>
                {ingredientGrid(target)}
              </section>
              {draft.mode==="HALF_HALF" && <p className="text-[13px] text-white/85">Se cobra la mitad con más ingredientes. Si tienen la misma cantidad, se cobra la de mayor valor.</p>}
              {finalStep && <PublicPurchaseOptional kind="review" title="Ver mi elección">
                {draft.mode==="WHOLE" ? <p>{ingredientNames(draft.wholeIngredientIds)}</p> : <><p className="py-1">Mitad 1: {ingredientNames(draft.firstHalfIngredientIds)}</p><p className="py-1">Mitad 2: {ingredientNames(draft.secondHalfIngredientIds)}</p></>}
              </PublicPurchaseOptional>}
            </>}
          </div>}
          {error && <p role="alert" className="mt-3 rounded-xl border border-red-400/50 bg-red-500/10 p-3 text-[14px] text-red-200">{error}</p>}
        </div>
        <PublicPurchaseFooter price={validPublicCrust ? money(price) : undefined} priceLabel={validPublicCrust ? finalStep && draft.mode ? "Total" : "Precio actual" : "Elige el tamaño y borde"} summary={selectedSize ? [selectedSize.name,validPublicCrust?selectedCrust?.name:null].filter(Boolean).join(" · ") : undefined}
          hint={!currentReady ? step===0 ? "Elige el tamaño y un borde disponible." : "Elige completa o mitad y mitad." : undefined}
          ready={currentReady} final={finalStep} onBack={step>0?()=>goToStep(step-1):undefined} onAction={finalStep?confirm:next} actionLabel={finalStep?actionLabel:undefined}/>
      </div>
    </div>;
  }

  return (
    <div
      className="fixed inset-0 z-[175] flex items-end justify-center bg-black/78 backdrop-blur-[6px] sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={
          "flex max-h-[96dvh] w-full flex-col overflow-hidden rounded-t-[30px] border shadow-[0_30px_90px_rgba(0,0,0,.48)] sm:rounded-[30px] " +
          (publicFlow ? "font-sans sm:max-w-[760px] " : halfLayout === "columns" ? "sm:max-w-[1080px] " : "sm:max-w-[780px] ") + shell
        }
      >
        {publicFlow ? <PublicPurchaseHeader name={product.name} current={step} total={steps.length} title={currentTitle} onClose={onClose}/> : (
        <header
          className={
            "shrink-0 border-b px-5 pb-4 pt-5 sm:px-6 " +
            (isDark ? "border-white/10" : "border-neutral-200 bg-white")
          }
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[var(--brand-red)]">
                Arma Tu Pizza
              </p>
              <h2 className="mt-1 text-[24px] font-black tracking-[-0.035em]">
                {product.name}
              </h2>
              <p className={"mt-1 text-[10px] " + muted}>
                Paso {step + 1} de {steps.length} · {currentTitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className={
                "h-10 rounded-xl border px-3 text-[11px] font-bold " +
                (isDark
                  ? "border-white/10 bg-white/[0.05] text-white/70"
                  : "border-neutral-200 bg-white text-neutral-600")
              }
            >
              Cerrar
            </button>
          </div>

          <div className="mt-4 grid gap-1" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
            {steps.map((title, index) => (
              <button
                type="button"
                key={title}
                onClick={() => {
                  if (index <= step) goToStep(index);
                }}
                className={
                  "h-1.5 rounded-full transition " +
                  (index <= step
                    ? "bg-[var(--brand-red)]"
                    : isDark
                      ? "bg-white/10"
                      : "bg-neutral-200")
                }
                aria-label={title}
              />
            ))}
          </div>
        </header>
        )}

        <div
          ref={contentRef}
          className="alento-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6"
        >
          <div>
            <h3 className={publicFlow ? "text-[24px] font-black leading-none tracking-[-0.035em] text-white sm:text-[27px]" : "text-[23px] font-black tracking-[-0.03em]"}>
              {step === 0
                ? "Elige el tamaño"
                : step === 1
                  ? "Elige tu borde"
                  : step === 2
                    ? "¿Completa o mitad y mitad?"
                    : draft.mode === "HALF_HALF"
                      ? sideBySide ? "Elige los ingredientes de ambas mitades" : step === 3
                        ? "Ingredientes de la primera mitad"
                        : "Ingredientes de la segunda mitad"
                      : "Elige los ingredientes"}
            </h3>
            <p className={publicFlow ? "mt-2 alento-ui-body text-white/70" : "mt-1.5 text-[11px] " + muted}>
              {step >= 3
                ? "El valor mostrado es el precio real de cada ingrediente. Puedes elegir los que quieras."
                : step === 2
                  ? "La forma de cobro cambia automáticamente según tu elección."
                  : "Usamos los tamaños y bordes ya configurados en Alentó."}
            </p>
          </div>

          <div className="mt-5">
            {step === 0 && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {catalog.sizes.map((size) => (
                  <button
                    type="button"
                    key={size.id}
                    aria-pressed={draft.sizeId === size.id}
                    onClick={() => setSize(size.id)}
                    className={
                      (publicFlow ? "min-h-12 rounded-xl border p-3 text-left alento-ui-control transition " : "rounded-[15px] border p-3 text-left transition ") +
                      (publicFlow ? pizzaModeChoiceClass(draft.sizeId === size.id, true) : draft.sizeId === size.id
                        ? "border-[var(--brand-red)] bg-red-500/15 text-white shadow-[0_0_0_1px_rgba(239,68,68,.12)]"
                        : card)
                    }
                  >
                    <b className="block text-[13px]">{size.name}</b>
                    <span className={"mt-1 block text-[10px] " + (draft.sizeId === size.id ? "text-red-100/75" : muted)}>
                      {size.diameterCm} cm
                      {pricingMode === "operator"
                        ? ` · ${money(size.basePrice)}`
                        : ""}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {step === 1 && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {catalog.crusts.map((crust) => {
                  const priceForSize = pizzaCrustPrice(
                    crust,
                    draft.sizeId,
                  );
                  const unavailable = priceForSize == null;
                  const selected = draft.crustId === crust.id;
                  return (
                    <button
                      type="button"
                      key={crust.id}
                      aria-pressed={selected}
                      disabled={unavailable}
                      onClick={() =>
                        setDraft({ ...draft, crustId: crust.id })
                      }
                      className={
                        "rounded-[15px] border p-3 text-left transition " +
                        (publicFlow && !unavailable ? pizzaModeChoiceClass(selected, true) : selected
                          ? "border-[var(--brand-red)] bg-red-500/15 text-white shadow-[0_0_0_1px_rgba(239,68,68,.12)]"
                          : unavailable
                            ? isDark
                              ? "cursor-not-allowed border-white/5 bg-white/[0.02] text-white/20"
                              : "cursor-not-allowed border-neutral-100 bg-neutral-100 text-neutral-300"
                            : card)
                      }
                    >
                      <b className="block text-[13px]">{crust.name}</b>
                      <span className={"mt-1 block text-[10px] " + (selected ? "text-red-100/75" : muted)}>
                        {unavailable
                          ? "No disponible"
                          : priceForSize === 0
                            ? "Incluido"
                            : "+ " + money(priceForSize)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {step === 2 && (
              <div className={publicFlow ? "space-y-3" : undefined}><div className={publicFlow ? "grid grid-cols-2 gap-2" : "grid gap-3 sm:grid-cols-2"}>
                {([
                  [
                    "WHOLE",
                    "Pizza completa",
                    "Los ingredientes elegidos van en toda la pizza.",
                  ],
                  [
                    "HALF_HALF",
                    "Mitad y mitad",
                    "Elige ingredientes diferentes para cada mitad.",
                  ],
                ] as Array<[CustomPizzaMode, string, string]>).map(
                  ([mode, title, description]) => {
                    const selected = draft.mode === mode;
                    return (
                      <button
                        type="button"
                        key={mode}
                        aria-pressed={selected}
                        onClick={() => {
                          setDraft({ ...draft, mode });
                          setError("");
                        }}
                        className={
                          (publicFlow ? "min-h-12 rounded-xl border p-2 text-center alento-ui-control " : "rounded-[18px] border p-4 text-left transition ") +
                          pizzaModeChoiceClass(selected, isDark)
                        }
                      >
                        <div className={publicFlow ? "flex items-center justify-center gap-1" : "flex items-center justify-between gap-3"}>
                          <b className={publicFlow ? "alento-ui-control" : "text-[16px]"}>{publicFlow && mode === "WHOLE" ? "Completa" : title}</b>
                          <span
                            className={
                              "flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-black " +
                              (selected
                                ? "bg-[var(--brand-red)] text-white"
                                : isDark
                                  ? "border border-white/20 text-white/30"
                                  : "border border-neutral-300 text-neutral-400")
                            }
                          >
                            {selected ? "✓" : ""}
                          </span>
                        </div>
                        {!publicFlow && <p className={"mt-2 alento-ui-body leading-5 " + (selected ? "text-white/80" : muted)}>{description}</p>}
                      </button>
                    );
                  },
                )}
              </div>{publicFlow && draft.mode === "HALF_HALF" && <PizzaHalfIndicator theme={theme}/>} {publicFlow && draft.mode && <p className="alento-ui-body text-white/80">{draft.mode === "WHOLE" ? "Los ingredientes que elijas van en toda la pizza." : "Elige los ingredientes de cada mitad en pasos separados."}</p>}</div>
            )}

            {step >= 3 && (
              <div className="space-y-3">
                {draft.mode === "HALF_HALF" && <PizzaHalfIndicator theme={theme} activeHalf={sideBySide ? undefined : step === 3 ? 1 : 2} firstSelection={draft.firstHalfIngredientIds.map(id => catalog.modifiers.find(item => item.id === id)?.name).filter(Boolean).join(" + ") || "Sin ingredientes"}/>}
                {ingredientFilters()}
                {publicFlow ? (() => {
                  const target = draft.mode === "WHOLE" ? "wholeIngredientIds" : step === 3 ? "firstHalfIngredientIds" : "secondHalfIngredientIds";
                  const half = draft.mode === "WHOLE" ? undefined : step === 3 ? 1 : 2;
                  const count = draft[target].length;
                  return <section className={`min-w-0 rounded-xl border p-3 ${pizzaIngredientPanelClass(half, true)}`}>
                    <div className="mb-3 flex items-center justify-between gap-2 alento-ui-status"><span>{half === undefined ? "Pizza completa" : `Mitad ${half}`}</span><span>{count} ingrediente{count === 1 ? "" : "s"}</span></div>
                    {ingredientGrid(target)}
                  </section>;
                })() : sideBySide ? (
                  <div className="grid gap-3 md:grid-cols-2">
                    {([1, 2] as const).map(half => {
                      const target = half === 1 ? "firstHalfIngredientIds" : "secondHalfIngredientIds";
                      const count = draft[target].length;
                      return <section key={half} className={`min-w-0 rounded-xl border p-3 ${pizzaHalfPanelClass(half, isDark)}`}>
                        <div className="mb-3 flex items-center justify-between gap-2 alento-ui-status"><span>Mitad {half}</span><span>{count} ingrediente{count === 1 ? "" : "s"}</span></div>
                        {ingredientGrid(target)}
                      </section>;
                    })}
                  </div>
                ) : draft.mode === "WHOLE" ? ingredientGrid("wholeIngredientIds") : step === 3 ? ingredientGrid("firstHalfIngredientIds") : ingredientGrid("secondHalfIngredientIds")}
              </div>
            )}
          </div>

          <div
            className={
              "mt-5 rounded-[17px] border p-4 " +
              (isDark
                ? "border-white/10 bg-white/[0.035]"
                : "border-neutral-200 bg-white")
            }
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <span className={publicFlow ? "block alento-ui-label uppercase text-white/60" : "block text-[9px] font-bold uppercase " + muted}>
                  Tamaño
                </span>
                <b className="mt-1 block text-[11px]">
                  {selectedSize?.name ?? "Pendiente"}
                </b>
              </div>
              <div>
                <span className={"block text-[9px] font-bold uppercase " + muted}>
                  Borde
                </span>
                <b className="mt-1 block text-[11px]">
                  {selectedCrust?.name ?? "Pendiente"}
                </b>
              </div>
              <div>
                <span className={"block text-[9px] font-bold uppercase " + muted}>
                  Forma
                </span>
                <b className="mt-1 block text-[11px]">
                  {draft.mode === "WHOLE"
                    ? "Completa"
                    : draft.mode === "HALF_HALF"
                      ? "Mitad y mitad"
                      : "Pendiente"}
                </b>
              </div>
              <div>
                <span className={"block text-[9px] font-bold uppercase " + muted}>
                  Ingredientes
                </span>
                <b className="mt-1 block text-[11px]">
                  {billableCount}
                </b>
              </div>
            </div>

            {draft.mode === "HALF_HALF" && (
              <p className={"mt-3 text-[10px] leading-4 " + muted}>
                Mitad 1: {draft.firstHalfIngredientIds.length} · Mitad 2:{" "}
                {draft.secondHalfIngredientIds.length}. Se cobra la mitad con
                más ingredientes.
              </p>
            )}
          </div>

          {finalStep && onKitchenNoteChange && <section className="mt-4 rounded-xl border border-neutral-200 bg-white p-3">
            <label className="flex items-center justify-between gap-2 alento-ui-label"><span>Nota para cocina (opcional)</span><span>{kitchenNote.length}/120</span></label>
            <input aria-label="Nota para cocina" maxLength={120} value={kitchenNote} onChange={event=>onKitchenNoteChange(event.target.value)} className="alento-input mt-2 w-full rounded-xl bg-white px-3 py-2.5 alento-ui-control" placeholder="Ej. Ligera en salsa"/>
          </section>}
          {error && (
            <p className="mt-4 rounded-xl border border-red-300/20 bg-red-500/10 px-3 py-2 text-[11px] font-semibold text-red-500">
              {error}
            </p>
          )}
        </div>

        <footer
          className={
            publicFlow ? publicPurchaseFooterClass : "shrink-0 border-t px-5 py-4 sm:px-6 " +
            (isDark
              ? "border-white/10 bg-black/30"
              : "border-neutral-200 bg-white")
          }
        >
          <div className={publicFlow ? "flex flex-wrap items-end justify-between gap-2 sm:flex-nowrap" : "flex items-end justify-between gap-3"}>
            <div className={publicFlow ? "min-w-[120px] flex-1" : undefined}>
              <span className={publicFlow ? "block alento-ui-label uppercase text-white/60" : "block text-[9px] font-bold uppercase " + muted}>
                {showCustomerPrice
                  ? "Precio de tu pizza"
                  : "Tu precio se calcula al armarla"}
              </span>
              <b
                className={
                  "mt-1 block font-black tracking-[-0.03em] " +
                  (showCustomerPrice
                    ? publicFlow ? "text-[23px] text-[#ff3439] sm:text-[25px]" : "text-[24px] text-[var(--brand-red)]"
                    : "max-w-[190px] text-[12px] leading-4 " + muted)
                }
              >
                {showCustomerPrice
                  ? draft.sizeId
                    ? money(price)
                    : "—"
                  : "Elige tus ingredientes y verás el total aquí."}
              </b>
            </div>
            <div className={publicFlow ? "flex shrink-0 items-center gap-2" : "flex items-center gap-2"}>
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => goToStep(step - 1)}
                  aria-label="Regresar"
                  className={publicFlow ? publicPurchaseBackClass :
                    "h-11 rounded-xl border px-4 text-[11px] font-bold " +
                    (isDark
                      ? "border-white/10 bg-white/[0.04] text-white/65"
                      : "border-neutral-200 bg-white text-neutral-600")
                  }
                >
                  ← {publicFlow ? <span className="hidden sm:inline">Regresar</span> : "Atrás"}
                </button>
              )}
              {finalStep ? (
                <button
                  type="button"
                  disabled={!ready}
                  onClick={confirm}
                  className={publicFlow ? publicPurchaseConfirmClass : "h-11 rounded-xl bg-[var(--brand-red)] px-5 text-[11px] font-black text-white disabled:cursor-not-allowed disabled:opacity-35"}
                >
                  {actionLabel}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={next}
                  className={publicFlow ? publicPurchasePrimaryClass : "h-11 rounded-xl bg-[var(--brand-red)] px-5 text-[11px] font-black text-white"}
                >
                  {publicFlow && draft.mode === "HALF_HALF" && step === 3 ? "Siguiente mitad →" : "Siguiente →"}
                </button>
              )}
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
