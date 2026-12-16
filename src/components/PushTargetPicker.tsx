"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_TARGET_CLIENTS, MAX_TARGET_DEVICES } from "@/lib/pushTargetSelection";

type TargetDevice = { id: string; userAgent: string | null; createdAt: string; lastSuccessAt: string | null; customer: { id: number; name: string; phone: string | null } | null };
export type SelectedPushCustomer = { id: number; name: string; phone: string | null; deviceIds: string[] };
const input = "alento-input mt-1.5 min-h-11 w-full rounded-xl px-3 py-2 text-sm";
const action = "min-h-11 rounded-xl bg-[var(--brand-red)] px-4 py-2 font-bold text-white disabled:opacity-40";
function useTargets(mode: "test" | "campaign") {
  const [q, setQ] = useState("");
  const [result, setResult] = useState<{query: string; devices: TargetDevice[]; error: string} | null>(null);
  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/push-campaigns?" + new URLSearchParams({view:"targets", mode, q:query}), {signal:controller.signal, cache:"no-store"});
        const json = await response.json();
        if (!response.ok) throw new Error(json.error || "No fue posible buscar.");
        if (!controller.signal.aborted) setResult({query,devices:json.devices,error:""});
      } catch (error) {
        if (!controller.signal.aborted) setResult({query,devices:[],error:error instanceof Error ? error.message : "No fue posible buscar."});
      }
    }, 200);
    return () => {controller.abort();window.clearTimeout(timer);};
  }, [mode,q]);
  const current = q.trim().length >= 2 && result?.query === q.trim() ? result : null;
  return {q,setQ,devices:current?.devices ?? [],error:current?.error ?? "",loading:q.trim().length >= 2 && !current};
}
function SearchStatus({q,loading,error,empty}: {q:string;loading:boolean;error:string;empty:boolean}) {
  return <p role={error ? "alert" : "status"} className="alento-ui-body text-neutral-600">{error || (q.trim().length < 2 ? "Escribe al menos dos caracteres." : loading ? "Buscando…" : empty ? "No hay suscripciones elegibles." : "")}</p>;
}
export function PushCustomerPicker({selected,onChange}: {selected:SelectedPushCustomer[];onChange:(next:SelectedPushCustomer[])=>void}) {
  const {q,setQ,devices,error,loading}=useTargets("campaign");
  const grouped = new Map<number, SelectedPushCustomer>();
  for (const device of devices) {
    if (!device.customer) continue;
    const item = grouped.get(device.customer.id) ?? {...device.customer, deviceIds:[]};
    item.deviceIds.push(device.id);
    grouped.set(item.id,item);
  }
  const count = selected.reduce((sum,item)=>sum+item.deviceIds.length,0);
  return <section className="rounded-xl border border-neutral-200 p-3 space-y-3">
    <label className="alento-ui-label block">Nombre o teléfono<input className={input} value={q} onChange={event=>setQ(event.target.value)} placeholder="Buscar cliente"/></label>
    <SearchStatus q={q} loading={loading} error={error} empty={!grouped.size}/>
    <div className="max-h-56 overflow-y-auto space-y-1">{Array.from(grouped.values()).map(item=>{
      const checked=selected.some(value=>value.id===item.id);
      return <label key={item.id} className="flex items-center gap-3 rounded-lg border border-neutral-200 p-2">
        <input type="checkbox" checked={checked} disabled={!checked && (selected.length>=MAX_TARGET_CLIENTS || count+item.deviceIds.length>MAX_TARGET_DEVICES)} onChange={()=>onChange(checked?selected.filter(value=>value.id!==item.id):[...selected,item])}/>
        <span className="min-w-0"><span className="alento-ui-control block break-words">{item.name}</span><span className="alento-ui-body block text-neutral-600">{item.phone || "Sin teléfono"} · {item.deviceIds.length} suscripciones</span></span>
      </label>;
    })}</div>
    <p className="alento-ui-control">{selected.length} clientes · {count} suscripciones</p>
    <div className="flex flex-wrap gap-2">{selected.map(item=><button key={item.id} type="button" className="rounded-lg border border-neutral-200 px-3 py-2 text-sm" onClick={()=>onChange(selected.filter(value=>value.id!==item.id))} aria-label={"Retirar "+item.name}>{item.name} ×</button>)}</div>
    <p className="alento-ui-body text-neutral-600">Máximo 50 clientes y 500 suscripciones. El servidor comprobará los destinatarios exactos antes de enviar.</p>
  </section>;
}
function deviceName(ua: string | null) {
  const value=ua || "";
  const platform=/Android/i.test(value)?"Android":/iPhone|iPad/i.test(value)?"iPhone/iPad":/Windows/i.test(value)?"Windows":/Macintosh/i.test(value)?"Mac":"Dispositivo";
  const browser=/Edg\//i.test(value)?"Edge":/Chrome\/|CriOS/i.test(value)?"Chrome":/Safari/i.test(value)?"Safari":/Firefox/i.test(value)?"Firefox":"Navegador";
  return platform+" · "+browser;
}
function localDate(value: string) {return new Intl.DateTimeFormat("es-CO",{dateStyle:"short",timeStyle:"short",timeZone:"America/Bogota"}).format(new Date(value));}
export function PushIndividualTest({onClose}:{onClose:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const lock=useRef(false);
  const {q,setQ,devices,error,loading}=useTargets("test");
  const [selected,setSelected]=useState<TargetDevice|null>(null);
  const [title,setTitle]=useState("Prueba Alentó Mobile");
  const [body,setBody]=useState("Prueba de notificaciones de Alentó.");
  const [confirmed,setConfirmed]=useState(false);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [failure,setFailure]=useState("");
  const [completed,setCompleted]=useState(false);
  useEffect(()=>{dialog.current?.showModal();},[]);
  async function send(){
    if(lock.current || completed || !confirmed || !selected?.customer || !title.trim() || !body.trim())return;
    lock.current=true;setBusy(true);setFailure("");setNotice("");
    try{
      const response=await fetch("/api/push-campaigns",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"test-individual",subscriptionId:selected.id,customerId:selected.customer.id,title,body,confirmedTargetCount:1})});
      const json=await response.json();
      if(!response.ok){if(response.status===409)setSelected(null);throw new Error(json.error || "No se pudo confirmar el envío.");}
      setCompleted(true);
      setNotice("Resultado: "+json.delivery.delivered+" de "+json.delivery.targeted+" aceptadas · "+json.delivery.failed+" fallos. Confirma recepción en el celular.");
    }catch(error){setFailure((error instanceof Error?error.message:"No se confirmó el resultado.")+" Revisa el dispositivo y auditoría antes de repetir.");}
    finally{lock.current=false;setBusy(false);setConfirmed(false);}
  }
  return <dialog ref={dialog} aria-labelledby="push-individual-heading" onCancel={event=>{event.preventDefault();if(!busy)onClose();}} className="m-auto w-[calc(100%-2rem)] max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-4 text-neutral-950 shadow-xl backdrop:bg-black/60 sm:p-5">
    <div className="flex items-center justify-between gap-3"><h2 id="push-individual-heading" className="alento-ui-title">Prueba individual</h2><button type="button" disabled={busy} onClick={onClose} className="min-h-11 px-3" aria-label="Cerrar">×</button></div>
    <p className="alento-ui-body text-neutral-600">Solo clientes con cuenta verificada y permiso comercial vigente. Verifica que el dispositivo sea tuyo y esté autorizado para la prueba. La plataforma es estimada.</p>
    <fieldset disabled={busy||completed} className="space-y-3 mt-3">
      <label className="alento-ui-label block">Nombre o teléfono<input className={input} value={q} onChange={event=>{setQ(event.target.value);setSelected(null);setConfirmed(false);}}/></label>
      <SearchStatus q={q} loading={loading} error={error} empty={!devices.length}/>
      <div className="space-y-2 max-h-52 overflow-y-auto">{devices.map(device=><label key={device.id} className="flex gap-3 items-center rounded-lg border border-neutral-200 p-2"><input type="radio" name="push-test-target" checked={selected?.id===device.id} onChange={()=>{setSelected(device);setConfirmed(false);}}/><span className="min-w-0"><span className="alento-ui-control block">{device.customer?.name} · {deviceName(device.userAgent)}</span><span className="alento-ui-body block text-neutral-600">{device.customer?.phone} · Registro: {localDate(device.createdAt)}</span><span className="alento-ui-body block text-neutral-600">Último aceptado: {device.lastSuccessAt?localDate(device.lastSuccessAt):"Sin confirmar"}</span></span></label>)}</div>
      <label className="alento-ui-label block">Título<input className={input} maxLength={20} value={title} onChange={event=>{setTitle(event.target.value);setConfirmed(false);}}/></label>
      <label className="alento-ui-label block">Mensaje<textarea className={input} maxLength={240} value={body} onChange={event=>{setBody(event.target.value);setConfirmed(false);}}/></label>
      <label className="flex items-center gap-3 rounded-xl bg-neutral-100 p-3 alento-ui-body"><input type="checkbox" checked={confirmed} disabled={!selected} onChange={event=>setConfirmed(event.target.checked)}/>Confirmo envío de prueba a {selected?"1 dispositivo":"un dispositivo seleccionado"}; no a una audiencia.</label>
      <button type="button" className={action+" w-full"} disabled={busy||completed||!selected||!confirmed||!title.trim()||!body.trim()} onClick={()=>void send()}>{busy?"Enviando…":"Enviar prueba individual"}</button>
    </fieldset>
    {notice&&<p role="status" className="mt-3 alento-ui-body text-emerald-700">{notice}</p>}
    {failure&&<p role="alert" className="mt-3 alento-ui-body text-red-700">{failure}</p>}
    <button type="button" disabled={busy} className="mt-2 min-h-11 w-full text-sm font-bold" onClick={onClose}>{completed?"Cerrar":"Cancelar"}</button>
  </dialog>;
}
