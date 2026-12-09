"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Check, ChevronDown, Copy, History, MapPin, Phone, RefreshCw, ShoppingBag, Star, StickyNote, UserRound } from "lucide-react";
import ChatwootCustomerRouteMap from "@/components/ChatwootCustomerRouteMap";
import { fulfillmentLabel } from "@/lib/orderPresentation";
import { statusLabel, type OrderStatus } from "@/lib/orderWorkflow";

const CHATWOOT_ORIGIN = "https://chat.operadoranordecolombia.com";
const FETCH_INFO_MESSAGE = "chatwoot-dashboard-app:fetch-info";

type ChatwootContext = {
  contact?: {
    id?: number;
    name?: string;
    email?: string;
    phone_number?: string;
  };
  conversation?: {
    id?: number;
    meta?: {
      sender?: {
        id?: number;
        name?: string;
        email?: string;
        phone_number?: string;
      };
    };
  };
};

type AddressSummary = {
  label?: string | null;
  address: string;
  formattedAddress?: string | null;
  neighborhood: string | null;
  city: string | null;
  notes?: string | null;
  latitude?: number | null;
  longitude?: number | null;
};

type DeliveryContext = {
  available: boolean;
  covered: boolean;
  distanceMeters: number | null;
  durationSeconds: number | null;
  quotedFee: number | null;
  zoneName: string | null;
  origin: {
    address: string;
    latitude: number;
    longitude: number;
  } | null;
  destination: {
    address: string;
    latitude: number;
    longitude: number;
  } | null;
  walkingRoute: {
    distanceMeters: number;
    durationSeconds: number | null;
    encodedPolyline: string;
  } | null;
  motorcycleRoute: {
    distanceMeters: number;
    durationSeconds: number | null;
    encodedPolyline: string;
    fallbackToDriving: boolean;
  } | null;
};

type OrderSummary = {
  id: number;
  number: number;
  code: string;
  source: string;
  status: string;
  statusLabel?: string;
  fulfillmentType: string;
  fulfillmentLabel?: string;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  notes: string | null;
  deliveryZoneName: string | null;
  pointsEarned: number;
  pointsBase: number | null;
  createdAt: string;
  scheduledFor?: string | null;
  updatedAt?: string;
  address: AddressSummary | null;
  items: Array<{
    productName: string;
    variantName: string | null;
    quantity: number;
    lineTotal: number;
    detail: string;
    notes: string | null;
  }>;
  payments: Array<{
    method: string;
    amount: number;
    cashReceived: number | null;
    changeDue: number | null;
    status: string;
  }>;
};

type CustomerPayload = {
  customer: {
    id: number;
    name: string;
    phone: string | null;
    phoneE164?: string;
    countryCode: string;
    email: string | null;
    notes: string | null;
    createdAt: string;
    defaultAddress: AddressSummary | null;
  };
  deliveryContext: DeliveryContext;
  metrics: {
    purchaseCount: number;
    totalSpent: number;
    averageTicket: number;
    firstOrderAt: string | null;
    lastOrderAt: string | null;
    frequencyDays: number | null;
    daysSinceLastOrder: number | null;
    commercialSignal: string;
    clubPoints: number;
  };
  orders: OrderSummary[];
  activeOrders?: OrderSummary[];
  activeOrdersHasMore?: boolean;
  historyOrders?: OrderSummary[];
  historyLimit?: number;
  generatedAt?: string;
  club?: { enabled: boolean; pointsBalance: number; pointValueCop: number; minimumRedemptionPurchase: number };
};



const money = (value: number) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(value);
const number = (value: number) => new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 }).format(value);
function date(value: string | null | undefined, time = false) {
  return value ? new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: time ? "short" : undefined, timeZone: "America/Bogota" }).format(new Date(value)) : "Sin registro";
}
const segments: Record<string, string> = { SIN_COMPRAS: "Sin compras", NUEVO: "Nuevo", ACTIVO: "Activo", FRECUENTE: "Frecuente", POR_RECUPERAR: "Por recuperar" };
const paymentMethods: Record<string, string> = { CASH: "Efectivo", CARD: "Tarjeta", TRANSFER: "Transferencia", NEQUI: "Nequi", DAVIPLATA: "Daviplata", OTHER: "Otro" };
const paymentStatuses: Record<string, string> = { PENDING: "Pendiente", PAID: "Pagado", PARTIAL: "Parcial", REFUNDED: "Reembolsado", CANCELED: "Cancelado" };
const sourceLabels: Record<string, string> = { POS: "Punto de venta", WEB: "Web", WHATSAPP: "WhatsApp", INSTAGRAM: "Instagram", FACEBOOK: "Facebook", RAPPI: "Rappi", DIDI: "DiDi", OTHER: "Otro" };
const card = "min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4";
const muted = "alento-ui-body text-[var(--muted)]";
const button = "alento-ui-control inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-3 text-neutral-800 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-[var(--brand-red)] disabled:opacity-50";
const active = (order: OrderSummary) => !["DELIVERED", "COMPLETED", "CANCELED"].includes(order.status);
function duration(seconds: number | null | undefined) { return seconds == null ? "Sin estimación" : Math.max(1, Math.round(seconds / 60)) + " min"; }
function distance(meters: number | null | undefined) { return meters == null ? "Sin dato" : meters < 1000 ? meters + " m" : (meters / 1000).toFixed(1) + " km"; }
function addressText(address: AddressSummary) { return address.address?.trim() || address.formattedAddress?.trim() || ""; }

function CopyValue({ value, label }: { value: string; label: string }) {
  const [feedback, setFeedback] = useState("");
  return <div className="flex shrink-0 flex-col items-end gap-1">
    <button type="button" className={button} aria-label={"Copiar " + label} onClick={async () => {
      try { await navigator.clipboard.writeText(value); setFeedback("Copiado"); }
      catch { setFeedback("No se pudo copiar; selecciona el texto."); }
    }}>{feedback === "Copiado" ? <Check size={15}/> : <Copy size={15}/>} Copiar</button>
    {feedback && <span role="status" className="alento-ui-label max-w-40 text-[var(--muted)]">{feedback}</span>}
  </div>;
}
function Metric({ label, value, tone = "default" }: { label: string; value: ReactNode; tone?: "default" | "positive" | "warning" | "negative" }) {
  return <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-3">
    <p className="alento-ui-label text-[var(--muted)]">{label}</p>
    <p className={"alento-ui-status mt-1 break-words " + (tone === "positive" ? "text-emerald-800" : tone === "warning" ? "text-amber-800" : tone === "negative" ? "text-red-800" : "text-[var(--foreground)]")}>{value}</p>
  </div>;
}
function SectionTitle({ icon, children, extra }: { icon: ReactNode; children: ReactNode; extra?: ReactNode }) {
  return <div className="mb-3 flex flex-wrap items-center gap-2">
    <span className="text-neutral-700">{icon}</span><h2 className="alento-ui-status flex-1 text-[var(--foreground)]">{children}</h2>{extra}
  </div>;
}
function OrderDetail({ order }: { order: OrderSummary }) {
  return <div className="space-y-3 border-t border-[var(--border)] pt-3">
    {order.scheduledFor && <p className={muted}>Programado: {date(order.scheduledFor, true)}</p>}
    {order.updatedAt && <p className={muted}>Actualizado: {date(order.updatedAt, true)}</p>}
    <ul className="space-y-2">
      {order.items.map((item, index) => <li key={index} className="rounded-lg bg-[var(--surface-soft)] p-3">
        <div className="flex items-start justify-between gap-3 alento-ui-body">
          <strong className="min-w-0 break-words">{item.quantity} × {item.productName}</strong><span className="shrink-0">{money(item.lineTotal)}</span>
        </div>
        {item.variantName && <p className={muted}>{item.variantName}</p>}
        {item.detail && <ul className="mt-1 space-y-1">{item.detail.split("·").map((part, i) => <li key={i} className={muted}>{part.trim()}</li>)}</ul>}
        {item.notes && <p className="alento-ui-body mt-1 break-words text-amber-800">Nota del producto: {item.notes}</p>}
      </li>)}
    </ul>
    {order.notes && <p className="alento-ui-body whitespace-pre-wrap break-words rounded-lg bg-amber-50 p-3 text-amber-900">Nota del pedido: {order.notes}</p>}
    {order.address && <div className={muted}><strong className="text-neutral-800">Dirección del pedido:</strong> {addressText(order.address)}{order.address.notes && <p className="whitespace-pre-wrap">Indicaciones: {order.address.notes}</p>}</div>}
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Metric label="Subtotal" value={money(order.subtotal)}/><Metric label="Domicilio" value={money(order.deliveryFee)}/><Metric label="Descuento" value={money(order.discount)}/><Metric label="Puntos ganados" value={number(order.pointsEarned)}/>
    </div>
    <div className={muted}><strong className="text-neutral-800">Pagos</strong>
      {order.payments.length ? <ul className="mt-1 space-y-1">{order.payments.map((payment,i) => <li key={i}>{paymentMethods[payment.method] ?? payment.method} · {money(payment.amount)} · {paymentStatuses[payment.status] ?? payment.status}{payment.cashReceived != null && " · Recibido: " + money(payment.cashReceived)}{payment.changeDue != null && " · Cambio: " + money(payment.changeDue)}</li>)}</ul> : <p>Sin registro de pago</p>}
    </div>
  </div>;
}
function OrderCard({ order, open }: { order: OrderSummary; open: boolean }) {
  return <details open={open || undefined} className="group rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-3">
    <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 focus-visible:outline-2 focus-visible:outline-[var(--brand-red)] [&::-webkit-details-marker]:hidden">
      <div className="min-w-0 flex-1"><p className="alento-ui-status text-[var(--foreground)]">{order.code}</p><p className="alento-ui-label mt-1 text-[var(--muted)]">{date(order.createdAt, true)} · {order.fulfillmentLabel ?? fulfillmentLabel(order.fulfillmentType)} · {sourceLabels[order.source] ?? order.source}</p></div>
      <div className="text-right"><p className="alento-ui-status text-[var(--foreground)]">{money(order.total)}</p><p className={"alento-ui-label mt-1 " + (active(order) || ["DELIVERED", "COMPLETED"].includes(order.status) ? "text-emerald-800" : "text-[var(--muted)]")}>{order.statusLabel ?? statusLabel(order.status as OrderStatus)}</p></div>
      <ChevronDown size={16} className="shrink-0 text-[var(--muted)] transition group-open:rotate-180"/>
    </summary>
    <div className="mt-3"><OrderDetail order={order}/></div>
  </details>;
}
function parseContext(data: unknown): { valid: boolean; context: ChatwootContext | null } {
  try {
    const payload = typeof data === "string" ? JSON.parse(data) : data;
    if (!payload || typeof payload !== "object" || payload.event !== "appContext") return { valid: false, context: null };
    return { valid: true, context: payload.data && typeof payload.data === "object" ? payload.data as ChatwootContext : null };
  } catch { return { valid: false, context: null }; }
}
type Load = { identity: string; data: CustomerPayload | null; message: string; loading: boolean };

export default function ChatwootDashboardPage() {
  const [context, setContext] = useState<ChatwootContext | null>(null);
  const [dashboardKey, setDashboardKey] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [revision, setRevision] = useState(0);
  const [load, setLoad] = useState<Load | null>(null);
  const [mapIdentity, setMapIdentity] = useState("");
  const phone = context?.contact?.phone_number || context?.conversation?.meta?.sender?.phone_number || "";
  const identity = JSON.stringify([context?.conversation?.id ?? null, context?.contact?.id ?? null, phone, revision]);

  useEffect(() => {
    setDashboardKey(new URLSearchParams(window.location.search).get("key") ?? "");
    setInitialized(true);
    function onMessage(event: MessageEvent) {
      if (event.origin !== CHATWOOT_ORIGIN || event.source !== window.parent) return;
      const parsed = parseContext(event.data);
      if (parsed.valid) setContext(parsed.context);
    }
    window.addEventListener("message", onMessage);
    window.parent.postMessage(FETCH_INFO_MESSAGE, CHATWOOT_ORIGIN);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (!initialized || !phone || !dashboardKey) return;
    const controller = new AbortController();
    let cancelled = false;
    setLoad({ identity, data: null, message: "", loading: true });
    async function fetchCustomer() {
      try {
        const response = await fetch("/api/integrations/chatwoot/customer?phone=" + encodeURIComponent(phone), { cache: "no-store", signal: controller.signal, headers: { "x-alento-chatwoot-key": dashboardKey } });
        if (!response.ok) {
          const body = await response.json().catch(() => null) as { error?: string } | null;
          if (!cancelled) setLoad({ identity, data: null, loading: false, message: response.status === 404 ? "No hay un cliente registrado con este teléfono." : body?.error ?? "No fue posible consultar al cliente." });
          return;
        }
        const data = await response.json() as CustomerPayload;
        if (!cancelled) setLoad({ identity, data, loading: false, message: "" });
      } catch {
        if (!cancelled) setLoad({ identity, data: null, loading: false, message: "No fue posible conectar con Alentó. Intenta actualizar." });
      }
    }
    void fetchCustomer();
    return () => { cancelled = true; controller.abort(); };
  }, [identity, initialized, phone, dashboardKey]);

  const current = load?.identity === identity ? load : null;
  const data = phone && dashboardKey ? current?.data : null;
  const loading = Boolean(initialized && phone && dashboardKey && (!current || current.loading));
  const message = !initialized ? "Cargando integración…" : !dashboardKey ? "Falta la clave de integración de Chatwoot." : !context ? "Abre una conversación para consultar al cliente." : !phone ? "Esta conversación no tiene un teléfono disponible." : current?.message;
  const address = data?.customer.defaultAddress;
  const delivery = data?.deliveryContext;
  const activeOrders = data?.activeOrders ?? data?.orders.filter(active) ?? [];
  const history = data?.historyOrders ?? data?.orders.filter(order => !active(order)) ?? [];
  const mapOpen = mapIdentity === identity;
  const mapUrl = delivery?.origin && delivery.destination ? "https://www.google.com/maps/dir/?api=1&origin=" + encodeURIComponent(delivery.origin.latitude + "," + delivery.origin.longitude) + "&destination=" + encodeURIComponent(delivery.destination.latitude + "," + delivery.destination.longitude) + "&travelmode=driving" : null;

  return <main className="min-h-screen w-full bg-[var(--background)] p-3 text-[var(--foreground)] sm:p-5">
    <div className="mx-auto max-w-[1600px] space-y-3">
      <header className="flex flex-wrap items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-red)] text-white"><UserRound size={22}/></span>
        <div className="min-w-0 flex-1"><h1 className="alento-ui-title">Ficha del cliente</h1><p className="alento-ui-label mt-1 text-[var(--muted)]">Alentó · Atención al cliente</p></div>
        <button className={button} type="button" disabled={!phone || !dashboardKey || loading} onClick={() => setRevision(v => v + 1)}><RefreshCw size={15} className={loading ? "animate-spin" : ""}/> Actualizar</button>
      </header>
      {loading && <div role="status" className={card}>Consultando información del cliente…</div>}
      {!loading && !data && <div role="status" className={card}>{message}</div>}
      {data && <div key={identity} className="space-y-3">
        <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div className="min-w-0 space-y-3">
            <section className={card}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-800 alento-ui-status">{data.customer.name.trim().split(/\s+/).slice(0,2).map(v => v[0]?.toUpperCase()).join("") || "C"}</span>
                <div className="min-w-0 flex-1"><h2 className="alento-ui-title break-words">{data.customer.name}</h2><p className="alento-ui-label mt-1 text-[var(--muted)]">Cliente #{data.customer.id} · {segments[data.metrics.commercialSignal] ?? data.metrics.commercialSignal}</p></div>
                <div className="rounded-xl bg-amber-50 p-3 text-amber-900"><span className="alento-ui-label flex items-center gap-1"><Star size={13}/> Club Alentó</span><strong className="alento-ui-metric">{number(data.metrics.clubPoints)} pts</strong>{data.club?.enabled === false && <p className="alento-ui-label">Programa desactivado</p>}</div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                <Phone size={16} className="text-[var(--muted)]"/><span className="alento-ui-body min-w-0 flex-1 break-all">{data.customer.phoneE164 || data.customer.phone || phone}</span><CopyValue value={data.customer.phoneE164 || data.customer.phone || phone} label="teléfono"/>
              </div>
              {data.customer.email && <p className="alento-ui-body mt-1 break-all text-neutral-700">{data.customer.email}</p>}
              <p className="alento-ui-label mt-1 text-[var(--muted)]">Cliente desde {date(data.customer.createdAt)}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <Metric label="Pedidos no cancelados" value={number(data.metrics.purchaseCount)}/><Metric label="Ticket promedio" value={money(data.metrics.averageTicket)}/><Metric label="Total registrado" value={money(data.metrics.totalSpent)}/><Metric label="Último pedido" value={date(data.metrics.lastOrderAt)}/><Metric label="Frecuencia" value={data.metrics.frequencyDays == null ? "Sin dato" : data.metrics.frequencyDays + " días"}/><Metric label="Días desde el último" value={data.metrics.daysSinceLastOrder ?? "Sin dato"}/>
              </div>
            </section>
            <section className={card}><SectionTitle icon={<StickyNote size={18} className="text-amber-800"/>}>Notas del cliente</SectionTitle><p className="alento-ui-body whitespace-pre-wrap break-words rounded-xl bg-amber-50 p-3 text-amber-900">{data.customer.notes?.trim() || "Sin notas generales registradas."}</p></section>
          </div>
          <section className={card}>
            <SectionTitle icon={<MapPin size={18} className="text-[var(--brand-red-dark)]"/>} extra={address && addressText(address) ? <CopyValue value={[addressText(address), address.neighborhood, address.city, address.notes].filter(Boolean).join(" · ")} label="dirección e indicaciones"/> : null}>Dirección de entrega</SectionTitle>
            {address ? <>
              <p className="alento-ui-title break-words">{addressText(address) || "Sin dirección registrada"}</p>
              <p className="alento-ui-body mt-1 break-words text-[var(--muted)]">{[address.label, address.neighborhood, address.city].filter(Boolean).join(" · ") || "Barrio y ciudad sin registro"}</p>
              {address.formattedAddress && address.formattedAddress !== address.address && <details className="alento-ui-body mt-2 text-[var(--muted)]"><summary className="cursor-pointer">Dirección completa de Google</summary><p className="mt-1 break-words">{address.formattedAddress}</p></details>}
              <div className="mt-3 rounded-xl bg-amber-50 p-3"><p className="alento-ui-label text-amber-800">Indicaciones de entrega</p><p className="alento-ui-body mt-1 whitespace-pre-wrap break-words text-amber-900">{address.notes?.trim() || "Sin indicaciones registradas."}</p></div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <Metric label="Cobertura" tone={!delivery?.available ? "warning" : delivery.covered ? "positive" : "negative"} value={!delivery?.available ? "Por verificar" : delivery.covered ? "Disponible" : "Fuera de cobertura"}/>
                <Metric label="Domicilio vigente" value={delivery?.available && delivery.covered && delivery.quotedFee != null ? money(delivery.quotedFee) : "Sin cotizar"}/>
                <Metric label={delivery?.motorcycleRoute?.fallbackToDriving ? "En vehículo (estimado)" : "En moto (estimado)"} value={duration(delivery?.motorcycleRoute?.durationSeconds)}/>
                <Metric label="A pie (estimado)" value={duration(delivery?.walkingRoute?.durationSeconds)}/>
                <Metric label="Distancia comercial" value={distance(delivery?.distanceMeters)}/>
                <Metric label="Zona" value={delivery?.zoneName || "Sin zona"}/>
              </div>
              <p className="alento-ui-label mt-2 text-[var(--muted)]">Confirmar la dirección antes de un nuevo pedido. Los tiempos son estimaciones de ruta, no de preparación o entrega.</p>
              {delivery?.origin && delivery.destination && <><div className="mt-3 flex flex-wrap gap-2"><button type="button" aria-expanded={mapOpen} className={button} onClick={() => setMapIdentity(mapOpen ? "" : identity)}>{mapOpen ? "Ocultar mapa" : "Ver mapa y rutas"} <ChevronDown size={15} className={mapOpen ? "rotate-180" : ""}/></button>{mapUrl && <a className={button} href={mapUrl} target="_blank" rel="noreferrer">Abrir ruta</a>}</div>{mapOpen && <div className="mt-3 h-[265px]"><ChatwootCustomerRouteMap origin={delivery.origin} destination={delivery.destination} walkingRoute={delivery.walkingRoute} motorcycleRoute={delivery.motorcycleRoute}/></div>}</>}
            </> : <p className={muted}>El cliente no tiene una dirección registrada. Confírmala antes de cotizar un domicilio.</p>}
          </section>
        </div>
        <section className={card}><SectionTitle icon={<ShoppingBag size={18} className="text-emerald-800"/>} extra={<span className="alento-ui-label text-[var(--muted)]">{activeOrders.length}{data.activeOrdersHasMore ? "+" : ""}</span>}>Pedidos en curso</SectionTitle>
          {activeOrders.length ? <div className="grid items-start gap-2 lg:grid-cols-2">{activeOrders.map(order => <OrderCard key={order.id} order={order} open={true}/>)}</div> : <p className={muted}>No hay pedidos en curso registrados.</p>}{data.activeOrdersHasMore && <p className="alento-ui-label mt-2 text-amber-800">Se muestran hasta 20 pedidos en curso. Consulta Pedidos para ver todos.</p>}
        </section>
        <section className={card}><SectionTitle icon={<History size={18}/>} extra={<span className="alento-ui-label text-[var(--muted)]">{history.length} recientes</span>}>Historial de compras</SectionTitle>
          {history.length ? <div className="grid items-start gap-2 lg:grid-cols-2">{history.map(order => <OrderCard key={order.id} order={order} open={false}/>)}</div> : <p className={muted}>Sin pedidos entregados o finalizados registrados.</p>}
          <p className="alento-ui-label mt-3 text-[var(--muted)]">Últimos {data.historyLimit ?? 12} pedidos entregados o finalizados. Los precios son históricos, no cotizaciones actuales.</p>
        </section>
        <footer className="alento-ui-label text-[var(--muted)]">Consulta de solo lectura{data.generatedAt ? " · Actualizada " + date(data.generatedAt, true) : ""}</footer>
      </div>}
    </div>
  </main>;
}
