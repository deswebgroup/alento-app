"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import PushCampaignManager from "@/components/PushCampaignManager";
import WhatsAppMarketingManager from "@/components/WhatsAppMarketingManager";
import {
  BellRing, MessageCircle, Workflow, Settings, Image as ImageIcon, Send, X,
  Link as LinkIcon, Clock, CheckCircle2, AlertCircle, Copy, Upload,
  ShoppingBag, Pizza, Bike, Truck, MapPin, PackageCheck, Star, Layers, PauseCircle,
} from "lucide-react";
import {
  automationCounts, automationEnabledPercent, automationResult, canActivateAutomation, canTestAutomation,
  hasAutomationChanges, webhookPath, type AutomationConfig,
} from "@/lib/notificationUi";

type NotificationArea = "PUSH" | "CAMPAIGNS" | "WHATSAPP";

const eventDetails = {
  order_created: { description: "Creación desde POS o web", Icon: ShoppingBag },
  order_ready_pickup_store: { description: "Local y recoger", Icon: Pizza },
  order_driver_assigned: { description: "Asignación de domicilio", Icon: Bike },
  order_out_for_delivery: { description: "Inicio del domicilio", Icon: Truck },
  order_arrived: { description: "Llegada al domicilio", Icon: MapPin },
  order_finalized: { description: "Cierre del pedido", Icon: PackageCheck },
  google_review: { description: "Primera compra · 60 minutos", Icon: Star },
} as const;

function detail(id: string) {
  return eventDetails[id as keyof typeof eventDetails] || { description: "Evento operativo", Icon: MessageCircle };
}

const control = "alento-ui-control inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-neutral-800 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-800 disabled:cursor-not-allowed disabled:opacity-50";
const field = "alento-ui-control min-w-0 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neutral-800 disabled:bg-neutral-100";

function NotificationAreaTabs({ value, onChange }: { value: NotificationArea; onChange: (value: NotificationArea) => void }) {
  const options = [
    { id: "WHATSAPP", label: "Automatizaciones WhatsApp", Icon: Workflow },
    { id: "PUSH", label: "Push PWA", Icon: BellRing },
    { id: "CAMPAIGNS", label: "Campañas WhatsApp", Icon: MessageCircle },
  ] as const;
  return <div className="space-y-3">
    <header className="rounded-2xl bg-[linear-gradient(110deg,#111,#171717_58%,#641018)] px-4 py-3.5 text-white sm:px-5">
      <p className="alento-ui-label uppercase tracking-wider text-[#ffcc00]">Alentó Pizza · Comunicaciones</p>
      <h1 className="alento-ui-title mt-1">Marketing y comunicaciones</h1>
      <p className="alento-ui-body mt-1 text-white/85">Campañas, recuperación de clientes y avisos automáticos.</p>
    </header>
    <nav aria-label="Canales de comunicación" className="grid grid-cols-3 gap-1 rounded-xl border border-neutral-200 bg-white p-1.5 sm:flex">
      {options.map(({ id, label, Icon }) => <button key={id} type="button" onClick={() => onChange(id)} aria-current={value === id ? "page" : undefined}
        className={"alento-ui-control flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-center leading-tight sm:flex-row sm:px-4 " + (value === id ? "bg-[#ffcc00] text-neutral-950" : "text-neutral-700 hover:bg-neutral-100")}>
        <Icon size={18} aria-hidden="true" className="shrink-0" /><span>{label}</span>
      </button>)}
    </nav>
  </div>;
}

function Switch({ checked, disabled, onChange, label }: { checked: boolean; disabled?: boolean; onChange: () => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={onChange}
    className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-800 disabled:cursor-not-allowed disabled:opacity-50">
    <span aria-hidden="true" className={"relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors " + (checked ? "bg-emerald-600" : "bg-neutral-400")}>
      <span className={"h-5 w-5 rounded-full bg-white shadow-sm transition-transform " + (checked ? "translate-x-5" : "translate-x-0")} />
    </span>
    <span className={"alento-ui-control " + (checked ? "text-emerald-800" : "text-neutral-600")}>{checked ? "Activa" : "Inactiva"}</span>
  </button>;
}

function Result({ result, full = false }: { result: AutomationConfig["lastResult"]; full?: boolean }) {
  const status = automationResult(result);
  const Icon = status.tone === "success" ? CheckCircle2 : status.tone === "warning" ? AlertCircle : Clock;
  const color = status.tone === "success" ? "text-emerald-800" : status.tone === "warning" ? "text-amber-800" : "text-neutral-600";
  const time = result?.finishedAt ? new Date(result.finishedAt) : null;
  return <div className="min-w-0 space-y-1">
    <p className={"alento-ui-control flex items-center gap-1.5 " + color}><Icon size={15} className="shrink-0" aria-hidden="true" />{status.label}</p>
    {time && !Number.isNaN(time.getTime()) && <p className="alento-ui-label text-neutral-500">{time.toLocaleString("es-CO", { timeZone: "America/Bogota", dateStyle: "short", timeStyle: "short" })} · {result?.test ? "Prueba" : "Automático"}</p>}
    {full && status.tone === "success" && <p className="alento-ui-body text-neutral-600">La recepción en WhatsApp aún debe verificarse.</p>}
    {full && result?.reason && status.tone !== "success" && <p className="alento-ui-body break-words text-amber-900">{result.reason}</p>}
  </div>;
}

function ConfigurationDialog({ children, busy, close }: { children: ReactNode; busy: boolean; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    return () => { if (dialog.open) dialog.close(); previous?.focus(); };
  }, []);
  return <dialog ref={ref} aria-labelledby="automation-dialog-title"
    onCancel={e => { e.preventDefault(); if (!busy) close(); }}
    className="fixed inset-0 m-auto max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-4xl overflow-hidden rounded-2xl border border-neutral-200 bg-white p-0 text-neutral-900 shadow-2xl backdrop:bg-black/55 sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100%-2rem)]">
    <div className="flex max-h-[calc(100dvh-1rem)] flex-col sm:max-h-[calc(100dvh-2rem)]">{children}</div>
  </dialog>;
}

async function request(url: string, options?: RequestInit) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "No fue posible completar la operación.");
  return data;
}
const api = "/api/notification-templates";
const json = (method: string, body: unknown) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export default function NotificationsPage() {
  const [area, setArea] = useState<NotificationArea>("WHATSAPP");
  const [templates, setTemplates] = useState<AutomationConfig[]>([]);
  const [selected, setSelected] = useState<AutomationConfig | null>(null);
  const [webhook, setWebhook] = useState("");
  const [active, setActive] = useState(false);
  const [phone, setPhone] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const counts = automationCounts(templates);
  const statsReady = !loading && !(error && !templates.length);
  const enabledPercent = statsReady ? automationEnabledPercent(counts) : null;
  const dirty = selected ? hasAutomationChanges(selected, webhook, active) : false;

  async function reload() {
    const d = await request(api, { cache: "no-store" });
    setTemplates(d.templates as AutomationConfig[]);
    return d.templates as AutomationConfig[];
  }
  useEffect(() => {
    let canceled = false;
    fetch(api, { cache: "no-store" }).then(async r => {
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      if (!canceled) setTemplates(d.templates);
    }).catch(() => { if (!canceled) setError("No fue posible cargar las automatizaciones."); })
      .finally(() => { if (!canceled) setLoading(false); });
    return () => { canceled = true; };
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function open(t: AutomationConfig) {
    setSelected(t); setWebhook(t.webhookUrl || t.suggestedWebhook); setActive(t.active);
    setPhone(""); setConfirmed(false); setError(""); setMessage("");
  }
  function close() {
    if (busyRef.current) return;
    if (dirty && !window.confirm("Tienes cambios sin guardar. ¿Salir sin guardarlos? Las imágenes que ya guardaste se conservan.")) return;
    setSelected(null); setError(""); setMessage("");
  }
  async function perform(action: () => Promise<void>) {
    if (busyRef.current) return;
    busyRef.current = true; setBusy(true); setError(""); setMessage("");
    try { await action(); }
    catch (e) { setError(e instanceof Error ? e.message : "Error inesperado."); }
    finally { busyRef.current = false; setBusy(false); }
  }
  async function save() {
    if (!selected) return;
    if (active !== selected.active && !window.confirm(active ? "¿Activar esta automatización para los próximos eventos reales?" : "¿Desactivar esta automatización?")) return;
    await request(api, json("PATCH", { id: selected.id, webhookUrl: webhook.trim(), active }));
    setTemplates(prev => prev.map(t => t.id === selected.id ? {...t, webhookUrl: webhook.trim(), active} : t));
    setSelected(null);
    setMessage("Configuración guardada.");
    await reload();
  }
  function quickToggle(t: AutomationConfig) {
    if (busyRef.current) return;
    if (!t.active && !canActivateAutomation(t)) { open(t); setActive(true); return; }
    if (!window.confirm(t.active ? "¿Desactivar " + t.title + "?" : "¿Activar " + t.title + " para los próximos eventos reales?")) return;
    void perform(async () => {
      await request(api, json("PATCH", { id: t.id, webhookUrl: t.webhookUrl || "", active: !t.active }));
      setTemplates(prev => prev.map(item => item.id === t.id ? {...item, active: !t.active} : item));
      setMessage("Automatización " + (!t.active ? "activada." : "desactivada."));
      await reload();
    });
  }
  async function upload(file: File) {
    if (!selected) return;
    if (!window.confirm("La imagen se guardará de inmediato y la automatización quedará desactivada hasta que vuelvas a activarla. ¿Continuar?")) return;
    const form = new FormData();
    form.append("file", file); form.append("templateId", selected.id);
    const data = await request("/api/notification-images", { method: "POST", body: form });
    const next = {...selected, headerImageUrl: data.url, active: false};
    setSelected(next); setActive(false);
    setTemplates(prev => prev.map(t => t.id === next.id ? next : t));
    setMessage("Imagen guardada. Activa nuevamente cuando esté lista.");
    const updated = await reload();
    setSelected(updated.find(t => t.id === selected.id) || next);
  }
  async function test() {
    if (!selected || !canTestAutomation(selected, webhook, phone, confirmed)) return;
    try {
      await request(api, json("POST", { id: selected.id, phone: phone.trim(), confirm: confirmed }));
      setMessage("n8n confirmó la ejecución. Verifica la recepción en WhatsApp.");
    } finally {
      const updated = await reload();
      setSelected(updated.find(t => t.id === selected.id) || selected);
    }
  }
  async function copyWebhook() {
    await navigator.clipboard.writeText(webhook);
    setMessage("Webhook copiado.");
  }

  return <main className="w-full min-w-0 space-y-4 p-3 sm:p-4 lg:p-5">
    <NotificationAreaTabs value={area} onChange={setArea} />
    {area === "PUSH" ? <PushCampaignManager /> : area === "CAMPAIGNS" ? <WhatsAppMarketingManager /> : <>
      <section aria-label="Automatizaciones WhatsApp" className="space-y-2">
        <header className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neutral-900 text-[#ffcc00]">
                <Workflow size={24} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="alento-ui-title">Automatizaciones WhatsApp</h2>
                <p className="alento-ui-body text-neutral-600">Gestión de eventos y envíos automáticos</p>
              </div>
            </div>
            <span className="alento-ui-control inline-flex shrink-0 items-center gap-2 rounded-lg border border-neutral-200 px-3 py-1.5 text-neutral-800">
              <Workflow size={17} className="text-red-600" aria-hidden="true" />n8n
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 border-t border-neutral-200 pt-3 sm:gap-4">
            {[
              { label: "Total", value: counts.total, Icon: Layers, iconClass: "bg-[#fff5cf] text-amber-800", valueClass: "text-neutral-900" },
              { label: "Activas", value: counts.active, Icon: CheckCircle2, iconClass: "bg-emerald-50 text-emerald-700", valueClass: "text-emerald-800" },
              { label: "Inactivas", value: counts.inactive, Icon: PauseCircle, iconClass: "bg-neutral-100 text-neutral-600", valueClass: "text-neutral-600" },
            ].map(({ label, value, Icon, iconClass, valueClass }) => (
              <div key={label} className="flex min-w-0 flex-col items-center gap-1 text-center sm:flex-row sm:gap-3 sm:text-left">
                <span className={"flex h-9 w-9 shrink-0 items-center justify-center rounded-lg " + iconClass}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="alento-ui-label text-neutral-600">{label}</p>
                  <p className={"alento-ui-title tabular-nums " + valueClass}>{statsReady ? value : "—"}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="alento-ui-label text-neutral-600">Automatizaciones habilitadas</span>
              <span className={"alento-ui-control tabular-nums " + (enabledPercent === null ? "text-neutral-500" : "text-emerald-800")}>{enabledPercent === null ? "—" : enabledPercent + "%"}</span>
            </div>
            {enabledPercent === null ? (
              <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-neutral-200" />
            ) : (
              <div role="progressbar" aria-label="Porcentaje de automatizaciones habilitadas" aria-valuemin={0} aria-valuemax={100} aria-valuenow={enabledPercent} className="h-1.5 overflow-hidden rounded-full bg-neutral-200">
                <div className="h-full rounded-full bg-emerald-600 transition-[width]" style={{ width: enabledPercent + "%" }} />
              </div>
            )}
          </div>
        </header>
        {error && !selected && <p role="alert" className="alento-ui-body rounded-xl border border-red-200 bg-red-50 p-3 text-red-800">{error}</p>}
        {message && !selected && <p role="status" className="alento-ui-body rounded-xl border border-neutral-200 bg-white p-3">{message}</p>}
        {loading ? <p role="status" className="alento-ui-body rounded-xl bg-white p-4">Cargando automatizaciones…</p> : templates.length === 0 ? <p className="alento-ui-body rounded-xl bg-white p-4">{error ? "Vuelve a cargar la página para consultar las automatizaciones." : "No hay automatizaciones registradas."}</p> :
          <div className="space-y-2">
            <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] items-center gap-4 rounded-xl bg-neutral-900 px-4 py-2.5 text-white lg:grid">
              <span className="alento-ui-label">EVENTO / WEBHOOK</span>
              <span className="alento-ui-label">ÚLTIMO INTENTO</span>
              <span className="alento-ui-label min-w-[220px] text-right">ESTADO Y ACCIONES</span>
            </div>
            {templates.map(t => {
              const { description, Icon } = detail(t.id);
              return <article key={t.id} className={"grid min-w-0 grid-cols-1 items-center gap-3 rounded-xl border border-neutral-200 border-l-[3px] bg-white px-3 py-3 shadow-sm sm:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] lg:gap-4 lg:px-4 " + (t.active ? "border-l-emerald-500" : "border-l-neutral-300")}>
                <div className="flex min-w-0 items-center gap-3">
                  <div className={"flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl " + (t.active ? "bg-emerald-50 text-emerald-700" : "bg-neutral-100 text-neutral-500")}>
                    <Icon size={23} aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="alento-ui-status break-words">{t.title}</h3>
                    <p className="alento-ui-control text-neutral-600">{description} · {t.audience === "DRIVER" ? "Repartidor" : "Cliente"}</p>
                    <p title={t.webhookUrl || undefined} className="alento-ui-label mt-1 flex min-w-0 items-center gap-1 text-neutral-500"><LinkIcon size={12} className="shrink-0" /><span className="truncate">{webhookPath(t.webhookUrl)}</span></p>
                  </div>
                </div>
                <div className="min-w-0 border-t border-neutral-100 pt-2 sm:col-start-1 lg:col-start-auto lg:border-0 lg:pt-0"><Result result={t.lastResult} /></div>
                <div className="flex items-center justify-between gap-2 border-t border-neutral-100 pt-2 sm:col-start-2 sm:row-start-1 sm:row-span-2 sm:flex-col sm:border-0 sm:pt-0 lg:col-start-auto lg:row-auto lg:flex-row lg:justify-end">
                  <Switch checked={t.active} disabled={busy} onChange={() => quickToggle(t)} label={"Activar o desactivar " + t.title} />
                  <button type="button" disabled={busy} className={control + " border-[#e0bd39] bg-[#fff9dd] hover:bg-[#fff1a6]"} onClick={() => open(t)}><Settings size={16} aria-hidden="true" />Configurar</button>
                </div>
              </article>;
            })}
          </div>}
      </section>

      {selected && <ConfigurationDialog busy={busy} close={close}>
        <header className="flex shrink-0 items-start justify-between gap-3 bg-[linear-gradient(110deg,#111,#171717_58%,#641018)] px-4 py-4 text-white sm:px-5">
          <div className="min-w-0">
            <p className="alento-ui-label uppercase tracking-wider text-[#ffcc00]">Automatizaciones · WhatsApp</p>
            <h2 id="automation-dialog-title" className="alento-ui-title mt-1 break-words">{selected.title}</h2>
            <p className="alento-ui-body mt-1 text-white/85">Destinatario: {selected.audience === "DRIVER" ? "Repartidor" : "Cliente"} · {detail(selected.id).description}</p>
          </div>
          <button type="button" aria-label="Cerrar configuración" disabled={busy} onClick={close} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 hover:bg-white/15 focus-visible:outline-2 disabled:opacity-50"><X size={20} /></button>
        </header>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-3 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2">
            <div className="min-w-0 flex-1"><h3 className="alento-ui-status">Activación</h3><p className="alento-ui-body text-neutral-600">{selected.id === "google_review" ? "60 minutos después del cierre de la primera compra." : "Ejecutar el webhook cuando ocurra el evento."}</p></div>
            <Switch checked={active} disabled={busy} onChange={() => setActive(v => !v)} label="Activar automatización" />
          </div>
          <div className="rounded-xl border border-neutral-200 p-3">
            <label htmlFor="automation-webhook" className="alento-ui-label uppercase text-neutral-600">Webhook de producción</label>
            <div className="mt-1.5 flex items-center gap-2">
              <input id="automation-webhook" type="url" className={field} value={webhook} disabled={busy} onChange={e => setWebhook(e.target.value)} />
              <button type="button" className={control + " shrink-0"} aria-label="Copiar webhook" title="Copiar webhook" disabled={busy || !webhook} onClick={() => void perform(copyWebhook)}><Copy size={17} /></button>
            </div>
            <p className="alento-ui-label mt-2 text-neutral-500">{webhook.trim() !== (selected.webhookUrl || "").trim() ? "Guarda el webhook antes de realizar la prueba." : "URL guardada en Alentó."}</p>
          </div>
          <div className={"grid min-w-0 grid-cols-1 gap-3 " + (selected.requiresImage !== false ? "md:grid-cols-2" : "")}>
            {selected.requiresImage !== false && <section className="min-w-0 space-y-2 rounded-xl border border-neutral-200 p-3">
              <h3 className="alento-ui-status">Imagen del encabezado</h3>
              <div className="flex aspect-video max-h-56 w-full items-center justify-center overflow-hidden rounded-lg bg-neutral-100">
                {selected.headerImageUrl ? <img src={selected.headerImageUrl} alt={"Encabezado de " + selected.title} className="h-full w-full object-contain" /> : <div className="flex flex-col items-center gap-2 text-neutral-500"><ImageIcon size={30} /><p className="alento-ui-body">Sin imagen configurada</p></div>}
              </div>
              <label className={control + " w-full cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 " + (busy ? "pointer-events-none opacity-50" : "")}>
                <Upload size={16} />Cambiar imagen
                <input type="file" aria-label="Cambiar imagen del encabezado" accept="image/jpeg,image/png,image/webp" disabled={busy} className="sr-only" onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void perform(() => upload(file)); }} />
              </label>
              <p className="alento-ui-label text-neutral-500">JPG, PNG o WebP · máximo 8 MB. Guardar una imagen desactiva el evento hasta nueva activación.</p>
            </section>}
            <section className="min-w-0 space-y-3 rounded-xl border border-neutral-200 p-3">
              <h3 className="alento-ui-status flex items-center gap-2"><Send size={17} />Probar envío</h3>
              <p className="alento-ui-body text-neutral-600">Prueba real con datos ficticios y enlaces no válidos. No crea pedidos.</p>
              <div><label htmlFor="automation-phone" className="alento-ui-label text-neutral-600">Número de WhatsApp</label>
                <input id="automation-phone" type="tel" placeholder="+57 300 123 4567" value={phone} disabled={busy} onChange={e => { setPhone(e.target.value); setConfirmed(false); }} className={field + " mt-1"} /></div>
              <label className="alento-ui-body flex items-start gap-2 text-neutral-700"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e => setConfirmed(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600" />Confirmo que el número es propio o autorizado para esta prueba.</label>
              <button type="button" disabled={busy || !canTestAutomation(selected, webhook, phone, confirmed)} onClick={() => void perform(test)} className={control + " w-full border-[#e0bd39] bg-[#ffcc00] text-neutral-950 hover:bg-[#f5c000]"}><Send size={16} />Enviar prueba</button>
              <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3"><p className="alento-ui-label mb-1 text-neutral-500">ÚLTIMO INTENTO</p><Result result={selected.lastResult} full /></div>
            </section>
          </div>
          {error && <p role="alert" className="alento-ui-body rounded-xl border border-red-200 bg-red-50 p-3 text-red-800">{error}</p>}
          {message && <p role="status" className="alento-ui-body rounded-xl border border-neutral-200 bg-neutral-50 p-3">{message}</p>}
        </div>
        <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-neutral-200 bg-white px-3 py-3 sm:px-5">
          {dirty && <p className="alento-ui-label mr-auto text-amber-800">Cambios sin guardar</p>}
          <button type="button" disabled={busy} className={control} onClick={close}>Cancelar</button>
          <button type="button" disabled={busy || !dirty} className={control + " border-red-700 bg-red-600 text-white hover:bg-red-700"} onClick={() => void perform(save)}>{busy ? "Procesando…" : "Guardar cambios"}</button>
        </footer>
      </ConfigurationDialog>}
    </>}
  </main>;
}
