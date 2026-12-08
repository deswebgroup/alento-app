import {describe,it,expect,vi} from "vitest";
vi.mock("@/lib/prisma",()=>({prisma:{}}));
import {automationPayload,validateWebhook} from "./n8nAutomation";
import type {NotificationTemplateConfig} from "./notificationTemplates";
describe("n8n automations",()=>{
 const data={orderId:1,orderCode:"POS-1",phone:"+573001234567",recipientName:"Prueba",fulfillmentType:"DELIVERY",total:0};
 it("supports CUID images and text-only templates",()=>{
 const t={headerImageUrl:"/api/notification-images/cmubvulra0000od1lqji3yxot",requiresImage:true} as NotificationTemplateConfig;
 expect(automationPayload("order.created",data,t,new Date()).imageUrl).toContain("cmubvulra");
 expect(automationPayload("order.status.ARRIVED",data,{...t,requiresImage:false},new Date()).imageUrl).toBe("");
 });
 it("blocks external hosts and test URLs",()=>{
 expect(()=>validateWebhook("https://evil.example/webhook/test")).toThrow();
 expect(()=>validateWebhook("https://app-alento-n8n.ofjkyi.easypanel.host/webhook-test/test")).toThrow();
 });
});
