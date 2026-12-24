import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffSession } from "@/lib/auth";
import { accessEnvironment } from "@/lib/accessEnvironment";
import { readNativeGpsCredential, nativeGpsSecret, issueNativeGpsCredential } from "@/lib/driverNativeCredential";

function finite(value: unknown) {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");
    const native = authorization !== null;
    const session = native
      ? (accessEnvironment(request.headers.get("host")) === "pro" && authorization.startsWith("Bearer ")
        ? readNativeGpsCredential(authorization.slice(7), nativeGpsSecret()) : null)
      : await requireStaffSession(["DRIVER", "DISPATCH"]);
    if (!session) return NextResponse.json({ error: "Sesión no vigente." }, { status: 401 });
    const userId = session.userId;
    const source = native ? "ANDROID" : "WEB";

    const body = await request.json().catch(() => ({}));
    const latitude = finite(body?.latitude);
    const longitude = finite(body?.longitude);
    const accuracy = finite(body?.accuracy);

    if (
      latitude == null ||
      longitude == null ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return NextResponse.json(
        { error: "La ubicación no es válida." },
        { status: 400 },
      );
    }

    const driver = await prisma.user.findFirst({
      where: {
        id: userId,
        active: true,
        roles: { hasSome: ["DRIVER", "DISPATCH"] },
      },
      select: { id: true, driverAvailable: true },
    });

    if (!driver) {
      return NextResponse.json(
        { error: "Repartidor no disponible." },
        { status: 404 },
      );
    }

    if (!driver.driverAvailable) {
      return NextResponse.json(
        { error: "El repartidor está inactivo." },
        { status: 409 },
      );
    }

    const updatedAt = new Date();
    const written = await prisma.user.updateMany({
      where: { id: driver.id, active: true, driverAvailable: true, sessionVersion: session.sessionVersion, roles: { hasSome: ["DRIVER", "DISPATCH"] } },
      data: {
        driverLatitude: latitude,
        driverLongitude: longitude,
        driverLocationAccuracy:
          accuracy != null && accuracy >= 0 ? accuracy : null,
        driverLocationUpdatedAt: updatedAt,
        driverLocationSource: source,
      },
    });

    if (written.count !== 1) return NextResponse.json({ error: "Sesión o disponibilidad no vigente." }, { status: 409 });

    const renewedToken = native && "exp" in session && typeof session.exp === "number" && session.exp - Date.now() < 60 * 60 * 1000
      ? issueNativeGpsCredential(session.userId, session.sessionVersion, nativeGpsSecret())
      : undefined;
    return NextResponse.json({
      renewedToken,
      location: {
        latitude,
        longitude,
        accuracy:
          accuracy != null && accuracy >= 0 ? accuracy : null,
        updatedAt: updatedAt.toISOString(),
        source,
      },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const forbidden = error instanceof Error && error.message === "FORBIDDEN";
    return NextResponse.json(
      { error: forbidden ? "Sin permisos." : "No autorizado." },
      { status: forbidden ? 403 : 401 },
    );
  }
}
