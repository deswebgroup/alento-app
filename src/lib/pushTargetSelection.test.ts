import { describe, expect, it } from "vitest";
import { exactPushTargets, individualTestWhere, parseTargetCustomerIds, parseTargetDeviceIds, specificCustomerWhere } from "./pushTargetSelection";
import { pushAudienceWhere, defaultPushPath } from "./pushCampaigns";

describe("selección explícita Push", () => {
  it("nunca convierte una selección vacía en audiencia general", () => {
    expect(pushAudienceWhere("CUSTOMERS_SPECIFIC")).toEqual({ id: { in: [] } });
    expect(defaultPushPath("CUSTOMERS_SPECIFIC")).toBe("/");
    expect(specificCustomerWhere([42])).toEqual({ AND: [pushAudienceWhere("CUSTOMERS_LINKED"), { customerId: { in: [42] } }] });
  });
  it("rechaza selecciones vacías, duplicadas, mal tipadas y excesivas", () => {
    for (const value of [[], [1,1], ["1"], [0], [1.5], null, Array.from({length:51}, (_,i)=>i+1)]) expect(parseTargetCustomerIds(value)).toBeNull();
    for (const value of [[], ["a","a"], [1], [" "], null, Array.from({length:501}, (_,i)=>String(i))]) expect(parseTargetDeviceIds(value)).toBeNull();
    expect(parseTargetCustomerIds([1,2])).toEqual([1,2]);
    expect(parseTargetDeviceIds(["c123"])).toEqual(["c123"]);
  });
  it("rechaza cambios de identidad aun si el conteo es igual", () => {
    expect(exactPushTargets(["a","b"], ["b","a"])).toBe(true);
    expect(exactPushTargets(["a"], ["b"])).toBe(false);
    expect(exactPushTargets(["a"], ["a","b"])).toBe(false);
    expect(exactPushTargets([], [])).toBe(false);
    expect(exactPushTargets(["a","a"], ["a","a"])).toBe(false);
  });
  it("limita diagnóstico a cuentas verificadas con consentimiento comercial", () => {
    expect(individualTestWhere()).toEqual({ AND: [pushAudienceWhere("CUSTOMERS_LINKED"), { customerIdentitySource: "ACCOUNT" }] });
  });
});
