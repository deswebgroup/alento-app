import { describe, expect, it } from "vitest";
import { accessEnvironment, blocksAuthentication, blockedPage, sessionAllowed, crossOriginMutation } from "./accessEnvironment";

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

describe("page isolation", () => {
  it("blocks operational pages on customer host", () => {
    for (const path of ["/interno/menu", "/repartidor/pedido/token", "/caja/nomina/1/imprimir", "/setup/admin"]) expect(blockedPage("customer", path)).toBe(true);
    expect(blockedPage("customer", "/seguimiento/token")).toBe(false);
  });
  it("blocks storefront on Pro without affecting web or staff routes", () => {
    for (const path of ["/menu/pizza", "/cart", "/cuenta", "/home2/menu"]) expect(blockedPage("pro", path)).toBe(true);
    for (const path of ["/", "/login", "/repartidor", "/api/catalog", "/club-alento"]) expect(blockedPage("pro", path)).toBe(false);
    expect(blockedPage("web", "/cart")).toBe(false);
    expect(blockedPage("web", "/interno")).toBe(false);
  });
});

describe("session audience", () => {
  it("preserves legacy web sessions but rejects replay across mobile hosts", () => {
    expect(sessionAllowed("web", "staff")).toBe(true);
    expect(sessionAllowed("pro", "staff")).toBe(false);
    expect(sessionAllowed("pro", "staff", "web")).toBe(false);
    expect(sessionAllowed("pro", "staff", "pro")).toBe(true);
    expect(sessionAllowed("web", "staff", "pro")).toBe(false);
    expect(sessionAllowed("customer", "staff", "customer")).toBe(false);
    expect(sessionAllowed("pro", "customer", "pro")).toBe(false);
    expect(sessionAllowed("customer", "customer", "customer")).toBe(true);
  });
  it("rejects cross-origin mobile mutations", () => {
    expect(crossOriginMutation("pro", "POST", "pro.alentopizza.com", "https://clientes.alentopizza.com", "same-site")).toBe(true);
    expect(crossOriginMutation("pro", "POST", "pro.alentopizza.com", "https://pro.alentopizza.com", "same-origin")).toBe(false);
    expect(crossOriginMutation("web", "POST", "alentopizza.com", null, null)).toBe(false);
  });
});

import { blocksMixedApi } from "./accessEnvironment";

describe("mixed API policy", () => {
  it("keeps public reads and separates push scopes and checkout", () => {
    expect(blocksMixedApi("customer", "/api/club-settings", "GET")).toBe(false);
    expect(blocksMixedApi("customer", "/api/club-settings", "PUT")).toBe(true);
    expect(blocksMixedApi("pro", "/api/club-settings", "PUT")).toBe(false);
    expect(blocksMixedApi("pro", "/api/push", "POST", null)).toBe(true);
    expect(blocksMixedApi("pro", "/api/push", "POST", "staff")).toBe(false);
    expect(blocksMixedApi("customer", "/api/push", "GET", "staff")).toBe(true);
    expect(blocksMixedApi("customer", "/api/push", "POST", null)).toBe(false);
    expect(blocksMixedApi("pro", "/api/public-checkout/eligibility", "POST")).toBe(true);
    expect(blocksMixedApi("web", "/api/push", "POST", null)).toBe(false);
    expect(blocksMixedApi("pro", "/api/catalog", "GET")).toBe(false);
  });
});
