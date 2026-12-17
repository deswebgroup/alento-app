import { describe, expect, it } from "vitest";
import { getStoreServiceStatus, normalizeServiceHours } from "./storeServiceHours";

describe("tiempo de servicio en Bogotá", () => {
  const hours = normalizeServiceHours([]).map(day => ({
    ...day, enabled: true, open: "14:00", close: "22:00",
  }));
  it.each([["21:29", 31], ["21:30", 30], ["21:59", 1], ["22:00", null]] as const)(
    "calcula minutos restantes a las %s", (time, expected) => {
      const now = new Date(`2026-12-16T${time}:00-05:00`);
      expect(getStoreServiceStatus(hours, now).minutesUntilClose).toBe(expected);
    },
  );

  it("usa el turno del día anterior después de medianoche", () => {
    const overnight = hours.map(day => ({ ...day, close: "00:15" }));
    for (const [time, expected] of [["2026-12-16T23:55", 20], ["2026-12-17T00:05", 10]] as const) {
      expect(getStoreServiceStatus(overnight, new Date(time + ":00-05:00")).minutesUntilClose).toBe(expected);
    }
  });
});
