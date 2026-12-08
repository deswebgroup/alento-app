import { beforeEach,describe,expect,it,vi } from "vitest";
const mocks=vi.hoisted(()=>({deliver:vi.fn(),settings:vi.fn(),order:vi.fn(),incident:vi.fn()}));
vi.mock("@/lib/prisma",()=>({prisma:{appSetting:{findUnique:mocks.settings},order:{findUniqueOrThrow:mocks.order}}}));
vi.mock("@/lib/n8nDispatch",()=>({deliverN8n:mocks.deliver}));
vi.mock("@/lib/observability",()=>({logInfo:vi.fn(),reportOperationalIncident:mocks.incident}));
import { DEFAULT_NOTIFICATION_TEMPLATES } from "./notificationTemplates";
import { dispatchOrderCreatedNotification,dispatchOrderStatusNotification,dispatchDriverAssignedNotification,dispatchReviewNotification } from "./notifier";
const base={orderId:1234,orderCode:"WEB-1234",customerId:7,customerName:"Cliente prueba",phone:"+573001234567",total:39900,fulfillmentType:"DELIVERY"};
const configured=DEFAULT_NOTIFICATION_TEMPLATES.map(t=>({...t,active:true,webhookUrl:"https://app-alento-n8n.ofjkyi.easypanel.host/webhook/"+t.id,headerImageUrl:"/api/notification-images/cm123"}));
beforeEach(()=>{
 mocks.incident.mockResolvedValue(null);
 vi.stubEnv("ORDER_TRACKING_SECRET","ci-only-tracking-secret-0000000000000000000000");
 mocks.settings.mockImplementation(async({where})=>{if(where.key!=="notification_templates")throw Error("Consulta no prevista");return {value:configured};});
 mocks.order.mockResolvedValue({createdAt:new Date("2026-12-08T12:00:00Z"),driverAssignedAt:new Date("2026-12-08T12:01:00Z"),driverId:9});
 mocks.deliver.mockResolvedValue({ok:true,messageId:null});
});
describe("webhooks de operación independientes de WhatsApp",()=>{
 it("creación, listo para recoger/local, en camino, llegada y cierre disparan solo su evento",async()=>{
  await dispatchOrderCreatedNotification(base);
  await dispatchOrderStatusNotification({...base,fulfillmentType:"PICKUP",previousStatus:"PREPARING",status:"READY"});
  await dispatchOrderStatusNotification({...base,fulfillmentType:"STORE",previousStatus:"PREPARING",status:"READY"});
  await dispatchOrderStatusNotification({...base,previousStatus:"READY",status:"OUT_FOR_DELIVERY"});
  await dispatchOrderStatusNotification({...base,previousStatus:"OUT_FOR_DELIVERY",status:"ARRIVED"});
  await dispatchOrderStatusNotification({...base,previousStatus:"DELIVERED",status:"COMPLETED"});
  expect(mocks.deliver.mock.calls.map(([t,p])=>[t.id,p.event])).toEqual([
  ["order_created","order.created"],["order_ready_pickup_store","order.status.READY"],["order_ready_pickup_store","order.status.READY"],["order_out_for_delivery","order.status.OUT_FOR_DELIVERY"],["order_arrived","order.status.ARRIVED"],["order_finalized","order.status.COMPLETED"]]);
  expect(mocks.deliver.mock.calls[3][1].trackingPath).toMatch(/^seguimiento\//);
  expect(mocks.deliver.mock.calls[4][1].imageUrl).toBeUndefined();
 });
 it("asignación utiliza teléfono y token del repartidor",async()=>{
 await dispatchDriverAssignedNotification({...base,driverId:9,driverName:"Repartidor prueba",driverPhone:"+573001234568"});
 expect(mocks.deliver).toHaveBeenCalledWith(expect.objectContaining({id:"order_driver_assigned"}),expect.objectContaining({phoneDigits:"573001234568",driverName:"Repartidor prueba",driverTrackingPath:expect.stringMatching(/^repartidor\/pedido\/1234\.9\./)}));
 });
 it("reseña ejecuta solo el webhook configurado sin consultar consentimiento ni plantilla Meta",async()=>{
 expect(await dispatchReviewNotification(base)).toEqual({ok:true,status:"sent"});
 expect(mocks.settings).toHaveBeenCalledTimes(1);
 expect(mocks.deliver).toHaveBeenCalledWith(expect.objectContaining({id:"google_review",delayMinutes:60}),expect.objectContaining({event:"order.review",phoneDigits:"573001234567"}));
 });
 it("desactivación, READY domicilio, DELIVERED y estado repetido no disparan",async()=>{
 mocks.settings.mockResolvedValue({value:configured.map(t=>({...t,active:false}))});
 expect((await dispatchOrderCreatedNotification(base)).ok).toBe(false);
 await dispatchOrderStatusNotification({...base,previousStatus:"PREPARED",status:"READY"});
 await dispatchOrderStatusNotification({...base,previousStatus:"ARRIVED",status:"DELIVERED"});
 await dispatchOrderStatusNotification({...base,previousStatus:"ARRIVED",status:"ARRIVED"});
 expect(mocks.deliver).not.toHaveBeenCalled();
 });
 it("fallo del webhook no propaga excepción a la operación",async()=>{
 mocks.deliver.mockRejectedValueOnce(new Error("n8n caído"));
 expect(await dispatchOrderCreatedNotification(base)).toMatchObject({ok:false,status:"failed"});
 expect(mocks.incident).toHaveBeenCalledWith(expect.objectContaining({code:"N8N_NOTIFICATION_FAILED"}));
 });
});
