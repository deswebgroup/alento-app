import { beforeEach, describe, expect, it, vi } from "vitest";
const {auth,findMany}=vi.hoisted(()=>({auth:vi.fn(),findMany:vi.fn()}));
vi.mock("@/lib/auth",()=>({requireStaffSession:auth}));
vi.mock("@/lib/prisma",()=>({prisma:{user:{findMany}}}));
import { GET } from "./route";
describe("directorio mínimo de Cocina",()=>{
  beforeEach(()=>{vi.resetAllMocks();});
  it("deniega acceso sin sesión y sin rol sin consultar usuarios",async()=>{
    auth.mockRejectedValueOnce(new Error("UNAUTHORIZED")).mockRejectedValueOnce(new Error("FORBIDDEN"));
    expect((await GET()).status).toBe(401);
    expect((await GET()).status).toBe(403);
    expect(findMany).not.toHaveBeenCalled();
  });
  it("selecciona solamente ID y nombre de usuarios activos de Cocina",async()=>{
    auth.mockResolvedValue({userId:1,roles:["KITCHEN"]});
    findMany.mockResolvedValue([{id:2,name:"Carlos"}]);
    const response=await GET();
    expect(auth).toHaveBeenCalledWith(["ADMIN","KITCHEN"]);
    expect(findMany).toHaveBeenCalledWith({where:{active:true,roles:{has:"KITCHEN"}},select:{id:true,name:true},orderBy:{name:"asc"}});
    expect(await response.json()).toEqual({workers:[{id:2,name:"Carlos"}]});
    expect(response.headers.get("cache-control")).toContain("no-store");
  });
});
