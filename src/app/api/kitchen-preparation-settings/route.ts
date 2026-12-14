import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffSession } from "@/lib/auth";

import { KITCHEN_LEAD_KEY as KEY, KITCHEN_LEAD_OPTIONS as ALLOWED, readKitchenLeadMinutes } from "@/lib/kitchenLeadSettings";

export async function GET() {
  const leadMinutes = await readKitchenLeadMinutes();
  return NextResponse.json({ leadMinutes, allowed: ALLOWED });
}

export async function PUT(request: NextRequest) {
  let session;
  try {
    session = await requireStaffSession(["ADMIN", "KITCHEN"]);
  } catch (error) {
    const forbidden = error instanceof Error && error.message === "FORBIDDEN";
    return NextResponse.json({ error: forbidden ? "Sin permisos." : "No autorizado." }, { status: forbidden ? 403 : 401 });
  }

  const body = await request.json().catch(() => ({}));
  const leadMinutes = Number(body?.leadMinutes);
  if (!ALLOWED.includes(leadMinutes)) {
    return NextResponse.json({ error: "Selecciona un tiempo de preparación válido." }, { status: 400 });
  }

  await prisma.appSetting.upsert({
    where: { key: KEY },
    create: { key: KEY, value: { leadMinutes } },
    update: { value: { leadMinutes } },
  });
  return NextResponse.json({ leadMinutes });
}
