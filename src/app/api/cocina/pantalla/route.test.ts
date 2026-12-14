import { beforeEach, describe, expect, it, vi } from "vitest";
const { auth, findMany, lead } = vi.hoisted(() => ({ auth: vi.fn(), findMany: vi.fn(), lead: vi.fn() }));
vi.mock("@/lib/auth", () => ({ requireStaffSession: auth }));
vi.mock("@/lib/prisma", () => ({ prisma: { order: { findMany } } }));
vi.mock("@/lib/kitchenLeadSettings", () => ({ readKitchenLeadMinutes: lead }));
vi.mock("@/lib/observability", () => ({ logError: vi.fn() }));
import { GET } from "./route";
describe("API pantalla cliente", () => {
  beforeEach(() => { vi.resetAllMocks(); });
  it("deniega sin sesión o rol sin consultar pedidos", async () => {
    auth.mockRejectedValueOnce(new Error("UNAUTHORIZED")).mockRejectedValueOnce(new Error("FORBIDDEN"));
    expect((await GET()).status).toBe(401);
    expect((await GET()).status).toBe(403);
    expect(findMany).not.toHaveBeenCalled();
  });
  it("consulta solo modalidades y etapas permitidas y no devuelve datos personales", async () => {
    auth.mockResolvedValue({ roles: ["KITCHEN"] });
    lead.mockResolvedValue(30);
    findMany.mockResolvedValue([{ id: 1, sequenceNumber: 123, source: "WEB", status: "READY", fulfillmentType: "PICKUP", scheduledFor: null, items: [], customer: { name: "Privado" }, total: 40000 }]);
    const response = await GET();
    expect(auth).toHaveBeenCalledWith(["ADMIN", "KITCHEN"]);
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ fulfillmentType: { in: ["STORE", "PICKUP"] }, status: { in: ["CONFIRMED", "PREPARING", "PREPARED", "READY"] } }) }));
    expect(await response.json()).toEqual({ orders: [{ code: "WEB-0123", fulfillmentType: "PICKUP", stage: "READY" }] });
    expect(response.headers.get("cache-control")).toContain("no-store");
  });
  it("devuelve error y no una lista vacía si falla la consulta", async () => {
    auth.mockResolvedValue({ roles: ["KITCHEN"] });
    lead.mockResolvedValue(30);
    findMany.mockRejectedValue(new Error("DB"));
    expect((await GET()).status).toBe(500);
  });
});
