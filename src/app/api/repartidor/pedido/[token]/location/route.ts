import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { readDriverOrderToken } from "@/lib/driverTracking";
import { getStaffSession } from "@/lib/auth";

function finite(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const parsed = readDriverOrderToken(token);

  if (!parsed) {
    return NextResponse.json(
      { error: "Enlace de reparto inválido." },
      { status: 401 },
    );
  }

  const session = await getStaffSession();
  if (!session || session.userId !== parsed.driverId || !session.roles.some(role => role === "DRIVER" || role === "DISPATCH")) {
    return NextResponse.json({ error: "Sesión de reparto no vigente." }, { status: 401 });
  }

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
      { error: "La ubicación del repartidor no es válida." },
      { status: 400 },
    );
  }

  const order = await prisma.order.findFirst({
    where: {
      id: parsed.orderId,
      driverId: parsed.driverId,
      fulfillmentType: "DELIVERY",
      status: {
        in: ["READY", "OUT_FOR_DELIVERY", "ARRIVED"],
      },
    },
    select: { id: true },
  });

  if (!order) {
    return NextResponse.json(
      { error: "La orden ya no permite compartir ubicación." },
      { status: 409 },
    );
  }

  const updatedAt = new Date();

  const normalizedAccuracy =
    accuracy != null && accuracy >= 0 ? accuracy : null;

  const written = await prisma.$transaction(async tx => {
    const driver = await tx.user.updateMany({
      where: { id: parsed.driverId, active: true, driverAvailable: true, sessionVersion: session.sessionVersion, roles: { hasSome: ["DRIVER", "DISPATCH"] } },
      data: {
        driverLatitude: latitude,
        driverLongitude: longitude,
        driverLocationAccuracy: normalizedAccuracy,
        driverLocationUpdatedAt: updatedAt,
        driverLocationSource: "WEB",
      },
    });
    if (driver.count !== 1) return false;
    const updated = await tx.order.updateMany({
      where: { id: order.id, driverId: parsed.driverId, fulfillmentType: "DELIVERY", status: { in: ["READY", "OUT_FOR_DELIVERY", "ARRIVED"] } },
      data: {
        driverLatitude: latitude,
        driverLongitude: longitude,
        driverLocationAccuracy: normalizedAccuracy,
        driverLocationUpdatedAt: updatedAt,
      },
    });
    return updated.count === 1;
  });
  if (!written) return NextResponse.json({ error: "Sesión, disponibilidad o pedido no vigente." }, { status: 409 });

  return NextResponse.json({
    location: {
      latitude,
      longitude,
      accuracy: normalizedAccuracy,
      updatedAt: updatedAt.toISOString(),
    },
  });
}
