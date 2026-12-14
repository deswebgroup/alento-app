// Regression through the real production-mode Next server; CI database only.
import assert from "node:assert/strict";
import { createHash, createHmac, randomBytes } from "node:crypto";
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
const legacyKey = "kitchen.customer_display";
const key = "kitchen.customer_display.v2";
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
  // El enlace histórico abre la sección integrada, sin alterar permisos.
  const legacyPage = await fetch(origin + "/personalizacion", { headers: { cookie: adminCookie }, redirect: "manual", signal: AbortSignal.timeout(25000) });
  assert.equal(legacyPage.status, 307);
  const target = new URL(legacyPage.headers.get("location"), origin);
  assert.equal(target.pathname, "/configuracion");
  assert.equal(target.searchParams.get("section"), "personalizacion");
  const integrated = await fetch(target, { headers: { cookie: adminCookie }, redirect: "manual", signal: AbortSignal.timeout(25000) });
  assert.equal(integrated.status, 200);
  for (const path of ["/personalizacion", "/configuracion?section=personalizacion"]) {
    const denied = await fetch(origin + path, { headers: { cookie: kitchenCookie }, redirect: "manual", signal: AbortSignal.timeout(25000) });
    assert.ok([302, 303, 307, 308, 401, 403].includes(denied.status), "Protected settings route: " + path);
    if (denied.headers.has("location")) assert.notEqual(new URL(denied.headers.get("location"), origin).pathname, "/configuracion");
  }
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
  const legacy = await prisma.appSetting.create({ data: { key: legacyKey, value: settings } });
  assert.deepEqual((await request(200, { auth: adminCookie })).settings, settings);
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
  // Originales: PNG 4K de varios MiB y JPG/WebP sin recodificación.
  const noise = randomBytes(3840 * 2160);
  const png = await sharp(noise, { raw: { width: 3840, height: 2160, channels: 1 } }).toColourspace("b-w").png().toBuffer();
  assert.ok(png.length > 1024 * 1024 && png.length <= 20 * 1024 * 1024);
  const jpeg = await sharp({ create: { width: 1920, height: 1080, channels: 3, background: "#e2b02a" } }).jpeg().toBuffer();
  const fixtures = [{ data: png, mime: "image/png", name: "original-4k.png", width: 3840, height: 2160 }, { data: jpeg, mime: "image/jpeg", name: "original.jpg", width: 1920, height: 1080 }, { data: image, mime: "image/webp", name: "original.webp", width: 1920, height: 1080 }];
  async function upload(fixture, auth = adminCookie, status = 201, extra = {}) {
    const response = await fetch(url, { method: "POST", headers: { cookie: auth, "content-type": fixture.mime, "x-image-name": encodeURIComponent(fixture.name), ...extra }, body: fixture.data, signal: AbortSignal.timeout(60000) });
    assert.equal(response.status, status, "upload " + fixture.name);
    if (status === 404) return null;
    assert.match(response.headers.get("content-type") ?? "", /application\/json/);
    return response.json();
  }
  await upload(fixtures[0], kitchenCookie, 403);
  await upload(fixtures[0], adminCookie, 404, { "next-action": "invalid" });
  await upload({ ...fixtures[0], mime: "image/jpeg" }, adminCookie, 400);
  const newSlides = [];
  for (const [i, fixture] of fixtures.entries()) {
    const uploaded = await upload(fixture);
    const hash = createHash("sha256").update(fixture.data).digest("hex");
    assert.equal(uploaded.original.sha256, hash);
    assert.equal(uploaded.original.sizeBytes, fixture.data.length);
    assert.equal(uploaded.original.width, fixture.width);
    assert.equal(uploaded.original.height, fixture.height);
    const row = await prisma.kitchenDisplayImage.findUnique({ where: { id: hash } });
    assert.deepEqual(Buffer.from(row.data), fixture.data);
    const adminAsset = await fetch(origin + uploaded.imageUrl, { headers: { cookie: adminCookie } });
    assert.equal(adminAsset.status, 200);
    assert.equal(adminAsset.headers.get("content-type"), fixture.mime);
    assert.deepEqual(Buffer.from(await adminAsset.arrayBuffer()), fixture.data);
    const noSession = await fetch(origin + uploaded.imageUrl);
    assert.equal(noSession.status, 401);
    const draft = await fetch(origin + uploaded.imageUrl, { headers: { cookie: kitchenCookie } });
    assert.equal(draft.status, 404);
    newSlides.push({ id: "original-" + i, active: i !== 1, imageUrl: uploaded.imageUrl, original: uploaded.original });
  }
  assert.equal((await upload(fixtures[0])).original.sha256, newSlides[0].original.sha256);
  assert.equal(await prisma.kitchenDisplayImage.count(), 3, "duplicate upload must not duplicate bytes");
  const mixed = { seconds: 10, slides: [settings.slides[0], ...newSlides] };
  const mixedBody = JSON.stringify({ settings: mixed });
  assert.deepEqual((await request(200, { method: "PUT", auth: adminCookie, body: mixedBody })).settings, mixed);
  assert.deepEqual((await request(200, { auth: adminCookie })).settings, mixed);
  const displayed = (await request(200, { auth: kitchenCookie, target: url + "?display=1" })).settings;
  assert.deepEqual(displayed, { ...mixed, slides: mixed.slides.filter(slide => slide.active) });
  for (const [i, slide] of newSlides.entries()) {
    const response = await fetch(origin + slide.imageUrl, { headers: { cookie: kitchenCookie } });
    assert.equal(response.status, slide.active ? 200 : 404);
    if (slide.active) {
      const actual = Buffer.from(await response.arrayBuffer());
      assert.deepEqual(actual, fixtures[i].data);
      assert.equal(createHash("sha256").update(actual).digest("hex"), slide.original.sha256);
      const revalidate = await fetch(origin + slide.imageUrl, { headers: { cookie: kitchenCookie, "if-none-match": '"' + slide.original.sha256 + '"' } });
      assert.equal(revalidate.status, 304);
    }
  }
  const missingHash = "0".repeat(64);
  const missing = { ...newSlides[0], imageUrl: "/api/cocina/pantalla/configuracion?image=" + missingHash, original: { ...newSlides[0].original, sha256: missingHash } };
  await request(400, { method: "PUT", auth: adminCookie, body: JSON.stringify({ settings: { seconds: 10, slides: [missing] } }) });
  assert.deepEqual((await request(200, { auth: adminCookie })).settings, mixed);
  assert.deepEqual(await prisma.appSetting.findUnique({ where: { key: legacyKey } }), legacy);
  assert.deepEqual(await prisma.appSetting.findUnique({ where: { key: "public.home" } }), homeBefore);
  const latestAudit = await prisma.auditLog.findFirst({ where: { action: "KITCHEN_DISPLAY_SETTINGS_UPDATED", entityId: key }, orderBy: { id: "desc" } });
  assert.deepEqual(latestAudit.after, { seconds: 10, slides: [{ id: settings.slides[0].id, active: true }, ...newSlides.map(slide => ({ id: slide.id, active: slide.active, sha256: slide.original.sha256 }))] });
  console.log("Kitchen display HTTP regression passed: legacy " + Buffer.byteLength(body) + " bytes, original PNG " + png.length + " bytes, SHA-256 verified.");
} finally {
  server.kill("SIGTERM");
  await prisma.$disconnect();
}
