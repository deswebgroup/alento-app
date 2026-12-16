import { describe, expect, it } from "vitest";
import { accessEnvironment, blocksAuthentication } from "./accessEnvironment";

describe("access environment", () => {
  it("recognizes exact hosts only", () => {
    expect(accessEnvironment("clientes.alentopizza.com")).toBe("customer");
    expect(accessEnvironment("PRO.ALENTOPIZZA.COM:443")).toBe("pro");
    expect(accessEnvironment("pro.alentopizza.com.example.org")).toBe("web");
    expect(accessEnvironment("alentopizza.com")).toBe("web");
    expect(accessEnvironment(null)).toBe("web");
  });
  it("blocks cross-environment authentication", () => {
    expect(blocksAuthentication("customer", "/api/auth/staff/login")).toBe(true);
    expect(blocksAuthentication("customer", "/setup/admin")).toBe(true);
    expect(blocksAuthentication("pro", "/api/auth/customer/request-code/")).toBe(true);
    expect(blocksAuthentication("web", "/api/auth/staff/login")).toBe(false);
    expect(blocksAuthentication("pro", "/api/auth/staff/login")).toBe(false);
    expect(blocksAuthentication("customer", "/api/auth/customer/verify-code")).toBe(false);
  });
});
