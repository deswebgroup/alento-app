// Presupuesto informativo aprobado; no representa movimientos de efectivo.
export const fixedDailyCosts=[
 {name:"Arriendo",daily:36666,monthly:1100000},
 {name:"Amasadora",daily:19571,monthly:587130},
 {name:"Procesadora",daily:16714,monthly:501420},
 {name:"Agua",daily:2333,monthly:70000},
 {name:"Gas",daily:4333,monthly:130000},
 {name:"Internet",daily:2333,monthly:70000},
 {name:"Luz",daily:16666,monthly:500000}
] as const;
export const fixedDailyTotal=fixedDailyCosts.reduce((sum,r)=>sum+r.daily,0);
export function fixedCostsForRange(startDate:string,endDate:string){
 function parse(value:string){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return NaN;
  const time=Date.parse(value+"T00:00:00Z");
  return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===value?time:NaN;
 }
 const days=(parse(endDate)-parse(startDate))/86400000+1;
 if(!Number.isSafeInteger(days)||days<1)return null;
 return {days,daily:fixedDailyTotal,total:fixedDailyTotal*days,rows:fixedDailyCosts.map(r=>({...r,total:r.daily*days}))};
}
