import { prisma } from "@/lib/prisma";
import { orderCode } from "@/lib/orderCode";
import { dispatchReviewNotification } from "@/lib/notifier";
import {
  logInfo,
  reportOperationalIncident,
} from "@/lib/observability";

// El servidor de Alentó ejecuta esta cola; no necesita solicitudes entrantes.
export async function processDueReviewJobs(now = new Date()) {
  const requestId = undefined;
  const jobs = await prisma.notificationJob.findMany({
    where: {
      kind: "GOOGLE_REVIEW",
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
        kind: "GOOGLE_REVIEW",
        status: "PENDING",
        runAt: { lte: now },
        attempts: { lt: 5 },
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
      if (order.status !== "COMPLETED") {
        await prisma.notificationJob.update({where:{id:job.id},data:{status:"CANCELLED",lockedAt:null,lastError:"Pedido no finalizado."}});
        results.push({id:job.id,ok:false,reason:"Pedido no finalizado."});
        continue;
      }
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
        `Webhook de reseña #${job.id} confirmado por n8n.`,
        {
          requestId,
          source: "lib/reviewJobs",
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
      }).catch(()=>undefined);

      results.push({ id: job.id, ok: false, reason });
    }
  }

  return { ok: true, processed: results.length, results };
}
