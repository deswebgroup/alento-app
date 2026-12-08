import {describe,it,expect} from "vitest";
import {pendingPayrollLoans,validPayrollLoanDeduction} from "./payrollLoanPolicy";
describe("préstamos pendientes sin restricción mensual",()=>{
 it("muestra saldos del trabajador de cualquier mes, incluso antes de elegir turnos",()=>{
 const loans=[{id:1,workerId:7,outstandingAmount:93000,payrollMonth:"2026-10"},{id:2,workerId:7,outstandingAmount:5000,payrollMonth:"2026-12"},{id:3,workerId:8,outstandingAmount:5000,payrollMonth:"2026-12"},{id:4,workerId:7,outstandingAmount:0,payrollMonth:"2026-11"}];
 expect(pendingPayrollLoans(loans,7).map(l=>l.id)).toEqual([1,2]);
 expect(pendingPayrollLoans(loans,null)).toEqual([]);
 });
 it("admite abonos parciales y totales y rechaza exceso o deuda pagada",()=>{
 expect(validPayrollLoanDeduction("PENDING",93000,50000)).toBe(true);
 expect(validPayrollLoanDeduction("PENDING",93000,93000)).toBe(true);
 expect(validPayrollLoanDeduction("PENDING",93000,93001)).toBe(false);
 expect(validPayrollLoanDeduction("PAID",93000,50000)).toBe(false);
 expect(validPayrollLoanDeduction("PENDING",0,1)).toBe(false);
 expect(validPayrollLoanDeduction("PENDING",93000,0)).toBe(false);
 });
});
