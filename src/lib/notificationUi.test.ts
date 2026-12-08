import { describe, expect, it } from "vitest";
import { automationCounts, automationEnabledPercent, automationResult, canActivateAutomation, canTestAutomation, hasAutomationChanges, webhookPath, type AutomationConfig } from "./notificationUi";

const saved: AutomationConfig = {
  id: "order_created", title: "Pedido recibido", audience: "CUSTOMER", active: false,
  headerImageUrl: "/api/notification-images/cuid123", webhookUrl: "https://example.com/webhook/order",
  suggestedWebhook: "https://example.com/webhook/order",
};
describe("presentación y controles de automatizaciones", () => {
  it("calcula indicadores a partir de estados guardados", () => {
    expect(automationCounts([saved, {...saved, active: true}])).toEqual({total: 2, active: 1, inactive: 1});
    expect(automationCounts([])).toEqual({total: 0, active: 0, inactive: 0});
  });
  it("calcula el porcentaje habilitado con datos reales y sin dividir por cero", () => {
    expect(automationEnabledPercent({total: 7, active: 7, inactive: 0})).toBe(100);
    expect(automationEnabledPercent({total: 7, active: 6, inactive: 1})).toBe(86);
    expect(automationEnabledPercent({total: 7, active: 0, inactive: 7})).toBe(0);
    expect(automationEnabledPercent(automationCounts([]))).toBeNull();
  });
  it("no permite activar sin webhook guardado o imagen requerida", () => {
    expect(canActivateAutomation({...saved, webhookUrl: ""})).toBe(false);
    expect(canActivateAutomation({...saved, headerImageUrl: ""})).toBe(false);
    expect(canActivateAutomation({...saved, headerImageUrl: "", requiresImage: false})).toBe(true);
  });
  it("detecta borradores y no confunde un webhook sugerido con uno guardado", () => {
    expect(hasAutomationChanges(saved, saved.webhookUrl!, false)).toBe(false);
    expect(hasAutomationChanges(saved, saved.webhookUrl!, true)).toBe(true);
    expect(hasAutomationChanges({...saved, webhookUrl: ""}, saved.suggestedWebhook, false)).toBe(true);
  });
  it("permite pruebas inactivas, con destino guardado y autorización explícita", () => {
    expect(canTestAutomation(saved, saved.webhookUrl!, "+573001234567", true)).toBe(true);
    expect(canTestAutomation(saved, saved.webhookUrl!, "+573001234567", false)).toBe(false);
    expect(canTestAutomation(saved, "https://example.com/webhook/other", "+573001234567", true)).toBe(false);
    expect(canTestAutomation(saved, saved.webhookUrl!, " ", true)).toBe(false);
  });
  it("distingue confirmación del webhook de entrega y resultados inciertos", () => {
    expect(automationResult(null).tone).toBe("neutral");
    expect(automationResult({state:"ACCEPTED",finishedAt:"",test:true}).label).toBe("Webhook confirmado");
    expect(automationResult({state:"UNKNOWN",finishedAt:"",test:true}).tone).toBe("warning");
  });
  it("no falla al mostrar una URL inválida histórica", () => {
    expect(webhookPath("invalid")).toBe("Webhook por revisar");
    expect(webhookPath(saved.webhookUrl)).toBe("/webhook/order");
  });
});
