"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, ExternalLink, ImagePlus, Monitor, Trash2 } from "lucide-react";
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
export default function KitchenDisplaySettings() {
  const [settings, setSettings] = useState<DisplaySettings>(DEFAULT_DISPLAY_SETTINGS);
  const [saved, setSaved] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [uploadProgress, setUploadProgress] = useState("");
  const dirty = !!saved && JSON.stringify(settings) !== saved;

  useEffect(() => {
    let disposed = false;
    fetch(endpoint, { cache: "no-store" }).then(async response => {
      const loaded = await readSettingsResponse(response);
      if (!disposed) { setSettings(loaded); setSaved(JSON.stringify(loaded)); }
    }).catch(() => { if (!disposed) setError("No fue posible cargar las imágenes. Recarga la página."); })
      .finally(() => { if (!disposed) setLoading(false); });
    return () => { disposed = true; };
  }, []);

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
    setBusy(true); setError(""); setMessage("");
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
      setMessage("Originales cargados. Guarda la pantalla cliente para aplicar los cambios.");
    } catch (e) { setError(e instanceof Error ? e.message : "No fue posible preparar la imagen."); }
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
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch(endpoint, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ settings }) });
      const updated = await readSettingsResponse(response);
      setSettings(updated); setSaved(JSON.stringify(updated)); setMessage("Pantalla cliente actualizada.");
    } catch (e) { setError(e instanceof Error ? e.message : "No fue posible guardar."); }
    finally { setBusy(false); }
  }

  return (
    <section className="overflow-hidden rounded-[24px] border border-neutral-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 p-4">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-neutral-950 p-3 text-white"><Monitor size={22} /></span>
          <div><p className="alento-ui-label uppercase tracking-wider text-red-600">Pantalla del local</p>
            <h2 className="alento-ui-title text-neutral-950">Publicidad en espera</h2>
            <p className="alento-ui-body mt-1 text-neutral-500">Imágenes en calidad original que rotan cuando no hay pedidos visibles. No cambian Home ni Menú.</p>
          </div>
        </div>
        <Link href="/cocina/pantalla" target="_blank" rel="noopener noreferrer" className="alento-ui-control inline-flex items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2">Ver pantalla <ExternalLink size={16} /></Link>
      </div>
      <div className="space-y-4 p-4">
        {loading ? <p className="alento-ui-body text-neutral-500">Cargando imágenes...</p> : <>
          {saved && <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="alento-ui-control flex items-center gap-2 text-neutral-700">Cambiar imagen cada
                <select value={settings.seconds} disabled={busy} onChange={e => setSettings(current => ({ ...current, seconds: Number(e.target.value) }))} className="rounded-xl border border-neutral-200 p-2">
                  {DISPLAY_ROTATION_OPTIONS.map(seconds => <option key={seconds} value={seconds}>{seconds} s</option>)}
                </select>
              </label>
              <label className={"alento-ui-control inline-flex min-h-11 items-center gap-2 rounded-xl bg-neutral-950 px-4 text-white " + (busy || settings.slides.length >= MAX_DISPLAY_SLIDES ? "opacity-50" : "cursor-pointer")}>
                <ImagePlus size={18} /> {uploadProgress || (busy ? "Procesando..." : "Subir imágenes")}
                <input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={busy || settings.slides.length >= MAX_DISPLAY_SLIDES} onChange={e => void upload(e)} className="sr-only" />
              </label>
            </div>
            <p className="alento-ui-body text-neutral-500">{settings.slides.length}/{MAX_DISPLAY_SLIDES} imágenes · JPG, PNG o WebP hasta 20 MiB · 16:9 recomendado · Sin compresión ni recorte</p>
            {!settings.slides.length && <div className="rounded-xl border border-dashed border-neutral-300 p-5 text-center alento-ui-body text-neutral-500">Sin imágenes. Se mostrará el mensaje de bienvenida de Alentó.</div>}
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {settings.slides.map((slide, index) => <article key={slide.id} className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- Originales servidos directamente y WebP históricos, sin optimizador Next. */}
                <img src={slide.imageUrl} alt={"Imagen promocional " + (index + 1)} className="aspect-video w-full rounded-lg bg-black object-contain" />
                {slide.original ? <div className="mt-2 space-y-1 px-1">
                  <p className="alento-ui-control truncate text-neutral-950" title={slide.original.filename}>{slide.original.filename}</p>
                  <p className="alento-ui-label text-emerald-700">Archivo original</p>
                  <p className="alento-ui-body text-neutral-600">{slide.original.width} × {slide.original.height} · {slide.original.contentType.split("/")[1].toUpperCase()} · {(slide.original.sizeBytes / 1048576).toFixed(2)} MiB</p>
                  {Math.abs(slide.original.width / slide.original.height - 16 / 9) > 0.01 && <p className="alento-ui-body text-amber-700">No es 16:9: se mostrará completa con márgenes.</p>}
                </div> : <div className="mt-2 px-1">
                  <p className="alento-ui-control text-amber-700">Versión comprimida anterior</p>
                  <p className="alento-ui-body text-neutral-500">Vuelve a cargar el original para recuperar su calidad.</p>
                </div>}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="alento-ui-control flex items-center gap-2"><input type="checkbox" checked={slide.active} disabled={busy} onChange={e => setSettings(current => ({ ...current, slides: current.slides.map(item => item.id === slide.id ? { ...item, active: e.target.checked } : item) }))} /> Activa</label>
                  <div className="flex gap-1">
                    <button type="button" disabled={busy || index === 0} aria-label="Mover antes" onClick={() => move(index, -1)} className="rounded-lg border border-neutral-200 p-2 disabled:opacity-30"><ArrowUp size={16} /></button>
                    <button type="button" disabled={busy || index === settings.slides.length - 1} aria-label="Mover después" onClick={() => move(index, 1)} className="rounded-lg border border-neutral-200 p-2 disabled:opacity-30"><ArrowDown size={16} /></button>
                    <button type="button" disabled={busy} aria-label="Quitar imagen" onClick={() => setSettings(current => ({ ...current, slides: current.slides.filter(item => item.id !== slide.id) }))} className="rounded-lg border border-red-200 p-2 text-red-600"><Trash2 size={16} /></button>
                  </div>
                </div>
              </article>)}
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3">
              {dirty && <button type="button" disabled={busy} onClick={() => { setSettings(JSON.parse(saved)); setError(""); setMessage(""); }} className="alento-ui-control rounded-xl border border-neutral-200 px-4 py-3">Descartar</button>}
              <button type="button" disabled={!dirty || busy} onClick={() => void save()} className="alento-ui-control rounded-xl bg-red-600 px-5 py-3 text-white disabled:opacity-40">Guardar pantalla cliente</button>
            </div>
          </>}
          {error && <p role="alert" className="alento-ui-body rounded-xl bg-red-50 p-3 text-red-700">{error}</p>}
          {message && <p role="status" className="alento-ui-body rounded-xl bg-emerald-50 p-3 text-emerald-800">{message}</p>}
        </>}
      </div>
    </section>
  );
}
