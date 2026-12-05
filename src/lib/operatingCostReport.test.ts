import {describe,it,expect} from "vitest";
import {Prisma} from "@prisma/client";
import {netSaleQuantities,payrollCostRows} from "./operatingCostReport";
describe("costos operativos informativos",()=>{
 it("resta reintegros por pedido y no compensa consumos de otros pedidos con excesos",()=>{
  const row=(orderId:number,quantity:string)=>({orderId,itemId:1,quantity:new Prisma.Decimal(quantity)});
  expect(netSaleQuantities([row(1,"-80"),row(1,"20"),row(2,"-40"),row(3,"10")]).get(1)?.toString()).toBe("100");
 });
 it("suma costo laboral bruto una vez por turno sin depender de pago",()=>{
  const user={name:"Cocina",roles:["KITCHEN"]};
  expect(payrollCostRows([{userId:1,amount:new Prisma.Decimal(50000),status:"PAID",user},{userId:1,amount:new Prisma.Decimal(60000),status:"PENDING",user}])).toEqual([{userId:1,name:"Cocina",roles:["KITCHEN"],shifts:2,total:110000,paid:50000,pending:60000}]);
 });
});
