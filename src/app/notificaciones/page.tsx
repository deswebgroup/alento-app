"use client";
import {useEffect,useState} from "react";
import PushCampaignManager from "@/components/PushCampaignManager";
import WhatsAppMarketingManager from "@/components/WhatsAppMarketingManager";
import {BellRing,MessageCircle,Workflow,Image as ImageIcon,Settings,Send,X} from "lucide-react";
type NotificationArea = "PUSH" | "CAMPAIGNS" | "WHATSAPP";

function NotificationAreaTabs({ value, onChange }: { value: NotificationArea; onChange: (value: NotificationArea) => void }) {
  const options = [
    { id: "PUSH", label: "Push PWA", Icon: BellRing },
    { id: "CAMPAIGNS", label: "Campañas WhatsApp", Icon: MessageCircle },
    { id: "WHATSAPP", label: "Automatizaciones WhatsApp", Icon: Workflow },
  ] as const;
  return <div className="space-y-3">
    <header className="rounded-2xl bg-[linear-gradient(110deg,#111,#171717_58%,#641018)] px-5 py-4 text-white">
      <p className="text-xs font-bold uppercase tracking-wider text-[#ffcc00]">Alentó Pizza</p>
      <h1 className="text-2xl font-black">Marketing y comunicaciones</h1>
      <p className="mt-1 text-sm text-white/85">Campañas, recuperación de clientes y avisos automáticos.</p>
    </header>
    <nav aria-label="Canales de comunicación" className="flex flex-wrap gap-1 rounded-2xl border border-neutral-200 bg-white p-1.5">
      {options.map(({id,label,Icon}) => <button key={id} type="button" onClick={() => onChange(id)} aria-current={value===id?"page":undefined} className={"alento-ui-control flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 " + (value===id?"bg-[#ffcc00] text-neutral-950":"text-neutral-700 hover:bg-neutral-100")}><Icon size={18} aria-hidden="true"/>{label}</button>)}
    </nav>
  </div>;
}


type Template={id:string;title:string;audience:string;active:boolean;webhookUrl:string;headerImageUrl:string;requiresImage?:boolean;lastResult?:{state:string;at:string}};
export default function NotificationsPage(){
 const [area,setArea]=useState<NotificationArea>("PUSH");
 const [items,setItems]=useState<Template[]>([]),[selected,setSelected]=useState<Template|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[phone,setPhone]=useState(""),[enabled,setEnabled]=useState(false);
 async function load(){const r=await fetch("/api/notification-templates",{cache:"no-store"});if(!r.ok)throw new Error("No fue posible cargar.");const d=await r.json();setItems(d.templates);setEnabled(d.enabled);}
 useEffect(()=>{void load().catch(()=>setError("No fue posible cargar las automatizaciones."));},[]);
 async function action(fn:()=>Promise<void>){if(busy)return;setBusy(true);setError("");setNotice("");try{await fn();}catch(e){setError(e instanceof Error?e.message:"Error de operación.");}finally{setBusy(false);}}
 async function request(method:string,data:unknown){const r=await fetch("/api/notification-templates",{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const d=await r.json();if(!r.ok)throw new Error(d.error||"Error de operación.");return d;}
 async function save(t:Template){await request("PATCH",{id:t.id,active:t.active,webhookUrl:t.webhookUrl});await load();setNotice("Configuración guardada.");}
 return <main className="min-h-screen space-y-4 p-4 lg:p-5"><NotificationAreaTabs value={area} onChange={setArea}/>{area==="PUSH"?<PushCampaignManager/>:area==="CAMPAIGNS"?<WhatsAppMarketingManager/>:<>
 <header className="flex flex-wrap items-center justify-between rounded-2xl bg-white border p-4"><div><h2 className="text-2xl font-black">Automatizaciones WhatsApp</h2><p className="text-sm text-neutral-500">Envíos directos mediante n8n</p></div><span className="rounded-lg bg-neutral-100 p-2 font-bold">Proveedor: n8n · {enabled?"Operativo":"Envíos automáticos pausados"}</span></header>
 {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">{error}</p>}{notice&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-emerald-800">{notice}</p>}
 <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{items.map(t=><article key={t.id} className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm"><div className="flex items-start gap-3"><div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100">{t.requiresImage!==false&&t.headerImageUrl?<img alt={t.title} src={t.headerImageUrl} className="h-full w-full object-contain"/>:<Workflow/>}</div><div className="min-w-0 flex-1"><h3 className="font-black">{t.title}</h3><p className="text-xs text-neutral-500">{t.audience==="DRIVER"?"Repartidor":"Cliente"}</p><p className="truncate text-xs" title={t.webhookUrl}>{t.webhookUrl}</p>{t.id==="google_review"&&<p className="text-xs">60 minutos · Consentimiento pendiente</p>}</div><button disabled={busy} aria-label={"Cambiar activación "+t.title} aria-pressed={t.active} onClick={()=>void action(()=>save({...t,active:!t.active}))} className={"rounded-full px-2 py-1 text-xs font-bold "+(t.active?"bg-emerald-100 text-emerald-800":"bg-neutral-100")}>{t.active?"Activa":"Inactiva"}</button></div><button onClick={()=>{setSelected({...t});setPhone("");setError("");setNotice("");}} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-yellow-400 bg-yellow-50 p-2 font-bold"><Settings size={16}/>Configurar</button></article>)}</div>
 {selected&&<div className="fixed inset-0 z-50 flex justify-end bg-black/40"><section role="dialog" aria-modal="true" aria-label="Configurar automatización" className="flex h-full w-full max-w-lg flex-col overflow-y-auto bg-white p-5 shadow-xl"><div className="flex items-center justify-between"><h2 className="text-xl font-black">Configurar automatización</h2><button disabled={busy} onClick={()=>setSelected(null)} aria-label="Cerrar"><X/></button></div><h3 className="mt-5 text-lg font-bold">{selected.title}</h3>
 <label className="mt-4 flex gap-2"><input type="checkbox" checked={selected.active} onChange={e=>setSelected({...selected,active:e.target.checked})}/>Activar automatización</label>
 <label className="mt-4 text-sm font-bold">Webhook de producción<input className="mt-1 w-full rounded-xl border p-3 font-normal" value={selected.webhookUrl} onChange={e=>setSelected({...selected,webhookUrl:e.target.value})}/></label>
 {selected.requiresImage!==false&&<div className="mt-4"><p className="font-bold">Imagen del encabezado</p>{selected.headerImageUrl?<img src={selected.headerImageUrl} alt={selected.title} className="mt-2 aspect-video w-full rounded-xl object-contain bg-neutral-100"/>:<ImageIcon/>}<label className="mt-2 block rounded-xl border p-2">Reemplazar imagen<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{const file=e.target.files?.[0];if(!file)return;void action(async()=>{const form=new FormData();form.append("file",file);form.append("templateId",selected.id);const r=await fetch("/api/notification-images",{method:"POST",body:form});const d=await r.json();if(!r.ok)throw new Error(d.error);setSelected({...selected,headerImageUrl:d.url,active:false});await load();setNotice("Imagen guardada. Automatización desactivada.");});}}/></label></div>}
 <div className="mt-5 rounded-xl border p-3"><p className="font-bold">Probar envío</p><p className="text-xs text-neutral-500">Usa tu propio número. Datos ficticios; los enlaces de prueba no abren pedidos reales. Guarda primero la configuración.</p><input aria-label="WhatsApp de prueba" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+573001234567" className="my-2 w-full rounded-lg border p-2"/><button disabled={busy||!phone} onClick={()=>{if(!window.confirm("¿Enviar un mensaje real de prueba a este número?"))return;void action(async()=>{await request("POST",{id:selected.id,phone,confirm:true});await load();setNotice("Meta aceptó el mensaje; entrega no confirmada.");});}} className="flex w-full items-center justify-center gap-2 rounded-xl border border-yellow-400 p-2 font-bold"><Send size={16}/>Probar envío</button></div>
 <p className="mt-3 text-xs">Último resultado: {items.find(t=>t.id===selected.id)?.lastResult?.state==="ACCEPTED"?"Aceptado por Meta":"Sin aceptación registrada"}</p>{error&&<p role="alert" className="mt-2 text-red-700">{error}</p>}{notice&&<p role="status" className="mt-2 text-emerald-700">{notice}</p>}
 <div className="mt-auto flex gap-2 pt-5"><button disabled={busy} onClick={()=>setSelected(null)} className="flex-1 rounded-xl border p-3">Cerrar</button><button disabled={busy} onClick={()=>void action(()=>save(selected))} className="flex-1 rounded-xl bg-red-600 p-3 font-bold text-white">Guardar cambios</button></div></section></div>}
 </>}</main>;
}
