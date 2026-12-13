"use client";

import React from "react";
import type { PublicCartItem } from "@/lib/publicCart";
import { presentPublicCartConfiguration, type PresentedCartRow, type PresentedDetail } from "@/lib/orderPresentation";

type CartTheme = "dark" | "light";

function Specs({ details, theme }: { details: PresentedDetail[]; theme: CartTheme }) {
  const size = details.find(detail => detail.label === "Tamaño");
  const rest = details.filter(detail => detail.label !== "Tamaño");
  return <React.Fragment>
    {size && <p className={"mt-1 alento-ui-body font-bold " + (theme === "light" ? "text-red-700 !mt-0" : "text-[#ff6268]")}>{size.value}</p>}
    {rest.length > 0 && <p className={"mt-1 break-words alento-ui-control leading-5 " + (theme === "light" ? "text-neutral-700 !mt-0" : "text-white/85")}>
      {rest.map(detail => detail.label === "Borde" ? `Borde ${detail.value}` : detail.value).join(" · ")}
    </p>}
  </React.Fragment>;
}

function IngredientCounter({ count, second = false, compact = false }: { count: number; second?: boolean; compact?: boolean }) {
  return <span className={"inline-flex shrink-0 items-center justify-center rounded-lg px-1 font-extrabold leading-none tabular-nums text-white " + (compact ? "h-[26px] min-w-[26px] alento-ui-status " : "h-8 min-w-8 alento-ui-title ") + (second ? "bg-[#245d98]" : "bg-[#b91c2c]")}>
    <span aria-hidden="true">{count}</span>
    <span className="sr-only">{count} ingrediente{count === 1 ? "" : "s"} seleccionado{count === 1 ? "" : "s"}</span>
  </span>;
}

function IngredientBlock({ row, title, half, theme }: { row: PresentedCartRow; title: string; half?: 1 | 2; theme: CartTheme }) {
  const second = half === 2;
  const light = theme === "light";
  const labelColor = second ? light ? "text-sky-900" : "text-sky-200" : light ? "text-red-800" : "text-red-200";
  return <div className={"min-w-0 rounded-lg border " + (light ? "px-2 py-1.5 " : "p-2 ") + (second ? light ? "border-sky-300 bg-sky-50" : "border-sky-400/45 bg-sky-500/10" : light ? "border-red-300 bg-red-50" : "border-red-400/45 bg-red-500/10")}>
    <div className="flex items-center justify-between gap-1.5">
      <div className="min-w-0">
        <p className={"break-words alento-ui-control font-bold leading-4 " + labelColor}>{title}</p>
        {!light && row.ingredientCount !== undefined && (half || title === "Pizza completa") && <p className={"alento-ui-label leading-4 " + labelColor}>Ingredientes</p>}
      </div>
      {row.ingredientCount !== undefined && <IngredientCounter count={row.ingredientCount} second={second} compact={light}/>}
    </div>
    <p className={"break-words alento-ui-body " + (light ? "mt-0.5 leading-[1.3] text-neutral-950" : "mt-1 leading-5 text-white")}>{row.value}</p>
  </div>;
}

function DetailRows({ rows, groupRows = false, wholeCombo = false, theme }: { rows: PresentedCartRow[]; groupRows?: boolean; wholeCombo?: boolean; theme: CartTheme }) {
  if (!rows.length) return null;
  const light = theme === "light";
  const muted = light ? "text-neutral-600" : "text-white/75";
  const foreground = light ? "text-neutral-950" : "text-white";
  // Combo group names are configurable, so a group named "Mitad 1" is still a group.
  if (groupRows) return <dl className={light ? "space-y-0.5" : "space-y-1"}>
    {rows.map((row,index) => <div key={index} className="flex flex-wrap items-start justify-between gap-x-3 gap-y-0.5">
      <dt className={"min-w-0 break-words alento-ui-control " + muted}>{row.label}</dt>
      <dd className={"min-w-0 flex-1 break-words text-right alento-ui-body font-semibold leading-5 " + foreground}>{row.value}</dd>
    </div>)}
  </dl>;
  const halves = rows.filter(row => row.label === "Mitad 1" || row.label === "Mitad 2");
  const remaining = rows.filter(row => row.label !== "Mitad 1" && row.label !== "Mitad 2");
  return <div className={light ? "space-y-1" : "space-y-1.5"}>
    {halves.length > 0 && <div className={light ? "grid gap-1.5 grid-cols-[repeat(auto-fit,minmax(min(100%,140px),1fr))]" : "grid grid-cols-1 gap-2 min-[360px]:grid-cols-2"}>
      {halves.map((row, index) => <IngredientBlock key={index} row={row} theme={theme} title={row.label} half={row.label === "Mitad 1" ? 1 : 2}/>)}
    </div>}
    {remaining.map((row, index) => row.ingredientCount !== undefined || row.label === "Ingredientes" ?
      <IngredientBlock key={index} row={row} theme={theme} title={row.label === "Ingredientes" ? wholeCombo ? "Pizza completa" : "Ingredientes seleccionados" : row.label}/> :
      <div key={index} className={"min-w-0 rounded-lg " + (light ? "bg-neutral-100 px-2 py-1.5" : "bg-white/[0.045] px-3 py-2")}>
        <p className={"alento-ui-control font-semibold " + muted}>{row.label}</p>
        <p className={"mt-0.5 break-words alento-ui-body leading-5 " + foreground}>{row.value}</p>
      </div>)}
  </div>;
}

export default function PublicCartLine({ item, price, adjustableQuantity, onRemove, onChangeQuantity, theme = "dark", onEdit }: {
  item: PublicCartItem;
  price: string;
  adjustableQuantity: boolean;
  onRemove?: () => void;
  theme?: CartTheme;
  onEdit?: () => void;
  onChangeQuantity: (delta: number) => void;
}) {
  const presentation = presentPublicCartConfiguration(item.configuration, item.detail, item.name);
  const light = theme === "light";
  const foreground = light ? "text-neutral-950" : "text-white";
  const muted = light ? "text-neutral-600" : "text-white/75";
  return <article className={"min-w-0 border " + (light ? "space-y-1.5 rounded-xl border-neutral-300 bg-white p-2 text-neutral-950" : "space-y-2 rounded-[22px] border-white/15 bg-[linear-gradient(145deg,#19191b,#111)] p-3.5 sm:p-4")}>
    <div className={"flex min-w-0 items-start " + (light ? "gap-2" : "gap-3")}>
      <div className={"shrink-0 overflow-hidden rounded-xl " + (light ? "h-12 w-12 bg-neutral-100" : "h-16 w-16 bg-black sm:h-[84px] sm:w-[84px]")}>
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.imageUrl} alt="" className="h-full w-full object-contain"/>
        ) : <div aria-hidden="true" className="flex h-full items-center justify-center text-3xl">🛍️</div>}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h2 className={"min-w-0 break-words alento-ui-status font-bold leading-6 " + foreground}>{item.name}</h2>
          {!light && onEdit && <button type="button" onClick={onEdit} aria-label={`Editar ${item.name}`} className="min-h-12 rounded-lg border border-red-200 bg-red-50 px-2 alento-ui-control font-bold text-red-800 hover:border-red-600 focus-visible:outline-2 focus-visible:outline-red-700">Editar</button>}
        </div>
        <Specs details={presentation.specs} theme={theme}/>
      </div>
      {light && onEdit && <button type="button" onClick={onEdit} aria-label={`Editar ${item.name}`} className="min-h-12 min-w-12 shrink-0 rounded-lg border border-red-200 bg-red-50 px-2 alento-ui-control font-bold text-red-800 hover:border-red-600 focus-visible:outline-2 focus-visible:outline-red-700 [@media(pointer:fine)]:min-h-8">Editar</button>}
      {onRemove && <button type="button" onClick={onRemove} aria-label={`Eliminar ${item.name}`} className={"flex h-12 w-12 shrink-0 items-center justify-center rounded-full border text-2xl transition hover:border-red-400 focus-visible:outline-2 " + (light ? "border-neutral-300 text-neutral-600 hover:text-red-700 focus-visible:outline-red-700" : "border-white/15 text-white/65 hover:text-white focus-visible:outline-white")}>×</button>}
    </div>

    {presentation.sections.map((section, index) => {
      const wholeCombo = section.title === "Pizza" && section.rows.length === 1 && section.rows[0].label === "Ingredientes";
      const redundantPizzaTitle = light && section.title === "Pizza" && !section.specs.length && section.rows.length > 0 && section.rows.every(row => row.label === "Mitad 1" || row.label === "Mitad 2");
      return <section key={index} className={light ? "min-w-0 space-y-1" : "min-w-0 space-y-1.5"}>
        {section.title && !wholeCombo && !redundantPizzaTitle && <h3 className={"alento-ui-body font-bold " + foreground}>{section.title}</h3>}
        {section.specs.length > 0 && <Specs details={section.specs} theme={theme}/>}
        <DetailRows rows={section.rows} groupRows={section.groupRows} wholeCombo={wholeCombo} theme={theme}/>
      </section>;
    })}
    {presentation.fallback && <p className={"break-words alento-ui-body leading-5 " + (light ? "text-neutral-700" : "text-white/85")}>{presentation.fallback}</p>}
    {item.notes && <div className={"rounded-lg border " + (light ? "border-amber-200 bg-amber-50 px-2 py-1.5" : "border-white/15 px-3 py-2")}>
      <p className={"alento-ui-control font-semibold " + muted}>Nota para cocina</p>
      <p className={"mt-0.5 break-words alento-ui-body leading-5 " + foreground}>{item.notes}</p>
    </div>}

    <div className={"flex flex-wrap items-center justify-between gap-2 " + (light ? "pt-0.5" : "border-t border-white/10 pt-2.5")}>
      {adjustableQuantity ? (
        <div className={"flex items-center rounded-full border " + (light ? "border-neutral-300 bg-neutral-50" : "border-white/20 bg-black/30")}>
          <button type="button" onClick={() => onChangeQuantity(-1)} className={"flex h-12 w-12 items-center justify-center text-xl focus-visible:outline-2 " + (light ? "text-neutral-950 focus-visible:outline-red-700 [@media(pointer:fine)]:h-8 [@media(pointer:fine)]:w-9" : "text-white focus-visible:outline-white")} aria-label={`Disminuir cantidad de ${item.name}`}>−</button>
          <span className={"text-center alento-ui-body font-bold " + (light ? "min-w-7" : "min-w-8")}>{item.quantity}</span>
          <button type="button" onClick={() => onChangeQuantity(1)} className={"flex h-12 w-12 items-center justify-center text-xl focus-visible:outline-2 " + (light ? "text-neutral-950 focus-visible:outline-red-700 [@media(pointer:fine)]:h-8 [@media(pointer:fine)]:w-9" : "text-white focus-visible:outline-white")} aria-label={`Aumentar cantidad de ${item.name}`}>+</button>
        </div>
      ) : item.quantity > 1 ? <span className={"alento-ui-control " + (light ? "text-neutral-700" : "text-white/80")}>× {item.quantity}</span> : <span/>}
      <b className={"ml-auto alento-ui-title font-bold " + (light ? "text-red-700" : "text-[#ff6268]")}>{price}</b>
    </div>
  </article>;
}
