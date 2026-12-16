import { accessEnvironment, crossOriginMutation } from "@/lib/accessEnvironment";
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { requireStaffSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { staffAuditActor, writeAuditLog } from "@/lib/auditLog";
import { DEFAULT_DISPLAY_SETTINGS, DISPLAY_SETTING_KEY, DISPLAY_ORIGINAL_SETTING_KEY, MAX_DISPLAY_BODY_BYTES, MAX_SLIDE_BYTES, MAX_ORIGINAL_BYTES, SLIDE_DATA_PREFIX, displayImageUrl, isDisplayImageHash, parseDisplaySettings, parseOriginalImage, type DisplaySettings, type OriginalImage } from "@/lib/kitchenDisplay";
import { inspectDisplayOriginal } from "@/lib/kitchenDisplayOriginals";
import type { Prisma } from "@prisma/client";
import { logError } from "@/lib/observability";
import { BodyTooLarge, readLimitedBytes } from "@/lib/readLimitedBody";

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
  return { seconds: settings.seconds, slides: settings.slides.map(({ id, active, original }) => original ? { id, active, sha256: original.sha256 } : { id, active }) };
}


const originalSelect = { id: true, filename: true, contentType: true, sizeBytes: true, width: true, height: true } as const;
function originalMetadata(row: { id: string; filename: string; contentType: string; sizeBytes: number; width: number; height: number }): OriginalImage {
  const { id, ...rest } = row;
  const original = parseOriginalImage({ sha256: id, ...rest });
  if (!original) throw new Error("INVALID_STORED_IMAGE");
  return original;
}
async function readSettings(db: Pick<Prisma.TransactionClient, "appSetting">): Promise<DisplaySettings> {
  const row = await db.appSetting.findUnique({ where: { key: DISPLAY_ORIGINAL_SETTING_KEY }, select: { value: true } })
    ?? await db.appSetting.findUnique({ where: { key: DISPLAY_SETTING_KEY }, select: { value: true } });
  if (!row) return DEFAULT_DISPLAY_SETTINGS;
  const settings = parseDisplaySettings(row.value);
  if (!settings) throw new Error("INVALID_STORED_SETTINGS");
  return settings;
}

// Se conservan originales no referenciados para recuperar borradores/reversiones.
// Cuota total acotada, incluida la historia, sin eliminar archivos automáticamente.
const ORIGINAL_LIBRARY_QUOTA = 2 * 1024 * 1024 * 1024 - 1;
class LibraryFull extends Error {}

export async function POST(request: NextRequest) {
  const { requestId, headers } = responseContext();
  if (request.headers.has("next-action")) return new NextResponse(null, { status: 404, headers });
  const host = request.headers.get("host");
  const environment = accessEnvironment(host);
  if (environment === "customer" || crossOriginMutation(environment, request.method, host, request.headers.get("origin"), request.headers.get("sec-fetch-site"))) {
    return NextResponse.json({ error: "Acceso no disponible en este entorno." }, { status: 403, headers });
  }
  try { await requireStaffSession(["ADMIN"]); }
  catch (error) { return denied(error, headers); }
  let bytes: Buffer;
  let original: OriginalImage;
  try {
    bytes = await readLimitedBytes(request, MAX_ORIGINAL_BYTES);
    original = await inspectDisplayOriginal(bytes, request.headers.get("content-type") ?? "", decodeURIComponent(request.headers.get("x-image-name") ?? "publicidad"));
  } catch (error) {
    if (error instanceof BodyTooLarge) return NextResponse.json({ error: "El archivo original supera 20 MiB." }, { status: 413, headers });
    return NextResponse.json({ error: "Usa una imagen JPG, PNG o WebP válida y estática, de hasta 20 MiB y 16,7 megapíxeles." }, { status: 400, headers });
  }
  try {
    const result = await prisma.$transaction(async tx => {
      // Serializa exclusivamente las altas de originales, sin bloquear pedidos ni otras tablas.
      await tx.$queryRawUnsafe("SELECT 1 AS locked FROM pg_advisory_xact_lock(2026121401)");
      const existing = await tx.kitchenDisplayImage.findUnique({ where: { id: original.sha256 }, select: originalSelect });
      if (existing) return originalMetadata(existing);
      const total = await tx.kitchenDisplayImage.aggregate({ _sum: { sizeBytes: true } });
      if ((total._sum.sizeBytes ?? 0) + original.sizeBytes > ORIGINAL_LIBRARY_QUOTA) throw new LibraryFull();
      const { sha256, ...metadata } = original;
      const row = await tx.kitchenDisplayImage.create({
        data: { id: sha256, ...metadata, data: new Uint8Array(bytes) },
        select: originalSelect,
      });
      return originalMetadata(row);
    }, { maxWait: 10000, timeout: 30000 });
    return NextResponse.json({ original: result, imageUrl: displayImageUrl(result.sha256) }, { status: 201, headers });
  } catch (error) {
    if (error instanceof LibraryFull) return NextResponse.json({ error: "La biblioteca de originales alcanzó su cuota de 2 GiB. Solicita una revisión del almacenamiento." }, { status: 409, headers });
    logError("KITCHEN_DISPLAY_ORIGINAL_UPLOAD_FAILED", "No fue posible almacenar la imagen original.", { source: "api/cocina/pantalla/configuracion", requestId });
    return NextResponse.json({ error: "No fue posible guardar el archivo original." }, { status: 500, headers });
  }
}


export async function GET(request: NextRequest) {
  const { requestId, headers } = responseContext();
  if (request.headers.has("next-action")) return new NextResponse(null, { status: 404, headers });
  const host = request.headers.get("host");
  const environment = accessEnvironment(host);
  if (environment === "customer" || crossOriginMutation(environment, request.method, host, request.headers.get("origin"), request.headers.get("sec-fetch-site"))) {
    return NextResponse.json({ error: "Acceso no disponible en este entorno." }, { status: 403, headers });
  }
  let session;
  try { session = await requireStaffSession(["ADMIN", "KITCHEN"]); }
  catch (error) { return denied(error, headers); }
  try {
    const imageId = request.nextUrl.searchParams.get("image");
    if (imageId !== null) {
      if (!isDisplayImageHash(imageId)) return NextResponse.json({ error: "Imagen no encontrada." }, { status: 404, headers });
      if (!session.roles.includes("ADMIN")) {
        const settings = await readSettings(prisma);
        if (!settings.slides.some(slide => slide.active && slide.original?.sha256 === imageId)) {
          return NextResponse.json({ error: "Imagen no encontrada." }, { status: 404, headers });
        }
      }
      const metadata = await prisma.kitchenDisplayImage.findUnique({ where: { id: imageId }, select: originalSelect });
      if (!metadata) return NextResponse.json({ error: "Imagen no encontrada." }, { status: 404, headers });
      const original = originalMetadata(metadata);
      const etag = '"' + imageId + '"';
      const imageHeaders = { ...headers, "Cache-Control": "private, no-cache", ETag: etag, "X-Content-Type-Options": "nosniff" };
      if (request.headers.get("if-none-match") === etag) return new NextResponse(null, { status: 304, headers: imageHeaders });
      const stored = await prisma.kitchenDisplayImage.findUnique({ where: { id: imageId }, select: { data: true } });
      if (!stored) return NextResponse.json({ error: "Imagen no encontrada." }, { status: 404, headers });
      const bytes = new Uint8Array(stored.data.byteLength);
      bytes.set(stored.data);
      return new NextResponse(new Blob([bytes.buffer], { type: original.contentType }), {
        headers: { ...imageHeaders, "Content-Type": original.contentType, "Content-Length": String(original.sizeBytes) },
      });
    }
    const settings = await readSettings(prisma);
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
  const host = request.headers.get("host");
  const environment = accessEnvironment(host);
  if (environment === "customer" || crossOriginMutation(environment, request.method, host, request.headers.get("origin"), request.headers.get("sec-fetch-site"))) {
    return NextResponse.json({ error: "Acceso no disponible en este entorno." }, { status: 403, headers });
  }
  let session;
  try { session = await requireStaffSession(["ADMIN"]); }
  catch (error) { return denied(error, headers); }

  let settings: DisplaySettings | null;
  try {
    const body = JSON.parse((await readLimitedBytes(request, MAX_DISPLAY_BODY_BYTES)).toString("utf8")) as { settings?: unknown } | null;
    settings = parseDisplaySettings(body?.settings);
    if (!settings) throw new Error("INVALID");
    for (const slide of settings.slides) {
      if (slide.original) continue;
      const buffer = Buffer.from(slide.imageUrl.slice(SLIDE_DATA_PREFIX.length), "base64");
      if (buffer.byteLength > MAX_SLIDE_BYTES) throw new BodyTooLarge();
      const image = sharp(buffer, { limitInputPixels: 1920 * 1080, failOn: "error" });
      const info = await image.metadata();
      if (info.format !== "webp" || info.width !== 1920 || info.height !== 1080 || (info.pages ?? 1) !== 1) throw new Error("INVALID");
      await image.raw().toBuffer();
    }
  } catch (error) {
    if (error instanceof BodyTooLarge) return NextResponse.json({ error: "La configuración supera el tamaño permitido. Las imágenes originales se cargan individualmente." }, { status: 413, headers });
    return NextResponse.json({ error: "Revisa las referencias de imágenes, las promociones anteriores y el tiempo de rotación." }, { status: 400, headers });
  }

  // Configuración y auditoría son atómicas; la auditoría no duplica archivos.
  try {
    const submitted = settings;
    const validSettings = await prisma.$transaction(async tx => {
      const previous = await readSettings(tx);
      const ids = [...new Set(submitted.slides.flatMap(slide => slide.original ? [slide.original.sha256] : []))];
      const originals = ids.length ? await tx.kitchenDisplayImage.findMany({ where: { id: { in: ids } }, select: originalSelect }) : [];
      const byId = new Map(originals.map(row => [row.id, originalMetadata(row)]));
      if (byId.size !== ids.length) throw new Error("MISSING_ORIGINAL");
      const validSettings: DisplaySettings = { ...submitted, slides: submitted.slides.map(slide => {
        if (!slide.original) return slide;
        const original = byId.get(slide.original.sha256);
        if (!original) throw new Error("MISSING_ORIGINAL");
        return { ...slide, imageUrl: displayImageUrl(original.sha256), original };
      }) };
      // Se mantiene intacta la clave anterior para rollback de código.
      await tx.appSetting.upsert({
        where: { key: DISPLAY_ORIGINAL_SETTING_KEY },
        update: { value: validSettings },
        create: { key: DISPLAY_ORIGINAL_SETTING_KEY, value: validSettings },
      });
      await writeAuditLog(tx, {
        actor: staffAuditActor(session),
        action: "KITCHEN_DISPLAY_SETTINGS_UPDATED",
        entityType: "APP_SETTING", entityId: DISPLAY_ORIGINAL_SETTING_KEY,
        summary: "Imágenes de pantalla cliente actualizadas.",
        before: summary(previous),
        after: summary(validSettings),
        source: "api/cocina/pantalla/configuracion",
      });
      return validSettings;
    });
    return NextResponse.json({ settings: validSettings }, { headers });
  } catch (error) {
    if (error instanceof Error && error.message === "MISSING_ORIGINAL") return NextResponse.json({ error: "Falta una imagen original. Vuelve a cargarla antes de guardar." }, { status: 400, headers });
    logError("KITCHEN_DISPLAY_SETTINGS_WRITE_FAILED", "No fue posible guardar la pantalla cliente.", { source: "api/cocina/pantalla/configuracion", requestId });
    return NextResponse.json({ error: "No fue posible guardar las imágenes." }, { status: 500, headers });
  }
}
