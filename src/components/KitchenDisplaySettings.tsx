"use client";

import Link from "next/link";
import { useToast } from "@/components/ToastProvider";
import { afterConfirmedSave } from "@/lib/toastFeedback";
import { ArrowDown, ArrowUp, CheckCircle2, Clock3, ExternalLink, ImagePlus, Monitor, Save, Trash2 } from "lucide-react";
import { useEffect, useState, type ChangeEvent } from "react";
import { DEFAULT_DISPLAY_SETTINGS, DISPLAY_ROTATION_OPTIONS, MAX_DISPLAY_SLIDES, MAX_ORIGINAL_BYTES, ORIGINAL_CONTENT_TYPES, displayImageUrl, parseOriginalImage, parseDisplaySettings, type DisplaySettings } from "@/lib/kitchenDisplay";


const endpoint = "/api/cocina/pantalla/configuracion";
async function readSettingsResponse(response: Response): Promise<DisplaySettings> {
  const fallback = response.status === 413 ? "Las imágenes superan el tamaño permitido."
    : response.status === 401 ? "Tu sesión no está disponible. Inicia sesión nuevamente."
    : response.status === 403 ? "No tienes permisos para modificar la pantalla cliente."
    : "No fue posible completar la solicitud (HTTP " + response.status + ").";
  const data = response.headers.get("content-type")?.includes("application/json")
    ? await response.json().catch(() => null) : null;
  if (!response.ok) throw new Error(typeof data?.error === "string" ? data.error : fallback);
  const settings = parseDisplaySettings(data?.settings);
  if (!settings) throw new Error("El servidor devolvió una respuesta inesperada. Tus cambios no se han descartado.");
  return settings;
}
export type KitchenDisplaySummary = { active: number; total: number; seconds: number; dirty: boolean; busy: boolean; previews: string[]; status: "loading" | "error" | "ready" };
export default function KitchenDisplaySettings({ onSummaryChange, inDialog = false, onRequestClose, onSaved }: { onSummaryChange?: (summary: KitchenDisplaySummary | null) => void; inDialog?: boolean; onRequestClose?: () => void; onSaved?: () => void }) {
  const { notify } = useToast();
  const [settings, setSettings] = useState<DisplaySettings>(DEFAULT_DISPLAY_SETTINGS);
  const [saved, setSaved] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [uploadProgress, setUploadProgress] = useState("");
  const dirty = !!saved && JSON.stringify(settings) !== saved;
  const activeCount = settings.slides.filter(slide => slide.active).length;

  useEffect(() => {
    const activeSlides = settings.slides.filter(slide => slide.active);
    const previews = (activeSlides.length ? activeSlides : settings.slides).slice(0, 2).map(slide => slide.imageUrl);
    onSummaryChange?.({ active: activeCount, total: settings.slides.length, seconds: settings.seconds, dirty, busy, previews, status: saved ? "ready" : loading ? "loading" : "error" });
  }, [saved, loading, activeCount, settings.slides, settings.seconds, dirty, busy, onSummaryChange]);

  useEffect(() => {
    let disposed = false;
    fetch(endpoint, { cache: "no-store" }).then(async response => {
      const loaded = await readSettingsResponse(response);
      if (!disposed) { setSettings(loaded); setSaved(JSON.stringify(loaded)); }
    }).catch(e => { if (!disposed) { const message = e instanceof Error ? e.message : "No fue posible cargar las imágenes."; setLoadError(message); notify({ tone: "error", title: "No fue posible cargar", message }); } })
      .finally(() => { if (!disposed) setLoading(false); });
    return () => { disposed = true; };
  }, [notify]);

  useEffect(() => {
    if (!dirty) return;
    const onUnload = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [dirty]);

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const chosen = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!chosen.length) return;
    setBusy(true);
    try {
      if (chosen.length + settings.slides.length > MAX_DISPLAY_SLIDES) throw new Error("Puedes guardar hasta seis imágenes.");
      for (let i = 0; i < chosen.length; i++) {
        const file = chosen[i];
        if (!ORIGINAL_CONTENT_TYPES.some(type => type === file.type)) throw new Error("Selecciona archivos JPG, PNG o WebP.");
        if (!file.size || file.size > MAX_ORIGINAL_BYTES) throw new Error("Cada archivo original puede pesar hasta 20 MiB.");
        setUploadProgress("Cargando " + (i + 1) + " de " + chosen.length + "...");
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": file.type, "X-Image-Name": encodeURIComponent(file.name) },
          body: file,
        });
        const data = response.headers.get("content-type")?.includes("application/json")
          ? await response.json().catch(() => null) : null;
        if (!response.ok) throw new Error(typeof data?.error === "string" ? data.error : "No fue posible cargar la imagen (HTTP " + response.status + ").");
        const original = parseOriginalImage(data?.original);
        if (!original || data?.imageUrl !== displayImageUrl(original.sha256)) throw new Error("Respuesta inesperada al cargar la imagen.");
        setSettings(current => ({ ...current, slides: [...current.slides, { id: crypto.randomUUID(), active: true, imageUrl: displayImageUrl(original.sha256), original }] }));
      }
      notify({ tone: "warning", title: "Imágenes cargadas", message: "Guarda la pantalla cliente para aplicar los cambios." });
    } catch (e) { notify({ tone: "error", title: "No fue posible cargar", message: e instanceof Error ? e.message : "No fue posible preparar la imagen." }); }
    finally { setBusy(false); setUploadProgress(""); }
  }

  function move(index: number, delta: number) {
    setSettings(current => {
      const slides = [...current.slides];
      const target = index + delta;
      if (target < 0 || target >= slides.length) return current;
      [slides[index], slides[target]] = [slides[target], slides[index]];
      return { ...current, slides };
    });
  }
  async function save() {
    if (!dirty || busy) return;
    setBusy(true);
    try {
      await afterConfirmedSave(async () => {
        const response = await fetch(endpoint, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ settings }) });
        return readSettingsResponse(response);
      }, updated => {
        setSettings(updated); setSaved(JSON.stringify(updated));
        onSaved?.();
        notify({ tone: "success", title: "Cambios guardados", message: "Pantalla cliente actualizada correctamente." });
      });
    } catch (e) { notify({ tone: "error", title: "No fue posible guardar", message: (e instanceof Error ? e.message : "No fue posible guardar.") + " Tus cambios se conservan." }); }
    finally { setBusy(false); }
  }

  return (
    <section id="personalizacion-pantalla" className={inDialog ? "min-w-0" : "alento-ui-personalization-section scroll-mt-4"}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 px-4 py-3.5">
        {inDialog ? <p className="alento-ui-body text-neutral-600">Publicidad en espera · Archivos originales, sin compresión.</p> : <div className="flex min-w-0 items-start gap-3">
          <span className="alento-ui-personalization-icon"><Monitor size={20} aria-hidden="true" /></span>
          <div>
            <p className="alento-ui-label uppercase text-neutral-500">Pantalla del local</p>
            <h2 className="alento-ui-title text-neutral-950">Publicidad en espera</h2>
            <p className="alento-ui-body mt-1 text-neutral-500">Promociones en calidad original cuando no hay pedidos visibles.</p>
          </div>
        </div>}
        <Link href="/cocina/pantalla" target="_blank" rel="noopener noreferrer" className="alento-ui-personalization-button">Ver pantalla <ExternalLink size={16} aria-hidden="true" /></Link>
      </div>
      <div className="space-y-3 p-3 sm:p-4">
        {loading ? <p role="status" className="alento-ui-body rounded-xl bg-neutral-50 p-4 text-neutral-500">Cargando imágenes...</p> : <>
          {saved && <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className="alento-ui-control flex flex-wrap items-center gap-2 text-neutral-700">
                  <Clock3 size={17} aria-hidden="true" /> Rotación
                  <select value={settings.seconds} disabled={busy} onChange={e => setSettings(current => ({ ...current, seconds: Number(e.target.value) }))} className="min-h-10 rounded-xl border border-neutral-200 bg-white px-2.5 text-neutral-900">
                    {DISPLAY_ROTATION_OPTIONS.map(seconds => <option key={seconds} value={seconds}>Cada {seconds} s</option>)}
                  </select>
                </label>
                <span className={"alento-ui-label rounded-full px-2.5 py-1 " + (activeCount ? "bg-emerald-100 text-emerald-800" : "bg-neutral-200 text-neutral-600")}>{activeCount} de {settings.slides.length} activas{dirty ? " · borrador" : ""}</span>
              </div>
              <label className={"alento-ui-personalization-button alento-ui-personalization-button-primary focus-within:outline-2 focus-within:outline-red-600 " + (busy || settings.slides.length >= MAX_DISPLAY_SLIDES ? "opacity-50" : "cursor-pointer")}>
                <ImagePlus size={18} aria-hidden="true" /> {uploadProgress || (busy ? "Procesando..." : "Subir imágenes")}
                <input type="file" multiple aria-label="Subir imágenes originales de publicidad" accept="image/jpeg,image/png,image/webp" disabled={busy || settings.slides.length >= MAX_DISPLAY_SLIDES} onChange={e => void upload(e)} className="sr-only" />
              </label>
            </div>
            <p className="alento-ui-body text-neutral-600">{settings.slides.length}/{MAX_DISPLAY_SLIDES} imágenes · JPG, PNG o WebP hasta 20 MiB · 16:9 recomendado · Sin compresión ni recorte</p>
            {!settings.slides.length && <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-6 text-center alento-ui-body text-neutral-600"><ImagePlus size={30} aria-hidden="true" /><b>Sin imágenes todavía</b>Se mostrará el mensaje de bienvenida de Alentó.</div>}
            <div className={inDialog ? "grid gap-2" : "grid gap-3 xl:grid-cols-2 2xl:grid-cols-3"}>
              {settings.slides.map((slide, index) => <article key={slide.id} className={"grid min-w-0 gap-3 rounded-xl border border-neutral-200 bg-[#faf9f7] p-2.5 sm:items-center " + (inDialog ? "grid-cols-[minmax(76px,0.8fr)_minmax(0,1.2fr)] sm:grid-cols-[180px_minmax(0,1fr)]" : "sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]")}>
                <div className="relative min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element -- Originales servidos directamente y WebP históricos, sin optimizador Next. */}
                  <img loading="lazy" decoding="async" src={slide.imageUrl} alt={"Imagen promocional " + (index + 1)} className="aspect-video w-full rounded-lg bg-neutral-100 object-contain" />
                  <span className="absolute left-2 top-2 rounded-md bg-black/80 px-2 py-1 alento-ui-label text-white">{index + 1}</span>
                </div>
                <div className="flex min-w-0 flex-col gap-2">
                  {slide.original ? <div className="min-w-0 space-y-1">
                    <p className="alento-ui-control break-words text-neutral-950" title={slide.original.filename}>{slide.original.filename}</p>
                    <p className="alento-ui-label text-emerald-700">Archivo original</p>
                    <p className="alento-ui-body text-neutral-600">{slide.original.width} × {slide.original.height}</p>
                    <p className="alento-ui-body text-neutral-600">{slide.original.contentType.split("/")[1].toUpperCase()} · {(slide.original.sizeBytes / 1048576).toFixed(2)} MiB</p>
                    {Math.abs(slide.original.width / slide.original.height - 16 / 9) > 0.01 && <p className="alento-ui-body text-amber-700">No es 16:9: se mostrará completa con márgenes.</p>}
                    {(slide.original.width < 1920 || slide.original.height < 1080) && <p className="alento-ui-body text-amber-700">Menor que Full HD; puede perder nitidez al ampliarse.</p>}
                  </div> : <div className="space-y-1">
                    <p className="alento-ui-control text-amber-700">Versión comprimida anterior</p>
                    <p className="alento-ui-body text-neutral-500">Vuelve a cargar el original para recuperar su calidad.</p>
                  </div>}
                  <label className={"flex min-h-9 w-fit cursor-pointer items-center gap-2 rounded-lg px-2.5 alento-ui-control " + (slide.active ? "bg-emerald-50 text-emerald-800" : "bg-neutral-200 text-neutral-600")}>
                    <input type="checkbox" checked={slide.active} disabled={busy} onChange={e => setSettings(current => ({ ...current, slides: current.slides.map(item => item.id === slide.id ? { ...item, active: e.target.checked } : item) }))} className="h-4 w-4 accent-emerald-700" /> {slide.active ? "Activa" : "Inactiva"}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" disabled={busy || index === 0} title="Mover antes" aria-label={"Mover imagen " + (index + 1) + " antes"} onClick={() => move(index, -1)} className="alento-ui-personalization-icon-button"><ArrowUp size={16} aria-hidden="true" /></button>
                    <button type="button" disabled={busy || index === settings.slides.length - 1} title="Mover después" aria-label={"Mover imagen " + (index + 1) + " después"} onClick={() => move(index, 1)} className="alento-ui-personalization-icon-button"><ArrowDown size={16} aria-hidden="true" /></button>
                    <button type="button" disabled={busy} title="Quitar imagen" aria-label={"Quitar imagen " + (index + 1)} onClick={() => setSettings(current => ({ ...current, slides: current.slides.filter(item => item.id !== slide.id) }))} className="alento-ui-personalization-icon-button text-red-600"><Trash2 size={16} aria-hidden="true" /></button>
                  </div>
                </div>
              </article>)}
            </div>
          </>}
          {!saved && loadError && <p role="alert" className="alento-ui-body rounded-xl bg-neutral-50 p-3 text-neutral-700">No fue posible cargar la configuración. Recarga la página para reintentar.</p>}
        </>}
      </div>
      {saved && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 bg-white px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <CheckCircle2 size={20} aria-hidden="true" className={dirty ? "shrink-0 text-amber-600" : "shrink-0 text-emerald-600"} />
          <div><p className="alento-ui-control text-neutral-950">{dirty ? "Cambios sin guardar" : "Publicidad guardada"}</p><p className="alento-ui-body text-neutral-500">Los archivos originales se conservan intactos.</p></div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {inDialog && <button type="button" disabled={busy} onClick={onRequestClose} className="alento-ui-personalization-button">Cerrar</button>}
          {dirty && <button type="button" disabled={busy} onClick={() => { setSettings(JSON.parse(saved)); }} className="alento-ui-personalization-button">Descartar</button>}
          <button type="button" disabled={!dirty || busy} onClick={() => void save()} className="alento-ui-personalization-button alento-ui-personalization-button-primary"><Save size={17} aria-hidden="true" /> {busy && !uploadProgress ? "Procesando..." : "Guardar pantalla cliente"}</button>
        </div>
      </div>}
    </section>
  );
}
