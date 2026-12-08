import { prisma } from "@/lib/prisma";
import { buildWebhookPayload,sendOrderCreatedWebhook,validateWebhook } from "@/lib/n8nOrderNotification";
import { reportOperationalIncident } from "@/lib/observability";
import type { NotificationTemplateConfig } from "@/lib/notificationTemplates";
type Payload=ReturnType<typeof buildWebhookPayload>;
export const lastKey=(id:string)=>"whatsapp.n8n.last."+id;
export async function deliverN8n(template:NotificationTemplateConfig,payload:Payload){
 const url=template.webhookUrl||"";
 const secret=process.env.N8N_WEBHOOK_SECRET?.trim()||"";
 validateWebhook(url);
 if(secret.length<32)throw new Error("Falta el secreto n8n.");
 const key="whatsapp.n8n.event."+payload.eventId;
 const startedAt=new Date().toISOString();
 try { await prisma.appSetting.create({data:{key,value:{state:"PENDING",startedAt}}}); }
 catch(e){if((e as {code?:string}).code!=="P2002")throw e;
 const existing=await prisma.appSetting.findUnique({where:{key}});
 const value=existing?.value as {state?:string;messageId?:string}|null;
 if(value?.state==="ACCEPTED"&&value.messageId)return {ok:true as const,messageId:value.messageId};
 throw new Error("Evento ya registrado; revisa su ejecución antes de reenviar.");}
 let result:{state:string;startedAt:string;finishedAt:string;messageId:string|null;test:boolean;reason:string|null};
 try{
 const messageId=await sendOrderCreatedWebhook(url,secret,payload);
 result={state:"ACCEPTED",startedAt,finishedAt:new Date().toISOString(),messageId,test:payload.test,reason:null};
 }catch{
 result={state:"UNKNOWN",startedAt,finishedAt:new Date().toISOString(),messageId:null,test:payload.test,reason:"No se confirmó aceptación. Revisa n8n antes de reenviar."};
 }
 await prisma.$transaction([
 prisma.appSetting.update({where:{key},data:{value:result}}),
 prisma.appSetting.upsert({where:{key:lastKey(template.id)},create:{key:lastKey(template.id),value:result},update:{value:result}})
 ]);
 if(!result.messageId){
 await reportOperationalIncident({level:"WARNING",category:"INTEGRATION",code:"N8N_NOTIFICATION_UNCONFIRMED",message:result.reason||"Envío no confirmado.",source:"lib/n8nDispatch",fingerprintKey:template.id}).catch(()=>undefined);
 throw new Error(result.reason||"Envío no confirmado.");
 }
 return {ok:true as const,messageId:result.messageId};
}
