export type ToastTone = "success" | "warning" | "error";
export const TOAST_DURATION: Record<ToastTone, number> = { success: 4000, warning: 5000, error: 8000 };
export type ToastInput = { tone: ToastTone; title: string; message: string };

// A pause preserves the remaining reading time; cancellation prevents stale callbacks.
export function createToastCountdown(duration: number, expire: () => void) {
  let remaining = duration;
  let started = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let cancelled = false;
  function pause() {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    remaining = Math.max(0, remaining - (Date.now() - started));
  }
  function resume() {
    if (cancelled || timer !== undefined) return;
    started = Date.now();
    timer = setTimeout(() => {
      timer = undefined;
      cancelled = true;
      expire();
    }, remaining);
  }
  function cancel() {
    pause();
    cancelled = true;
  }
  return { pause, resume, cancel };
}

// Only a confirmed response can update the saved snapshot and close its editor.
export async function afterConfirmedSave<T>(request: () => Promise<T>, confirmed: (result: T) => void) {
  const result = await request();
  confirmed(result);
}
