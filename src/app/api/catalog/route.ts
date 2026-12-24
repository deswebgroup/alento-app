import { NextResponse } from "next/server";
import { getPublicCatalog } from "@/lib/publicCatalog.server";

export async function GET() {
  try {
    const response = NextResponse.json(await getPublicCatalog());
    response.headers.set(
      "Cache-Control",
      "public, max-age=30, s-maxage=120, stale-while-revalidate=300",
    );
    return response;
  } catch (error) {
    console.error("Catalog API error", error);
    return NextResponse.json({ error: "No fue posible cargar el catálogo." }, { status: 500 });
  }
}
