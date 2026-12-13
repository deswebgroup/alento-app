"use client";

import { Bell, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { disableWebPush, enableWebPush, loadWebPushState, type WebPushCapability } from "@/lib/webPushClient";
import { KITCHEN_VOICE_SAMPLE, newKitchenAnnouncements, type KitchenAnnouncement, type KitchenVoiceMode } from "@/lib/kitchenSpeech";
import { createKitchenAudioQueue, playKitchenTone, speakKitchenText, waitForAudio } from "@/lib/kitchenAudio";

const PUSH_ENDPOINT = "/api/push?scope=staff";
const SOUND_KEY = "alento-kitchen-order-sound";
const MODE_KEY = "alento-kitchen-voice-mode";
const VOLUME_KEY = "alento-kitchen-voice-volume";
const MODES: { value: KitchenVoiceMode; title: string; description: string }[] = [
  { value:"tone", title:"Sonido tradicional", description:"Conserva la alerta original." },
  { value:"summary", title:"Voz resumida", description:"Pedido, cantidades, tamaños y bordes." },
  { value:"detail", title:"Voz detallada", description:"También sabores, ingredientes y notas." },
];

function store(key: string,value: string) {
  try { window.localStorage.setItem(key,value); } catch { /* local preference unavailable */ }
}

export default function KitchenOrderAlerts({orders,ready,onIncomingPush}: {
  orders: KitchenAnnouncement[];
  ready: boolean;
  onIncomingPush?: () => void;
}) {
  const [pushState,setPushState] = useState<WebPushCapability>("loading");
  const [publicKey,setPublicKey] = useState("");
  const [soundEnabled,setSoundEnabled] = useState(false);
  const [mode,setMode] = useState<KitchenVoiceMode>("tone");
  const [volume,setVolume] = useState(100);
  const [preferencesReady,setPreferencesReady] = useState(false);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [audioMessage,setAudioMessage] = useState("");
  const [playing,setPlaying] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contextRef = useRef<AudioContext|null>(null);
  const knownRef = useRef<Set<number>|null>(null);
  const visibleRef = useRef<Map<number,KitchenAnnouncement>>(new Map());
  const queueRef = useRef<ReturnType<typeof createKitchenAudioQueue>|null>(null);

  const unlockAudio = useCallback(() => {
    try {
      const Ctor = window.AudioContext || (window as Window & {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (!contextRef.current && Ctor) contextRef.current = new Ctor();
      if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
      const context = contextRef.current;
      if (context && context.state === "suspended") void context.resume().catch(()=>undefined);
      return context;
    } catch { return null; }
  }, []);

  const getQueue = useCallback(() => {
    if (!queueRef.current) queueRef.current = createKitchenAudioQueue(async (task,signal) => {
      if (signal.aborted) return;
      // Skip an order that left the board while waiting; read the latest visible snapshot.
      const current = task.orderId === undefined ? undefined : visibleRef.current.get(task.orderId);
      if (task.orderId !== undefined && !current) return;
      const text = current ? (task.mode === "detail" ? current.detail : current.summary) : task.text;
      setPlaying(true);
      try {
        const context = unlockAudio();
        if (context?.state === "suspended") await waitForAudio(300,signal);
        if (signal.aborted) return;
        if (task.mode === "tone") {
          if (context?.state === "running") await playKitchenTone(context,task.volume,false,signal);
          else setAudioMessage("Toca Probar anuncio para habilitar el sonido del navegador.");
        } else {
          if (context?.state === "running") await playKitchenTone(context,task.volume,true,signal);
          if (signal.aborted) return;
          const spoken = await speakKitchenText(text,task.volume,signal).catch(()=>false);
          if (!spoken && !signal.aborted) {
            setAudioMessage("No se pudo reproducir la voz. Se intentará el sonido tradicional. Verifica una voz en español instalada en el dispositivo.");
            if (context?.state === "running") await playKitchenTone(context,task.volume,false,signal);
          } else if (!signal.aborted) setAudioMessage("");
        }
      } finally { if (!signal.aborted) setPlaying(false); }
    });
    return queueRef.current;
  }, [unlockAudio]);

  const enqueue = useCallback((order:KitchenAnnouncement, selectedMode:KitchenVoiceMode, selectedVolume:number) => {
    getQueue().enqueue({mode:selectedMode,text:selectedMode==="detail"?order.detail:order.summary,volume:selectedVolume/100,orderId:order.id>0?order.id:undefined});
  },[getQueue]);

  useEffect(() => {
    let disposed=false;
    try {
      setSoundEnabled(window.localStorage.getItem(SOUND_KEY)==="1");
      const stored=window.localStorage.getItem(MODE_KEY);
      if (stored==="tone"||stored==="summary"||stored==="detail") setMode(stored);
      const raw=window.localStorage.getItem(VOLUME_KEY);
      if (raw!==null && Number.isFinite(Number(raw))) setVolume(Math.max(0,Math.min(100,Number(raw))));
    } catch { /* default preferences */ }
    setPreferencesReady(true);
    void loadWebPushState(PUSH_ENDPOINT).then(result=>{
      if (!disposed) {setPushState(result.state);setPublicKey(result.publicKey);}
    }).catch(()=>{
      if (!disposed) {setPushState("off");setMessage("No fue posible consultar Push. El audio local sigue disponible.");}
    });
    return ()=>{disposed=true;queueRef.current?.stop();queueRef.current=null;const context=contextRef.current;contextRef.current=null;if(context)void context.close().catch(()=>undefined);};
  },[]);

  useEffect(()=>{
    if (!soundEnabled) return;
    const unlock=()=>{unlockAudio();};
    window.addEventListener("pointerdown",unlock,{once:true});
    window.addEventListener("keydown",unlock,{once:true});
    return ()=>{window.removeEventListener("pointerdown",unlock);window.removeEventListener("keydown",unlock);};
  },[soundEnabled,unlockAudio]);

  useEffect(()=>{
    if (!ready || !preferencesReady) return;
    const arrivals=newKitchenAnnouncements(knownRef.current,orders);
    knownRef.current=new Set(orders.map(order=>order.id));
    visibleRef.current=new Map(orders.map(order=>[order.id,order]));
    if (soundEnabled) for (const order of arrivals) enqueue(order,mode,volume);
  },[orders,ready,preferencesReady,soundEnabled,mode,volume,enqueue]);

  // Push wakes the existing data refresh; only visible arrivals trigger audio.
  // This avoids a second announcement and respects scheduled orders.
  useEffect(()=>{
    if (!("serviceWorker" in navigator)) return;
    const onMessage=(event:MessageEvent)=>{
      const data=event.data as {type?:string;payload?:{kind?:string}};
      if(data?.type==="ALENTO_PUSH" && data.payload?.kind==="KITCHEN_ORDER") onIncomingPush?.();
    };
    navigator.serviceWorker.addEventListener("message",onMessage);
    return ()=>navigator.serviceWorker.removeEventListener("message",onMessage);
  },[onIncomingPush]);

  async function enableAlerts() {
    if (busy) return;
    unlockAudio();
    setSoundEnabled(true);store(SOUND_KEY,"1");setBusy(true);setMessage("");
    try {
      if (pushState==="unsupported"||pushState==="unconfigured"||pushState==="denied") {
        setMessage("Audio activo. Push no está disponible en este dispositivo.");return;
      }
      if(pushState!=="on") {
        const config=publicKey?{publicKey}:await loadWebPushState(PUSH_ENDPOINT);
        if(config.publicKey) {
          setPublicKey(config.publicKey);
          const result=await enableWebPush(PUSH_ENDPOINT,config.publicKey);
          setPushState(result.enabled?"on":result.denied?"denied":"off");
          setMessage(result.enabled?"Push y audio activos.":"Audio activo. No se activó Push.");
        } else setMessage("Audio activo. Falta configurar Push.");
      } else setMessage("Push y audio activos.");
    } catch {setMessage("Audio activo. No fue posible activar Push.");}
    finally {setBusy(false);}
  }

  async function disableAlerts() {
    if (busy) return;
    setSoundEnabled(false);store(SOUND_KEY,"0");queueRef.current?.stop();setPlaying(false);setBusy(true);setMessage("");
    try {await disableWebPush(PUSH_ENDPOINT);setPushState("off");setMessage("Alertas desactivadas en este dispositivo.");}
    catch {setMessage("Audio desactivado. No fue posible desactivar Push.");}
    finally {setBusy(false);}
  }

  const active=soundEnabled || pushState==="on";
  return <>
    <button type="button" aria-label="Configurar alertas de Cocina" title={soundEnabled?"Audio de Cocina activo":"Configurar alertas de Cocina"}
      onClick={()=>dialogRef.current?.showModal()}
      className={"relative flex h-[56px] w-[76px] shrink-0 items-center justify-center rounded-[16px] border transition "+(active?"border-emerald-300/30 bg-emerald-400/[0.12] text-emerald-300":"border-white/14 bg-white/[0.08] text-white/80")}>
      {mode==="tone"?<Bell className="h-[22px] w-[22px]"/>:<Volume2 className="h-[22px] w-[22px]"/>}
      <span aria-hidden="true" className={"absolute right-2.5 top-2.5 h-2 w-2 rounded-full "+(soundEnabled?"bg-emerald-400":active?"bg-amber-300":"bg-white/30")}/>
    </button>
    <dialog ref={dialogRef} aria-label="Alertas de Cocina" className="m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-0 text-neutral-950 shadow-2xl backdrop:bg-black/60">
      <div className="flex items-center justify-between gap-2 border-b border-red-600 bg-[#151517] p-4 text-white">
        <h2 className="alento-ui-title font-bold">Alertas de Cocina</h2>
        <button type="button" onClick={()=>dialogRef.current?.close()} className="min-h-12 rounded-lg px-3 alento-ui-body text-white">Cerrar</button>
      </div>
      <div className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><p className="alento-ui-status font-bold">{soundEnabled?"Audio activo":"Audio desactivado"}</p><p className="alento-ui-control text-neutral-600">Push: {pushState==="on"?"activo":pushState==="loading"?"consultando":"no activo"}</p></div>
          <button type="button" disabled={busy||!preferencesReady||pushState==="loading"} onClick={()=>void(active?disableAlerts():enableAlerts())}
            className={"min-h-12 rounded-xl px-4 alento-ui-body font-bold text-white disabled:opacity-50 "+(active?"bg-neutral-800":"bg-red-700")}>{active?"Desactivar alertas":"Activar alertas"}</button>
          {!soundEnabled && pushState==="on" && <button type="button" onClick={()=>void enableAlerts()} disabled={busy} className="min-h-12 rounded-xl border border-red-600 px-3 alento-ui-body text-red-700">Activar audio</button>}
        </div>
        <fieldset className="space-y-2"><legend className="mb-2 alento-ui-status font-bold">Modo de sonido</legend>
          {MODES.map(option=><label key={option.value} className={"flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border p-3 "+(mode===option.value?"border-red-600 bg-red-50":"border-neutral-300")}>
            <input type="radio" name="kitchen-voice-mode" value={option.value} checked={mode===option.value} onChange={()=>{setMode(option.value);store(MODE_KEY,option.value);}} className="h-5 w-5 accent-red-600"/>
            <span><span className="block alento-ui-body font-bold">{option.title}</span><span className="block alento-ui-control text-neutral-600">{option.description}</span></span>
          </label>)}
        </fieldset>
        <label className="block alento-ui-body font-bold">Volumen: {volume}%<input type="range" min={0} max={100} step={5} value={volume} onChange={event=>{const value=Number(event.target.value);setVolume(value);store(VOLUME_KEY,String(value));}} className="mt-2 w-full accent-red-600"/></label>
        <button type="button" disabled={playing||!preferencesReady} onClick={()=>{unlockAudio();setAudioMessage("");enqueue(KITCHEN_VOICE_SAMPLE,mode,volume);}} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-red-700 px-3 alento-ui-body font-bold text-white disabled:opacity-50"><Volume2 className="h-5 w-5"/>{playing?"Reproduciendo…":"Probar anuncio"}</button>
        <p className="alento-ui-control text-neutral-600">La prueba no crea pedidos. La voz requiere Cocina abierta y una voz local en español instalada. Verifica el audio al iniciar la jornada.</p>
        {message&&<p role="status" className="alento-ui-control text-neutral-700">{message}</p>}
        {audioMessage&&<p role="status" className="rounded-lg bg-amber-50 p-2 alento-ui-control text-amber-900">{audioMessage}</p>}
      </div>
    </dialog>
  </>;
}
