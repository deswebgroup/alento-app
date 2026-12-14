import { NextRequest } from "next/server";
import sharp from "sharp";
import { DISPLAY_ORIGINAL_SETTING_KEY, MAX_DISPLAY_BODY_BYTES, MAX_ORIGINAL_BYTES } from "@/lib/kitchenDisplay";
import { beforeEach, describe, expect, it, vi } from "vitest";
const { auth, findUnique, upsert, transaction, audit } = vi.hoisted(() => ({
  auth: vi.fn(), findUnique: vi.fn(), upsert: vi.fn(), transaction: vi.fn(), audit: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ requireStaffSession: auth }));
vi.mock("@/lib/prisma", () => ({ prisma: { appSetting: { findUnique }, $transaction: transaction } }));
vi.mock("@/lib/auditLog", () => ({ staffAuditActor: vi.fn(), writeAuditLog: audit }));
vi.mock("@/lib/observability", () => ({ logError: vi.fn() }));
import { GET, POST, PUT } from "./route";
const url = "http://localhost/api/cocina/pantalla/configuracion";
function put(settings: unknown) {
  return new NextRequest(url, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ settings }) });
}
const sample = { id: "one", active: true, imageUrl: "data:image/webp;base64,AAAA" };
describe("API configuración de pantalla cliente", () => {
  beforeEach(() => { vi.resetAllMocks(); });
  it("deniega consultas no autorizadas y escritura de Cocina sin acceder a DB", async () => {
    auth.mockRejectedValueOnce(new Error("UNAUTHORIZED")).mockRejectedValueOnce(new Error("FORBIDDEN"));
    expect((await GET(new NextRequest(url))).status).toBe(401);
    expect((await PUT(put({ seconds: 10, slides: [] }))).status).toBe(403);
    expect(findUnique).not.toHaveBeenCalled();
    expect(transaction).not.toHaveBeenCalled();
    expect(auth).toHaveBeenLastCalledWith(["ADMIN"]);
  });
  it("bloquea Next-Action y conserva cabeceras de seguridad sin sesión", async () => {
    const response = await PUT(new NextRequest(url, { method: "PUT", headers: { "next-action": "invalid" }, body: "{}" }));
    expect(response.status).toBe(404);
    expect(response.headers.get("x-request-id")).toBeTruthy();
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
    expect(auth).not.toHaveBeenCalled();
  });
  it("rechaza el tamaño total antes de escribir", async () => {
    auth.mockResolvedValue({ roles: ["ADMIN"] });
    const response = await PUT(new NextRequest(url, { method: "PUT", headers: { "content-length": String(MAX_DISPLAY_BODY_BYTES + 1) }, body: "{}" }));
    expect(response.status).toBe(413);
    expect(transaction).not.toHaveBeenCalled();
  });
  it("protege la carga individual y limita el cuerpo antes de guardar", async () => {
    auth.mockRejectedValueOnce(new Error("FORBIDDEN"));
    const upload = (headers: Record<string, string> = {}) => new NextRequest(url, { method: "POST", headers, body: "x" });
    expect((await POST(upload())).status).toBe(403);
    expect((await POST(upload({ "next-action": "invalid" }))).status).toBe(404);
    auth.mockResolvedValue({ roles: ["ADMIN"] });
    expect((await POST(upload({ "content-length": String(MAX_ORIGINAL_BYTES + 1) }))).status).toBe(413);
    expect((await POST(upload({ "content-type": "image/png" }))).status).toBe(400);
    expect(transaction).not.toHaveBeenCalled();
  });
  it("solo devuelve promociones activas a Cocina y al monitor", async () => {
    const settings = { seconds: 10, slides: [sample, { ...sample, id: "two", active: false }] };
    findUnique.mockResolvedValue({ value: settings });
    auth.mockResolvedValueOnce({ roles: ["KITCHEN"] }).mockResolvedValueOnce({ roles: ["ADMIN"] }).mockResolvedValueOnce({ roles: ["ADMIN"] });
    for (const request of [new NextRequest(url), new NextRequest(url + "?display=1")]) {
      const response = await GET(request);
      expect(await response.json()).toEqual({ settings: { seconds: 10, slides: [sample] } });
      expect(response.headers.get("cache-control")).toContain("no-store");
    }
    expect(await (await GET(new NextRequest(url))).json()).toEqual({ settings });
  });
  it("rechaza contenido WebP inválido sin escribir configuración", async () => {
    auth.mockResolvedValue({ roles: ["ADMIN"] });
    expect((await PUT(put({ seconds: 10, slides: [sample] }))).status).toBe(400);
    expect(transaction).not.toHaveBeenCalled();
  });
  it("guarda WebP real 16:9 en la clave independiente y audita sin duplicar imágenes", async () => {
    auth.mockResolvedValue({ roles: ["ADMIN"] });
    const image = await sharp({ create: { width: 1920, height: 1080, channels: 3, background: "#c93322" } }).webp().toBuffer();
    const settings = { seconds: 8, slides: [{ ...sample, imageUrl: "data:image/webp;base64," + image.toString("base64") }] };
    findUnique.mockResolvedValue(null);
    transaction.mockImplementation(async callback => callback({ appSetting: { findUnique, upsert } }));
    const response = await PUT(put(settings));
    expect(response.status).toBe(200);
    expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ where: { key: DISPLAY_ORIGINAL_SETTING_KEY }, update: { value: settings } }));
    expect(audit).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ after: { seconds: 8, slides: [{ id: "one", active: true }] } }));
    expect(await response.json()).toEqual({ settings });
  });
});
