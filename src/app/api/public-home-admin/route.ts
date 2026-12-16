import { accessEnvironment, crossOriginMutation } from "@/lib/accessEnvironment";
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { requireStaffSession } from "@/lib/auth";
import { staffAuditActor, writeAuditLog } from "@/lib/auditLog";
import { logError } from "@/lib/observability";
import { BodyTooLarge, readLimitedBytes } from "@/lib/readLimitedBody";
import { preparePublicVisual } from "@/lib/publicVisualOriginals";
import { PUBLIC_HOME_V2_KEY, PUBLIC_VISUAL_MAX_BYTES, PUBLIC_VISUAL_SLOTS, applyPublicVisualChanges, parsePublicVisualChanges, publicVisualUrl, publicVisualValues, type PublicHomeSettings, type PublicVisualChanges } from "@/lib/publicHome";
import { readPublicHomeSettings, readPublicVisualMetadata, publicVisualIds, publicVisualMetadata, publicVisualMetadataSelect } from "@/lib/publicHomeStorage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const QUOTA = 2 * 1024 * 1024 * 1024 - 1;
class LibraryFull extends Error {}
class MissingImage extends Error {}

function context() {
  const requestId = randomUUID();
  const headers = { "X-Request-Id": requestId, "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet", "Cache-Control": "private, no-store" };
  const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers });
  return { requestId, headers, fail };
}
function authStatus(error: unknown) { return error instanceof Error && error.message === "FORBIDDEN" ? 403 : 401; }
function authMessage(status: number) { return status === 403 ? "Sin permisos." : "No autorizado."; }
function auditSummary(settings: PublicHomeSettings) {
  return { ...publicVisualValues(settings), menuActive: settings.menuHero.active };
}
function summarize(settings: PublicHomeSettings) {
  const value = auditSummary(settings);
  return { ...value, landingMobile: value.landingMobile.startsWith("data:") ? "[imagen histórica]" : value.landingMobile, landingDesktop: value.landingDesktop.startsWith("data:") ? "[imagen histórica]" : value.landingDesktop, menuHero: value.menuHero.startsWith("data:") ? "[imagen histórica]" : value.menuHero };
}
function actionBlocked(request: NextRequest, headers: Record<string, string>) {
  if (request.headers.has("next-action")) return new NextResponse(null, { status: 404, headers });
  const host = request.headers.get("host");
  const environment = accessEnvironment(host);
  if (environment === "customer" || crossOriginMutation(environment, request.method, host, request.headers.get("origin"), request.headers.get("sec-fetch-site"))) {
    return NextResponse.json({ error: "Acceso no disponible en este entorno." }, { status: 403, headers });
  }
  return null;
}

export async function GET(request: NextRequest) {
  const { requestId, headers, fail } = context();
  const blocked = actionBlocked(request, headers); if (blocked) return blocked;
  try { await requireStaffSession(["ADMIN"]); } catch (error) { const status = authStatus(error); return fail(status, authMessage(status)); }
  try {
    const id = request.nextUrl.searchParams.get("image");
    if (id !== null) {
      if (!/^[a-f0-9]{64}$/.test(id)) return fail(404, "Imagen no encontrada.");
      const variant = request.nextUrl.searchParams.get("variant");
      if (variant !== null && variant !== "small") return fail(400, "Variante no válida.");
      const row = variant === "small"
        ? await prisma.publicVisualImage.findUnique({ where: { id }, select: { small: true } })
        : await prisma.publicVisualImage.findUnique({ where: { id }, select: { data: true, contentType: true } });
      if (!row) return fail(404, "Imagen no encontrada.");
      const contentType = "small" in row ? "image/webp" : row.contentType;
      const data = "small" in row ? row.small : row.data;
      const bytes = new Uint8Array(data.byteLength); bytes.set(data);
      return new NextResponse(new Blob([bytes.buffer], { type: contentType }), { headers: { ...headers, "Content-Type": contentType, "Content-Length": String(bytes.byteLength), "X-Content-Type-Options": "nosniff" } });
    }
    const settings = await readPublicHomeSettings();
    return NextResponse.json({ settings, images: await readPublicVisualMetadata(settings) }, { headers });
  } catch {
    logError("PUBLIC_VISUAL_READ_FAILED", "No fue posible leer la personalización pública.", { source: "api/public-home-admin", requestId });
    return fail(500, "No fue posible consultar las imágenes.");
  }
}
export async function POST(request: NextRequest) {
  const { requestId, headers, fail } = context();
  const blocked = actionBlocked(request, headers); if (blocked) return blocked;
  try { await requireStaffSession(["ADMIN"]); } catch (error) { const status = authStatus(error); return fail(status, authMessage(status)); }
  let bytes: Buffer;
  let prepared: Awaited<ReturnType<typeof preparePublicVisual>>;
  try {
    bytes = await readLimitedBytes(request, PUBLIC_VISUAL_MAX_BYTES);
    prepared = await preparePublicVisual(bytes, request.headers.get("content-type") ?? "", decodeURIComponent(request.headers.get("x-image-name") ?? "imagen"));
  } catch (error) {
    return error instanceof BodyTooLarge ? fail(413, "El archivo original supera 20 MiB.") : fail(400, "Selecciona una imagen JPG, PNG o WebP estática, válida, de hasta 20 MiB y 16,7 megapíxeles.");
  }
  try {
    const { original, small, standard, high, storedBytes } = prepared;
    const result = await prisma.$transaction(async tx => {
      await tx.$queryRawUnsafe("SELECT 1 AS locked FROM pg_advisory_xact_lock(2026121501)");
      const existing = await tx.publicVisualImage.findUnique({ where: { id: original.sha256 }, select: publicVisualMetadataSelect });
      if (existing) return existing;
      const total = await tx.publicVisualImage.aggregate({ _sum: { storedBytes: true } });
      if ((total._sum.storedBytes ?? 0) + storedBytes > QUOTA) throw new LibraryFull();
      const { sha256, ...metadata } = original;
      return tx.publicVisualImage.create({ data: { id: sha256, ...metadata, data: new Uint8Array(bytes), small: new Uint8Array(small), standard: new Uint8Array(standard), high: new Uint8Array(high), storedBytes }, select: publicVisualMetadataSelect });
    }, { maxWait: 10000, timeout: 30000 });
    return NextResponse.json({ original: publicVisualMetadata(result), imageUrl: publicVisualUrl(result.id) }, { status: 201, headers });
  } catch (error) {
    if (error instanceof LibraryFull) return fail(409, "La biblioteca de imágenes públicas alcanzó su cuota de almacenamiento. Solicita una revisión.");
    logError("PUBLIC_VISUAL_UPLOAD_FAILED", "No fue posible guardar el original.", { source: "api/public-home-admin", requestId });
    return fail(500, "No fue posible guardar el archivo original.");
  }
}

export async function PUT(request: NextRequest) {
  const { requestId, headers, fail } = context();
  const blocked = actionBlocked(request, headers); if (blocked) return blocked;
  let session;
  try { session = await requireStaffSession(["ADMIN"]); } catch (error) { const status = authStatus(error); return fail(status, authMessage(status)); }
  let changes: PublicVisualChanges | null;
  try {
    const body = JSON.parse((await readLimitedBytes(request, 16 * 1024)).toString("utf8")) as { changes?: unknown };
    changes = parsePublicVisualChanges(body?.changes);
    if (!changes || !Object.keys(changes).length) return fail(400, "No hay cambios válidos. Actualiza la página si utilizas una versión anterior.");
  } catch (error) {
    return error instanceof BodyTooLarge ? fail(413, "La configuración es demasiado grande. Actualiza la página para usar la carga individual.") : fail(400, "La configuración no es válida.");
  }
  try {
    const submitted = changes;
    const settings = await prisma.$transaction(async tx => {
      // Serialize publication, merging only edited slots to preserve other administrators' changes.
      await tx.$queryRawUnsafe("SELECT 1 AS locked FROM pg_advisory_xact_lock(2026121502)");
      const previous = await readPublicHomeSettings(tx);
      const next = applyPublicVisualChanges(previous, submitted);
      const ids = publicVisualIds(next);
      if (ids.length) {
        const count = await tx.publicVisualImage.count({ where: { id: { in: ids } } });
        if (count !== ids.length) throw new MissingImage();
        await tx.publicVisualImage.updateMany({ where: { id: { in: ids }, publishedAt: null }, data: { publishedAt: new Date() } });
      }
      // Preserve legacy configuration for rollback; no image bytes in the audit.
      await tx.appSetting.upsert({ where: { key: PUBLIC_HOME_V2_KEY }, create: { key: PUBLIC_HOME_V2_KEY, value: next }, update: { value: next } });
      await writeAuditLog(tx, { actor: staffAuditActor(session), action: "PUBLIC_HOME_SETTINGS_UPDATED", entityType: "APP_SETTING", entityId: PUBLIC_HOME_V2_KEY, summary: "Personalización pública actualizada.", before: summarize(previous), after: summarize(next), metadata: { slots: PUBLIC_VISUAL_SLOTS.filter(slot => submitted[slot] !== undefined) }, source: "api/public-home-admin" });
      return next;
    }, { maxWait: 10000, timeout: 30000 });
    return NextResponse.json({ settings, images: await readPublicVisualMetadata(settings) }, { headers });
  } catch (error) {
    if (error instanceof MissingImage) return fail(400, "Falta una imagen original. Vuelve a cargarla antes de guardar.");
    logError("PUBLIC_VISUAL_SAVE_FAILED", "No fue posible publicar la personalización.", { source: "api/public-home-admin", requestId });
    return fail(500, "No fue posible guardar la personalización.");
  }
}
