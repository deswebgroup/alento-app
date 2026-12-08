import { validateWebhook } from "@/lib/n8nOrderNotification";
import type { NotificationTemplateConfig } from "@/lib/notificationTemplates";

type Config = Pick<NotificationTemplateConfig, "active" | "webhookUrl">;
type Status = "ok" | "warning" | "not_configured";

// Comprobación local, no prueba de conectividad ni entrega.
export function summarizeN8nConfiguration(templates: Config[], secret: string | undefined): {
  status: Status;
  latencyMs: null;
  detail: string;
} {
  const active = templates.filter((template) => template.active);
  const result = (status: Status, detail: string) => ({ status, detail, latencyMs: null });
  if (active.length === 0) {
    return result("not_configured", "No hay automatizaciones WhatsApp activas.");
  }
  if ((secret?.trim().length ?? 0) < 32) {
    return result("warning", "Falta un secreto n8n válido para las automatizaciones activas.");
  }
  for (const template of active) {
    try {
      validateWebhook(template.webhookUrl ?? "");
    } catch {
      return result("warning", "Hay automatizaciones activas con una URL n8n no válida.");
    }
  }
  return result("ok", `${active.length} de ${templates.length} automatizaciones activas con configuración válida. No confirma conexión ni entrega.`);
}
