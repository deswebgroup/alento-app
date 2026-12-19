import { createHmac, timingSafeEqual } from "node:crypto";

export const NATIVE_GPS_TTL_MS = 12 * 60 * 60 * 1000;
type Credential = { userId: number; sessionVersion: number; exp: number; scope: "driver-location"; audience: "pro" };

function mac(payload: string, secret: string) {
  return createHmac("sha256", secret).update("native-gps:v1:" + payload).digest();
}
export function issueNativeGpsCredential(userId: number, sessionVersion: number, secret: string, now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({ userId, sessionVersion, exp: now + NATIVE_GPS_TTL_MS, scope: "driver-location", audience: "pro" } satisfies Credential)).toString("base64url");
  return payload + "." + mac(payload, secret).toString("base64url");
}
export function readNativeGpsCredential(token: string, secret: string, now = Date.now()): Credential | null {
  if (token.length > 2048) return null;
  const [payload, signature, ...rest] = token.split(".");
  if (!payload || !signature || rest.length) return null;
  try {
    const actual = Buffer.from(signature, "base64url");
    const expected = mac(payload, secret);
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Credential;
    if (data.scope !== "driver-location" || data.audience !== "pro" || !Number.isSafeInteger(data.userId) || data.userId <= 0 || !Number.isSafeInteger(data.sessionVersion) || data.sessionVersion < 1 || !Number.isFinite(data.exp) || data.exp <= now || data.exp > now + NATIVE_GPS_TTL_MS) return null;
    return data;
  } catch { return null; }
}
export function nativeGpsSecret() {
  const secret = process.env.AUTH_SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("UNAUTHORIZED");
  return secret;
}
