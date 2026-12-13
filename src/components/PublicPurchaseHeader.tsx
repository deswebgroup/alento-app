"use client";

import React from "react";

export default function PublicPurchaseHeader({name, current, total, title, onClose, theme = "dark"}: {name:string; current:number; total:number; title:string; onClose:()=>void; theme?: "dark" | "light"}) {
  const safeTotal = Math.max(1, total);
  const currentNumber = Math.min(current + 1, safeTotal);
  return <header className={"shrink-0 px-4 py-3 sm:px-6 " + (theme === "light" ? "border-b-[3px] border-red-600 bg-[#151416]" : "border-b border-white/15")}>
    <div className="flex items-center justify-between gap-3">
      <h2 className="min-w-0 break-words text-[21px] font-extrabold leading-tight text-white">{name}</h2>
      <button type="button" onClick={onClose} aria-label="Cerrar" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/25 bg-[#29292c] text-2xl text-white focus-visible:outline-2 focus-visible:outline-white">×</button>
    </div>
    {safeTotal > 1 && <div className="mt-2">
      <span className="text-[13px] text-white/85">Paso {currentNumber} de {safeTotal}</span>
      <div role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={safeTotal} aria-valuenow={currentNumber} className="mt-2 flex gap-1.5">
        {Array.from({length:safeTotal}, (_, index) => <span key={index} className={"h-1.5 min-w-0 flex-1 rounded-full " + (index < currentNumber ? "bg-[#ff454b]" : "bg-white/20")}/>)}
      </div>
    </div>}
  </header>;
}
