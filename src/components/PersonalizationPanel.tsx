"use client";

import Link from "next/link";
import { PUBLIC_VISUAL_ADMIN, PUBLIC_VISUAL_MAX_BYTES, publicVisualChanges, publicVisualId, publicVisualPreview, normalizePublicHomeSettings, type PublicVisualMetadata, type PublicHomeSettings } from "@/lib/publicHome";
import KitchenDisplaySettings, { type KitchenDisplaySummary } from "@/components/KitchenDisplaySettings";
import {
  ChangeEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ChevronRight,
  ExternalLink,
  ImageIcon,
  Monitor,
  Pencil,
  RotateCcw,
  Tv,
  Save,
  ShieldCheck,
  Smartphone,
  X,
  type LucideIcon,
} from "lucide-react";

async function readResponse(response: Response) {
  const data = response.headers.get("content-type")?.includes("application/json") ? await response.json().catch(() => null) : null;
  if (!response.ok) {
    const fallback = response.status === 413 ? "El archivo supera el tamaño permitido." : response.status === 401 ? "Inicia sesión nuevamente." : response.status === 403 ? "No tienes permisos." : "No fue posible completar la solicitud (HTTP " + response.status + ").";
    throw new Error(typeof data?.error === "string" ? data.error : fallback);
  }
  if (!data || typeof data !== "object") throw new Error("Respuesta inesperada del servidor. Tus cambios se conservan.");
  return data;
}
type LandingKey = "mobileImageUrl" | "desktopImageUrl";
type ProcessingKey =
  | "landingMobile"
  | "landingDesktop"
  | "menuHero";
type ResetTarget =
  | "landingMobile"
  | "landingDesktop"
  | "menuHero"
  | null;


export default function PersonalizationPanel() {
  const [settings, setSettings] =
    useState<PublicHomeSettings | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [images, setImages] = useState<Record<string, PublicVisualMetadata>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processing, setProcessing] =
    useState<ProcessingKey | null>(null);
  const [resetTarget, setResetTarget] =
    useState<ResetTarget>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [displaySummary, setDisplaySummary] = useState<KitchenDisplaySummary | null>(null);
  const [selected, setSelected] = useState<ProcessingKey | "display" | null>(null);

  const currentSnapshot = useMemo(
    () => (settings ? JSON.stringify(settings) : ""),
    [settings],
  );
  const dirty =
    Boolean(settings) &&
    Boolean(savedSnapshot) &&
    currentSnapshot !== savedSnapshot;

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(
          "/api/public-home-admin",
          { cache: "no-store" },
        );
        const data = await readResponse(response);
        if (!data.settings) throw new Error("No fue posible cargar la personalización.");
        const normalized = normalizePublicHomeSettings(data.settings);
        setImages(data.images ?? {});
        setSettings(normalized);
        setSavedSnapshot(JSON.stringify(normalized));
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "No fue posible cargar la personalización.",
        );
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, []);

  useEffect(() => {
    if (!dirty) return;

    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    window.addEventListener("beforeunload", beforeUnload);
    return () =>
      window.removeEventListener(
        "beforeunload",
        beforeUnload,
      );
  }, [dirty]);

  async function uploadOriginal(file: File): Promise<string> {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error("Selecciona un archivo JPG, PNG o WebP.");
    if (!file.size || file.size > PUBLIC_VISUAL_MAX_BYTES) throw new Error("El archivo original no puede superar 20 MiB.");
    const response = await fetch(PUBLIC_VISUAL_ADMIN, { method: "POST", headers: { "Content-Type": file.type, "X-Image-Name": encodeURIComponent(file.name) }, body: file });
    const data = await readResponse(response);
    const id = typeof data.imageUrl === "string" ? publicVisualId(data.imageUrl) : null;
    if (!id || data.original?.sha256 !== id) throw new Error("Respuesta inesperada al cargar la imagen.");
    setImages(current => ({ ...current, [id]: data.original }));
    return data.imageUrl;
  }

  async function onMenuHeroFile(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setProcessing("menuHero");
    setError("");
    setMessage("");

    try {
      const imageUrl = await uploadOriginal(file);
      setSettings((current) =>
        current
          ? {
              ...current,
              menuHero: {
                active: true,
                imageUrl,
              },
            }
          : current,
      );
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "No fue posible preparar la portada del menú.",
      );
    } finally {
      setProcessing(null);
    }
  }

  async function onLandingFile(
    key: LandingKey,
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const isMobile = key === "mobileImageUrl";
    setProcessing(
      isMobile ? "landingMobile" : "landingDesktop",
    );
    setError("");
    setMessage("");

    try {
      const imageUrl = await uploadOriginal(file);

      setSettings((current) =>
        current
          ? {
              ...current,
              landing: {
                ...current.landing,
                [key]: imageUrl,
              },
            }
          : current,
      );
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "No fue posible preparar la imagen del Home.",
      );
    } finally {
      setProcessing(null);
    }
  }

  function confirmReset() {
    if (!settings || !resetTarget) return;

    if (resetTarget === "landingMobile") {
      setSettings({
        ...settings,
        landing: {
          ...settings.landing,
          mobileImageUrl: "",
        },
      });
    }

    if (resetTarget === "landingDesktop") {
      setSettings({
        ...settings,
        landing: {
          ...settings.landing,
          desktopImageUrl: "",
        },
      });
    }

    if (resetTarget === "menuHero") {
      setSettings({
        ...settings,
        menuHero: {
          active: false,
          imageUrl: "",
        },
      });
    }

    setResetTarget(null);
    setMessage(
      "Cambio preparado. Guarda la personalización para aplicarlo.",
    );
    setError("");
  }

  async function save() {
    if (!settings) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        "/api/public-home-admin",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ changes: publicVisualChanges(JSON.parse(savedSnapshot), settings) }),
        },
      );
      const data = await readResponse(response);
      if (!data.settings) throw new Error("El servidor no confirmó el guardado. Tus cambios se conservan.");
      const normalized = normalizePublicHomeSettings(data.settings);
      setImages(current => ({ ...current, ...data.images }));
      setSettings(normalized);
      setSavedSnapshot(JSON.stringify(normalized));
      setMessage(
        "Personalización guardada. Los cambios ya están disponibles en la experiencia pública.",
      );
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "No fue posible guardar la personalización.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div>
        <div className="rounded-[24px] border border-neutral-200 bg-white p-6 alento-ui-control text-neutral-500">
          Cargando personalización...
        </div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div>
        <div className="rounded-[24px] border border-red-200 bg-red-50 p-6 alento-ui-control text-red-700">
          {error ||
            "No fue posible cargar la personalización."}
        </div>
      </div>
    );
  }

  const configuredCount = [
    settings.landing.mobileImageUrl,
    settings.landing.desktopImageUrl,
    settings.menuHero.active &&
      settings.menuHero.imageUrl,
  ].filter(Boolean).length;

  const previous: PublicHomeSettings = savedSnapshot ? JSON.parse(savedSnapshot) : settings;
  const assets: {
    key: ProcessingKey; icon: LucideIcon; title: string; detail: string; subtitle: string;
    imageUrl: string; active: boolean; changed: boolean; status: string; onFile: (event: ChangeEvent<HTMLInputElement>) => void;
  }[] = [
    { key: "landingMobile", icon: Smartphone, title: "Home móvil", detail: "1080 × 2160 px", subtitle: "1:2 · Pantalla inicial", imageUrl: settings.landing.mobileImageUrl, active: Boolean(settings.landing.mobileImageUrl), changed: previous.landing.mobileImageUrl !== settings.landing.mobileImageUrl, status: settings.landing.mobileImageUrl ? "Personalizada" : "Predeterminada", onFile: event => void onLandingFile("mobileImageUrl", event) },
    { key: "landingDesktop", icon: Monitor, title: "Home PC", detail: "1920 × 1080 px", subtitle: "16:9 · Pantalla inicial", imageUrl: settings.landing.desktopImageUrl, active: Boolean(settings.landing.desktopImageUrl), changed: previous.landing.desktopImageUrl !== settings.landing.desktopImageUrl, status: settings.landing.desktopImageUrl ? "Personalizada" : "Predeterminada", onFile: event => void onLandingFile("desktopImageUrl", event) },
    { key: "menuHero", icon: ImageIcon, title: "Portada del menú", detail: "1920 × 1080 px", subtitle: "16:9 · Menú público", imageUrl: settings.menuHero.imageUrl, active: Boolean(settings.menuHero.active && settings.menuHero.imageUrl), changed: previous.menuHero.active !== settings.menuHero.active || previous.menuHero.imageUrl !== settings.menuHero.imageUrl, status: settings.menuHero.active && settings.menuHero.imageUrl ? "Activa" : "Predeterminada", onFile: event => void onMenuHeroFile(event) },
  ];
  const asset = assets.find(item => item.key === selected);
  const original = asset ? images[publicVisualId(asset.imageUrl) ?? ""] : undefined;

  function closeEditor() {
    if (saving || processing !== null || displaySummary?.busy) return;
    setResetTarget(null);
    setSelected(null);
  }

  return (
    <div className="min-w-0">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="alento-ui-body text-neutral-600">Gestiona las imágenes de inicio, menú y pantalla del local.</p>
            <p className="alento-ui-control mt-1 text-neutral-700">{configuredCount} de 3 piezas públicas personalizadas{displaySummary?.dirty ? " · Publicidad sin guardar" : ""}</p>
          </div>
          <button type="button" onClick={() => void save()} disabled={saving || processing !== null || !dirty}
            className="alento-ui-personalization-button alento-ui-personalization-button-primary">
            <Save size={17} aria-hidden="true" />{saving ? "Guardando..." : "Guardar Home y menú"}
          </button>
        </div>

        {(message || error || dirty) && (
          <div
            className={`flex items-center justify-between gap-3 rounded-[15px] border px-3.5 py-2.5 ${
              error
                ? "border-red-200 bg-red-50 text-red-700"
                : dirty
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            <p role={error ? "alert" : "status"} className="alento-ui-body">
              {error ||
                (dirty
                  ? "Hay cambios pendientes. Revisa las piezas y guarda cuando estés listo."
                  : message)}
            </p>
            {dirty && (
              <span className="alento-ui-label shrink-0 rounded-full bg-amber-100 px-2 py-1 text-amber-700">
                Sin guardar
              </span>
            )}
          </div>
        )}

        <section aria-label="Piezas de personalización" className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          {assets.map(asset => (
            <AssetTile key={asset.key} icon={asset.icon} title={asset.title} detail={asset.detail} subtitle={asset.subtitle} images={asset.imageUrl ? [publicVisualPreview(asset.imageUrl, true)] : []} vertical={asset.key === "landingMobile"} status={asset.changed ? "Sin guardar" : asset.status} tone={asset.changed ? "pending" : asset.active ? "active" : "neutral"} onClick={() => setSelected(asset.key)} />
          ))}
          <AssetTile icon={Tv} title="Pantalla del local"
            detail={displaySummary?.status === "ready" ? displaySummary.active + " de " + displaySummary.total + " activas" : displaySummary?.status === "error" ? "No disponible" : "Consultando"}
            subtitle={displaySummary?.status === "ready" ? "Rotación cada " + displaySummary.seconds + " s" : "Publicidad en espera"}
            images={displaySummary?.previews ?? []}
            status={displaySummary?.dirty ? "Sin guardar" : displaySummary?.status === "ready" ? displaySummary.active ? "Activa" : "Sin publicidad" : displaySummary?.status === "error" ? "Error de carga" : "Cargando"}
            tone={displaySummary?.dirty ? "pending" : displaySummary?.status === "ready" && displaySummary.active ? "active" : "neutral"}
            onClick={() => setSelected("display")} />
        </section>
        <div className="flex items-start gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-3 text-neutral-600">
          <ShieldCheck size={18} className="shrink-0 text-neutral-500" aria-hidden="true" />
          <p className="alento-ui-body">Selecciona una tarjeta para gestionar sus imágenes. Home y menú comparten guardado; la publicidad del local se guarda por separado y conserva el archivo original.</p>
        </div>
      </div>

      <PersonalizationDialog open={Boolean(asset)} title={asset?.title ?? "Imagen"} icon={asset?.icon ?? ImageIcon} busy={saving || processing !== null} onClose={closeEditor}>
        {asset && <>
          <div className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] sm:items-center sm:p-5">
            <div className="flex min-w-0 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 p-3">
              {asset.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element -- Vista de la imagen administrada, sin recorte. */
                <img src={publicVisualPreview(asset.imageUrl)} alt={asset.title} className={"block max-h-[48dvh] max-w-full rounded-lg object-contain " + (asset.key === "landingMobile" ? "w-auto" : "w-full")} />
              ) : (
                <div className="flex min-h-36 flex-col items-center justify-center gap-2 px-4 text-center text-neutral-500"><ImageIcon size={28} aria-hidden="true" /><p className="alento-ui-body font-semibold">Imagen predeterminada</p><p className="alento-ui-body">Sin reemplazo personalizado.</p></div>
              )}
            </div>
            <div className="min-w-0 space-y-3">
              <span className={statusClass(asset.changed ? "pending" : asset.active ? "active" : "neutral")}>{asset.changed ? "Sin guardar" : asset.status}</span>
              <div>
                <p className="alento-ui-status text-neutral-950">{original ? "Proporción recomendada: " + (asset.key === "landingMobile" ? "1:2" : "16:9") : asset.detail}</p>
                <p className="alento-ui-body mt-1 text-neutral-600">{asset.subtitle}</p>
                {original ? <div className="mt-3 space-y-1">
                  <p className="alento-ui-control text-emerald-700">Archivo original conservado</p>
                  <p className="alento-ui-body break-words text-neutral-700">{original.filename}</p>
                  <p className="alento-ui-body text-neutral-700">{original.width} × {original.height} px · {original.contentType.split("/")[1].toUpperCase()}</p>
                  <p className="alento-ui-body text-neutral-700">{(original.sizeBytes / 1048576).toFixed(2)} MiB · {original.width >= 3840 || original.height >= 3840 ? "Alta resolución" : "Resolución original"}</p>
                  <p className="alento-ui-body text-neutral-500">La web utiliza versiones optimizadas, sin modificar el original.</p>
                  {Math.abs(original.width / original.height - (asset.key === "landingMobile" ? 1 / 2 : 16 / 9)) > 0.01 && <p className="alento-ui-body text-amber-700">La proporción difiere de la recomendada; la vista pública puede ajustarla.</p>}
                </div> : asset.imageUrl ? <p className="alento-ui-body mt-2 text-amber-700">Imagen anterior. Vuelve a cargar el original para conservar su calidad.</p> : null}
                <p className="alento-ui-body mt-2 text-neutral-500">JPG, PNG o WebP · Hasta 20 MiB.</p>
              </div>
              <div className="flex flex-col gap-2">
                <label className={"alento-ui-personalization-button alento-ui-personalization-button-accent focus-within:outline-2 focus-within:outline-red-600 " + (saving || processing !== null || resetTarget ? "opacity-50" : "cursor-pointer")}>
                  <Pencil size={16} aria-hidden="true" />{processing ? "Procesando..." : asset.imageUrl ? (asset.key === "menuHero" ? "Cambiar portada" : "Cambiar imagen") : "Subir imagen"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" aria-label={"Cambiar imagen de " + asset.title} className="sr-only" disabled={saving || processing !== null || resetTarget !== null} onChange={asset.onFile} />
                </label>
                {asset.imageUrl && <button type="button" disabled={saving || processing !== null || resetTarget !== null} onClick={() => setResetTarget(asset.key)} className="alento-ui-personalization-button"><RotateCcw size={16} aria-hidden="true" /> Usar predeterminada</button>}
                <Link href={asset.key === "menuHero" ? "/menu" : "/?preview=1"} target="_blank" rel="noreferrer" className="alento-ui-personalization-button">{asset.key === "menuHero" ? "Ver menú" : "Ver Home"} <ExternalLink size={16} aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
          {resetTarget && <div className="mx-4 mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 sm:mx-5">
            <p className="alento-ui-status text-amber-950">¿Usar imagen predeterminada?</p>
            <p className="alento-ui-body mt-1 text-amber-900">El reemplazo dejará de usarse cuando guardes. La imagen predeterminada seguirá disponible.</p>
            <div className="mt-3 flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setResetTarget(null)} className="alento-ui-personalization-button">Cancelar</button>
              <button type="button" onClick={confirmReset} className="alento-ui-personalization-button alento-ui-personalization-button-primary">Sí, restablecer</button>
            </div>
          </div>}
          {(error || message) && <p role={error ? "alert" : "status"} className={"mx-4 mb-4 rounded-xl p-3 alento-ui-body sm:mx-5 " + (error ? "bg-red-50 text-red-700" : "bg-neutral-100 text-neutral-700")}>{error || message}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 bg-white p-4 sm:px-5">
            <p className="alento-ui-body text-neutral-600">{dirty ? "El guardado aplica todos los cambios pendientes de Home y menú." : "No hay cambios pendientes en Home y menú."}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={saving || processing !== null} onClick={closeEditor} className="alento-ui-personalization-button">Cerrar</button>
              <button type="button" disabled={!dirty || saving || processing !== null || resetTarget !== null} onClick={() => void save()} className="alento-ui-personalization-button alento-ui-personalization-button-primary"><Save size={17} aria-hidden="true" />{saving ? "Guardando..." : "Guardar Home y menú"}</button>
            </div>
          </div>
        </>}
      </PersonalizationDialog>

      <PersonalizationDialog open={selected === "display"} title="Pantalla del local" icon={Tv} busy={Boolean(displaySummary?.busy)} onClose={closeEditor} wide>
        <KitchenDisplaySettings onSummaryChange={setDisplaySummary} inDialog onRequestClose={closeEditor} />
      </PersonalizationDialog>
    </div>
  );
}

type TileTone = "active" | "pending" | "neutral";

function statusClass(tone: TileTone) {
  return "inline-flex w-fit rounded-full px-2.5 py-1 alento-ui-label " + (tone === "active" ? "bg-emerald-50 text-emerald-800" : tone === "pending" ? "bg-amber-50 text-amber-800" : "bg-neutral-100 text-neutral-600");
}

function AssetTile({ icon: Icon, title, detail, subtitle, images, vertical = false, status, tone, onClick }: {
  icon: LucideIcon; title: string; detail: string; subtitle: string; images: string[]; vertical?: boolean; status: string; tone: TileTone; onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} aria-haspopup="dialog" aria-label={"Gestionar " + title + ". " + status} className="group grid min-w-0 grid-cols-[100px_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-3 text-left shadow-sm transition hover:border-red-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-red-600 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-4 sm:p-4">
      <span className={"flex h-[112px] min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-xl bg-neutral-50 p-1.5 sm:h-[168px] lg:h-[192px] " + (images.length > 1 ? "flex-col xl:flex-row" : "")}>
        {images.length ? images.map((src, i) => (
          /* eslint-disable-next-line @next/next/no-img-element -- Miniatura de la pieza real sin transformación. */
          <img key={i} src={src} alt="" className={"min-h-0 max-w-full rounded-md object-contain " + (vertical ? "h-full w-auto" : images.length > 1 ? "h-[46%] w-full xl:h-auto xl:max-h-full xl:w-[48%]" : "max-h-full w-full")} />
        )) : <Icon size={28} className="text-neutral-400" aria-hidden="true" />}
      </span>
      <span className="flex min-w-0 flex-col items-start gap-2">
        <span className="flex w-full items-center gap-2">
          <span className="alento-ui-title min-w-0 flex-1 text-neutral-950">{title}</span>
          <ChevronRight size={18} className="shrink-0 text-red-600 transition group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
        <span className="alento-ui-body text-neutral-700">{detail}</span>
        <span className="alento-ui-body text-neutral-600">{subtitle}</span>
        <span className={statusClass(tone)}>{status}</span>
        <span className="alento-ui-control mt-1 text-red-700">Gestionar</span>
      </span>
    </button>
  );
}

function PersonalizationDialog({ open, title, icon: Icon, busy, onClose, wide = false, children }: {
  open: boolean; title: string; icon: LucideIcon; busy: boolean; onClose: () => void; wide?: boolean; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!open) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
    };
  }, [open]);
  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }} className={"alento-ui-personalization-dialog " + (wide ? "max-w-[980px]" : "max-w-[860px]")}>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-neutral-200 bg-white px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3"><span className="alento-ui-personalization-icon"><Icon size={20} aria-hidden="true" /></span><h2 id={titleId} className="alento-ui-title text-neutral-950">{title}</h2></div>
        <button type="button" disabled={busy} onClick={onClose} aria-label={"Cerrar " + title} className="alento-ui-personalization-icon-button"><X size={20} aria-hidden="true" /></button>
      </div>
      {children}
    </dialog>
  );
}
