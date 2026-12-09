import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({ findAccount: vi.fn(), findCustomer: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    customerAccount: { findUnique: mocks.findAccount },
    customer: { findFirst: mocks.findCustomer, findUnique: mocks.findCustomer },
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
});
