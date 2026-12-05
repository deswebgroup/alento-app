import { Prisma } from "@prisma/client";
import { inventoryValuations } from "./inventoryValuation";
export type ConsumptionRow={itemId:number;name:string;category:string;unit:string;quantity:string;cost:string|null;estimated:boolean};
export type ConsumptionReport={rows:ConsumptionRow[];total:string|null;unknown:number;estimated:number;untrackedOrders:number};
export type PayrollCostRow={userId:number;name:string;roles:string[];shifts:number;total:number;paid:number;pending:number};
import type { AcquisitionReport } from "./inventoryAcquisitionReport";
export type OperatingCosts={inventory:ConsumptionReport|null;payroll:PayrollCostRow[];acquisitions?:AcquisitionReport|null};
type Movement={itemId:number;orderId:number|null;quantity:Prisma.Decimal};
export function netSaleQuantities(movements:Movement[]){
 const perOrder=new Map<string,{itemId:number;quantity:Prisma.Decimal}>();
 for(const m of movements){
  const key=m.orderId+":"+m.itemId;
  const current=perOrder.get(key);
  perOrder.set(key,{itemId:m.itemId,quantity:(current?.quantity??new Prisma.Decimal(0)).minus(m.quantity)});
 }
 const totals=new Map<number,Prisma.Decimal>();
 for(const m of perOrder.values())if(m.quantity.gt(0))totals.set(m.itemId,(totals.get(m.itemId)??new Prisma.Decimal(0)).plus(m.quantity));
 return totals;
}
// Atribución por fecha de servicio, exactamente el conjunto de pedidos de Ventas.
// No hay snapshots de costo de venta todavía: toda valoración de este informe es estimada.
export async function inventoryConsumptionReport(tx:Prisma.TransactionClient,orderIds:number[]):Promise<ConsumptionReport>{
 if(!orderIds.length)return {rows:[],total:"0.00",unknown:0,estimated:0,untrackedOrders:0};
 const movements:Movement[]=[];
 for(let offset=0;offset<orderIds.length;offset+=500){
  const rows=await tx.inventoryMovement.findMany({where:{orderId:{in:orderIds.slice(offset,offset+500)},kind:{in:["SALE","SALE_RETURN"]},voidedAt:null},select:{itemId:true,orderId:true,quantity:true}});
  movements.push(...rows);
 }
 const tracked=new Set(movements.map(m=>m.orderId));
 const quantities=netSaleQuantities(movements);
 const items=await tx.inventoryItem.findMany({where:{id:{in:[...quantities.keys()]}},select:{id:true,name:true,category:true,unit:true,balance:true}});
 const values=await inventoryValuations(tx,items);
 const rows=items.map(i=>{
  const q=quantities.get(i.id)!;
  const v=values.get(i.id);
  const cost=v?.averageCost??v?.referenceCost??null;
  return {itemId:i.id,name:i.name,category:i.category,unit:i.unit,quantity:q.toString(),cost:cost===null?null:q.times(cost).toFixed(2),estimated:cost!==null};
 }).sort((a,b)=>Number(b.cost??0)-Number(a.cost??0)||a.name.localeCompare(b.name,"es-CO"));
 const unknown=rows.filter(r=>r.cost===null).length;
 const estimated=rows.length-unknown;
 return {rows,total:unknown>0&&estimated===0?null:rows.reduce((sum,r)=>sum.plus(r.cost??0),new Prisma.Decimal(0)).toFixed(2),unknown,estimated,untrackedOrders:orderIds.filter(id=>!tracked.has(id)).length};
}
export function payrollCostRows(shifts:{userId:number;amount:Prisma.Decimal;status:string;user:{name:string;roles:string[]}}[]):PayrollCostRow[]{
 const rows=new Map<number,PayrollCostRow>();
 for(const s of shifts){
  const row=rows.get(s.userId)??{userId:s.userId,name:s.user.name,roles:s.user.roles,shifts:0,total:0,paid:0,pending:0};
  const amount=Number(s.amount);row.shifts++;row.total+=amount;
  if(s.status==="PAID")row.paid+=amount;else row.pending+=amount;
  rows.set(s.userId,row);
 }
 return [...rows.values()].sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name,"es-CO"));
}
