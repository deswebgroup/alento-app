import { NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const headers = {"Cache-Control":"private, no-store"};
  try {
    await requireStaffSession(["ADMIN","KITCHEN"]);
  } catch (error) {
    const forbidden = error instanceof Error && error.message === "FORBIDDEN";
    return NextResponse.json({error:forbidden?"Sin permisos.":"No autorizado."},{status:forbidden?403:401,headers});
  }
  try {
    const workers = await prisma.user.findMany({
      where:{active:true,roles:{has:"KITCHEN"}},
      select:{id:true,name:true},
      orderBy:{name:"asc"},
    });
    return NextResponse.json({workers},{headers});
  } catch {
    return NextResponse.json({error:"No fue posible consultar el personal de Cocina."},{status:500,headers});
  }
}
