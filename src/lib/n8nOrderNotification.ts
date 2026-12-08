import { randomUUID } from "node:crypto";
import type { NotificationTemplateConfig } from "./notificationTemplates";
const origin = "https://alentopizza.com";
const defaultN8nOrigin = "https://app-alento-n8n.ofjkyi.easypanel.host";
export const paths: Record<string,string> = {
 order_created:"alento-nuevo-pedido",order_ready_pickup_store:"alento-pedido-listo",order_driver_assigned:"alento-orden-asignada",
 order_out_for_delivery:"alento-pedido-en-camino",order_arrived:"alento-pedido-ha-llegado",order_finalized:"alento-pedido-finalizado",google_review:"alento-resena-google"
};
export function validateWebhook(url:string) {
 const endpoint = new URL(url);
 const allowed = new URL(process.env.N8N_ALLOWED_ORIGIN || defaultN8nOrigin);
 if(endpoint.protocol !== "https:" || endpoint.origin !== allowed.origin || endpoint.username || endpoint.password || endpoint.hash || endpoint.search || !/^\/webhook\/[a-zA-Z0-9_-]+$/.test(endpoint.pathname)) throw new Error("Usa un webhook HTTPS de producción del servidor n8n autorizado.");
 return endpoint;
}
export function defaultWebhook(id:string){return (process.env.N8N_ALLOWED_ORIGIN || defaultN8nOrigin).replace(/\/$/,"")+"/webhook/"+paths[id];}
export function phoneDigits(phone:string) {
 const digits=phone.trim().replace(/[\s()+-]/g,"");
 if(!/^[1-9]\d{7,14}$/.test(digits)||(!phone.startsWith("+")&&digits.length===10)||(digits.startsWith("57")&&digits.length!==12))throw new Error("Teléfono internacional inválido.");
 return digits;
}
type Data={orderId:number;orderCode:string;customerName?:string;driverName?:string;recipientName:string;phone:string;total:number;fulfillmentType:string;trackingPath?:string;driverTrackingPath?:string;existingRecipientOnly?:boolean;recipientId?:number;recipientKind?:"CUSTOMER"|"DRIVER";assignmentVersion?:string;status?:string;previousStatus?:string};
export function buildWebhookPayload(event:string,data:Data,template:NotificationTemplateConfig,createdAt:Date,test=false){
 const digits=phoneDigits(data.phone);
 const image=template.requiresImage!==false;
 if(image&&!/^\/api\/notification-images\/[A-Za-z0-9_-]{1,128}$/.test(template.headerImageUrl))throw new Error("Falta una imagen administrada válida.");
 if(!data.orderCode.trim()||!data.recipientName.trim())throw new Error("Datos de pedido incompletos.");
 const tracking=event==="order.created"||event==="order.status.OUT_FOR_DELIVERY";
 const driver=event==="order.driver_assigned";
 if(tracking&&!/^seguimiento\/[1-9]\d*\.[A-Za-z0-9_-]+$/.test(data.trackingPath||""))throw new Error("Enlace de cliente inválido.");
 if(driver&&(!data.driverName||!/^repartidor\/pedido\/[1-9]\d*\.[1-9]\d*\.[A-Za-z0-9_-]+$/.test(data.driverTrackingPath||"")))throw new Error("Enlace de repartidor inválido.");
 const eventId=test?"test:"+template.id+":"+randomUUID():data.existingRecipientOnly?event+":"+data.orderId+":resend:"+randomUUID():event+":"+data.orderId+(driver?":"+data.recipientId+":"+data.assignmentVersion:"");
 return {event,eventId,orderId:data.orderId,orderCode:data.orderCode,customerName:driver?undefined:data.customerName||data.recipientName,driverName:driver?data.driverName:undefined,phone:"+"+digits,phoneDigits:digits,createdAt:createdAt.toISOString(),dateBogota:new Intl.DateTimeFormat("es-CO",{timeZone:"America/Bogota",dateStyle:"medium",timeStyle:"short"}).format(createdAt),total:data.total,fulfillmentType:data.fulfillmentType,status:data.status,previousStatus:data.previousStatus,imageUrl:image?origin+template.headerImageUrl:undefined,trackingPath:tracking?data.trackingPath:undefined,trackingUrl:tracking?origin+"/"+data.trackingPath:undefined,driverTrackingPath:driver?data.driverTrackingPath:undefined,manualResend:Boolean(data.existingRecipientOnly),test};
}
export async function sendOrderCreatedWebhook(url:string,secret:string,payload:ReturnType<typeof buildWebhookPayload>){
 const endpoint=validateWebhook(url);
 if(!secret||secret.length<32)throw new Error("Secreto n8n no configurado.");
 const response=await fetch(endpoint,{method:"POST",redirect:"error",signal:AbortSignal.timeout(10000),headers:{"Content-Type":"application/json","x-alento-n8n-secret":secret},body:JSON.stringify(payload)});
 if(!response.ok)throw new Error("n8n respondió HTTP "+response.status+".");
 const result:unknown=await response.json().catch(()=>null);
 if(!result||typeof result!=="object"||!("ok" in result)||result.ok!==true)throw new Error("n8n no confirmó la ejecución del webhook.");
 return "messageId" in result && typeof result.messageId==="string" && result.messageId.length<=512 ? result.messageId : null;
}
