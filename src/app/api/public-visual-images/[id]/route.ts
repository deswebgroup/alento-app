import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logError } from "@/lib/observability";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const requested = request.nextUrl.searchParams.get("variant");
  const variant = requested === "small" || requested === "high" ? requested : "standard";
  const missing = () => NextResponse.json({ error: "Imagen no encontrada." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!/^[a-f0-9]{64}$/.test(id) || (requested !== null && requested !== "small" && requested !== "high" && requested !== "standard")) return missing();
  try {
    const where = { id, publishedAt: { not: null } };
    const etag = '"' + id + "-" + variant + '-v1"';
    const headers = { "Cache-Control": "public, max-age=86400, immutable", ETag: etag, "Content-Type": "image/webp", "X-Content-Type-Options": "nosniff" };
    if (request.headers.get("if-none-match") === etag) {
      if (!await prisma.publicVisualImage.findFirst({ where, select: { id: true } })) return missing();
      return new NextResponse(null, { status: 304, headers });
    }
    // Read exactly one derivative. Originals and unpublished drafts are never public.
    const row = variant === "small" ? await prisma.publicVisualImage.findFirst({ where, select: { small: true } })
      : variant === "high" ? await prisma.publicVisualImage.findFirst({ where, select: { high: true } })
      : await prisma.publicVisualImage.findFirst({ where, select: { standard: true } });
    if (!row) return missing();
    const data = "small" in row ? row.small : "high" in row ? row.high : row.standard;
    const bytes = new Uint8Array(data.byteLength); bytes.set(data);
    return new NextResponse(new Blob([bytes.buffer], { type: "image/webp" }), { headers: { ...headers, "Content-Length": String(bytes.byteLength) } });
  } catch {
    logError("PUBLIC_VISUAL_ASSET_FAILED", "No fue posible servir una imagen pública.", { source: "api/public-visual-images" });
    return NextResponse.json({ error: "No fue posible consultar la imagen." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
