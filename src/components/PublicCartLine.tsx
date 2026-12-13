"use client";

import type { PublicCartItem } from "@/lib/publicCart";
import { presentPublicCartConfiguration, type PresentedDetail } from "@/lib/orderPresentation";

function Specs({ details }: { details: PresentedDetail[] }) {
  const size = details.find(detail => detail.label === "Tamaño");
  const rest = details.filter(detail => detail.label !== "Tamaño");
  return <>
    {size && <p className="mt-1 alento-ui-body font-bold text-[#ff6268]">{size.value}</p>}
    {rest.length > 0 && <p className="mt-1 break-words alento-ui-control leading-5 text-white/85">
      {rest.map(detail => detail.label === "Borde" ? `Borde ${detail.value}` : detail.value).join(" · ")}
    </p>}
  </>;
}

function DetailRows({ rows }: { rows: PresentedDetail[] }) {
  if (!rows.length) return null;
  const halves = rows.filter(row => row.label === "Mitad 1" || row.label === "Mitad 2");
  const remaining = rows.filter(row => row.label !== "Mitad 1" && row.label !== "Mitad 2");
  return <div className="space-y-2">
    {halves.length > 0 && <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
      {halves.map((row, index) => <div key={index} className={"min-w-0 rounded-xl border p-2.5 " + (row.label === "Mitad 1" ? "border-red-400/45 bg-red-500/10" : "border-sky-400/45 bg-sky-500/10")}>
        <p className={"alento-ui-control font-bold " + (row.label === "Mitad 1" ? "text-red-200" : "text-sky-200")}>{row.label}</p>
        <p className="mt-1 break-words alento-ui-body leading-5 text-white">{row.value}</p>
      </div>)}
    </div>}
    {remaining.map((row, index) => <div key={index} className="min-w-0 rounded-lg bg-white/[0.045] px-3 py-2">
      <p className="alento-ui-control font-semibold text-white/75">{row.label}</p>
      <p className="mt-0.5 break-words alento-ui-body leading-5 text-white">{row.value}</p>
    </div>)}
  </div>;
}

export default function PublicCartLine({ item, price, adjustableQuantity, onRemove, onChangeQuantity }: {
  item: PublicCartItem;
  price: string;
  adjustableQuantity: boolean;
  onRemove: () => void;
  onChangeQuantity: (delta: number) => void;
}) {
  const presentation = presentPublicCartConfiguration(item.configuration, item.detail, item.name);
  return <article className="min-w-0 space-y-3 rounded-[22px] border border-white/15 bg-[linear-gradient(145deg,#19191b,#111)] p-3.5 sm:p-4">
    <div className="flex min-w-0 items-start gap-3">
      <div className="h-[68px] w-[68px] shrink-0 overflow-hidden rounded-xl bg-black sm:h-[84px] sm:w-[84px]">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.imageUrl} alt="" className="h-full w-full object-contain"/>
        ) : <div aria-hidden="true" className="flex h-full items-center justify-center text-3xl">🛍️</div>}
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="break-words alento-ui-status font-bold leading-6 text-white">{item.name}</h2>
        <Specs details={presentation.specs}/>
      </div>
      <button type="button" onClick={onRemove} aria-label={`Eliminar ${item.name}`} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/15 text-2xl text-white/65 transition hover:border-red-400 hover:text-white focus-visible:outline-2 focus-visible:outline-white">×</button>
    </div>

    {presentation.sections.map((section, index) => <section key={index} className="min-w-0 space-y-2">
      {section.title && <h3 className="alento-ui-body font-bold text-white">{section.title}</h3>}
      {section.specs.length > 0 && <Specs details={section.specs}/>}
      <DetailRows rows={section.rows}/>
    </section>)}
    {presentation.fallback && <p className="break-words alento-ui-body leading-5 text-white/85">{presentation.fallback}</p>}
    {item.notes && <div className="rounded-lg border border-white/15 px-3 py-2">
      <p className="alento-ui-control font-semibold text-white/75">Nota para cocina</p>
      <p className="mt-0.5 break-words alento-ui-body leading-5 text-white">{item.notes}</p>
    </div>}

    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
      {adjustableQuantity ? (
        <div className="flex items-center rounded-full border border-white/20 bg-black/30">
          <button type="button" onClick={() => onChangeQuantity(-1)} className="flex h-12 w-12 items-center justify-center text-xl text-white focus-visible:outline-2 focus-visible:outline-white" aria-label={`Disminuir cantidad de ${item.name}`}>−</button>
          <span className="min-w-8 text-center alento-ui-body font-bold">{item.quantity}</span>
          <button type="button" onClick={() => onChangeQuantity(1)} className="flex h-12 w-12 items-center justify-center text-xl text-white focus-visible:outline-2 focus-visible:outline-white" aria-label={`Aumentar cantidad de ${item.name}`}>+</button>
        </div>
      ) : item.quantity > 1 ? <span className="alento-ui-control text-white/80">× {item.quantity}</span> : <span/>}
      <b className="ml-auto alento-ui-title font-bold text-[#ff6268]">{price}</b>
    </div>
  </article>;
}
