import { NextResponse } from "next/server";
import { clearStaffSession, getStaffSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const session = await getStaffSession();
  if (session && session.roles.some(role => role === "DRIVER" || role === "DISPATCH")) {
    await prisma.user.updateMany({
      where: { id: session.userId, sessionVersion: session.sessionVersion },
      data: { sessionVersion: { increment: 1 }, driverLocationUpdatedAt: null },
    });
  }
  await clearStaffSession();
  return NextResponse.json({ ok: true });
}
