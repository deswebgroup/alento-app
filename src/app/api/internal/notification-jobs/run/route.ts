import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { orderCode } from "@/lib/orderCode";
import { dispatchReviewNotification } from "@/lib/notifier";
import {
  logInfo,
  reportOperationalIncident,
  requestIdFromHeaders,
} from "@/lib/observability";

export async function POST(request: NextRequest) {
  const requestId = requestIdFromHeaders(request.headers);
  const secret = process.env.N8N_WEBHOOK_SECRET?.trim()||"";
  const provided=request.headers.get("x-alento-n8n-secret")||"";
  if (secret.length<32 || Buffer.byteLength(secret)!==Buffer.byteLength(provided) || !timingSafeEqual(Buffer.from(secret),Buffer.from(provided))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const jobs = await prisma.notificationJob.findMany({
    where: {
      status: "PENDING",
      runAt: { lte: now },
      attempts: { lt: 5 },
      OR: [
        { lockedAt: null },
        { lockedAt: { lt: new Date(now.getTime() - 5 * 60_000) } },
      ],
    },
    orderBy: { runAt: "asc" },
    take: 10,
    include: {
      order: {
        select: {
          id: true,
          sequenceNumber: true,
          fulfillmentType: true,
          total: true,
          status: true,
          source: true,
          customerId: true,
          customer: {
            select: {
              name: true,
              countryCode: true,
              phone: true,
            },
          },
        },
      },
    },
  });

  const results: Array<{ id: number; ok: boolean; reason?: string }> = [];

  for (const job of jobs) {
    const claimed = await prisma.notificationJob.updateMany({
      where: {
        id: job.id,
        status: "PENDING",
        OR: [
          { lockedAt: null },
          { lockedAt: { lt: new Date(now.getTime() - 5 * 60_000) } },
        ],
      },
      data: { lockedAt: new Date() },
    });

    if (claimed.count !== 1) continue;

    try {
      if (job.kind !== "GOOGLE_REVIEW") {
        throw new Error(`Tipo de trabajo no soportado: ${job.kind}`);
      }

      const order = job.order;
      if (order.status !== "COMPLETED") { await prisma.notificationJob.update({where:{id:job.id},data:{status:"CANCELLED",lockedAt:null,lastError:"Pedido no finalizado."}}); continue; }
      if (!order.customerId || !order.customer?.phone) {
        throw new Error("El pedido no tiene cliente con teléfono.");
      }

      // Segunda barrera: si el cliente volvió a comprar durante la hora de espera,
      // no enviamos una solicitud de reseña por el pedido anterior.
      const otherValidOrders = await prisma.order.count({
        where: {
          customerId: order.customerId,
          id: { not: order.id },
          status: { not: "CANCELED" },
        },
      });

      if (otherValidOrders > 0) {
        await prisma.notificationJob.update({
          where: { id: job.id },
          data: {
            status: "CANCELLED",
            lockedAt: null,
            lastError: "Envío omitido: el cliente ya tiene otra compra registrada.",
          },
        });
        results.push({ id: job.id, ok: false, reason: "El cliente ya tiene otra compra; no corresponde enviar la reseña." });
        continue;
      }

      const notification = await dispatchReviewNotification({
        orderId: order.id,
        customerId: order.customerId,
        customerName: order.customer.name,
        phone: `${order.customer.countryCode || "+57"}${order.customer.phone}`,
        orderCode: orderCode(order.sequenceNumber ?? order.id,order.source),
        total: Number(order.total),
        fulfillmentType: order.fulfillmentType,
      });

      if (!notification.ok && notification.status==="skipped") { await prisma.notificationJob.update({where:{id:job.id},data:{status:"CANCELLED",lockedAt:null,lastError:notification.reason}}); results.push({id:job.id,ok:false,reason:notification.reason}); continue; }
      if (!notification.ok) throw new Error(notification.reason);

      await prisma.notificationJob.update({
        where: { id: job.id },
        data: {
          status: "SENT",
          attempts: { increment: 1 },
          sentAt: new Date(),
          lockedAt: null,
          lastError: null,
        },
      });
      logInfo(
        "NOTIFICATION_JOB_SENT",
        `Trabajo de notificación #${job.id} enviado correctamente.`,
        {
          requestId,
          source: "api/internal/notification-jobs/run",
          entityType: "NOTIFICATION_JOB",
          entityId: job.id,
          metadata: {
            kind: job.kind,
            orderId: job.orderId,
            attempt: job.attempts + 1,
          },
        },
      );
      results.push({ id: job.id, ok: true });
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Error desconocido";
      const attempts = job.attempts + 1;
      await prisma.notificationJob.update({
        where: { id: job.id },
        data: {
          attempts,
          status: "FAILED",
          runAt: job.runAt,
          lockedAt: null,
          lastError: reason.slice(0, 1000),
        },
      });

      await reportOperationalIncident({
        level: "ERROR",
        category: "JOBS",
        code: "NOTIFICATION_JOB_EXHAUSTED",
        message: reason,
        requestId,
        source: "api/internal/notification-jobs/run",
        entityType: "NOTIFICATION_JOB",
        entityId: job.id,
        fingerprintKey: job.kind,
        metadata: {
          kind: job.kind,
          orderId: job.orderId,
          attempt: attempts,
          maxAttempts: 5,
        },
      });

      results.push({ id: job.id, ok: false, reason });
    }
  }

  return NextResponse.json({ ok: true, processed: results.length, results });
}
