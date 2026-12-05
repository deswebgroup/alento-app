"use client";
import {useState} from "react";
import {Package,Users,ChartNoAxesCombined} from "lucide-react";
import {InventoryDialog} from "@/components/InventoryOverlays";
import {inventoryMoney,inventoryQuantity} from "@/lib/inventoryPresentation";
import type {OperatingCosts} from "@/lib/operatingCostReport";
const pct=(cost:number|null,sales:number)=>cost===null||sales<=0?"—":(cost/sales*100).toLocaleString("es-CO",{maximumFractionDigits:1})+"%";
const money=(v:number|string|null)=>v===null?"Pendiente":inventoryMoney(v);
const button="min-h-10 rounded-xl border border-neutral-200 bg-white px-3 alento-ui-control hover:bg-neutral-50";
const roleLabels:Record<string,string>={ADMIN:"Administración",CASHIER:"Caja",POS:"Ventas",KITCHEN:"Cocina",DRIVER:"Reparto"};
export function CashOperatingCosts({report,sales,payroll,paid,pending,period}:{report?:OperatingCosts;sales:number;payroll:number;paid:number;pending:number;period:string}){
 const [modal,setModal]=useState<"inventory"|"payroll"|null>(null);
 const [category,setCategory]=useState("");
 const inv=report?.inventory;
 const cost=inv?.total==null?null:Number(inv.total);
 const margin=cost===null?null:sales-cost-payroll;
 const categories=[...new Set(inv?.rows.map(r=>r.category)??[])].sort();
 const rows=(inv?.rows??[]).filter(r=>!category||r.category===category);
 const max=Math.max(1,...rows.map(r=>Number(r.cost??0)));
 const bar=(n:number|null,tone:string)=><div className="min-w-24"><div className="h-2 overflow-hidden rounded-full bg-neutral-200"><div className={"h-full rounded-full "+tone} style={{width:(n===null||sales<=0?0:Math.max(0,Math.min(100,n/sales*100)))+"%"}}/></div><p className="mt-1 alento-ui-label text-neutral-600">{pct(n,sales)} de ventas</p></div>;
 return <section aria-label="Costos operativos informativos" className="space-y-3">
  <div className="grid items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-sm lg:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_auto]">
   <div className="flex items-center gap-3"><span className="rounded-xl bg-amber-100 p-3 text-amber-800"><Package size={24}/></span><div><h2 className="alento-ui-title">Consumo de inventario</h2><p className="alento-ui-body text-neutral-600">Informativo · {period}</p></div></div>
   <div><p className="alento-ui-label uppercase">Consumo estimado</p><p className="alento-ui-title tabular-nums">{inv?money(cost):"No disponible"}</p></div>
   <div><p className="alento-ui-label uppercase">% sobre ventas</p><p className="alento-ui-title text-amber-900">{pct(cost,sales)}</p></div>{bar(cost,"bg-amber-500")}
   <button type="button" className={button} onClick={()=>{setCategory("");setModal("inventory");}}>Ver detalle del consumo</button>
   <p className="alento-ui-body text-amber-900 lg:col-span-5">Costeo parcial: solo descuentos registrados. {inv?inv.unknown+" referencias sin costo · "+inv.untrackedOrders+" pedidos sin movimientos.":"Consulta de consumo no disponible."} No afecta Caja.</p>
  </div>
  <div className="grid items-center gap-3 rounded-2xl border border-violet-200 bg-violet-50/60 p-4 shadow-sm lg:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_auto]">
   <div className="flex items-center gap-3"><span className="rounded-xl bg-violet-100 p-3 text-violet-700"><Users size={24}/></span><div><h2 className="alento-ui-title">Nómina del período</h2><p className="alento-ui-body text-neutral-600">Informativo · Todos los estados de pago</p></div></div>
   <div><p className="alento-ui-label uppercase">Costo laboral</p><p className="alento-ui-title tabular-nums">{money(payroll)}</p></div>
   <div><p className="alento-ui-label uppercase">% sobre ventas</p><p className="alento-ui-title text-violet-800">{pct(payroll,sales)}</p></div>{bar(payroll,"bg-violet-600")}
   <button type="button" className={button} onClick={()=>setModal("payroll")}>Ver detalle de nómina</button>
  </div>
  <div className="grid items-center gap-3 rounded-2xl bg-neutral-950 p-4 text-white sm:grid-cols-2 xl:grid-cols-5">
   <div className="flex items-center gap-2"><ChartNoAxesCombined className="shrink-0 text-[#ffcc00]"/><div><h2 className="alento-ui-status">Resumen de costos operativos</h2><p className="alento-ui-label text-neutral-300">Informativo · parcial estimado</p></div></div>
   <div><p className="alento-ui-label uppercase text-neutral-300">Ventas</p><p className="alento-ui-title">{money(sales)}</p></div>
   <div><p className="alento-ui-label uppercase text-neutral-300">Inventario</p><p className="alento-ui-title">{money(cost)}</p></div>
   <div><p className="alento-ui-label uppercase text-neutral-300">Nómina</p><p className="alento-ui-title">{money(payroll)}</p></div>
   <div className="rounded-xl bg-[#ffcc00] p-3 text-neutral-950"><p className="alento-ui-label uppercase">Margen parcial</p><p className="alento-ui-title">{money(margin)} · {pct(margin,sales)}</p></div>
   <p className="alento-ui-body text-neutral-300 sm:col-span-2 xl:col-span-5">No es utilidad neta. Excluye costos no sincronizados, arriendo, servicios y otros gastos. Las cifras no modifican el efectivo.</p>
  </div>
  {modal&&<InventoryDialog title={modal==="inventory"?"Consumo de inventario":"Nómina del período"} description={period+" · Información sin efecto en Caja"} wide full busy={false} error="" onClose={()=>setModal(null)}>
   {modal==="inventory"?<div className="space-y-4">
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
