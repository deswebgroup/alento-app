import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
const mocks=vi.hoisted(()=>({findUnique:vi.fn(),update:vi.fn()}));
vi.mock("@/lib/prisma",()=>({prisma:{product:{findUnique:mocks.findUnique,update:mocks.update}}}));
import { PATCH } from "./route";
const request=(body:unknown)=>new NextRequest("http://localhost/api/menu-admin",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
describe("edición de precio de combo",()=>{
 beforeEach(()=>vi.resetAllMocks());
 it("rechaza basePrice directo para COMBO",async()=>{
  mocks.findUnique.mockResolvedValue({type:"COMBO"});
  const result=await PATCH(request({productId:55,basePrice:19900}));
  expect(result.status).toBe(400);
  expect(mocks.update).not.toHaveBeenCalled();
 });
 it("permite actualizar información sin alterar precio",async()=>{
  mocks.findUnique.mockResolvedValue({type:"COMBO"});
  mocks.update.mockResolvedValue({id:55,type:"COMBO",basePrice:14900,name:"Antojo"});
  expect((await PATCH(request({productId:55,name:"Antojo"}))).status).toBe(200);
  expect(mocks.update).toHaveBeenCalledWith({where:{id:55},data:{name:"Antojo"}});
 });
 it("conserva edición de precio de producto normal",async()=>{
  mocks.findUnique.mockResolvedValue({type:"STANDARD"});
  mocks.update.mockResolvedValue({id:55,type:"STANDARD",basePrice:19900});
  expect((await PATCH(request({productId:55,basePrice:19900}))).status).toBe(200);
  expect(mocks.update).toHaveBeenCalledWith({where:{id:55},data:{basePrice:19900}});
 });
});
