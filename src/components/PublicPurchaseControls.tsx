"use client";

import React, { type ReactNode } from "react";
import { ChevronDown, ClipboardCheck, NotebookPen, Pizza, Plus } from "lucide-react";
import { publicPurchaseBackClass, publicPurchaseConfirmClass, publicPurchaseFooterClass, publicPurchasePrimaryClass } from "@/lib/pizzaHalfPresentation";

export function PublicPurchaseChoice({selected, disabled = false, title, detail, imageUrl, compact = false, half, onClick}: {
  selected: boolean; disabled?: boolean; title: string; detail?: string;
  imageUrl?: string | null; compact?: boolean; half?: 1 | 2; onClick: () => void;
}) {
  const selectedClass = half === 2 ? "border-sky-400 bg-[#1d354e] ring-1 ring-sky-400" : "border-[#ff454b] bg-[#352023] ring-1 ring-[#ff454b]";
  return <button type="button" aria-pressed={selected} disabled={disabled} onClick={onClick}
    className={"relative flex min-h-12 min-w-0 flex-col overflow-hidden rounded-xl border text-left text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-50 " +
      (selected ? selectedClass : "border-white/25 bg-[#212124] hover:border-white/50")}>
    <span aria-hidden="true" className={"absolute right-2.5 top-2.5 z-10 flex h-6 w-6 items-center justify-center rounded-full border text-sm font-bold " + (selected ? half === 2 ? "border-sky-400 bg-sky-700 text-white" : "border-red-500 bg-red-600 text-white" : "border-white/60 bg-[#151517] text-transparent")}>✓</span>
    {imageUrl && <div className="aspect-square w-full shrink-0 overflow-hidden border-b border-white/10 bg-[#171719]"><img src={imageUrl} alt="" className="h-full w-full object-contain"/></div>}
    <div className={"w-full flex-1 " + (compact ? "min-h-[64px] p-3" : "p-3")}>
      <span className={"block break-words alento-ui-body font-bold leading-5 " + (imageUrl ? "" : "pr-7")}>{title}</span>
      {detail && <span className="mt-1 block break-words text-[12px] leading-4 text-white/80">{detail}</span>}
    </div>
  </button>;
}

const optionalIcons = {
  crust: Pizza,
  extras: Plus,
  note: NotebookPen,
  review: ClipboardCheck,
} as const;

export function PublicPurchaseOptional({title, value, children, required = false, kind = "extras"}: {
  title: string; value?: string; children?: ReactNode; required?: boolean; kind?: keyof typeof optionalIcons;
}) {
  const Icon = optionalIcons[kind];
  return <details open={required || undefined} className="group/purchase-option overflow-hidden rounded-xl border border-[#ef3340] bg-[#19191b]">
    <summary className="flex min-h-14 w-full cursor-pointer list-none items-center gap-3 bg-gradient-to-r from-[#a4111c] to-[#660c15] px-3 py-3 text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white group-open/purchase-option:bg-[#91131e] [&::-webkit-details-marker]:hidden">
      {React.createElement(Icon, { "aria-hidden": true, className: "h-6 w-6 shrink-0" })}
      <span className="min-w-0 flex-1 break-words border-l border-white/30 pl-3 alento-ui-status font-bold leading-5">{title}</span>
      {(value || kind !== "review") && <span className="max-w-[36%] shrink-0 break-words text-right alento-ui-control font-semibold leading-4 text-white">{value ?? "Opcional"}</span>}
      <ChevronDown aria-hidden="true" className="h-6 w-6 shrink-0 transition-transform group-open/purchase-option:rotate-180 motion-reduce:transition-none"/>
    </summary>
    <div className="space-y-2 border-t border-[#ef3340]/40 p-3 alento-ui-body text-white">{children}</div>
  </details>;
}

export function PublicPurchaseFooter({price, priceLabel = "Total", summary, hint, ready, final, onBack, onAction, actionLabel}: {
  price?: string; priceLabel?: string; summary?: string; hint?: string; ready: boolean; final: boolean;
  onBack?: () => void; onAction: () => void; actionLabel?: string;
}) {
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
