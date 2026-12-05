"use client";
import {useState} from "react";
import {Package,ShoppingCart,Users,Layers3,ChartPie,ChevronRight,TrendingDown,TrendingUp} from "lucide-react";
import {InventoryDialog} from "@/components/InventoryOverlays";
import {inventoryMoney,inventoryQuantity} from "@/lib/inventoryPresentation";
import {fixedCostsForRange,fixedDailyTotal} from "@/lib/fixedOperatingCosts";
import type {OperatingCosts} from "@/lib/operatingCostReport";
const pct=(cost:number|null,sales:number)=>cost===null||sales<=0?"—":(cost/sales*100).toLocaleString("es-CO",{maximumFractionDigits:1})+"%";
const money=(v:number|string|null)=>v===null?"Pendiente":inventoryMoney(v);
const button="min-h-10 rounded-xl border border-neutral-200 bg-white px-3 alento-ui-control hover:bg-neutral-50";
const roleLabels:Record<string,string>={ADMIN:"Administración",CASHIER:"Caja",POS:"Ventas",KITCHEN:"Cocina",DRIVER:"Reparto"};
export function CashOperatingCosts({report,sales,payroll,paid,pending,period,startDate,endDate}:{report?:OperatingCosts;sales:number;payroll:number;paid:number;pending:number;period:string;startDate:string;endDate:string}){
 const [modal,setModal]=useState<"inventory"|"acquired"|"payroll"|"fixed"|null>(null);
 const [category,setCategory]=useState("");
 const inv=report?.inventory;
 const acquired=report?.acquisitions;
 const acquiredTotal=acquired?Number(acquired.total):null;
 const cost=inv?.total==null?null:Number(inv.total);
 const fixed=fixedCostsForRange(startDate,endDate);
 const fixedTotal=fixed?.total??null;
 const margin=cost===null||fixedTotal===null?null:sales-cost-payroll-fixedTotal;
 const categories=[...new Set(inv?.rows.map(r=>r.category)??[])].sort();
 const rows=(inv?.rows??[]).filter(r=>!category||r.category===category);
 const max=Math.max(1,...rows.map(r=>Number(r.cost??0)));
 const marginTone=margin===null?"text-amber-900":margin<0?"text-red-700":"text-emerald-800";
 const bar=(n:number|null,tone:string)=><div className="min-w-0"><div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-neutral-200"><div className={"h-full rounded-full "+tone} style={{width:(n===null||sales<=0?0:Math.max(0,Math.min(100,n/sales*100)))+"%"}}/></div><p className="mt-1 alento-ui-label text-neutral-600">{n===null||sales<=0?"Sin porcentaje disponible":n>sales?"Supera las ventas":pct(n,sales)+" de ventas"}</p></div>;
 const cards=[
  {key:"inventory" as const,title:"Consumo de inventario",subtitle:"Informativo",label:"Consumo estimado",amount:cost,display:inv?money(cost):"No disponible",Icon:Package,surface:"border-amber-200 bg-amber-50/50",icon:"bg-amber-100 text-amber-800",valueTone:"text-amber-900",barTone:"bg-amber-400",detail:"Ver detalle"},
  {key:"acquired" as const,title:"Inventario adquirido",subtitle:"Informativo · Compras recibidas",label:"Compras del período",amount:acquiredTotal,display:acquired?money(acquired.total):"No disponible",Icon:ShoppingCart,surface:"border-emerald-200 bg-emerald-50/50",icon:"bg-emerald-100 text-emerald-700",valueTone:"text-emerald-800",barTone:"bg-emerald-500",detail:"Ver detalle"},
  {key:"payroll" as const,title:"Nómina del período",subtitle:"Informativo · Todos los estados de pago",label:"Costo laboral",amount:payroll,display:money(payroll),Icon:Users,surface:"border-violet-200 bg-violet-50/50",icon:"bg-violet-100 text-violet-700",valueTone:"text-violet-800",barTone:"bg-violet-600",detail:"Ver detalle"},
  {key:"fixed" as const,title:"Gastos fijos prorrateados",subtitle:"Informativo · Arriendo, equipos y servicios",label:"Costo del período",amount:fixedTotal,display:money(fixedTotal),Icon:Layers3,surface:"border-sky-200 bg-sky-50/50",icon:"bg-sky-100 text-sky-700",valueTone:"text-sky-800",barTone:"bg-sky-600",detail:"Ver detalle"}
 ];
 return <section aria-label="Costos operativos informativos" className="space-y-3">
  <div className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-4">
   {cards.map(c=><article key={c.key} className={"flex min-w-0 flex-col overflow-hidden rounded-2xl border shadow-sm "+c.surface}>
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-black/5 px-3 py-2.5">
     <div className="flex min-w-0 items-center gap-2"><span className={"shrink-0 rounded-lg p-2 "+c.icon}><c.Icon size={20} aria-hidden="true"/></span><div className="min-w-0"><h3 className="alento-ui-status leading-tight">{c.title}</h3><p className="alento-ui-label text-neutral-600">{c.subtitle}</p></div></div>
     <button type="button" aria-label={"Ver detalle: "+c.title} className="inline-flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-neutral-200 bg-white px-2 alento-ui-control hover:bg-neutral-50" onClick={()=>{setCategory("");setModal(c.key);}}>{c.detail}<ChevronRight size={16} aria-hidden="true"/></button>
    </header>
    <div className="flex flex-1 flex-col justify-between gap-2 bg-white/35 px-3 py-3">
     <div className="grid min-w-0 grid-cols-[minmax(max-content,1.25fr)_minmax(0,1fr)] items-center gap-2">
      <div className="min-w-0"><p className="alento-ui-control text-neutral-600">{c.label}</p><p className="whitespace-nowrap alento-ui-title tabular-nums">{c.display}</p></div>
      <div className="min-w-0 border-l border-neutral-200 pl-2"><p className="alento-ui-control text-neutral-600">% sobre ventas</p><p className={"whitespace-nowrap alento-ui-status tabular-nums "+c.valueTone}>{pct(c.amount,sales)}</p></div>
      <div className="col-span-2 min-w-0">{bar(c.amount,c.barTone)}</div>
     </div>
     <p className={"alento-ui-label "+(c.key==="inventory"?"text-amber-900":"text-neutral-600")}>{c.key==="acquired"?(acquired?acquired.rows.length+" compras · No se resta del margen.":"Consulta de compras no disponible."):c.key==="fixed"?(fixed?money(fixedDailyTotal)+" / día · "+fixed.days+" día(s) del período.":"Período no válido."):c.key==="inventory"?(inv?"Costeo parcial · "+inv.unknown+" referencias sin costo · "+inv.untrackedOrders+" pedidos sin movimientos.":"Consulta de consumo no disponible."):"Costo bruto de los turnos del período, independiente del pago."}</p>
    </div>
   </article>)}
  </div>
  <div className={"grid min-w-0 items-center gap-3 rounded-2xl border p-3 shadow-sm sm:grid-cols-2 xl:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))_minmax(0,1.7fr)] "+(margin!==null&&margin<0?"border-red-200 bg-red-50/40":"border-neutral-200 bg-white")}>
   <div className="flex items-center gap-3 sm:col-span-2 xl:col-span-1"><span className="shrink-0 rounded-full bg-red-100 p-3 text-red-700"><ChartPie size={26} aria-hidden="true"/></span><div><h2 className="alento-ui-title">Resumen operacional</h2><p className="alento-ui-body text-neutral-600">Resultado informativo · parcial.</p></div></div>
   {[["Ventas",sales],["Inventario",cost],["Nómina",payroll],["Gastos fijos",fixedTotal]].map(([label,value])=><div key={String(label)} className="min-w-0 xl:border-l xl:border-neutral-200 xl:pl-4"><p className="alento-ui-control text-neutral-600">{label}</p><p className="break-words alento-ui-title tabular-nums">{money(value)}</p></div>)}
   <div className="flex min-w-0 items-center gap-3 rounded-xl border border-amber-200 bg-amber-100/80 p-3">
    {margin!==null&&(margin<0?<TrendingDown className="shrink-0 text-red-700" aria-hidden="true"/>:<TrendingUp className="shrink-0 text-emerald-800" aria-hidden="true"/>)}
    <div className="min-w-0"><p className="alento-ui-control">Margen parcial estimado</p><p className={"break-words alento-ui-title tabular-nums "+marginTone}>{money(margin)}</p><p className={"alento-ui-control "+marginTone}>{pct(margin,sales)}</p></div>
   </div>
  </div>
  {modal&&<InventoryDialog title={modal==="acquired"?"Inventario adquirido":modal==="fixed"?"Gastos fijos prorrateados":modal==="inventory"?"Consumo de inventario":"Nómina del período"} description={period+" · Información sin efecto en Caja"} wide full busy={false} error="" onClose={()=>setModal(null)}>
   {modal==="acquired"?<div className="space-y-4"><div className="grid gap-2 sm:grid-cols-4">{[["Compras recibidas",acquired?.total??null],["Pagado de estas compras",acquired?.paid??null],["Pendiente actual",acquired?.pending??null],["Pagos en el período",acquired?.paymentsInPeriod??null]].map(([label,value])=><div key={String(label)} className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3"><p className="alento-ui-label">{label}</p><p className="alento-ui-title">{money(value)}</p></div>)}</div><p className="alento-ui-body text-neutral-600">Compras por fecha de recepción; estado de pago actual. Los pagos del período pueden corresponder a compras anteriores. No se vuelven a descontar del margen ni del efectivo.</p><div className="overflow-x-auto"><table className="w-full text-left alento-ui-control"><thead className="bg-neutral-100"><tr>{["Compra / fecha","Insumo","Cantidad","Proveedor","Valor","Estado"].map(t=><th key={t} className="p-2">{t}</th>)}</tr></thead><tbody>{acquired?.rows.map(r=><tr key={r.id} className="border-b border-neutral-100"><td className="p-2">#{r.id}<p className="alento-ui-label text-neutral-600">{new Date(r.receivedAt).toLocaleDateString("es-CO",{timeZone:"America/Bogota"})}</p></td><td className="p-2">{r.name}<p className="alento-ui-label text-neutral-500">{r.category}</p></td><td className="p-2">{inventoryQuantity(r.quantity)} {r.unit.toUpperCase()}</td><td className="p-2">{r.supplier||"Sin especificar"}</td><td className="p-2 whitespace-nowrap">{money(r.amount)}</td><td className={"p-2 "+(r.paidAt?"text-emerald-700":"text-amber-800")}>{r.paidAt?"Pagada":"Pendiente"}{r.paidAt&&<p className="alento-ui-label">{new Date(r.paidAt).toLocaleDateString("es-CO",{timeZone:"America/Bogota"})}</p>}</td></tr>)}</tbody></table>{!acquired?.rows.length&&<p className="p-3 alento-ui-body">{acquired?"Sin compras recibidas en el período.":"Consulta de compras no disponible."}</p>}</div></div>:modal==="fixed"?<div className="space-y-4"><div className="grid gap-2 sm:grid-cols-3">{[["Promedio diario",money(fixedDailyTotal)],["Días del período",String(fixed?.days??"—")],["Total prorrateado",money(fixedTotal)]].map(([label,value])=><div key={label} className="rounded-xl border border-sky-100 bg-sky-50/40 p-3"><p className="alento-ui-label">{label}</p><p className="alento-ui-title">{value}</p></div>)}</div><div className="overflow-x-auto"><table className="w-full text-left alento-ui-control"><thead className="bg-neutral-100"><tr>{["Concepto","Promedio diario","Mensual de referencia","Costo del período"].map(t=><th key={t} className="p-3">{t}</th>)}</tr></thead><tbody>{fixed?.rows.map(r=><tr key={r.name} className="border-b border-neutral-100"><td className="p-3">{r.name}</td><td className="p-3">{money(r.daily)}</td><td className="p-3">{money(r.monthly)}</td><td className="p-3">{money(r.total)}</td></tr>)}</tbody></table></div><p className="alento-ui-body text-neutral-600">Promedios diarios aprobados multiplicados por días calendario del período, incluidos días sin ventas. Los importes mensuales son referencias; el redondeo diario puede producir diferencias. No registra pagos ni salidas de Caja. Otros costos aún no incluidos.</p></div>:modal==="inventory"?<div className="space-y-4">
    <div className="grid gap-2 sm:grid-cols-3">{[["Consumo estimado",money(cost)],["Sobre ventas",pct(cost,sales)],["Sin costo",String(inv?.unknown??"—")]].map(([label,value])=><div key={label} className="rounded-xl border border-neutral-200 p-3"><p className="alento-ui-label">{label}</p><p className="alento-ui-title">{value}</p></div>)}</div>
    <p className="alento-ui-body text-amber-900">Se utilizan movimientos netos por pedido del período de venta, valorados al costo promedio o último costo conocido actual. Los importes históricos pueden variar al actualizar costos. No incluye producción interna ni compras. {inv?.untrackedOrders??"—"} pedidos sin movimientos.</p>
    <label className="block alento-ui-control">Categoría <select className="ml-2 rounded-lg border border-neutral-200 p-2" value={category} onChange={e=>setCategory(e.target.value)}><option value="">Todas las categorías</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
    <div className="grid gap-4 lg:grid-cols-2">
     <div className="space-y-3"><h3 className="alento-ui-status">Mayor consumo estimado</h3>{rows.filter(r=>r.cost!==null).slice(0,10).map(r=><div key={r.itemId}><div className="flex justify-between gap-2 alento-ui-control"><span>{r.name}</span><strong>{money(r.cost)}</strong></div><div className="mt-1 h-2 rounded-full bg-neutral-100"><div className="h-full rounded-full bg-[#ffcc00]" style={{width:(Number(r.cost)/max*100)+"%"}}/></div></div>)}</div>
     <div className="overflow-x-auto"><table className="w-full text-left alento-ui-control"><thead className="bg-neutral-100"><tr>{["Insumo","Cantidad neta","Costo estimado"].map(t=><th key={t} className="p-2">{t}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.itemId} className="border-b border-neutral-100"><td className="p-2">{r.name}<p className="alento-ui-label text-neutral-500">{r.category}</p></td><td className="p-2">{inventoryQuantity(r.quantity)} {r.unit.toUpperCase()}</td><td className="p-2">{money(r.cost)}</td></tr>)}</tbody></table>{!rows.length&&<p className="p-3 alento-ui-body">{inv?"Sin consumos registrados.":"Consumo no disponible."}</p>}</div>
    </div>
   </div>:<div className="space-y-4">
    <div className="grid gap-2 sm:grid-cols-3">{[["Nómina programada",payroll],["Ya pagado",paid],["Pendiente por pagar",pending]].map(([label,value])=><div key={label} className="rounded-xl border border-violet-100 p-3"><p className="alento-ui-label">{label}</p><p className="alento-ui-title">{money(value)}</p></div>)}</div>
    <div className="overflow-x-auto"><table className="w-full text-left alento-ui-control"><thead className="bg-neutral-100"><tr>{["Colaborador","Cargo / rol","Turnos","Costo","Pagado","Pendiente","% ventas"].map(t=><th key={t} className="p-2">{t}</th>)}</tr></thead><tbody>{(report?.payroll??[]).map(r=><tr key={r.userId} className="border-b border-neutral-100"><td className="p-2">{r.name}</td><td className="p-2">{r.roles.map(x=>roleLabels[x]??"Otro").join(", ")||"Sin rol"}</td><td className="p-2">{r.shifts}</td><td className="p-2">{money(r.total)}</td><td className="p-2">{money(r.paid)}</td><td className="p-2">{money(r.pending)}</td><td className="p-2">{pct(r.total,sales)}</td></tr>)}</tbody></table>{!report?.payroll.length&&<p className="p-3 alento-ui-body">{report?"Sin turnos en el período.":"Detalle no disponible."}</p>}</div>
    <p className="alento-ui-body text-neutral-600">Costo bruto de los turnos programados, independientemente del pago o descuentos de préstamos.</p>
   </div>}
   <div className="mt-4 flex justify-end"><button type="button" className={button} onClick={()=>setModal(null)}>Cerrar</button></div>
  </InventoryDialog>}
 </section>;
}
