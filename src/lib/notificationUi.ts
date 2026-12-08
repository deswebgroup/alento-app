export type AutomationConfig = {
  id: string;
  title: string;
  audience: "CUSTOMER" | "DRIVER";
  active: boolean;
  requiresImage?: boolean;
  headerImageUrl: string;
  webhookUrl?: string;
  suggestedWebhook: string;
  lastResult?: { state: string; finishedAt: string; test: boolean; reason?: string } | null;
};

export function automationCounts(templates: AutomationConfig[]) {
  const active = templates.filter(t => t.active).length;
  return { total: templates.length, active, inactive: templates.length - active };
}

export function automationEnabledPercent(counts: ReturnType<typeof automationCounts>): number | null {
  return counts.total > 0 ? Math.round((counts.active / counts.total) * 100) : null;
}

export function canActivateAutomation(t: AutomationConfig) {
  return Boolean(t.webhookUrl?.trim() && (t.requiresImage === false || t.headerImageUrl));
}

export function hasAutomationChanges(t: AutomationConfig, webhook: string, active: boolean) {
  return webhook.trim() !== (t.webhookUrl || "").trim() || active !== t.active;
}

export function automationResult(result: AutomationConfig["lastResult"]) {
  if (!result) return { tone: "neutral", label: "Sin intentos registrados" } as const;
  if (result.state === "ACCEPTED") return { tone: "success", label: "Webhook confirmado" } as const;
  if (result.state === "UNKNOWN" || result.state === "PENDING") return { tone: "warning", label: "Envío sin confirmar" } as const;
  return { tone: "warning", label: "Revisar último intento" } as const;
}

export function canTestAutomation(t: AutomationConfig, webhook: string, phone: string, confirmed: boolean) {
  return canActivateAutomation(t) && webhook.trim() === (t.webhookUrl || "").trim() && Boolean(phone.trim()) && confirmed;
}

export function webhookPath(url?: string) {
  if (!url) return "Webhook por configurar";
  try { return new URL(url).pathname; }
  catch { return "Webhook por revisar"; }
}
