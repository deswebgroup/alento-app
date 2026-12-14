"use client";

import Link from "next/link";
import { ChefHat, Flame, PackageCheck, Pizza, Maximize, Minimize, ArrowLeft, WifiOff, ShoppingBag, Store } from "lucide-react";
import { useEffect, useState } from "react";
import { DEFAULT_DISPLAY_SETTINGS, type DisplayOrder, type DisplaySettings, type DisplayStage } from "@/lib/kitchenDisplay";
import { fulfillmentLabel } from "@/lib/orderWorkflow";

const columns = [
  { stage: "PREPARING", title: "Preparación", detail: "Estamos preparando tu pedido", Icon: ChefHat, tone: "border-amber-500/60 bg-amber-950/55 text-amber-200", tile: "border-amber-400/35 bg-black/45", icon: "text-amber-400" },
  { stage: "PREPARED", title: "Horneando", detail: "¡Ya casi está!", Icon: Flame, tone: "border-red-500/60 bg-red-950/65 text-red-100", tile: "border-red-400/35 bg-black/45", icon: "text-orange-400" },
  { stage: "READY", title: "Listo", detail: "¡Tu pedido está listo!", Icon: PackageCheck, tone: "border-lime-400/80 bg-emerald-950/75 text-lime-100 shadow-[0_0_24px_rgba(132,204,22,.18)]", tile: "border-lime-400/80 bg-emerald-950 shadow-[0_0_12px_rgba(132,204,22,.15)]", icon: "text-lime-400" },
] as const;
const pageSize = 5;

export default function CustomerKitchenScreen() {
  const [orders, setOrders] = useState<DisplayOrder[]>([]);
  const [settings, setSettings] = useState<DisplaySettings>(DEFAULT_DISPLAY_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [problem, setProblem] = useState<"" | "connection" | "session">("");
  const [slideIndex, setSlideIndex] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState("");
  const [failedImage, setFailedImage] = useState("");
  const idle = loaded && !problem && orders.length === 0;
  const activeSlides = settings.slides.filter(slide => slide.active);
  const slide = activeSlides[slideIndex % (activeSlides.length || 1)];
  const groups = columns.map(column => orders.filter(order => order.stage === column.stage));
  const pages = Math.max(1, ...groups.map(group => Math.ceil(group.length / pageSize)));

  useEffect(() => {
    let stopped = false;
    let pending = false;
    let controller: AbortController | undefined;
    async function refresh() {
      if (stopped || pending) return;
      pending = true;
      controller = new AbortController();
      const timeout = window.setTimeout(() => controller?.abort(), 8000);
      try {
        const response = await fetch("/api/cocina/pantalla", { cache: "no-store", signal: controller.signal });
        if (stopped) return;
        if (response.status === 401 || response.status === 403) {
          setOrders([]); setProblem("session"); return;
        }
        if (!response.ok) throw new Error("READ");
        const data = await response.json();
        if (!Array.isArray(data.orders)) throw new Error("READ");
        if (!stopped) { setOrders(data.orders); setLoaded(true); setProblem(""); }
      } catch {
        if (!stopped) setProblem("connection");
      } finally {
        window.clearTimeout(timeout); pending = false;
      }
    }
    void refresh();
    const timer = window.setInterval(() => void refresh(), 5000);
    const onVisible = () => { if (!document.hidden) void refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { stopped = true; controller?.abort(); window.clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, []);

  // La publicidad se consulta solo en espera; nunca se incluye en la consulta de pedidos.
  useEffect(() => {
    if (!idle) return;
    let stopped = false;
    let pending = false;
    const controller = new AbortController();
    async function refreshSlides() {
      if (pending || stopped) return;
      pending = true;
      try {
        const response = await fetch("/api/cocina/pantalla/configuracion?display=1", { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("READ");
        const data = await response.json();
        if (!stopped && data.settings) setSettings(data.settings);
      } catch {
        if (!stopped) setSettings(DEFAULT_DISPLAY_SETTINGS);
      } finally { pending = false; }
    }
    void refreshSlides();
    const timer = window.setInterval(() => void refreshSlides(), 60000);
    return () => { stopped = true; controller.abort(); window.clearInterval(timer); };
  }, [idle]);

  useEffect(() => {
    if (!idle || activeSlides.length < 2) return;
    const timer = window.setInterval(() => setSlideIndex(index => (index + 1) % activeSlides.length), settings.seconds * 1000);
    return () => window.clearInterval(timer);
  }, [idle, activeSlides.length, settings.seconds]);

  useEffect(() => {
    if (idle || pages < 2) return;
    const timer = window.setInterval(() => setPageIndex(index => (index + 1) % pages), 8000);
    return () => window.clearInterval(timer);
  }, [idle, pages]);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  async function toggleFullscreen() {
    setFullscreenError("");
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { setFullscreenError("El navegador no permite pantalla completa. Puedes usar su modo de pantalla completa."); }
  }

  return (
    <main className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-[#100b09] text-white [background:radial-gradient(ellipse_at_top_right,#532009_0%,transparent_38%),linear-gradient(135deg,#100b09,#18100b)]">
      {idle && slide && failedImage !== slide.imageUrl ? (
        <div className="relative flex min-h-dvh w-full flex-1 items-center justify-center bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element -- WebP 16:9 preparado y validado por la aplicación. */}
          <img key={slide.id + slideIndex} src={slide.imageUrl} alt="Promoción de Alentó Pizza" onError={() => setFailedImage(slide.imageUrl)} className="max-h-dvh w-full object-contain" />
        </div>
      ) : <>
        <header className="flex items-center gap-3 px-4 py-4 sm:px-7 lg:px-9 lg:py-5">
          <Pizza className="h-12 w-12 shrink-0 text-orange-400 sm:h-16 sm:w-16" aria-hidden="true" />
          <div className="min-w-0">
            <h1 className="text-[clamp(1.8rem,4vw,4.4rem)] font-black leading-none tracking-tight">ALENTÓ <span className="text-orange-400">PIZZA</span></h1>
            <p className="mt-1 text-[clamp(1rem,1.8vw,1.7rem)] font-semibold italic text-amber-100">Tu pedido avanza aquí</p>
          </div>
        </header>
        {problem || !loaded ? (
          <section className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            {problem && <WifiOff className="h-16 w-16 text-amber-400" />}
            <h2 className="text-3xl font-black sm:text-5xl">{problem === "session" ? "Sesión no disponible" : problem ? "Actualización pausada" : "Cargando tus pedidos..."}</h2>
            <p className="max-w-2xl text-lg text-amber-100">{problem === "session" ? "Inicia sesión como Cocina para continuar." : problem ? "Consulta el estado de tu pedido en el mostrador. Estamos intentando reconectar." : "Estamos consultando el estado de la cocina."}</p>
            {problem === "session" && <Link href="/login?next=%2Fcocina%2Fpantalla" className="rounded-xl bg-orange-500 px-5 py-3 font-bold text-black">Iniciar sesión</Link>}
          </section>
        ) : idle ? (
          <section className="flex flex-1 flex-col items-center justify-center gap-5 p-8 text-center">
            <Pizza className="h-32 w-32 text-orange-400 sm:h-48 sm:w-48" aria-hidden="true" />
            <h2 className="text-[clamp(2.5rem,6vw,6.5rem)] font-black leading-tight">¡El sabor que te <span className="text-orange-400">hace volver!</span></h2>
            <p className="text-[clamp(1.2rem,2.5vw,2.4rem)] text-amber-100">Aquí podrás ver el estado de tu pedido.</p>
          </section>
        ) : (
          <div className="grid flex-1 grid-cols-1 gap-3 px-3 pb-5 sm:grid-cols-3 sm:gap-4 sm:px-5 lg:gap-5 lg:px-7">
            {columns.map((column, index) => {
              const group = groups[index];
              const count = Math.max(1, Math.ceil(group.length / pageSize));
              const page = pageIndex % count;
              return <section key={column.stage} className={"relative flex min-h-[220px] flex-col overflow-hidden rounded-[26px] border-2 p-3 sm:p-4 lg:p-5 " + column.tone}>
                <div className="relative z-10 flex flex-col items-center gap-1 text-center">
                  <column.Icon className={"h-11 w-11 sm:h-[clamp(2rem,4vw,5rem)] sm:w-[clamp(2rem,4vw,5rem)] " + column.icon} aria-hidden="true" />
                  <h2 className="text-[clamp(1.25rem,2.7vw,3.5rem)] font-black uppercase leading-tight tracking-tight">{column.title}</h2>
                  <p className="text-[clamp(0.85rem,1.2vw,1.4rem)] font-semibold">{column.detail}</p>
                  <span className="rounded-full bg-black/30 px-3 py-1 text-sm font-bold tabular-nums">{group.length} {group.length === 1 ? "pedido" : "pedidos"}</span>
                </div>
                <div className="relative z-10 mt-3 grid content-start gap-2">
                  {group.slice(page * pageSize, (page + 1) * pageSize).map(order => <OrderTile key={order.code} order={order} tile={column.tile} stage={column.stage} />)}
                  {!group.length && <div className="py-5 text-center text-base font-semibold opacity-70">Sin pedidos en esta etapa</div>}
                </div>
                {count > 1 && <p className="relative z-10 mt-2 text-center text-sm font-bold">{page + 1} / {count}</p>}
                <column.Icon aria-hidden="true" className={"pointer-events-none absolute bottom-1 right-1 h-28 w-28 opacity-[.09] lg:h-48 lg:w-48 " + column.icon} />
              </section>;
            })}
          </div>
        )}
        <footer className="px-4 pb-4 text-center text-sm font-semibold text-amber-100/80 sm:text-lg">Pedidos Local y Recoger en tienda · Alentó Pizza</footer>
      </>}
      <div className="fixed bottom-2 right-2 z-20 flex gap-2 rounded-xl bg-black/70 p-1 opacity-40 transition-opacity hover:opacity-100 focus-within:opacity-100">
        <Link href="/cocina" aria-label="Volver a Cocina" title="Volver a Cocina" className="rounded-lg p-2 text-white"><ArrowLeft size={20} /></Link>
        <button type="button" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? "Salir de pantalla completa" : "Pantalla completa"} title={fullscreen ? "Salir de pantalla completa" : "Pantalla completa"} className="rounded-lg p-2 text-white">{fullscreen ? <Minimize size={20} /> : <Maximize size={20} />}</button>
      </div>
      {fullscreenError && <p role="status" className="fixed bottom-16 right-3 max-w-xs rounded-lg bg-black/90 p-3 text-sm text-white">{fullscreenError}</p>}
    </main>
  );
}

function OrderTile({ order, tile, stage }: { order: DisplayOrder; tile: string; stage: DisplayStage }) {
  const ModeIcon = order.fulfillmentType === "STORE" ? Store : ShoppingBag;
  return <article className={"rounded-2xl border-2 px-2 py-2 text-center " + tile}>
    <p className="break-words text-[clamp(1.8rem,3.6vw,4.3rem)] font-black leading-none tracking-tight text-white tabular-nums">{order.code}</p>
    <span className={"mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[clamp(.85rem,1.1vw,1.25rem)] font-extrabold uppercase " + (stage === "READY" ? "bg-lime-300 text-emerald-950" : "bg-amber-200 text-amber-950")}><ModeIcon size={16} aria-hidden="true" />{fulfillmentLabel(order.fulfillmentType)}</span>
  </article>;
}
