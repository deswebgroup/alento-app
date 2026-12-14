import { NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { kitchenLeadMilliseconds } from "@/lib/orderScheduling";
import { readKitchenLeadMinutes } from "@/lib/kitchenLeadSettings";
import { presentKitchenDisplayOrders } from "@/lib/kitchenDisplay";
import { logError } from "@/lib/observability";

const headers = { "Cache-Control": "private, no-store" };

export async function GET() {
  try {
    await requireStaffSession(["ADMIN", "KITCHEN"]);
  } catch (error) {
    const forbidden = error instanceof Error && error.message === "FORBIDDEN";
    return NextResponse.json({ error: forbidden ? "Sin permisos." : "No autorizado." }, { status: forbidden ? 403 : 401, headers });
  }

  try {
    const leadMinutes = await readKitchenLeadMinutes();
    const now = new Date();
    const cutoff = new Date(now.getTime() + kitchenLeadMilliseconds(leadMinutes));
    const orders = await prisma.order.findMany({
      where: {
        fulfillmentType: { in: ["STORE", "PICKUP"] },
        status: { in: ["CONFIRMED", "PREPARING", "PREPARED", "READY"] },
        OR: [{ scheduledFor: null }, { scheduledFor: { lte: cutoff } }],
      },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      select: {
        id: true, sequenceNumber: true, source: true, status: true, fulfillmentType: true, scheduledFor: true,
        items: { select: { product: { select: { category: { select: { slug: true } } } } } },
      },
    });
    return NextResponse.json({ orders: presentKitchenDisplayOrders(orders, now, leadMinutes) }, { headers });
  } catch {
    logError("KITCHEN_DISPLAY_READ_FAILED", "No fue posible leer la pantalla cliente.", { source: "api/cocina/pantalla" });
    return NextResponse.json({ error: "No fue posible actualizar los pedidos." }, { status: 500, headers });
  }
}
