import { Prisma } from "@prisma/client";
export type AcquisitionRow={id:number;name:string;category:string;unit:string;quantity:string;amount:string;supplier:string;receivedAt:string;paidAt:string|null};
export type AcquisitionReport={total:string;paid:string;pending:string;paymentsInPeriod:string;rows:AcquisitionRow[]};
export function summarizeAcquisitions(rows:AcquisitionRow[],paymentsInPeriod:string):AcquisitionReport{
 const sum=(items:AcquisitionRow[])=>items.reduce((total,r)=>total.plus(r.amount),new Prisma.Decimal(0)).toFixed(2);
 return {total:sum(rows),paid:sum(rows.filter(r=>r.paidAt!==null)),pending:sum(rows.filter(r=>r.paidAt===null)),paymentsInPeriod,rows};
}
// Recepciones y pagos son fechas distintas; excluir compras anuladas en ambas lecturas.
export async function inventoryAcquisitionReport(tx:Prisma.TransactionClient,start:Date,endExclusive:Date):Promise<AcquisitionReport>{
 const [purchases,payments]=await Promise.all([
  tx.inventoryPurchase.findMany({where:{receivedAt:{gte:start,lt:endExclusive},movement:{voidedAt:null}},orderBy:[{receivedAt:"desc"},{id:"desc"}],select:{id:true,quantity:true,amount:true,supplier:true,receivedAt:true,paidAt:true,item:{select:{name:true,category:true,unit:true}}}}),
  tx.inventoryPurchase.aggregate({where:{paidAt:{gte:start,lt:endExclusive},movement:{voidedAt:null}},_sum:{amount:true}})
 ]);
 return summarizeAcquisitions(purchases.map(p=>({id:p.id,name:p.item.name,category:p.item.category,unit:p.item.unit,quantity:p.quantity.toString(),amount:p.amount.toFixed(2),supplier:p.supplier,receivedAt:p.receivedAt.toISOString(),paidAt:p.paidAt?.toISOString()??null})),(payments._sum.amount??new Prisma.Decimal(0)).toFixed(2));
}
