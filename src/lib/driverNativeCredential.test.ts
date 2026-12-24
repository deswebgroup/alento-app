import { describe, it, expect } from "vitest";
import { issueNativeGpsCredential, readNativeGpsCredential, NATIVE_GPS_TTL_MS } from "./driverNativeCredential";
describe("native GPS credential", () => {
  const secret = "test-secret-at-least-thirty-two-characters";
  const now = 1000000;
  it("round trips scoped credentials", () => {
    const token = issueNativeGpsCredential(7, 3, secret, now);
    expect(readNativeGpsCredential(token, secret, now)).toMatchObject({ userId: 7, sessionVersion: 3, scope: "driver-location", audience: "pro" });
  });
  it("rejects expiry, tampering and another secret", () => {
    const token = issueNativeGpsCredential(7, 3, secret, now);
    expect(readNativeGpsCredential(token, secret, now + NATIVE_GPS_TTL_MS)).toBeNull();
    expect(readNativeGpsCredential(token + ".extra", secret, now)).toBeNull();
    expect(readNativeGpsCredential(token, secret + "x", now)).toBeNull();
  });
});
