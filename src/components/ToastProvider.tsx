"use client";

import { AlertTriangle, CheckCircle2, X, XCircle } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { createToastCountdown, TOAST_DURATION, type ToastInput } from "@/lib/toastFeedback";

type Notice = ToastInput & { id: number };
type ToastContextValue = {
  notify: (notice: ToastInput) => void;
  setHost: (host: HTMLDialogElement | null) => void;
};
const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("ToastProvider is required");
  return context;
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const nextId = useRef(0);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [host, setHost] = useState<HTMLDialogElement | null>(null);
  const notify = useCallback((input: ToastInput) => {
    setNotice({ ...input, id: ++nextId.current });
  }, []);
  const dismiss = useCallback((id: number) => {
    setNotice(current => current?.id === id ? null : current);
  }, []);
  const value = useMemo(() => ({ notify, setHost }), [notify]);
  return <ToastContext.Provider value={value}>
    {children}
    {notice && <ToastViewport key={notice.id} notice={notice} host={host} dismiss={dismiss} />}
  </ToastContext.Provider>;
}

function ToastViewport({ notice, host, dismiss }: { notice: Notice; host: HTMLDialogElement | null; dismiss: (id: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const countdown = useRef<ReturnType<typeof createToastCountdown> | null>(null);
  const hovered = useRef(false);
  const focused = useRef(false);
  const duration = TOAST_DURATION[notice.tone];
  const Icon = notice.tone === "success" ? CheckCircle2 : notice.tone === "warning" ? AlertTriangle : XCircle;

  useEffect(() => {
    const timer = createToastCountdown(duration, () => dismiss(notice.id));
    countdown.current = timer;
    timer.resume();
    return () => { timer.cancel(); countdown.current = null; };
  }, [duration, dismiss, notice.id]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // Native dialog is top-layer; place the toast inside it while open.
    // A manual popover elevates the toast without making it modal or stealing focus.
    if (typeof element.showPopover === "function") {
      try { element.showPopover(); }
      catch { element.removeAttribute("popover"); }
    }
    return () => {
      if (typeof element.hidePopover === "function" && element.matches(":popover-open")) element.hidePopover();
      hovered.current = false;
      focused.current = false;
      countdown.current?.resume();
    };
  }, [host]);

  function syncTimer() {
    if (hovered.current || focused.current) countdown.current?.pause();
    else countdown.current?.resume();
  }

  if (typeof document === "undefined") return null;
  return createPortal(
    <div ref={ref} popover="manual" className={"alento-ui-toast alento-ui-toast-" + notice.tone}
      onMouseEnter={() => { hovered.current = true; syncTimer(); }}
      onMouseLeave={() => { hovered.current = false; syncTimer(); }}
      onFocus={() => { focused.current = true; syncTimer(); }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) { focused.current = false; syncTimer(); } }}>
      <div className="flex items-start gap-3 p-3.5">
        <span className="alento-ui-toast-icon"><Icon size={22} aria-hidden="true" /></span>
        <div className="min-w-0 flex-1" role={notice.tone === "error" ? "alert" : "status"} aria-atomic="true">
          <p className="alento-ui-status text-neutral-950">{notice.title}</p>
          <p className="alento-ui-body mt-1 break-words text-neutral-700">{notice.message}</p>
        </div>
        <button type="button" aria-label="Cerrar notificación" onClick={() => dismiss(notice.id)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-neutral-700"><X size={18} aria-hidden="true" /></button>
      </div>
      <div className="alento-ui-toast-progress" aria-hidden="true"><div style={{ animationDuration: duration + "ms" }} /></div>
    </div>, host ?? document.body);
}
