import {randomUUID} from "node:crypto";
import {prisma} from "@/lib/prisma";
import type {NotificationTemplateConfig} from "./notificationTemplates";
import {sendOrderCreatedWebhook} from "./n8nOrderNotification";
const origin="https://alentopizza.com";
export const paths:Record<string,string>={order_created:"alento-nuevo-pedido",order_ready_pickup_store:"alento-pedido-listo",order_driver_assigned:"alento-orden-asignada",order_out_for_delivery:"alento-pedido-en-camino",order_arrived:"alento-pedido-ha-llegado",order_finalized:"alento-pedido-finalizado",google_review:"alento-resena-google"};
export function validateWebhook(value:string){
 const u=new URL(value);
 const allowed=process.env.N8N_ALLOWED_ORIGIN?.trim()||"https://app-alento-n8n.ofjkyi.easypanel.host";
 if(u.origin!==allowed||u.protocol!=="https:"||u.username||u.password||u.search||u.hash||!/^\/webhook\/[a-zA-Z0-9_-]+$/.test(u.pathname))throw new Error("Usa un webhook de producción del servidor n8n autorizado.");
 return u.href;
}
export function defaultWebhook(id:string){return "https://app-alento-n8n.ofjkyi.easypanel.host/webhook/"+paths[id];}
type Data={orderId:number;orderCode:string;phone:string;recipientName:string;customerName?:string;driverName?:string;recipientKind?:string;recipientId?:number;trackingPath?:string;driverTrackingPath?:string;fulfillmentType:string;total:number;existingRecipientOnly?:boolean};
export function automationPayload(event:string,data:Data,template:NotificationTemplateConfig,createdAt:Date,test=false){
 const raw=data.phone.trim();const digits=raw.replace(/[\s()+-]/g,"");
 if(!/^[1-9]\d{7,14}$/.test(digits)||(digits.startsWith("57")&&digits.length!==12)||(!raw.startsWith("+")&&digits.length===10))throw new Error("Teléfono internacional inválido.");
 const image=template.headerImageUrl;
 if(template.requiresImage!==false&&!/^\/api\/notification-images\/[A-Za-z0-9_-]+$/.test(image))throw new Error("Falta imagen administrada.");
 const trackingPath=data.trackingPath||"",driverTrackingPath=data.driverTrackingPath||"";
 if(template.button?.type==="tracking"&&!trackingPath.startsWith("seguimiento/"))throw new Error("Falta seguimiento.");
 if(template.button?.type==="driver_tracking"&&!driverTrackingPath.startsWith("repartidor/pedido/"))throw new Error("Falta enlace del repartidor.");
 const eventId=test||data.existingRecipientOnly?event+":"+randomUUID():event+":"+data.orderId+":"+ (data.recipientKind==="DRIVER"?data.recipientId:"customer");
 return {event,eventId,orderId:data.orderId,orderCode:data.orderCode,phone:"+"+digits,phoneDigits:digits,customerName:data.customerName||data.recipientName,driverName:data.driverName||"",createdAt:createdAt.toISOString(),dateBogota:new Intl.DateTimeFormat("es-CO",{timeZone:"America/Bogota",dateStyle:"medium",timeStyle:"short"}).format(createdAt),total:data.total,fulfillmentType:data.fulfillmentType,templateName:template.templateName,language:template.language,category:template.category,imageUrl:template.requiresImage===false?"":origin+image,trackingPath,trackingUrl:trackingPath?origin+"/"+trackingPath:"",trackingToken:trackingPath.split("/")[1]||"",driverTrackingPath,manualResend:Boolean(data.existingRecipientOnly),test};
}
export async function sendAutomation(template:NotificationTemplateConfig,payload:ReturnType<typeof automationPayload>){
 const url=validateWebhook(template.webhookUrl||defaultWebhook(template.id));
 const secret=process.env.N8N_WEBHOOK_SECRET?.trim()||"";
 if(secret.length<32)throw new Error("Secret n8n no configurado.");
 const key="n8n.dispatch."+payload.eventId;
 try{await prisma.appSetting.create({data:{key,value:{state:"ATTEMPTING",at:new Date().toISOString()}}});}catch(e){if((e as {code?:string}).code==="P2002")throw new Error("Evento ya intentado; revisar antes de reenviar.");throw e;}
 let messageId:string;
 try{
 // Reutiliza el transporte del piloto; el payload extendido conserva su contrato.
 messageId=await sendOrderCreatedWebhook(url,secret,payload);
 }catch{
 await prisma.appSetting.update({where:{key},data:{value:{state:"UNKNOWN",at:new Date().toISOString()}}}).catch(()=>undefined);
 throw new Error("Envío no confirmado; revisar n8n antes de repetir.");
 }
 const result={state:"ACCEPTED",at:new Date().toISOString(),messageId};
 await prisma.appSetting.update({where:{key},data:{value:result}});
 await prisma.appSetting.upsert({where:{key:"n8n.last."+template.id},create:{key:"n8n.last."+template.id,value:result},update:{value:result}});
 return messageId;
}
