import {randomUUID} from "node:crypto";
import type {NotificationTemplateConfig} from "./notificationTemplates";
const origin="https://alentopizza.com";
type OrderData={orderId:number;orderCode:string;customerName?:string;recipientName:string;phone:string;total:number;fulfillmentType:string;trackingPath?:string;existingRecipientOnly?:boolean};
export function orderCreatedWebhookPayload(data:OrderData,template:NotificationTemplateConfig,createdAt:Date){
 const raw=data.phone.trim();
 const digits=raw.replace(/[\s()+-]/g,"");
 if(!/^[1-9]\d{7,14}$/.test(digits)||(!raw.startsWith("+")&&digits.length===10)|| (digits.startsWith("57")&&digits.length!==12))throw new Error("Teléfono internacional inválido.");
 const path=data.trackingPath;
 if(!path||!/^seguimiento\/[1-9]\d*\.[A-Za-z0-9_-]+$/.test(path))throw new Error("Enlace de seguimiento inválido.");
 if(!/^\/api\/notification-images\/[1-9]\d*$/.test(template.headerImageUrl))throw new Error("Falta una imagen administrada válida.");
 const name=(data.customerName||data.recipientName).trim();
 if(!name||!data.orderCode.trim()||!template.templateName.trim()||!template.language.trim())throw new Error("Datos de plantilla incompletos.");
 return {event:"order.created",eventId:data.existingRecipientOnly?"order.created:"+data.orderId+":resend:"+randomUUID():"order.created:"+data.orderId,
  orderId:data.orderId,orderCode:data.orderCode,customerName:name,phone:"+"+digits,phoneDigits:digits,
  createdAt:createdAt.toISOString(),dateBogota:new Intl.DateTimeFormat("es-CO",{timeZone:"America/Bogota",dateStyle:"medium",timeStyle:"short"}).format(createdAt),
  total:data.total,fulfillmentType:data.fulfillmentType,templateName:template.templateName,language:template.language,category:template.category,
  imageUrl:origin+template.headerImageUrl,trackingUrl:origin+"/"+path,trackingPath:path,trackingToken:path.split("/")[1],manualResend:Boolean(data.existingRecipientOnly)};
}
export async function sendOrderCreatedWebhook(url:string,secret:string,payload:ReturnType<typeof orderCreatedWebhookPayload>){
 const endpoint=new URL(url);
 if(!["https:","http:"].includes(endpoint.protocol)||endpoint.username||endpoint.password||endpoint.hash||endpoint.search||!endpoint.pathname.includes("/webhook/"))throw new Error("Webhook de producción n8n inválido.");
 if(!secret||secret.length<32)throw new Error("Secreto n8n no configurado.");
 const response=await fetch(endpoint,{method:"POST",redirect:"error",signal:AbortSignal.timeout(10000),headers:{"Content-Type":"application/json","x-alento-n8n-secret":secret},body:JSON.stringify(payload)});
 if(!response.ok)throw new Error("n8n respondió HTTP "+response.status+".");
 const result:unknown=await response.json().catch(()=>null);
 if(!result||typeof result!=="object"||!("ok" in result)||result.ok!==true||!("messageId" in result)||typeof result.messageId!=="string"||!result.messageId.startsWith("wamid."))throw new Error("n8n no confirmó un identificador de mensaje de Meta.");
 return result.messageId;
}
