import { NextRequest, NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/auth";
import { getNotificationTemplates,saveNotificationTemplates } from "@/lib/notificationTemplates";
import { defaultWebhook,validateWebhook,buildWebhookPayload } from "@/lib/n8nOrderNotification";
import { deliverN8n,lastKey } from "@/lib/n8nDispatch";
import { prisma } from "@/lib/prisma";
async function admin(){try{return await requireStaffSession(["ADMIN"]);}catch{return null;}}
export async function GET(){
 if(!await admin())return NextResponse.json({error:"Sin permisos."},{status:403});
 const templates=await getNotificationTemplates();
 const results=await prisma.appSetting.findMany({where:{key:{in:templates.map(t=>lastKey(t.id))}}});
 return NextResponse.json({templates:templates.map(t=>({...t,suggestedWebhook:defaultWebhook(t.id),lastResult:results.find(r=>r.key===lastKey(t.id))?.value??null}))});
}
export async function PATCH(request:NextRequest){
 if(!await admin())return NextResponse.json({error:"Sin permisos."},{status:403});
 const body=await request.json().catch(()=>null);
 const templates=await getNotificationTemplates();
 const current=templates.find(t=>t.id===body?.id);
 if(!current||typeof body?.active!=="boolean"||typeof body?.webhookUrl!=="string")return NextResponse.json({error:"Configuración inválida."},{status:400});
 const webhookUrl=body.webhookUrl.trim();
 try{if(webhookUrl)validateWebhook(webhookUrl);if(body.active&&(!webhookUrl||(current.requiresImage!==false&&!current.headerImageUrl)))throw new Error("Configura webhook e imagen antes de activar.");
 if(body.active&&current.id==="google_review")throw new Error("Pendiente registro de consentimiento comercial WhatsApp; solo pruebas manuales.");
 await saveNotificationTemplates(templates.map(t=>t.id===current.id?{...t,webhookUrl,active:body.active}:t));
 return NextResponse.json({ok:true});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"No fue posible guardar."},{status:400});}
}
export async function POST(request:NextRequest){
 const session=await admin();
 if(!session)return NextResponse.json({error:"Sin permisos."},{status:403});
 const body=await request.json().catch(()=>null);
 const template=(await getNotificationTemplates()).find(t=>t.id===body?.id);
 if(!template||typeof body?.phone!=="string"||body.confirm!==true)return NextResponse.json({error:"Confirma un número de prueba propio."},{status:400});
 try{
 // Límite persistente por administrador y minuto. No almacena teléfonos.
 await prisma.appSetting.create({data:{key:"whatsapp.n8n.testlimit."+session.userId+"."+Math.floor(Date.now()/60000),value:{at:new Date().toISOString()}}});
 const payload=buildWebhookPayload(template.event,{orderId:1,orderCode:"TEST-0001",recipientName:"Prueba Alentó",customerName:"Cliente Prueba",driverName:"Repartidor Prueba",phone:body.phone,total:0,fulfillmentType:template.fulfillmentTypes[0],trackingPath:"seguimiento/1.prueba",driverTrackingPath:"repartidor/pedido/1.1.prueba"},template,new Date(),true);
 const result=await deliverN8n(template,payload);
 return NextResponse.json(result);
 }catch(e){return NextResponse.json({error:(e as {code?:string}).code==="P2002"?"Espera un minuto entre pruebas.":e instanceof Error?e.message:"No se confirmó la prueba."},{status:409});}
}
