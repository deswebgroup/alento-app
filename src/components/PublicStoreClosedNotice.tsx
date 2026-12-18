"use client";

import { useEffect, useState } from "react";
import { Clock, Store, Hourglass, CheckCircle, CalendarDays, X } from "lucide-react";

type PublicStoreStatus = {
  open: boolean;
  notice?: { kind: "closed" | "opening" | "opened" | "closing" | "normal"; minutes: number | null };
  currentDay: string;
  currentDayLabel: string;
  closesAt: string | null;
  nextOpening: {
    day: string;
    dayLabel: string;
    relativeLabel: string;
    time: string;
    timeLabel: string;
  } | null;
  address: string;
  whatsapp: string;
  whatsappHref: string;
  hours: Array<{
    day: string;
    dayLabel: string;
    enabled: boolean;
    open: string;
    close: string;
    rangeLabel: string;
  }>;
};

export default function PublicStoreClosedNotice() {
  const [status, setStatus] = useState<PublicStoreStatus | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [dismissed, setDismissed] = useState<string | null>(null);
  useEffect(() => { try { setDismissed(sessionStorage.getItem("alento-store-notice-state-v2")); } catch {} }, []);
  const kind = status?.notice?.kind ?? (status?.open ? "normal" : "closed");
  const noticeKey = status ? [status.currentDay, kind, status.closesAt, status.nextOpening?.day, status.nextOpening?.time].join(":") : "";
  function dismiss() { setDismissed(noticeKey); try { sessionStorage.setItem("alento-store-notice-state-v2", noticeKey); } catch {} }

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/public-store-status", {
          cache: "no-store",
        });
        const data = await response.json();
        if (!cancelled) {
          setStatus(response.ok ? data as PublicStoreStatus : null);
        }
      } catch {
        if (!cancelled) setStatus(null);
      }
    }

    void load();
    const timer = window.setInterval(() => {
      void load();
    }, 30000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  if (!status) return null;
  const visible = kind !== "normal" && dismissed !== noticeKey;
  const minutes = status.notice?.minutes;
  const title = kind === "opening" ? "Pronto abriremos" : kind === "closing" ? "Cerraremos pronto" : kind === "opened" ? "¡Ya estamos atendiendo!" : "Local cerrado";
  const message = kind === "closing" ? `Cerramos a las ${status.closesAt}. Aún puedes hacer tu pedido.` : kind === "opened" ? "Ya puedes hacer tu pedido." : status.nextOpening ? `Abrimos ${status.nextOpening.relativeLabel.toLowerCase()} a las ${status.nextOpening.timeLabel}.` : "Pedidos pausados por horario.";
  const Icon = kind === "opening" ? Clock : kind === "closing" ? Hourglass : kind === "opened" ? CheckCircle : Store;
  return (
    <>
      {visible && <section key={noticeKey} className="alento-store-toast" data-state={kind} aria-label="Estado del local">
        <div className="alento-store-toast-icon"><Icon size={24} aria-hidden="true" /></div>
        <div className="min-w-0 flex-1" role="status">
          <b className="alento-ui-status block">{title}</b>
          <p className="alento-ui-body mt-1 text-white/90">{message}</p>
          {(kind === "opening" || kind === "closing") && minutes != null && <span className="alento-ui-label mt-1 block">Faltan {minutes} min</span>}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <button type="button" onClick={dismiss} aria-label="Ocultar aviso de horario" className="flex min-h-11 min-w-11 items-center justify-center"><X size={20}/></button>
          <button type="button" onClick={() => setInfoOpen(true)} className="alento-ui-control flex min-h-11 items-center gap-1 rounded-xl bg-white/10 px-2"><CalendarDays size={15}/> Horarios</button>
        </div>
      </section>}

      {infoOpen && (
        <div
          className="fixed inset-0 z-[190] flex items-end justify-center bg-black/72 p-0 backdrop-blur-[5px] sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setInfoOpen(false);
          }}
        >
          <section className="max-h-[92dvh] w-full overflow-y-auto rounded-t-[28px] border border-white/10 bg-[#f6f3ee] text-neutral-950 shadow-[0_30px_100px_rgba(0,0,0,.45)] sm:max-w-[620px] sm:rounded-[28px]">
            <header className="bg-[radial-gradient(circle_at_90%_0%,rgba(226,26,34,.22),transparent_30%),linear-gradient(135deg,#0b0b0c,#171315)] px-5 py-5 text-white sm:px-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.17em] text-[#ff565c]">
                    Alentó Pizza
                  </p>
                  <h2 className="mt-1 text-[24px] font-black tracking-[-0.035em]">
                    Horarios y contacto
                  </h2>
                  <p className="mt-1 text-[10px] leading-4 text-white/42">
                    Consulta cuándo atendemos y cómo encontrarnos.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setInfoOpen(false)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-xl text-white/65"
                  aria-label="Cerrar información"
                >
                  ×
                </button>
              </div>
            </header>

            <div className="space-y-4 p-4 sm:p-5">
              <section className="rounded-[20px] border border-neutral-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.12em] text-neutral-400">
                      Horario de servicio
                    </p>
                    <h3 className="mt-1 text-[16px] font-black">
                      Lunes a domingo
                    </h3>
                  </div>
                  <span className="rounded-full border border-red-100 bg-red-50 px-3 py-1.5 text-[9px] font-black uppercase text-red-700">
                    {status.open ? "Abierto" : "Cerrado"}
                  </span>
                </div>

                <div className="mt-4 overflow-hidden rounded-[16px] border border-neutral-200">
                  {status.hours.map((schedule, index) => (
                    <div
                      key={schedule.day}
                      className={
                        "flex items-center justify-between gap-4 px-4 py-3 " +
                        (index > 0 ? "border-t border-neutral-100 " : "") +
                        (schedule.day === status.currentDay
                          ? "bg-red-50/65"
                          : "bg-white")
                      }
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={
                            "h-2 w-2 rounded-full " +
                            (schedule.enabled
                              ? "bg-emerald-500"
                              : "bg-neutral-300")
                          }
                        />
                        <b className="text-[11px] text-neutral-900">
                          {schedule.dayLabel}
                        </b>
                      </div>
                      <span
                        className={
                          "text-[10px] font-bold " +
                          (schedule.enabled
                            ? "text-neutral-600"
                            : "text-neutral-400")
                        }
                      >
                        {schedule.rangeLabel}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="grid gap-3 sm:grid-cols-2">
                <a
                  href={status.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-[20px] border border-emerald-100 bg-emerald-50 p-4 transition hover:-translate-y-0.5"
                >
                  <p className="text-[9px] font-black uppercase tracking-[0.12em] text-emerald-600">
                    WhatsApp
                  </p>
                  <b className="mt-2 block text-[17px] font-black text-emerald-800">
                    {status.whatsapp}
                  </b>
                  <span className="mt-1 block text-[9px] font-semibold text-emerald-700/55">
                    Escríbenos directamente
                  </span>
                </a>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(status.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-[20px] border border-sky-100 bg-sky-50 p-4 transition hover:-translate-y-0.5"
                >
                  <p className="text-[9px] font-black uppercase tracking-[0.12em] text-sky-600">
                    Ubicación
                  </p>
                  <b className="mt-2 block text-[12px] font-black leading-5 text-sky-900">
                    {status.address}
                  </b>
                  <span className="mt-1 block text-[9px] font-semibold text-sky-700/55">
                    Abrir en el mapa
                  </span>
                </a>
              </section>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
