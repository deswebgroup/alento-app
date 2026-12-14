import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { requireStaffSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { staffAuditActor, writeAuditLog } from "@/lib/auditLog";
import { DEFAULT_DISPLAY_SETTINGS, DISPLAY_SETTING_KEY, MAX_DISPLAY_BODY_BYTES, MAX_SLIDE_BYTES, SLIDE_DATA_PREFIX, parseDisplaySettings, type DisplaySettings } from "@/lib/kitchenDisplay";
import { logError } from "@/lib/observability";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Esta ruta no atraviesa middleware: evita la carrera de clonación de body de Next.js.
// La seguridad se aplica aquí, antes de leer el cuerpo o consultar datos.
function responseContext() {
  const requestId = randomUUID();
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
    "X-Request-Id": requestId,
  };
  return { requestId, headers };
}
function denied(error: unknown, headers: Record<string, string>) {
  const forbidden = error instanceof Error && error.message === "FORBIDDEN";
  return NextResponse.json({ error: forbidden ? "Sin permisos." : "No autorizado." }, { status: forbidden ? 403 : 401, headers });
}
function summary(settings: DisplaySettings) {
  return { seconds: settings.seconds, slides: settings.slides.map(({ id, active }) => ({ id, active })) };
}

class BodyTooLarge extends Error {}
async function readLimitedJson(request: NextRequest): Promise<unknown> {
  if (Number(request.headers.get("content-length") || 0) > MAX_DISPLAY_BODY_BYTES) throw new BodyTooLarge();
  if (!request.body) throw new Error("INVALID");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_DISPLAY_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        throw new BodyTooLarge();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return JSON.parse(Buffer.concat(chunks, bytes).toString("utf8"));
}

export async function GET(request: NextRequest) {
  const { requestId, headers } = responseContext();
  if (request.headers.has("next-action")) return new NextResponse(null, { status: 404, headers });
  let session;
  try { session = await requireStaffSession(["ADMIN", "KITCHEN"]); }
  catch (error) { return denied(error, headers); }
  try {
    const row = await prisma.appSetting.findUnique({ where: { key: DISPLAY_SETTING_KEY }, select: { value: true } });
    const settings = parseDisplaySettings(row?.value) ?? DEFAULT_DISPLAY_SETTINGS;
    const displayOnly = !session.roles.includes("ADMIN") || request.nextUrl.searchParams.get("display") === "1";
    return NextResponse.json({ settings: displayOnly ? { ...settings, slides: settings.slides.filter(slide => slide.active) } : settings }, { headers });
  } catch {
    logError("KITCHEN_DISPLAY_SETTINGS_READ_FAILED", "No fue posible consultar las imágenes de pantalla cliente.", { source: "api/cocina/pantalla/configuracion", requestId });
    return NextResponse.json({ error: "No fue posible consultar las imágenes." }, { status: 500, headers });
  }
}

export async function PUT(request: NextRequest) {
  const { requestId, headers } = responseContext();
  if (request.headers.has("next-action")) return new NextResponse(null, { status: 404, headers });
  let session;
  try { session = await requireStaffSession(["ADMIN"]); }
  catch (error) { return denied(error, headers); }

  let settings: DisplaySettings | null;
  try {
    const body = await readLimitedJson(request) as { settings?: unknown } | null;
    settings = parseDisplaySettings(body?.settings);
    if (!settings) throw new Error("INVALID");
    for (const slide of settings.slides) {
      const buffer = Buffer.from(slide.imageUrl.slice(SLIDE_DATA_PREFIX.length), "base64");
      if (buffer.byteLength > MAX_SLIDE_BYTES) throw new BodyTooLarge();
      const image = sharp(buffer, { limitInputPixels: 1920 * 1080, failOn: "error" });
      const info = await image.metadata();
      if (info.format !== "webp" || info.width !== 1920 || info.height !== 1080 || (info.pages ?? 1) !== 1) throw new Error("INVALID");
      await image.raw().toBuffer();
    }
  } catch (error) {
    if (error instanceof BodyTooLarge) return NextResponse.json({ error: "Las imágenes superan el tamaño permitido: 1 MiB por imagen WebP." }, { status: 413, headers });
    return NextResponse.json({ error: "Revisa las imágenes WebP de 1920 × 1080 (máximo 1 MiB cada una) y el tiempo de rotación." }, { status: 400, headers });
  }

  // Configuración y auditoría son atómicas; la auditoría no duplica archivos.
  try {
    const validSettings = settings;
    await prisma.$transaction(async tx => {
      const previous = await tx.appSetting.findUnique({ where: { key: DISPLAY_SETTING_KEY } });
      await tx.appSetting.upsert({
        where: { key: DISPLAY_SETTING_KEY },
        update: { value: validSettings },
        create: { key: DISPLAY_SETTING_KEY, value: validSettings },
      });
      await writeAuditLog(tx, {
        actor: staffAuditActor(session),
        action: "KITCHEN_DISPLAY_SETTINGS_UPDATED",
        entityType: "APP_SETTING", entityId: DISPLAY_SETTING_KEY,
        summary: "Imágenes de pantalla cliente actualizadas.",
        before: summary(parseDisplaySettings(previous?.value) ?? DEFAULT_DISPLAY_SETTINGS),
        after: summary(validSettings),
        source: "api/cocina/pantalla/configuracion",
      });
    });
    return NextResponse.json({ settings: validSettings }, { headers });
  } catch {
    logError("KITCHEN_DISPLAY_SETTINGS_WRITE_FAILED", "No fue posible guardar la pantalla cliente.", { source: "api/cocina/pantalla/configuracion", requestId });
    return NextResponse.json({ error: "No fue posible guardar las imágenes." }, { status: 500, headers });
  }
}
