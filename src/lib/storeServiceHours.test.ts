import { describe, expect, it } from "vitest";
import { getStoreNotice, DEFAULT_SERVICE_HOURS } from "./storeServiceHours";
describe("public schedule notice", () => {
  const at = (time: string) => new Date("2026-12-18T" + time + ":00-05:00");
  it.each([["13:44","closed"],["13:45","opening"],["14:00","opened"],["14:05","normal"],["21:44","normal"],["21:45","closing"],["22:00","closed"]])("at %s is %s", (time, kind) => {
    expect(getStoreNotice(DEFAULT_SERVICE_HOURS, at(time)).kind).toBe(kind);
  });
  it("handles overnight closing", () => {
    const hours = DEFAULT_SERVICE_HOURS.map(day => ({ ...day, open: "16:00", close: "01:00" }));
    expect(getStoreNotice(hours, at("00:45"))).toEqual({ kind: "closing", minutes: 15 });
  });
  it("does not announce opening on disabled days", () => {
    const hours = DEFAULT_SERVICE_HOURS.map(day => ({ ...day, enabled: false }));
    expect(getStoreNotice(hours, at("13:55")).kind).toBe("closed");
  });
});
