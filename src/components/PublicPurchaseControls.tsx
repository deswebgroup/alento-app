"use client";

import React, { type ReactNode } from "react";
import { ChevronDown, ClipboardCheck, NotebookPen, Pizza, Plus, ListChecks } from "lucide-react";
import PublicPurchaseHeader from "./PublicPurchaseHeader";
import { publicPurchaseBackClass, publicPurchaseConfirmClass, publicPurchaseFooterClass, publicPurchasePrimaryClass } from "@/lib/pizzaHalfPresentation";

export function PublicPurchaseChoice({selected, disabled = false, title, detail, imageUrl, compact = false, half, theme = "dark", onClick}: {
  selected: boolean; disabled?: boolean; title: string; detail?: string;
  imageUrl?: string | null; compact?: boolean; half?: 1 | 2; theme?: "light" | "dark"; onClick: () => void;
}) {
  const light = theme === "light";
  const selectedClass = light ? half === 2 ? "border-sky-600 bg-sky-50 ring-1 ring-sky-600" : "border-red-600 bg-red-50 ring-1 ring-red-600" : half === 2 ? "border-sky-400 bg-[#1d354e] ring-1 ring-sky-400" : "border-[#ff454b] bg-[#352023] ring-1 ring-[#ff454b]";
  return <button type="button" aria-pressed={selected} disabled={disabled} onClick={onClick}
    className={"relative flex min-h-12 min-w-0 flex-col overflow-hidden rounded-xl border text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 " + (light ? "text-neutral-950 focus-visible:outline-red-700 " : "text-white focus-visible:outline-white ") +
      (selected ? selectedClass : light ? "border-neutral-300 bg-white hover:border-neutral-500" : "border-white/25 bg-[#212124] hover:border-white/50")}>
    <span aria-hidden="true" className={"absolute right-2.5 top-2.5 z-10 flex h-6 w-6 items-center justify-center rounded-full border text-sm font-bold " + (selected ? half === 2 ? "border-sky-400 bg-sky-700 text-white" : "border-red-500 bg-red-600 text-white" : light ? "border-neutral-400 bg-white text-transparent" : "border-white/60 bg-[#151517] text-transparent")}>✓</span>
    {imageUrl && <div className={"aspect-square w-full shrink-0 overflow-hidden border-b " + (light ? "border-neutral-200 bg-white" : "border-white/10 bg-[#171719]")}><img src={imageUrl} alt="" className="h-full w-full object-contain"/></div>}
    <div className={"w-full flex-1 " + (light ? "px-2.5 py-2" : compact ? "min-h-[64px] p-3" : "p-3")}>
      <span className={"block break-words alento-ui-body font-bold leading-5 " + (imageUrl ? "" : "pr-7")}>{title}</span>
      {detail && <span className={"mt-1 block break-words leading-4 " + (light ? "alento-ui-control text-neutral-600" : "text-[12px] text-white/80")}>{detail}</span>}
    </div>
  </button>;
}

const optionalIcons = {
  crust: Pizza,
  extras: Plus,
  note: NotebookPen,
  review: ClipboardCheck,
  group: ListChecks,
} as const;

export function PublicPurchaseOptional({title, value, children, required = false, kind = "extras", theme = "dark", initiallyOpen = false}: {
  title: string; value?: string; children?: ReactNode; required?: boolean; kind?: keyof typeof optionalIcons; theme?: "light" | "dark"; initiallyOpen?: boolean;
}) {
  const Icon = optionalIcons[kind];
  return <details open={required || initiallyOpen || undefined} className={"group/purchase-option overflow-hidden rounded-xl border border-[#ef3340] " + (theme === "light" ? "bg-white" : "bg-[#19191b]")}>
    <summary className="flex min-h-14 w-full cursor-pointer list-none items-center gap-3 bg-gradient-to-r from-[#a4111c] to-[#660c15] px-3 py-3 text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white group-open/purchase-option:bg-[#91131e] [&::-webkit-details-marker]:hidden">
      {React.createElement(Icon, { "aria-hidden": true, className: "h-6 w-6 shrink-0" })}
      <span className="min-w-0 flex-1 break-words border-l border-white/30 pl-3 alento-ui-status font-bold leading-5">{title}</span>
      {(value || kind !== "review") && <span className="max-w-[36%] shrink-0 break-words text-right alento-ui-control font-semibold leading-4 text-white">{value ?? "Opcional"}</span>}
      <ChevronDown aria-hidden="true" className="h-6 w-6 shrink-0 transition-transform group-open/purchase-option:rotate-180 motion-reduce:transition-none"/>
    </summary>
    <div className={"space-y-2 border-t border-[#ef3340]/40 p-3 alento-ui-body " + (theme === "light" ? "text-neutral-950" : "text-white")}>{children}</div>
  </details>;
}

export function PublicPurchaseFooter({price, priceLabel = "Total", summary, hint, ready, final, onBack, onAction, actionLabel, theme = "dark", savings}: {
  price?: string; priceLabel?: string; summary?: string; hint?: string; ready: boolean; final: boolean;
  onBack?: () => void; onAction: () => void; actionLabel?: string; theme?: "light" | "dark"; savings?: string;
}) {
  if (theme === "light") return <footer className="shrink-0 border-t border-neutral-200 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
    {!ready && hint && <p className="mb-2 alento-ui-body text-neutral-700" role="status">{hint}</p>}
    <div className="flex flex-wrap items-center justify-between gap-3" aria-live="polite">
      <div className="min-w-0"><span className="block alento-ui-control text-neutral-600">{priceLabel}</span><strong className="block alento-ui-title font-extrabold text-red-700">{price ?? "—"}</strong>{savings && <span className="block alento-ui-control font-semibold text-emerald-700">{savings}</span>}</div>
      <button type="button" disabled={!ready} className={"flex-1 sm:flex-none " + publicPurchaseConfirmClass} onClick={onAction}>{actionLabel ?? "Agregar al pedido"}</button>
    </div>
  </footer>;
  return <footer className={publicPurchaseFooterClass}>
    <div className="mb-2 flex items-center justify-between gap-3" aria-live="polite">
      <span className="min-w-0 text-[13px] leading-5 text-white/80">{summary || (price ? "" : priceLabel)}</span>
      {price && <span className="shrink-0 text-right"><span className="block text-[11px] text-white/75">{priceLabel}</span><strong className="block whitespace-nowrap text-[21px] font-extrabold leading-6 text-white">{price}</strong></span>}
    </div>
    {!ready && hint && <p className="mb-2 text-[13px] text-white/80" role="status">{hint}</p>}
    <div className="flex items-stretch gap-2">
      {onBack && <button type="button" className={publicPurchaseBackClass} aria-label="Regresar" onClick={onBack}>←</button>}
      <button type="button" disabled={!ready} className={"flex-1 " + (final ? publicPurchaseConfirmClass : publicPurchasePrimaryClass)} onClick={onAction}>{actionLabel ?? (final ? "Agregar al carrito" : "Continuar →")}</button>
    </div>
  </footer>;
}


// Shared presentation for the fast operator flow. No draft or pricing state here.
export function OperatorPurchaseShell({name, children, onClose, onAction, actionLabel, price, validationError, error, savings, layered = false}: {
  name: string; children?: ReactNode; onClose: () => void; onAction: () => void;
  actionLabel: string; price?: string; validationError?: string; error?: string; savings?: string; layered?: boolean;
}) {
  return <div className={"fixed inset-0 flex items-end justify-center bg-black/65 backdrop-blur-sm sm:items-center sm:p-4 " + (layered ? "z-[175]" : "z-[50]")} onMouseDown={event=>{if(layered && event.target===event.currentTarget)onClose();}}>
    <div role="dialog" aria-modal="true" aria-label={name} className="flex max-h-[96dvh] w-full max-w-[1080px] flex-col overflow-hidden rounded-t-3xl border border-neutral-200 bg-[#f7f5f2] text-neutral-950 shadow-2xl sm:rounded-3xl">
      <PublicPurchaseHeader name={name} current={0} total={1} title={name} onClose={onClose} theme="light"/>
      <div className="alento-scroll min-h-0 flex-1 space-y-3 overflow-y-auto p-3 sm:p-5">
        {children}
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 alento-ui-body text-red-800">{error}</p>}
      </div>
      <PublicPurchaseFooter theme="light" price={price} priceLabel={validationError ? "Precio estimado" : "Total"} hint={validationError} ready={!validationError} final onAction={onAction} actionLabel={actionLabel} savings={savings}/>
    </div>
  </div>;
}

export function OperatorPurchaseSection({title, children, detail}: {title: string; children?: ReactNode; detail?: string}) {
  return <section className="min-w-0 space-y-2 rounded-xl border border-neutral-200 bg-white p-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="alento-ui-status font-bold">{title}</h3>{detail && <span className="alento-ui-control text-neutral-600">{detail}</span>}</div>
    {children}
  </section>;
}

export function PurchaseSelectionPanel({title, count, half, children, theme = "light", summary}: {
  title: string; count?: string; half?: 1 | 2; children?: ReactNode; theme?: "light" | "dark"; summary?: string;
}) {
  const light = theme === "light";
  const colors = half === 2 ? light ? "border-sky-300 bg-sky-50 text-sky-900" : "border-sky-500/40 bg-sky-500/10 text-sky-200"
    : light ? "border-red-300 bg-red-50 text-red-900" : "border-red-500/40 bg-red-500/10 text-red-200";
  return <details open className={"group/selection min-w-0 rounded-xl border p-2.5 " + colors}>
    <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 alento-ui-status font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 [&::-webkit-details-marker]:hidden">
      <span className="min-w-0 flex-1 break-words">{title}{summary && <span className="block alento-ui-control font-medium">{summary}</span>}</span>
      {count !== undefined && <span className={"flex h-8 min-w-8 shrink-0 items-center justify-center rounded-lg px-2 alento-ui-status font-bold tabular-nums text-white " + (half === 2 ? "bg-[#245d98]" : "bg-[#b91c2c]")}>{count}</span>}
      <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 group-open/selection:rotate-180"/>
    </summary>
    <div className="mt-2 space-y-2">{children}</div>
  </details>;
}
