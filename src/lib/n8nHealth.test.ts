import { afterEach, describe, expect, it, vi } from "vitest";
import { summarizeN8nConfiguration } from "./n8nHealth";

const secret = "x".repeat(32);
const url = "https://n8n.example.com/webhook/order";

afterEach(() => { vi.unstubAllEnvs(); });

describe("configuración local n8n en Salud del sistema", () => {
  it("no presenta como operativa una integración sin automatizaciones activas", () => {
    expect(summarizeN8nConfiguration([{ active: false }], undefined).status).toBe("not_configured");
  });
  it("advierte si falta el secreto con automatizaciones activas", () => {
    expect(summarizeN8nConfiguration([{ active: true, webhookUrl: url }], "short").status).toBe("warning");
  });
  it("valida origen autorizado sin exigir URL a automatizaciones inactivas", () => {
    vi.stubEnv("N8N_ALLOWED_ORIGIN", "https://n8n.example.com");
    const result = summarizeN8nConfiguration([{ active: true, webhookUrl: url }, { active: false }], secret);
    expect(result.status).toBe("ok");
    expect(result.latencyMs).toBeNull();
    expect(result.detail).toContain("No confirma conexión ni entrega");
    expect(summarizeN8nConfiguration([{ active: true, webhookUrl: "https://otro.example.com/webhook/order" }], secret).status).toBe("warning");
  });
  it("advierte sobre URL ausente o de pruebas", () => {
    vi.stubEnv("N8N_ALLOWED_ORIGIN", "https://n8n.example.com");
    expect(summarizeN8nConfiguration([{ active: true }], secret).status).toBe("warning");
    expect(summarizeN8nConfiguration([{ active: true, webhookUrl: "https://n8n.example.com/webhook-test/order" }], secret).status).toBe("warning");
  });
});
