"use client";

import Link from "next/link";
import { prepareImage } from "@/lib/prepareVisualImage";
import KitchenDisplaySettings, { type KitchenDisplaySummary } from "@/components/KitchenDisplaySettings";
import { useRouter } from "next/navigation";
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
  ArrowLeft,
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

type PublicHomeSettings = {
  landing: {
    mobileImageUrl: string;
    desktopImageUrl: string;
  };
  menuHero: {
    active: boolean;
    imageUrl: string;
  };
};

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


export default function PersonalizationPage() {
  const router = useRouter();
  const [settings, setSettings] =
    useState<PublicHomeSettings | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState("");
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
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error ||
              "No fue posible cargar la personalización.",
          );
        }

        const normalized: PublicHomeSettings = {
          landing: {
            mobileImageUrl:
              data.settings?.landing?.mobileImageUrl ?? "",
            desktopImageUrl:
              data.settings?.landing?.desktopImageUrl ?? "",
          },
          menuHero: {
            active: data.settings?.menuHero?.active === true,
            imageUrl:
              data.settings?.menuHero?.imageUrl ?? "",
          },
        };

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

  function goBack() {
    if (saving || processing || displaySummary?.busy) return;
    if (
      (dirty || displaySummary?.dirty) &&
      !window.confirm(
        "Tienes cambios sin guardar. ¿Quieres volver a Configuración sin guardarlos?",
      )
    ) {
      return;
    }

    router.push("/configuracion");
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
      const imageUrl = await prepareImage(
        file,
        1920,
        1080,
      );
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
      const imageUrl = await prepareImage(
        file,
        isMobile ? 1080 : 1920,
        isMobile ? 2160 : 1080,
      );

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
          body: JSON.stringify({ settings }),
        },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "No fue posible guardar la personalización.",
        );
      }

      const normalized: PublicHomeSettings = {
        landing: {
          mobileImageUrl:
            data.settings?.landing?.mobileImageUrl ?? "",
          desktopImageUrl:
            data.settings?.landing?.desktopImageUrl ?? "",
        },
        menuHero: {
          active: data.settings?.menuHero?.active === true,
          imageUrl:
            data.settings?.menuHero?.imageUrl ?? "",
        },
      };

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
      <main className="p-4 md:p-5 xl:p-6">
        <div className="rounded-[24px] border border-neutral-200 bg-white p-6 alento-ui-control text-neutral-500">
          Cargando personalización...
        </div>
      </main>
    );
  }

  if (!settings) {
    return (
      <main className="p-4 md:p-5 xl:p-6">
        <div className="rounded-[24px] border border-red-200 bg-red-50 p-6 alento-ui-control text-red-700">
          {error ||
            "No fue posible cargar la personalización."}
        </div>
      </main>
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

  function closeEditor() {
    if (saving || processing !== null || displaySummary?.busy) return;
    setResetTarget(null);
    setSelected(null);
  }

  return (
    <main className="min-h-screen w-full p-3 md:p-5 xl:p-6">
      <div className="w-full space-y-4">
        <section className="relative overflow-hidden rounded-[24px] border border-black/5 bg-[#0a0a0b] text-white shadow-[0_14px_36px_rgba(20,16,14,.11)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_42%,rgba(226,26,34,.55),transparent_25%),radial-gradient(circle_at_68%_100%,rgba(132,12,16,.36),transparent_34%),linear-gradient(105deg,#111319_0%,#101116_43%,#1a0b0d_67%,#5a090c_100%)]" />
          <div className="absolute inset-y-0 right-0 w-[46%] opacity-70 [background:linear-gradient(115deg,transparent_0%,rgba(255,255,255,.025)_28%,transparent_29%),repeating-linear-gradient(90deg,transparent_0_54px,rgba(255,255,255,.025)_55px_56px)]" />

          <div className="relative flex flex-col justify-between gap-3 px-4 py-4 md:flex-row md:items-center md:px-6">
            <div className="min-w-0 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 alento-ui-label text-white/48">
                <button
                  type="button"
                  onClick={goBack}
                  disabled={saving || processing !== null || displaySummary?.busy}
                  className="transition hover:text-white disabled:opacity-50"
                >
                  Configuración
                </button>
                <span>/</span>
                <span className="text-white/75">
                  Personalización
                </span>
              </div>

              <div className="mt-1.5 flex items-center gap-3">
                <span className="h-[2px] w-7 rounded-full bg-[var(--brand-red)]" />
                <p className="alento-ui-label uppercase tracking-[0.2em] text-white/55">
                  Experiencia pública
                </p>
              </div>

              <h1 className="alento-ui-hero-title mt-1.5">
                Personalización
              </h1>
              <p className="alento-ui-hero-subtitle mt-1.5 text-white/60">
                Gestiona las imágenes de inicio, menú y pantalla del local.
              </p>
            </div>

            <div className="flex items-center gap-2 self-end md:self-auto">
              <button
                type="button"
                onClick={goBack}
                disabled={saving || processing !== null || displaySummary?.busy}
                title="Volver a Configuración"
                aria-label="Volver a Configuración"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
              >
                <ArrowLeft
                  className="h-[21px] w-[21px]"
                  strokeWidth={2.2}
                />
              </button>

              <div className="flex h-11 min-w-[96px] flex-col items-center justify-center rounded-xl border border-white/20 bg-white/10 px-3 text-center">
                <span className="alento-ui-micro uppercase tracking-[0.14em] text-white/42">
                  Estado
                </span>
                <b className="alento-ui-label mt-0.5 whitespace-nowrap text-white">
                  {dirty
                    ? "Sin guardar"
                    : `${configuredCount}/3 personalizadas`}
                </b>
              </div>

              <button
                type="button"
                onClick={() => void save()}
                disabled={
                  saving ||
                  processing !== null ||
                  !dirty
                }
                title={
                  saving
                    ? "Guardando..."
                    : dirty
                      ? "Guardar Home y menú"
                      : "Sin cambios pendientes"
                }
                aria-label="Guardar Home y menú"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-400/45 bg-red-600 text-white transition hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-white disabled:cursor-default disabled:opacity-40"
              >
                <Save
                  className="h-[22px] w-[22px]"
                  strokeWidth={2.15}
                />
              </button>
            </div>
          </div>
        </section>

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

        <section aria-label="Piezas de personalización" className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
          {assets.map(asset => (
            <AssetTile key={asset.key} icon={asset.icon} title={asset.title} detail={asset.detail} subtitle={asset.subtitle} images={asset.imageUrl ? [asset.imageUrl] : []} vertical={asset.key === "landingMobile"} status={asset.changed ? "Sin guardar" : asset.status} tone={asset.changed ? "pending" : asset.active ? "active" : "neutral"} onClick={() => setSelected(asset.key)} />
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
                <img src={asset.imageUrl} alt={asset.title} className={"block max-h-[48dvh] max-w-full rounded-lg object-contain " + (asset.key === "landingMobile" ? "w-auto" : "w-full")} />
              ) : (
                <div className="flex min-h-36 flex-col items-center justify-center gap-2 px-4 text-center text-neutral-500"><ImageIcon size={28} aria-hidden="true" /><p className="alento-ui-body font-semibold">Imagen predeterminada</p><p className="alento-ui-body">Sin reemplazo personalizado.</p></div>
              )}
            </div>
            <div className="min-w-0 space-y-3">
              <span className={statusClass(asset.changed ? "pending" : asset.active ? "active" : "neutral")}>{asset.changed ? "Sin guardar" : asset.status}</span>
              <div>
                <p className="alento-ui-status text-neutral-950">{asset.detail}</p>
                <p className="alento-ui-body mt-1 text-neutral-600">{asset.subtitle}</p>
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
    </main>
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
    <button type="button" onClick={onClick} aria-haspopup="dialog" aria-label={"Gestionar " + title + ". " + status} className="group grid min-w-0 grid-cols-[92px_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-3 text-left shadow-sm transition hover:border-red-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-red-600 sm:grid-cols-[112px_minmax(0,1fr)] sm:p-4">
      <span className={"flex h-[104px] min-w-0 items-center justify-center gap-1 overflow-hidden rounded-xl bg-neutral-100 p-1.5 " + (images.length > 1 ? "flex-col" : "")}>
        {images.length ? images.map((src, i) => (
          /* eslint-disable-next-line @next/next/no-img-element -- Miniatura de la pieza real sin transformación. */
          <img key={i} src={src} alt="" className={"min-h-0 max-w-full rounded-md object-contain " + (vertical ? "h-full w-auto" : images.length > 1 ? "h-[46px] w-full" : "max-h-full w-full")} />
        )) : <Icon size={28} className="text-neutral-400" aria-hidden="true" />}
      </span>
      <span className="flex min-w-0 flex-col items-start gap-1.5">
        <span className="flex w-full items-center gap-2">
          <span className="alento-ui-status min-w-0 flex-1 text-neutral-950">{title}</span>
          <ChevronRight size={18} className="shrink-0 text-red-600 transition group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
        <span className="alento-ui-body text-neutral-700">{detail}</span>
        <span className="alento-ui-control text-neutral-500">{subtitle}</span>
        <span className={statusClass(tone)}>{status}</span>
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
