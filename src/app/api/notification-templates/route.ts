import { NextRequest, NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getNotificationTemplates, saveNotificationTemplates } from "@/lib/notificationTemplates";
import { validateWebhook,defaultWebhook,automationPayload,sendAutomation } from "@/lib/n8nAutomation";
async function admin(){try{return await requireStaffSession(["ADMIN"]);}catch{return null;}}
export async function GET(){
 if(!await admin())return NextResponse.json({error:"Sin permisos."},{status:403});
 const templates=await getNotificationTemplates();
 const results=await prisma.appSetting.findMany({where:{key:{startsWith:"n8n.last."}}});
 return NextResponse.json({templates:templates.map(t=>({...t,webhookUrl:t.webhookUrl||defaultWebhook(t.id),lastResult:results.find(r=>r.key==="n8n.last."+t.id)?.value||null})),enabled:process.env.N8N_AUTOMATIONS_ENABLED==="true"});
}
export async function PATCH(request:NextRequest){
 if(!await admin())return NextResponse.json({error:"Sin permisos."},{status:403});
 const body=await request.json().catch(()=>null);
 const templates=await getNotificationTemplates();const t=templates.find(x=>x.id===body?.id);
 if(!t||typeof body.active!=="boolean"||typeof body.webhookUrl!=="string")return NextResponse.json({error:"Configuración inválida."},{status:400});
 try{
 const webhookUrl=validateWebhook(body.webhookUrl);
 if(body.active&&t.requiresImage!==false&&!t.headerImageUrl)throw new Error("Carga una imagen primero.");
 if(body.active&&t.id==="google_review")throw new Error("Falta registro de consentimiento comercial WhatsApp.");
 await saveNotificationTemplates(templates.map(x=>x.id===t.id?{...x,webhookUrl,active:body.active}:x));
 return NextResponse.json({ok:true});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"No se pudo guardar."},{status:400});}
}
export async function POST(request:NextRequest){
 if(!await admin())return NextResponse.json({error:"Sin permisos."},{status:403});
 const body=await request.json().catch(()=>null);const t=(await getNotificationTemplates()).find(x=>x.id===body?.id);
 if(!t||body.confirm!==true||typeof body.phone!=="string")return NextResponse.json({error:"Confirma el número de prueba."},{status:400});
 try{
 const data={orderId:0,orderCode:"PRUEBA-001",recipientName:"Prueba Alentó",driverName:"Repartidor prueba",phone:body.phone,fulfillmentType:t.fulfillmentTypes[0],total:0,trackingPath:"seguimiento/0.prueba",driverTrackingPath:"repartidor/pedido/0.0.prueba"};
 const messageId=await sendAutomation(t,automationPayload(t.event,data,t,new Date(),true));
 return NextResponse.json({ok:true,messageId});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Envío no confirmado."},{status:400});}
}
