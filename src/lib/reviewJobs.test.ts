import { beforeEach,describe,expect,it,vi } from "vitest";
const mocks=vi.hoisted(()=>({find:vi.fn(),claim:vi.fn(),update:vi.fn(),count:vi.fn(),dispatch:vi.fn(),incident:vi.fn(),templates:vi.fn()}));
vi.mock("@/lib/prisma",()=>({prisma:{notificationJob:{findMany:mocks.find,updateMany:mocks.claim,update:mocks.update},order:{count:mocks.count}}}));
vi.mock("@/lib/notifier",()=>({dispatchReviewNotification:mocks.dispatch}));
vi.mock("@/lib/observability",()=>({logInfo:vi.fn(),reportOperationalIncident:mocks.incident}));
vi.mock("@/lib/notificationTemplates",()=>({getNotificationTemplates:mocks.templates}));
import { processDueReviewJobs } from "./reviewJobs";
import { runReviewSchedulerTick, REVIEW_POLL_INTERVAL_MS } from "./reviewScheduler";
const now=new Date("2026-12-08T13:00:00Z");
const job={id:1,kind:"GOOGLE_REVIEW",orderId:1234,runAt:now,attempts:0,order:{id:1234,sequenceNumber:1234,source:"WEB",fulfillmentType:"DELIVERY",total:39900,status:"COMPLETED",customerId:7,customer:{name:"Cliente prueba",countryCode:"+57",phone:"3001234567"}}};
beforeEach(()=>{
 mocks.find.mockResolvedValue([job]);mocks.claim.mockResolvedValue({count:1});
 mocks.update.mockResolvedValue({});mocks.count.mockResolvedValue(0);
 mocks.dispatch.mockResolvedValue({ok:true,status:"sent"});mocks.incident.mockResolvedValue(null);
 mocks.templates.mockResolvedValue([{id:"google_review",webhookUrl:"https://n8n.example/webhook/review"}]);
 vi.stubEnv("N8N_WEBHOOK_SECRET","x".repeat(32));
});
describe("cola interna de reseñas",()=>{
 it("consulta y reclama solo trabajos vencidos, envía y marca confirmado",async()=>{
  expect(await processDueReviewJobs(now)).toMatchObject({processed:1,results:[{id:1,ok:true}]});
  expect(mocks.find).toHaveBeenCalledWith(expect.objectContaining({where:expect.objectContaining({kind:"GOOGLE_REVIEW",status:"PENDING",runAt:{lte:now}})}));
  expect(mocks.claim).toHaveBeenCalledWith(expect.objectContaining({where:expect.objectContaining({id:1,status:"PENDING",runAt:{lte:now}})}));
  expect(mocks.dispatch).toHaveBeenCalledWith(expect.objectContaining({orderId:1234,orderCode:"WEB-1234",phone:"+573001234567"}));
  expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({data:expect.objectContaining({status:"SENT"})}));
 });
 it("no envía si otra réplica reclamó el trabajo",async()=>{
  mocks.claim.mockResolvedValue({count:0});await processDueReviewJobs(now);expect(mocks.dispatch).not.toHaveBeenCalled();
 });
 it("no envía si el cliente ya tiene otra compra",async()=>{
  mocks.count.mockResolvedValue(1);await processDueReviewJobs(now);
  expect(mocks.dispatch).not.toHaveBeenCalled();expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({data:expect.objectContaining({status:"CANCELLED"})}));
 });
 it("no envía si el pedido ya no está finalizado",async()=>{
  mocks.find.mockResolvedValue([{...job,order:{...job.order,status:"CANCELED"}}]);await processDueReviewJobs(now);expect(mocks.dispatch).not.toHaveBeenCalled();
 });
 it("respeta automatización desactivada y no reintenta ciegamente un fallo",async()=>{
  mocks.dispatch.mockResolvedValueOnce({ok:false,status:"skipped",reason:"Desactivada"}).mockResolvedValueOnce({ok:false,status:"failed",reason:"Incierto"});
  await processDueReviewJobs(now);await processDueReviewJobs(now);
  expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({data:expect.objectContaining({status:"CANCELLED"})}));
  expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({data:expect.objectContaining({status:"FAILED"})}));
 });
 it("el ciclo interno no necesita webhook entrante y no consume cola sin configuración",async()=>{
  expect(REVIEW_POLL_INTERVAL_MS).toBe(60_000);
  mocks.templates.mockResolvedValueOnce([{id:"google_review",webhookUrl:""}]);
  await runReviewSchedulerTick();expect(mocks.find).not.toHaveBeenCalled();
  await runReviewSchedulerTick();expect(mocks.dispatch).toHaveBeenCalledTimes(1);
 });
});
