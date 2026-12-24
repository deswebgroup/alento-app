"use client";

import { useEffect, useState } from "react";
import { Clock, Store, Hourglass, CheckCircle, X } from "lucide-react";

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
};

export default function PublicStoreClosedNotice() {
  const [status, setStatus] = useState<PublicStoreStatus | null>(null);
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
        <button type="button" onClick={dismiss} aria-label="Ocultar aviso de horario" className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-white"><X size={20}/></button>
      </section>}
    </>
  );
}
