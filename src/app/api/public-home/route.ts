import { NextResponse } from "next/server";
import { readPublicHomeSettings } from "@/lib/publicHomeStorage";

export async function GET() {
  const response = NextResponse.json({ settings: await readPublicHomeSettings() });

  response.headers.set(
    "Cache-Control",
    "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
  );

  return response;
}
