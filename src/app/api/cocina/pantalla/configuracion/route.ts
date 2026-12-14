import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { requireStaffSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { staffAuditActor, writeAuditLog } from "@/lib/auditLog";
import { DEFAULT_DISPLAY_SETTINGS, DISPLAY_SETTING_KEY, MAX_DISPLAY_SLIDES, MAX_SLIDE_LENGTH, parseDisplaySettings, type DisplaySettings } from "@/lib/kitchenDisplay";
import { logError } from "@/lib/observability";

const headers = { "Cache-Control": "private, no-store" };
const maxBody = MAX_DISPLAY_SLIDES * MAX_SLIDE_LENGTH + 8192;
function denied(error: unknown) {
  const forbidden = error instanceof Error && error.message === "FORBIDDEN";
  return NextResponse.json({ error: forbidden ? "Sin permisos." : "No autorizado." }, { status: forbidden ? 403 : 401, headers });
}
function summary(settings: DisplaySettings) {
  return { seconds: settings.seconds, slides: settings.slides.map(({ id, active }) => ({ id, active })) };
}

export async function GET(request: NextRequest) {
  let session;
  try { session = await requireStaffSession(["ADMIN", "KITCHEN"]); }
  catch (error) { return denied(error); }
  try {
    const row = await prisma.appSetting.findUnique({ where: { key: DISPLAY_SETTING_KEY }, select: { value: true } });
    const settings = parseDisplaySettings(row?.value) ?? DEFAULT_DISPLAY_SETTINGS;
    const displayOnly = !session.roles.includes("ADMIN") || request.nextUrl.searchParams.get("display") === "1";
    return NextResponse.json({ settings: displayOnly ? { ...settings, slides: settings.slides.filter(slide => slide.active) } : settings }, { headers });
  } catch {
    logError("KITCHEN_DISPLAY_SETTINGS_READ_FAILED", "No fue posible consultar las imágenes de pantalla cliente.", { source: "api/cocina/pantalla/configuracion" });
    return NextResponse.json({ error: "No fue posible consultar las imágenes." }, { status: 500, headers });
  }
}

export async function PUT(request: NextRequest) {
  let session;
  try { session = await requireStaffSession(["ADMIN"]); }
  catch (error) { return denied(error); }
  if (Number(request.headers.get("content-length") || 0) > maxBody) {
    return NextResponse.json({ error: "Las imágenes superan el tamaño permitido." }, { status: 413, headers });
  }
  let settings: DisplaySettings | null;
  try {
    const raw = await request.text();
    if (raw.length > maxBody) return NextResponse.json({ error: "Las imágenes superan el tamaño permitido." }, { status: 413, headers });
    settings = parseDisplaySettings(JSON.parse(raw)?.settings);
    if (!settings) throw new Error("INVALID");
    for (const slide of settings.slides) {
      const buffer = Buffer.from(slide.imageUrl.slice("data:image/webp;base64,".length), "base64");
      const image = sharp(buffer, { limitInputPixels: 1920 * 1080, failOn: "error" });
      const info = await image.metadata();
      if (info.format !== "webp" || info.width !== 1920 || info.height !== 1080 || (info.pages ?? 1) !== 1) throw new Error("INVALID");
      await image.raw().toBuffer();
    }
  } catch {
    return NextResponse.json({ error: "Revisa las imágenes WebP de 1920 × 1080 y el tiempo de rotación." }, { status: 400, headers });
  }
  // La auditoría registra orden y activación, no duplica los archivos.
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
    logError("KITCHEN_DISPLAY_SETTINGS_WRITE_FAILED", "No fue posible guardar la pantalla cliente.", { source: "api/cocina/pantalla/configuracion" });
    return NextResponse.json({ error: "No fue posible guardar las imágenes." }, { status: 500, headers });
  }
}
