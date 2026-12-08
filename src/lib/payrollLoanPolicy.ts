// El mes asignado es informativo: la deuda pendiente se puede recuperar en cualquier nómina.
export function pendingPayrollLoans<T extends {workerId:number|null;outstandingAmount:number}>(loans:T[],workerId:number|null):T[]{
 return workerId===null?[]:loans.filter(loan=>loan.workerId===workerId&&loan.outstandingAmount>0);
}
export function validPayrollLoanDeduction(status:string,outstanding:number,amount:number){
 return status!=="PAID"&&Number.isFinite(outstanding)&&Number.isFinite(amount)&&amount>0&&amount<=outstanding;
}
