import { NextRequest, NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/auth";
import { accessEnvironment } from "@/lib/accessEnvironment";
import { issueNativeGpsCredential, nativeGpsSecret } from "@/lib/driverNativeCredential";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  if (accessEnvironment(request.headers.get("host")) !== "pro" || request.headers.get("origin") !== "https://pro.alentopizza.com") return NextResponse.json({ error: "Origen no autorizado." }, { status: 403 });
  try {
    const session = await requireStaffSession(["DRIVER", "DISPATCH"]);
    const driver = await prisma.user.findFirst({ where: { id: session.userId, sessionVersion: session.sessionVersion, active: true, driverAvailable: true, roles: { hasSome: ["DRIVER", "DISPATCH"] } }, select: { id: true } });
    if (!driver) return NextResponse.json({ error: "Activa tu disponibilidad." }, { status: 409 });
    return NextResponse.json({ token: issueNativeGpsCredential(session.userId, session.sessionVersion, nativeGpsSecret()) }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Sesión no vigente." }, { status: 401 }); }
}
