import {describe,it,expect,vi} from "vitest";
import {orderCreatedWebhookPayload,sendOrderCreatedWebhook} from "./n8nOrderNotification";
import type {NotificationTemplateConfig} from "./notificationTemplates";
const template={templateName:"nuevo_pedido_v2",language:"es",category:"MARKETING",headerImageUrl:"/api/notification-images/3"} as NotificationTemplateConfig;
const data={orderId:1234,orderCode:"POS-1184",customerName:"Cliente prueba",recipientName:"Cliente prueba",phone:"+573001234567",total:39900,fulfillmentType:"DELIVERY",trackingPath:"seguimiento/1234.firma"};
const payload=()=>orderCreatedWebhookPayload(data,template,new Date("2026-12-07T23:00:00Z"));
describe("pedido recibido por n8n",()=>{
 it("conserva datos reales y construye URLs públicas y teléfono internacional",()=>{
 expect(payload()).toMatchObject({eventId:"order.created:1234",phone:"+573001234567",phoneDigits:"573001234567",imageUrl:"https://alentopizza.com/api/notification-images/3",trackingUrl:"https://alentopizza.com/seguimiento/1234.firma",trackingToken:"1234.firma",createdAt:"2026-12-07T23:00:00.000Z"});
 expect(()=>orderCreatedWebhookPayload({...data,phone:"+57"},template,new Date())).toThrow();
 expect(()=>orderCreatedWebhookPayload(data,{...template,headerImageUrl:"https://other.example/image"},new Date())).toThrow();
 expect(orderCreatedWebhookPayload({...data,existingRecipientOnly:true},template,new Date()).eventId).toMatch(/^order.created:1234:resend:/);
 });
 it("exige confirmación de Meta y no acepta un simple HTTP 200",async()=>{
 const fetchMock=vi.spyOn(globalThis,"fetch").mockResolvedValueOnce(new Response(JSON.stringify({ok:true,messageId:"wamid.test"}))).mockResolvedValueOnce(new Response(JSON.stringify({ok:true})));
 const url="https://n8n.example/webhook/nuevo-pedido",secret="x".repeat(32);
 expect(await sendOrderCreatedWebhook(url,secret,payload())).toBe("wamid.test");
 expect(fetchMock).toHaveBeenCalledWith(expect.any(URL),expect.objectContaining({redirect:"error",method:"POST",body:JSON.stringify(payload())}));
 await expect(sendOrderCreatedWebhook(url,secret,payload())).rejects.toThrow();
 await expect(sendOrderCreatedWebhook("https://n8n.example/webhook-test/nuevo-pedido",secret,payload())).rejects.toThrow();
 });
});
