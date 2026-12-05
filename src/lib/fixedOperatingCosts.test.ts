import {describe,it,expect} from "vitest";
import {fixedCostsForRange,fixedDailyTotal} from "./fixedOperatingCosts";
describe("gastos fijos informativos",()=>{
 it("suma los valores diarios aprobados",()=>expect(fixedDailyTotal).toBe(98616));
 it("incluye ambos extremos y días sin ventas",()=>{
  expect(fixedCostsForRange("2026-12-05","2026-12-05")?.total).toBe(98616);
  expect(fixedCostsForRange("2026-11-29","2026-12-05")?.total).toBe(690312);
  expect(fixedCostsForRange("2026-11-01","2026-11-30")?.total).toBe(2958480);
  expect(fixedCostsForRange("2026-12-01","2026-12-31")?.days).toBe(31);
 });
 it("rechaza fechas inválidas e invertidas",()=>{
  expect(fixedCostsForRange("2026-02-30","2026-03-01")).toBeNull();
  expect(fixedCostsForRange("2026-12-05","2026-12-04")).toBeNull();
 });
});
