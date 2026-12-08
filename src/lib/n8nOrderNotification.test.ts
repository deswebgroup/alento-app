import { describe,it,expect,vi,afterEach } from "vitest";
import { buildWebhookPayload,sendOrderCreatedWebhook,validateWebhook } from "./n8nOrderNotification";
import type { NotificationTemplateConfig } from "./notificationTemplates";
const template={id:"order_created",headerImageUrl:"/api/notification-images/cmubvulra0000od1lqji3yxot"} as NotificationTemplateConfig;
const data={orderId:1234,orderCode:"POS-1184",recipientName:"Cliente prueba",phone:"+573001234567",total:39900,fulfillmentType:"DELIVERY",trackingPath:"seguimiento/1234.firma"};
const date=new Date("2026-12-07T23:00:00Z");
const url="https://app-alento-n8n.ofjkyi.easypanel.host/webhook/alento-nuevo-pedido";
const payload=()=>buildWebhookPayload("order.created",data,template,date);
afterEach(()=>vi.restoreAllMocks());
describe("n8n automatizaciones",()=>{
 it("acepta CUID y conserva ruta firmada",()=>{expect(payload()).toMatchObject({eventId:"order.created:1234",phoneDigits:"573001234567",imageUrl:"https://alentopizza.com/api/notification-images/cmubvulra0000od1lqji3yxot",trackingPath:data.trackingPath});});
 it("no envía imagen ni enlace innecesario",()=>{expect(buildWebhookPayload("order.status.ARRIVED",data,{...template,requiresImage:false},date)).toMatchObject({imageUrl:undefined,trackingPath:undefined});});
 it("separa repartidor de cliente",()=>{const p=buildWebhookPayload("order.driver_assigned",{...data,driverName:"Repartidor",driverTrackingPath:"repartidor/pedido/1234.2.firma",recipientId:2},template,date);expect(p.driverName).toBe("Repartidor");expect(p.trackingPath).toBeUndefined();});
 it("rechaza URL externa y test",()=>{expect(()=>validateWebhook("https://evil.example/webhook/a")).toThrow();expect(()=>validateWebhook(url.replace("/webhook/","/webhook-test/"))).toThrow();});
 it("exige confirmación de n8n, no un identificador de Meta",async()=>{vi.spyOn(globalThis,"fetch").mockResolvedValueOnce(new Response(JSON.stringify({ok:true,messageId:"wamid.test"}))).mockResolvedValueOnce(new Response(JSON.stringify({ok:true}))).mockResolvedValueOnce(new Response(JSON.stringify({ok:false})));expect(await sendOrderCreatedWebhook(url,"x".repeat(32),payload())).toBe("wamid.test");expect(await sendOrderCreatedWebhook(url,"x".repeat(32),payload())).toBeNull();await expect(sendOrderCreatedWebhook(url,"x".repeat(32),payload())).rejects.toThrow();});
});
