import { afterEach, describe, expect, it, vi } from "vitest";
import { afterConfirmedSave, createToastCountdown, TOAST_DURATION } from "@/lib/toastFeedback";

afterEach(() => vi.useRealTimers());
describe("toast feedback", () => {
  it.each(["success", "warning", "error"] as const)("expires %s after its configured duration", tone => {
    vi.useFakeTimers();
    const expire = vi.fn();
    const countdown = createToastCountdown(TOAST_DURATION[tone], expire);
    countdown.resume();
    vi.advanceTimersByTime(TOAST_DURATION[tone] - 1);
    expect(expire).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(expire).toHaveBeenCalledTimes(1);
    countdown.resume();
    vi.runAllTimers();
    expect(expire).toHaveBeenCalledTimes(1);
  });
  it("pauses on interaction, resumes remaining time and cancels on dismissal", () => {
    vi.useFakeTimers();
    const expire = vi.fn();
    const countdown = createToastCountdown(4000, expire);
    countdown.resume();
    vi.advanceTimersByTime(1500);
    countdown.pause();
    vi.advanceTimersByTime(10000);
    expect(expire).not.toHaveBeenCalled();
    countdown.resume();
    vi.advanceTimersByTime(2499);
    expect(expire).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(expire).toHaveBeenCalledTimes(1);
    const another = createToastCountdown(4000, expire);
    another.resume();
    another.cancel();
    vi.runAllTimers();
    expect(expire).toHaveBeenCalledTimes(1);
  });
  it("does not update snapshots or close until the server confirms", async () => {
    let resolve!: (value: string) => void;
    const response = new Promise<string>(done => { resolve = done; });
    const saved = vi.fn();
    const close = vi.fn();
    const operation = afterConfirmedSave(() => response, value => { saved(value); close(); });
    expect(saved).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
    resolve("confirmed");
    await operation;
    expect(saved).toHaveBeenCalledWith("confirmed");
    expect(close).toHaveBeenCalledTimes(1);
  });
  it("keeps the draft and editor open on failure", async () => {
    const draft = { image: "new" };
    const confirmed = vi.fn(() => { draft.image = "saved"; });
    await expect(afterConfirmedSave(() => Promise.reject(new Error("HTTP 500")), confirmed)).rejects.toThrow("HTTP 500");
    expect(confirmed).not.toHaveBeenCalled();
    expect(draft.image).toBe("new");
  });
});
