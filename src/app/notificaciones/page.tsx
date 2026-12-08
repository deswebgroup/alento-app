"use client";
import { useEffect,useState } from "react";
import PushCampaignManager from "@/components/PushCampaignManager";
import WhatsAppMarketingManager from "@/components/WhatsAppMarketingManager";
import { BellRing,MessageCircle,Workflow,Settings,Image as ImageIcon,Send,X,Link as LinkIcon,Clock } from "lucide-react";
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


type Config={id:string;title:string;audience:"CUSTOMER"|"DRIVER";active:boolean;requiresImage?:boolean;headerImageUrl:string;webhookUrl?:string;suggestedWebhook:string;lastResult?:{state:string;finishedAt:string;test:boolean;reason?:string}};
async function request(url:string,options?:RequestInit){
 const response=await fetch(url,options);
 const data=await response.json();
 if(!response.ok)throw new Error(data.error||"No fue posible completar la operación.");
 return data;
}
const api="/api/notification-templates";
const json=(method:string,body:unknown)=>({method,headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
export default function NotificationsPage(){
 const [area,setArea]=useState<NotificationArea>("WHATSAPP");
 const [templates,setTemplates]=useState<Config[]>([]);
 const [selected,setSelected]=useState<Config|null>(null);
 const [webhook,setWebhook]=useState("");
 const [active,setActive]=useState(false);
 const [phone,setPhone]=useState("");
 const [confirmed,setConfirmed]=useState(false);
 const [busy,setBusy]=useState(false);
 const [loading,setLoading]=useState(true);
 const [message,setMessage]=useState("");
 const [error,setError]=useState("");
 async function reload(){const d=await request(api,{cache:"no-store"});setTemplates(d.templates as Config[]);return d.templates as Config[];}
 useEffect(()=>{fetch(api,{cache:"no-store"}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error);setTemplates(d.templates);}).catch(()=>setError("No fue posible cargar las automatizaciones.")).finally(()=>setLoading(false));},[]);
 function open(t:Config){setSelected(t);setWebhook(t.webhookUrl||t.suggestedWebhook);setActive(t.active);setPhone("");setConfirmed(false);setError("");setMessage("");}
 async function perform(action:()=>Promise<void>){if(busy)return;setBusy(true);setError("");setMessage("");try{await action();}catch(e){setError(e instanceof Error?e.message:"Error inesperado.");}finally{setBusy(false);}}
 async function save(close=true){if(!selected)return;await request(api,json("PATCH",{id:selected.id,webhookUrl:webhook,active}));const updated=await reload();setSelected(close?null:updated.find(t=>t.id===selected.id)||null);setMessage("Configuración guardada.");}
 async function upload(file:File){if(!selected)return;const form=new FormData();form.append("file",file);form.append("templateId",selected.id);await request("/api/notification-images",{method:"POST",body:form});const updated=await reload();setSelected(updated.find(t=>t.id===selected.id)||null);setActive(false);setMessage("Imagen guardada. Automatización desactivada hasta confirmación.");}
 async function test(){if(!selected)return;if(webhook!==selected.webhookUrl)throw new Error("Guarda primero el webhook.");try{await request(api,json("POST",{id:selected.id,phone,confirm:confirmed}));setMessage("Meta aceptó el mensaje. Confirma su recepción en WhatsApp.");}finally{const updated=await reload();setSelected(updated.find(t=>t.id===selected.id)||null);}}
 return <main className="min-h-screen space-y-4 p-4 lg:p-5"><NotificationAreaTabs value={area} onChange={setArea}/>
 {area==="PUSH"?<PushCampaignManager/>:area==="CAMPAIGNS"?<WhatsAppMarketingManager/>:<>
 <header className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-black">Automatizaciones WhatsApp</h2><p className="text-sm text-neutral-600">Envíos directos mediante n8n</p></div><span className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white p-3 font-bold"><Workflow size={18} className="text-red-600"/>Proveedor: n8n</span></header>
 {error&&!selected&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">{error}</p>}
 {message&&!selected&&<p role="status" className="rounded-xl bg-neutral-100 p-3">{message}</p>}
 {loading?<p>Cargando automatizaciones…</p>:<div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">{templates.map(t=><article key={t.id} className="rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm">
 <div className="flex gap-3"><div className="flex h-24 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100">{t.requiresImage!==false&&t.headerImageUrl?<img src={t.headerImageUrl} alt={t.title} className="h-full w-full object-contain"/>:t.requiresImage===false?<MessageCircle size={32}/>:<ImageIcon size={32}/>}</div><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><h3 className="font-black">{t.title}</h3><span className={t.active?"rounded-full bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-800":"rounded-full bg-neutral-100 px-2 py-1 text-xs font-bold text-neutral-600"}>{t.active?"Activa":"Inactiva"}</span></div><p className="mt-1 text-sm">{t.audience==="DRIVER"?"Repartidor":"Cliente"}</p>{t.id==="google_review"&&<p className="flex items-center gap-1 text-xs"><Clock size={14}/>60 minutos después del cierre</p>}<p className="mt-2 flex items-center gap-1 text-xs text-neutral-600"><LinkIcon size={14}/><span className="truncate">{t.webhookUrl?new URL(t.webhookUrl).pathname:"Webhook por configurar"}</span></p></div></div>
 <button className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#ffcc00] bg-[#fff9dd] p-2 font-bold" onClick={()=>open(t)}><Settings size={16}/>Configurar</button></article>)}</div>}
 {selected&&<div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="presentation"><section role="dialog" aria-modal="true" aria-label="Configurar automatización" className="flex h-full w-full max-w-lg flex-col overflow-y-auto bg-white p-5 shadow-xl">
 <div className="flex items-center justify-between"><h2 className="text-xl font-black">Configurar automatización</h2><button aria-label="Cerrar" disabled={busy} onClick={()=>setSelected(null)}><X/></button></div>
 <h3 className="my-3 text-lg font-bold">{selected.title}</h3><p className="text-sm text-neutral-600">Destinatario: {selected.audience==="DRIVER"?"Repartidor":"Cliente"}</p>
 <label className="my-4 flex items-center justify-between border-b pb-3 font-bold">Activar automatización<input type="checkbox" className="h-5 w-5 accent-emerald-600" checked={active} disabled={busy||selected.id==="google_review"} onChange={e=>setActive(e.target.checked)}/></label>
 {selected.id==="google_review"&&<p className="mb-3 text-sm text-amber-800">60 minutos después del cierre. Activación pendiente de consentimiento comercial WhatsApp; puedes realizar pruebas.</p>}
 <label className="text-sm font-bold">Webhook de producción<input type="url" className="mt-1 w-full rounded-xl border border-neutral-300 p-3 text-sm" value={webhook} disabled={busy} onChange={e=>setWebhook(e.target.value)}/></label>
 {selected.requiresImage!==false&&<div className="mt-4"><p className="font-bold">Imagen del encabezado</p>{selected.headerImageUrl&&<img src={selected.headerImageUrl} alt={selected.title} className="mt-2 max-h-48 w-full rounded-xl bg-neutral-100 object-contain"/>}<label className="mt-2 block rounded-xl border p-3 text-sm">Reemplazar imagen<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} className="mt-2 block w-full" onChange={e=>{const file=e.target.files?.[0];if(file)void perform(()=>upload(file));}}/></label></div>}
 <div className="mt-4 space-y-2 rounded-xl border border-neutral-200 p-3"><h3 className="font-bold">Probar envío</h3><p className="text-sm text-neutral-600">Guarda primero el webhook. Prueba real con datos ficticios y enlaces no válidos.</p><input aria-label="WhatsApp de prueba" placeholder="+57 300 123 4567" type="tel" value={phone} disabled={busy} onChange={e=>setPhone(e.target.value)} className="w-full rounded-xl border p-3"/><label className="flex gap-2 text-sm"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/>Confirmo que el número es propio o autorizado para esta prueba.</label><button disabled={busy||!confirmed||!phone||webhook!==selected.webhookUrl} onClick={()=>void perform(test)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#ffcc00] p-3 font-bold disabled:opacity-40"><Send size={16}/>Probar envío</button></div>
 <p className="mt-3 text-sm">Último intento: {selected.lastResult?selected.lastResult.state==="ACCEPTED"?"Aceptado por Meta (entrega sin confirmar)":"Resultado incierto; revisar n8n":"Sin pruebas en Alentó"}</p>
 {selected.lastResult&&<p className="text-xs text-neutral-600">{new Date(selected.lastResult.finishedAt).toLocaleString("es-CO",{timeZone:"America/Bogota"})} · {selected.lastResult.test?"Prueba":"Automático"}</p>}
 {error&&<p role="alert" className="mt-2 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}{message&&<p role="status" className="mt-2 rounded-xl bg-neutral-100 p-3 text-sm">{message}</p>}
 <footer className="mt-auto flex gap-2 pt-4"><button disabled={busy} className="flex-1 rounded-xl border p-3" onClick={()=>setSelected(null)}>Cancelar</button><button disabled={busy} className="flex-1 rounded-xl bg-red-600 p-3 font-bold text-white disabled:opacity-50" onClick={()=>void perform(()=>save())}>{busy?"Procesando…":"Guardar cambios"}</button></footer>
 </section></div>}
 </>}
 </main>;
}
