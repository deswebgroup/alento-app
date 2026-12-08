import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffSession } from "@/lib/auth";
import { getNotificationTemplates } from "@/lib/notificationTemplates";
import { summarizeN8nConfiguration } from "@/lib/n8nHealth";
import {
  reportOperationalIncident,
  requestIdFromHeaders,
} from "@/lib/observability";
import {
  DEFAULT_TRACKING_SETTINGS,
  TRACKING_SETTINGS_KEY,
  normalizeTrackingSettings,
} from "@/lib/trackingSettings";

export const dynamic = "force-dynamic";

type CheckStatus = "ok" | "warning" | "error" | "not_configured";

// Se conserva el contrato de respuesta histórico; no se consulta un microservicio legacy.

export async function GET(request: NextRequest) {
  try {
    await requireStaffSession(["ADMIN"]);
  } catch (error) {
    const forbidden = error instanceof Error && error.message === "FORBIDDEN";
    return NextResponse.json(
      { error: forbidden ? "Sin permisos." : "No autorizado." },
      { status: forbidden ? 403 : 401 },
    );
  }

  const requestId = requestIdFromHeaders(request.headers);
  const now = new Date();
  const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const databaseStartedAt = performance.now();

  try {
    await prisma.$queryRaw`SELECT 1`;
    const databaseLatencyMs = Math.round(
      performance.now() - databaseStartedAt,
    );

    const notifier = summarizeN8nConfiguration(
      await getNotificationTemplates(),
      process.env.N8N_WEBHOOK_SECRET,
    );
    const webPushConfigured = Boolean(
      process.env.WEB_PUSH_VAPID_SUBJECT?.trim() &&
        process.env.WEB_PUSH_VAPID_PUBLIC_KEY?.trim() &&
        process.env.WEB_PUSH_VAPID_PRIVATE_KEY?.trim(),
    );
    const googleMapsConfigured = Boolean(
      process.env.GOOGLE_MAPS_SERVER_API_KEY?.trim(),
    );

    if (!googleMapsConfigured) {
      await reportOperationalIncident({
        level: "WARNING",
        category: "CONFIGURATION",
        code: "GOOGLE_MAPS_SERVER_KEY_MISSING",
        message:
          "Falta la clave server-side de Google Maps; el cálculo de domicilios puede fallar.",
        requestId,
        source: "api/observability/summary",
        fingerprintKey: "google-maps-server-key",
      });
    }

    const [
      openIncidents,
      recentResolvedIncidents,
      pendingOverdueJobs,
      failedJobs,
      sentJobs24h,
      oldestPendingJob,
      failedPushCampaigns24h,
      pendingContactWebhooks,
      trackingRow,
    ] = await Promise.all([
      prisma.operationalIncident.findMany({
        where: { resolvedAt: null },
        orderBy: [{ level: "asc" }, { lastSeenAt: "desc" }],
        take: 60,
      }),
      prisma.operationalIncident.findMany({
        where: { resolvedAt: { not: null } },
        orderBy: { lastSeenAt: "desc" },
        take: 20,
      }),
      prisma.notificationJob.count({
        where: {
          status: "PENDING",
          runAt: { lte: now },
        },
      }),
      prisma.notificationJob.count({
        where: {
          status: "FAILED",
          updatedAt: { gte: last24Hours },
        },
      }),
      prisma.notificationJob.count({
        where: {
          status: "SENT",
          sentAt: { gte: last24Hours },
        },
      }),
      prisma.notificationJob.findFirst({
        where: { status: "PENDING" },
        orderBy: { runAt: "asc" },
        select: {
          id: true,
          kind: true,
          runAt: true,
          attempts: true,
          lastError: true,
        },
      }),
      prisma.pushCampaign.count({
        where: {
          status: "FAILED",
          createdAt: { gte: last24Hours },
        },
      }),
      prisma.customer.count({
        where: { contactWebhookPending: true },
      }),
      prisma.appSetting.findUnique({
        where: { key: TRACKING_SETTINGS_KEY },
        select: { value: true, updatedAt: true },
      }),
    ]);

    const tracking = trackingRow
      ? normalizeTrackingSettings(trackingRow.value)
      : DEFAULT_TRACKING_SETTINGS;
    const configuredTracking = [
      ["Google Tag Manager", tracking.googleTagManagerId],
      ["Google Analytics 4", tracking.googleAnalyticsId],
      ["Google Ads", tracking.googleAdsId],
      ["Meta Pixel", tracking.metaPixelId],
      ["TikTok Pixel", tracking.tiktokPixelId],
      ["Microsoft Clarity", tracking.clarityId],
    ]
      .filter(([, value]) => Boolean(value))
      .map(([name]) => name);

    const openErrorCount = openIncidents.filter(
      (incident) => incident.level === "ERROR",
    ).length;
    const openWarningCount = openIncidents.filter(
      (incident) => incident.level === "WARNING",
    ).length;

    const jobsStatus: CheckStatus =
      failedJobs > 0
        ? "error"
        : pendingOverdueJobs > 0
          ? "warning"
          : "ok";

    const overallStatus =
      openErrorCount > 0 || failedJobs > 0
        ? "critical"
        : openWarningCount > 0 ||
            pendingOverdueJobs > 0 ||
            notifier.status === "warning" ||
            failedPushCampaigns24h > 0 ||
            !googleMapsConfigured
          ? "attention"
          : "healthy";

    return NextResponse.json({
      status: overallStatus,
      requestId,
      generatedAt: now.toISOString(),
      runtime: {
        uptimeSeconds: Math.round(process.uptime()),
        nodeVersion: process.version,
      },
      checks: {
        database: {
          status: "ok" as CheckStatus,
          latencyMs: databaseLatencyMs,
          detail: "PostgreSQL conectado.",
        },
        notifier,
        webPush: {
          status: webPushConfigured
            ? ("ok" as CheckStatus)
            : ("not_configured" as CheckStatus),
          detail: webPushConfigured
            ? "Web Push configurado."
            : "Web Push no está configurado.",
        },
        googleMaps: {
          status: googleMapsConfigured
            ? ("ok" as CheckStatus)
            : ("warning" as CheckStatus),
          detail: googleMapsConfigured
            ? "Clave server-side de Google Maps configurada."
            : "Falta la clave server-side de Google Maps.",
        },
        notificationJobs: {
          status: jobsStatus,
          detail:
            failedJobs > 0
              ? `${failedJobs} trabajo(s) fallido(s).`
              : pendingOverdueJobs > 0
                ? `${pendingOverdueJobs} trabajo(s) vencido(s) pendiente(s).`
                : "Trabajos programados sin alertas.",
        },
      },
      incidents: {
        open: openIncidents,
        recentResolved: recentResolvedIncidents,
        openErrorCount,
        openWarningCount,
      },
      jobs: {
        pendingOverdue: pendingOverdueJobs,
        failed: failedJobs,
        sentLast24Hours: sentJobs24h,
        oldestPending: oldestPendingJob,
      },
      integrations: {
        notifierConfigured: notifier.status === "ok",
        webPushConfigured,
        googleMapsConfigured,
        trackingEnabled: tracking.enabled,
        configuredTracking,
        trackingUpdatedAt: trackingRow?.updatedAt ?? null,
        failedPushCampaignsLast24Hours: failedPushCampaigns24h,
        pendingCustomerContactWebhooks: pendingContactWebhooks,
      },
    });
  } catch (error) {
    await reportOperationalIncident({
      level: "ERROR",
      category: "DATABASE",
      code: "OBSERVABILITY_SUMMARY_FAILED",
      message:
        error instanceof Error
          ? error.message
          : "No fue posible construir el resumen de salud.",
      requestId,
      source: "api/observability/summary",
      fingerprintKey: "summary",
    });

    return NextResponse.json(
      {
        status: "critical",
        requestId,
        generatedAt: new Date().toISOString(),
        error: "No fue posible consultar la salud del sistema.",
      },
      { status: 503 },
    );
  }
}
