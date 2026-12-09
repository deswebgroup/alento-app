import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({ findAccount: vi.fn(), findCustomer: vi.fn(), findOrders: vi.fn(), points: vi.fn(), setting: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    customerAccount: { findUnique: mocks.findAccount },
    customer: { findFirst: mocks.findCustomer, findUnique: mocks.findCustomer },
    order: { findMany: mocks.findOrders },
    clubPointTransaction: { aggregate: mocks.points },
    appSetting: { findUnique: mocks.setting },
  },
}));
import { GET } from "./route";

const key = "test-only-dashboard-key-000000000000000000";
function request(phone: string, received?: string) {
  return new NextRequest("https://alentopizza.com/api/integrations/chatwoot/customer?phone=" + encodeURIComponent(phone), {
    headers: received ? { "x-alento-chatwoot-key": received } : {},
  });
}
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
describe("consulta independiente de clientes Chatwoot", () => {
  it("rechaza sin configuración antes de consultar datos", async () => {
    vi.stubEnv("CHATWOOT_DASHBOARD_KEY", "");
    expect((await GET(request("3000000000", key))).status).toBe(503);
    expect(mocks.findAccount).not.toHaveBeenCalled();
  });
  it("rechaza clave ausente o incorrecta antes de acceder a clientes", async () => {
    vi.stubEnv("CHATWOOT_DASHBOARD_KEY", key);
    expect((await GET(request("3000000000"))).status).toBe(401);
    expect((await GET(request("3000000000", "incorrecta"))).status).toBe(401);
    expect(mocks.findAccount).not.toHaveBeenCalled();
    expect(mocks.findCustomer).not.toHaveBeenCalled();
  });
  it("valida teléfono y distingue cliente inexistente con clave correcta", async () => {
    vi.stubEnv("CHATWOOT_DASHBOARD_KEY", key);
    expect((await GET(request("", key))).status).toBe(400);
    mocks.findAccount.mockResolvedValue(null);
    mocks.findCustomer.mockResolvedValue(null);
    expect((await GET(request("3000000000", key))).status).toBe(404);
    expect(mocks.findAccount).toHaveBeenCalledWith(expect.objectContaining({ where: { phoneE164: "+573000000000" } }));
  });
  it("separa pedidos activos del historial, conserva el contrato y las notas", async () => {
    vi.stubEnv("CHATWOOT_DASHBOARD_KEY", key);
    const now = new Date("2026-12-08T18:00:00Z");
    mocks.findAccount.mockResolvedValue(null);
    mocks.findCustomer.mockResolvedValue({ id: 1, name: "Cliente de prueba", phone: "3000000000", countryCode: "+57", email: null, notes: "Nota general", createdAt: now, addresses: [{ id: 2, isDefault: true, address: "Dirección ficticia", notes: "Tocar timbre", latitude: null, longitude: null }] });
    const order = { id: 7, sequenceNumber: 7, source: "WEB", status: "PREPARED", fulfillmentType: "DELIVERY", subtotal: 20000, deliveryFee: 0, discount: 0, total: 20000, notes: "Nota pedido", deliveryZoneName: null, createdAt: now, updatedAt: now, scheduledFor: null, address: null, items: [{ productName: "Pizza", variantName: "Mediana", quantity: 1, unitPrice: 20000, lineTotal: 20000, configuration: null, notes: "Nota producto" }], payments: [], clubPoint: null };
    mocks.findOrders.mockReset().mockResolvedValueOnce([{ total: 20000, createdAt: now }]).mockResolvedValueOnce([order]).mockResolvedValueOnce([order]).mockResolvedValueOnce([{ ...order, id: 3, status: "COMPLETED" }]);
    mocks.points.mockResolvedValue({ _sum: { points: 5 } });
    mocks.setting.mockResolvedValue(null);
    const res = await GET(request("3000000000", key));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("no-store");
    const body = await res.json();
    expect(body.customer.notes).toBe("Nota general");
    expect(body.customer.defaultAddress.notes).toBe("Tocar timbre");
    expect(body.orders).toHaveLength(1);
    expect(body.activeOrders[0]).toMatchObject({ status: "PREPARED", statusLabel: "Horneando", notes: "Nota pedido", items: [{ notes: "Nota producto", unitPrice: 20000 }] });
    expect(body.historyOrders[0].status).toBe("COMPLETED");
    expect(body.deliveryContext.available).toBe(false);
    expect(body.club.pointsBalance).toBe(5);
    expect(mocks.findOrders.mock.calls[2][0].where.status.in).not.toContain("COMPLETED");
  });
});
