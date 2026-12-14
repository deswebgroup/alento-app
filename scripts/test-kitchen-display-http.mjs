// Regression through the real production-mode Next server; CI database only.
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { PrismaClient } from "@prisma/client";
import sharp from "sharp";

const expectedDb = "postgresql://postgres:postgres@localhost:5432/alento?schema=public";
const secret = process.env.AUTH_SESSION_SECRET;
assert.equal(process.env.GITHUB_ACTIONS, "true", "Run only in GitHub CI");
assert.equal(process.env.DATABASE_URL, expectedDb, "Use only ephemeral CI database");
assert.ok(secret?.startsWith("ci-only-"), "CI secret required");
const prisma = new PrismaClient();
const origin = "http://127.0.0.1:3100";
const url = origin + "/api/cocina/pantalla/configuracion";
const key = "kitchen.customer_display";
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "3100"], { stdio: "inherit", env: process.env });
function cookie(user, sessionVersion = user.sessionVersion) {
  const payload = Buffer.from(JSON.stringify({
    kind: "staff", userId: user.id, email: user.email, name: user.name,
    roles: user.roles, sessionVersion, exp: Date.now() + 3600000,
  })).toString("base64url");
  return "alento_staff_session=" + payload + "." + createHmac("sha256", secret).update(payload).digest("base64url");
}
async function request(expected, { target = url, method = "GET", auth, body, extra = {} } = {}) {
  const response = await fetch(target, {
    method, headers: { ...(auth ? { cookie: auth } : {}), ...(body ? { "content-type": "application/json" } : {}), ...extra },
    body, redirect: "manual", signal: AbortSignal.timeout(25000),
  });
  assert.equal(response.status, expected, method + " " + target + " expected " + expected);
  assert.ok(response.headers.get("x-request-id"), "Request ID");
  assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/);
  if (expected === 404) return null;
  assert.match(response.headers.get("content-type") ?? "", /application\/json/);
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  return response.json();
}
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(1500) });
      if (res.status === 401) { ready = true; break; }
    } catch { /* server starting */ }
    await delay(1000);
  }
  assert.ok(ready, "Next server did not become ready");
  const admin = await prisma.user.create({ data: { name: "CI Admin", email: "display-ci-admin@example.invalid", passwordHash: "not-a-login", roles: ["ADMIN"] } });
  const kitchen = await prisma.user.create({ data: { name: "CI Kitchen", email: "display-ci-kitchen@example.invalid", passwordHash: "not-a-login", roles: ["KITCHEN"] } });
  const adminCookie = cookie(admin);
  const kitchenCookie = cookie(kitchen);
  const empty = JSON.stringify({ settings: { seconds: 10, slides: [] } });
  await request(401, { method: "PUT", body: empty });
  await request(403, { method: "PUT", auth: kitchenCookie, body: empty });
  await request(401, { method: "PUT", auth: cookie(admin, admin.sessionVersion + 1), body: empty });
  await request(404, { method: "PUT", auth: adminCookie, body: empty, extra: { "next-action": "invalid" } });
  // Other protected route still passes through the global middleware.
  const neighbor = await fetch(origin + "/api/cocina/pantalla");
  assert.equal(neighbor.status, 401);
  assert.ok(neighbor.headers.get("x-request-id"));

  // Real high-detail 1920x1080 WebP; choose quality that fits 1 MiB.
  const pixels = randomBytes(1920 * 1080 * 3);
  let image;
  for (const quality of [95, 85, 75, 65, 55, 45, 35, 25]) {
    image = await sharp(pixels, { raw: { width: 1920, height: 1080, channels: 3 } }).webp({ quality }).toBuffer();
    if (image.length <= 1024 * 1024) break;
  }
  assert.ok(image.length <= 1024 * 1024 && image.length > 300000, "Fixture must exercise enlarged image limit");
  const imageUrl = "data:image/webp;base64," + image.toString("base64");
  const settings = { seconds: 8, slides: [{ id: "ci-one", active: true, imageUrl }, { id: "ci-two", active: false, imageUrl }] };
  const body = JSON.stringify({ settings });
  assert.ok(Buffer.byteLength(body) > 1024 * 1024, "Exercise multi-chunk HTTP body");
  const homeBefore = await prisma.appSetting.findUnique({ where: { key: "public.home" } });
  for (let i = 0; i < 3; i++) {
    const response = await request(200, { method: "PUT", auth: adminCookie, body });
    assert.deepEqual(response.settings, settings);
  }
  assert.deepEqual((await request(200, { auth: adminCookie })).settings, settings);
  assert.deepEqual((await request(200, { auth: kitchenCookie, target: url + "?display=1" })).settings, { ...settings, slides: [settings.slides[0]] });
  await request(400, { method: "PUT", auth: adminCookie, body: JSON.stringify({ settings: { ...settings, slides: [{ id: "invalid", active: true, imageUrl: "data:image/webp;base64,AAAA" }] } }) });
  assert.deepEqual((await request(200, { auth: adminCookie })).settings, settings);
  const persisted = await prisma.appSetting.findUnique({ where: { key } });
  assert.deepEqual(persisted?.value, settings);
  assert.deepEqual(await prisma.appSetting.findUnique({ where: { key: "public.home" } }), homeBefore);
  const audit = await prisma.auditLog.findFirst({ where: { action: "KITCHEN_DISPLAY_SETTINGS_UPDATED", entityId: key }, orderBy: { id: "desc" } });
  assert.deepEqual(audit?.after, { seconds: 8, slides: [{ id: "ci-one", active: true }, { id: "ci-two", active: false }] });
  console.log("Kitchen display HTTP regression passed: " + Buffer.byteLength(body) + " bytes");
} finally {
  server.kill("SIGTERM");
  await prisma.$disconnect();
}
