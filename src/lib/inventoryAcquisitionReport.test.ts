import {describe,it,expect,vi} from "vitest";
import {Prisma} from "@prisma/client";
import {summarizeAcquisitions,inventoryAcquisitionReport,type AcquisitionRow} from "./inventoryAcquisitionReport";
describe("inventario adquirido informativo",()=>{
 it("separa compras recibidas, estado actual y pagos por fecha sin duplicar",()=>{
 const row={id:1,name:"Harina",category:"Suministros",unit:"g",quantity:"12500",amount:"38000",supplier:"",receivedAt:"2026-12-05T18:00:00Z",paidAt:null} satisfies AcquisitionRow;
 expect(summarizeAcquisitions([row,{...row,id:2,amount:"6000",paidAt:"2026-12-06T18:00:00Z"}],"27000.00")).toMatchObject({total:"44000.00",paid:"6000.00",pending:"38000.00",paymentsInPeriod:"27000.00"});
 expect(summarizeAcquisitions([],"0.00").total).toBe("0.00");
 });
 it("filtra recepciones y pagos por separado y excluye anuladas",async()=>{
 const start=new Date("2026-12-05T05:00:00Z"),end=new Date("2026-12-06T05:00:00Z");
 const findMany=vi.fn().mockResolvedValue([]),aggregate=vi.fn().mockResolvedValue({_sum:{amount:new Prisma.Decimal(100)}});
 const tx={inventoryPurchase:{findMany,aggregate}} as unknown as Prisma.TransactionClient;
 expect((await inventoryAcquisitionReport(tx,start,end)).paymentsInPeriod).toBe("100.00");
 expect(findMany).toHaveBeenCalledWith(expect.objectContaining({where:{receivedAt:{gte:start,lt:end},movement:{voidedAt:null}}}));
 expect(aggregate).toHaveBeenCalledWith(expect.objectContaining({where:{paidAt:{gte:start,lt:end},movement:{voidedAt:null}}}));
 });
});
