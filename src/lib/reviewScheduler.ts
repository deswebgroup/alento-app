import { getNotificationTemplates } from "@/lib/notificationTemplates";
import { processDueReviewJobs } from "@/lib/reviewJobs";
import { logInfo, reportOperationalIncident } from "@/lib/observability";

export const REVIEW_POLL_INTERVAL_MS = 60_000;
type SchedulerState = { timer: ReturnType<typeof setInterval>; running: boolean };
const runtime = globalThis as typeof globalThis & { alentoReviewScheduler?: SchedulerState };

export async function runReviewSchedulerTick() {
  // No consumir trabajos anteriores al corte mientras el destino no esté configurado.
  if ((process.env.N8N_WEBHOOK_SECRET?.trim().length ?? 0) < 32) return;
  const review = (await getNotificationTemplates()).find(t => t.id === "google_review");
  if (!review?.webhookUrl) return;
  await processDueReviewJobs();
}

// Solo un bucle por proceso. PostgreSQL arbitra el trabajo entre réplicas.
export function startReviewScheduler() {
  if (process.env.NODE_ENV !== "production" ||
      process.env.NEXT_PHASE === "phase-production-build" ||
      runtime.alentoReviewScheduler) return;
  const state: SchedulerState = {
    running: false,
    timer: setInterval(() => void tick(), REVIEW_POLL_INTERVAL_MS),
  };
  runtime.alentoReviewScheduler = state;
  state.timer.unref();
  async function tick() {
    if (state.running) return;
    state.running = true;
    try {
      await runReviewSchedulerTick();
    } catch {
      await reportOperationalIncident({
        level: "WARNING", category: "JOBS", code: "REVIEW_SCHEDULER_FAILED",
        message: "No fue posible revisar las reseñas pendientes; se comprobará de nuevo en el próximo ciclo.",
        source: "lib/reviewScheduler",
      }).catch(() => undefined);
    } finally {
      state.running = false;
    }
  }
  logInfo("REVIEW_SCHEDULER_READY", "Programador interno de reseñas iniciado.", {source:"lib/reviewScheduler"});
  // El primer ciclo ocurre al minuto de arrancar; evita trabajar durante inicialización.
}
