import { prisma } from "@/lib/prisma";
import { buildWebhookPayload } from "@/lib/n8nOrderNotification";
import { deliverN8n } from "@/lib/n8nDispatch";
import { createOrderTrackingToken } from "@/lib/orderTracking";
import { createDriverOrderToken } from "@/lib/driverTracking";
import {
  findTemplateForEvent,
  getNotificationTemplates,
  type NotificationTemplateConfig,
} from "@/lib/notificationTemplates";
import {
  logInfo,
  reportOperationalIncident,
} from "@/lib/observability";

export type NotificationDispatchResult =
  | { ok: true; status: "queued" | "sent" }
  | { ok: false; status: "skipped" | "failed"; reason: string };

type BaseOrderEvent = {
  orderId: number;
  customerId: number;
  customerName: string;
  phone: string;
  orderCode: string;
  total: number;
  fulfillmentType: string;
};

type NotifierPayload = {
  orderId: number;
  existingRecipientOnly?: boolean;
  orderCode: string;
  total: number;
  fulfillmentType: string;
  recipientKind: "CUSTOMER" | "DRIVER";
  recipientId: number;
  recipientName: string;
  phone: string;
  customerName?: string;
  driverName?: string;
  status?: string;
  previousStatus?: string;
  trackingPath?: string;
  driverTrackingPath?: string;
  template: NotificationTemplateConfig;
};

async function dispatchEvent(
  event: string,
  data: Omit<NotifierPayload, "template">,
  template: NotificationTemplateConfig | null,
): Promise<NotificationDispatchResult> {
  if (!template) return {ok:false,status:"skipped",reason:"Automatización desactivada o no configurada."};
  // No se infiere consentimiento comercial de una compra ni de Push.
  if(event==="order.review") {
    const consent=await prisma.appSetting.findUnique({where:{key:"whatsapp.marketing.consent."+data.recipientId}});
    const value=consent?.value as {granted?:boolean;phone?:string}|null;
    if(value?.granted!==true||value.phone!==data.phone) return {ok:false,status:"skipped",reason:"No hay consentimiento comercial WhatsApp verificado."};
  }
  try {
    const order=await prisma.order.findUniqueOrThrow({where:{id:data.orderId},select:{createdAt:true,driverAssignedAt:true,driverId:true}});
    if(data.recipientKind==="DRIVER"&&order.driverId!==data.recipientId)return {ok:false,status:"skipped",reason:"La asignación ya cambió."};
    const payload=buildWebhookPayload(event,{...data,assignmentVersion:order.driverAssignedAt?.toISOString()},template,order.createdAt);
    await deliverN8n(template,payload);
    logInfo("N8N_NOTIFICATION_ACCEPTED","Meta aceptó la notificación.",{source:"lib/notifier",entityType:"ORDER",entityId:data.orderId,metadata:{event}});
    return {ok:true,status:"sent"};
  } catch {
    const reason="No se confirmó el envío por n8n. Revisa la ejecución antes de reenviar.";
    await reportOperationalIncident({level:"WARNING",category:"INTEGRATION",code:"N8N_NOTIFICATION_FAILED",message:reason,source:"lib/notifier",entityType:"ORDER",entityId:data.orderId,fingerprintKey:event}).catch(()=>undefined);
    return {ok:false,status:"failed",reason};
  }
}

async function templateFor(event: string, fulfillmentType: string) {
  return findTemplateForEvent(await getNotificationTemplates(), event, fulfillmentType);
}

function customerStatusShouldNotify(fulfillmentType: string, status: string) {
  if (fulfillmentType === "DELIVERY") {
    return ["OUT_FOR_DELIVERY", "ARRIVED", "COMPLETED"].includes(status);
  }

  if (fulfillmentType === "PICKUP" || fulfillmentType === "STORE") {
    return ["READY", "COMPLETED"].includes(status);
  }

  return false;
}

function customerPayload(input: BaseOrderEvent) {
  return {
    orderId: input.orderId,
    orderCode: input.orderCode,
    total: input.total,
    fulfillmentType: input.fulfillmentType,
    recipientKind: "CUSTOMER" as const,
    recipientId: input.customerId,
    recipientName: input.customerName,
    customerName: input.customerName,
    phone: input.phone,
    trackingPath: `seguimiento/${createOrderTrackingToken(input.orderId)}`,
  };
}

export async function dispatchOrderCreatedNotification(
  input: BaseOrderEvent,
  options: { existingRecipientOnly?: boolean } = {},
): Promise<NotificationDispatchResult> {
  const event = "order.created";
  return dispatchEvent(
    event,
    {
      ...customerPayload(input),
      existingRecipientOnly: options.existingRecipientOnly === true,
    },
    await templateFor(event, input.fulfillmentType),
  );
}

export async function dispatchOrderStatusNotification(
  input: BaseOrderEvent & { status: string; previousStatus: string },
): Promise<NotificationDispatchResult> {
  if (!customerStatusShouldNotify(input.fulfillmentType, input.status)) {
    return {
      ok: false,
      status: "skipped",
      reason: `El estado ${input.status} es operativo y no genera notificación para ${input.fulfillmentType}.`,
    };
  }

  const event = `order.status.${input.status}`;
  return dispatchEvent(
    event,
    { ...customerPayload(input), status: input.status, previousStatus: input.previousStatus },
    await templateFor(event, input.fulfillmentType),
  );
}

export async function dispatchDriverAssignedNotification(input: {
  orderId: number;
  orderCode: string;
  total: number;
  fulfillmentType: string;
  driverId: number;
  driverName: string;
  driverPhone: string;
}): Promise<NotificationDispatchResult> {
  const event = "order.driver_assigned";
  return dispatchEvent(
    event,
    {
      orderId: input.orderId,
      orderCode: input.orderCode,
      total: input.total,
      fulfillmentType: input.fulfillmentType,
      recipientKind: "DRIVER",
      recipientId: input.driverId,
      recipientName: input.driverName,
      driverName: input.driverName,
      phone: input.driverPhone,
      driverTrackingPath: `repartidor/pedido/${createDriverOrderToken(input.orderId, input.driverId)}`,
    },
    await templateFor(event, input.fulfillmentType),
  );
}

export async function dispatchReviewNotification(
  input: BaseOrderEvent,
): Promise<NotificationDispatchResult> {
  const event = "order.review";
  return dispatchEvent(event, customerPayload(input), await templateFor(event, input.fulfillmentType));
}
