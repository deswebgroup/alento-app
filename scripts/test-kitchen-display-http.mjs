// Regression through the real production-mode Next server; CI database only.
import assert from "node:assert/strict";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { request as httpRequest } from "node:http";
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
function cookie(user, sessionVersion = user.sessionVersion, audience) {
  const payload = Buffer.from(JSON.stringify({
    kind: "staff", audience, userId: user.id, email: user.email, name: user.name,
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

  // Explicit Host via node:http (fetch may rewrite Host). No real login, OTP or push.
  async function isolation(path, host, expected, { method = "GET", auth, origin: requestOrigin } = {}) {
    const status = await new Promise((resolve, reject) => {
      const req = httpRequest(origin + path, {
        method, headers: { host, ...(auth ? { cookie: auth } : {}), ...(requestOrigin ? { origin: requestOrigin } : {}) },
        timeout: 25000,
      }, res => { res.resume(); res.on("end", () => resolve(res.statusCode)); });
      req.on("error", reject);
      req.on("timeout", () => req.destroy(new Error("Isolation HTTP timeout")));
      req.end();
    });
    assert.equal(status, expected, method + " " + host + path);
  }
  const customerHost = "clientes.alentopizza.com";
  const proHost = "pro.alentopizza.com";
  const webHost = "alentopizza.com";
  const proCookie = cookie(admin, admin.sessionVersion, "pro");
  await isolation("/api/auth/staff/login", customerHost, 403, { method: "POST" });
  await isolation("/api/auth/customer/verify", proHost, 403, { method: "POST" });
  await isolation("/api/cocina/pantalla/configuracion", customerHost, 403, { auth: adminCookie });
  await isolation("/api/cocina/pantalla/configuracion", proHost, 401, { auth: adminCookie });
  await isolation("/api/cocina/pantalla/configuracion", proHost, 200, { auth: proCookie });
  await isolation("/api/cocina/pantalla/configuracion", webHost, 401, { auth: proCookie });
  await isolation("/api/cocina/pantalla/configuracion", webHost, 200, { auth: adminCookie });
  await isolation("/api/public-home-admin", proHost, 403, { method: "PUT", auth: proCookie, origin: "https://clientes.alentopizza.com" });
  await isolation("/api/club-settings", customerHost, 200);
  await isolation("/api/club-settings", customerHost, 403, { method: "PUT" });
  await isolation("/api/catalog", proHost, 200);
  await isolation("/api/push?scope=staff", customerHost, 403);
  await isolation("/api/push", proHost, 403);
  await isolation("/api/public-checkout/eligibility", proHost, 403, { method: "POST" });
  for (const [host, pkg] of [[webHost, "com.alentopizza.mobile.customer.pilot"], ["www.alentopizza.com", "com.alentopizza.mobile.customer.pilot"], [customerHost, "com.alentopizza.mobile.customer.pilot"], [proHost, "com.alentopizza.mobile.pro.pilot"], ["unknown.example", null]]) {
    const response = await new Promise((resolve, reject) => {
      const req = httpRequest(origin + "/.well-known/assetlinks.json", { headers: { host }, timeout: 25000 }, res => {
        let body = ""; res.setEncoding("utf8"); res.on("data", chunk => body += chunk);
        res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
      });
      req.on("error", reject); req.on("timeout", () => req.destroy(new Error("DAL timeout"))); req.end();
    });
    assert.equal(response.status, 200, "DAL " + host);
    assert.match(response.headers["content-type"], /^application\/json/);
    assert.equal(response.headers["cache-control"], "no-store");
    const links = JSON.parse(response.body);
    assert.deepEqual(links.map(link => link.target.package_name), pkg ? [pkg] : []);
    if (pkg) {
      assert.deepEqual(links[0].relation, host === proHost
        ? ["delegate_permission/common.handle_all_urls", "delegate_permission/common.use_as_origin"]
        : ["delegate_permission/common.handle_all_urls"], "DAL relations " + host);
      assert.deepEqual(links[0].target.sha256_cert_fingerprints, [host === proHost ? "EF:00:A8:B3:E2:66:58:CF:58:CF:55:52:38:60:80:D7:FC:AF:BD:67:78:14:B5:FC:A6:7D:45:1A:58:74:43:1D" : "B9:BD:72:9B:0F:EE:7C:E8:6D:C5:04:21:67:46:47:9D:37:EE:B3:7D:97:E5:E4:06:B3:EF:64:E1:6F:C7:B3:3C"]);
    }
  }
  for (const host of ["www.alentopizza.com", "pos.alentopizza.com"]) {
    for (const path of ["/", "/menu", "/.well-known/assetlinks.json/other"]) {
      await isolation(path, host, 308);
    }
  }
  console.log("Mobile access isolation HTTP regression passed (14 cases + 5 DAL hosts + 6 redirects).");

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
  // Public personalization: independent originals, staged upload and atomic reference publication.
  const publicAdmin = origin + "/api/public-home-admin";
  const publicSettingsUrl = origin + "/api/public-home";
  const historic = { landing: { mobileImageUrl: "data:image/webp;base64," + image.toString("base64"), desktopImageUrl: "" }, menuHero: { active: false, imageUrl: "" } };
  await prisma.appSetting.upsert({ where: { key: "public.home" }, create: { key: "public.home", value: historic }, update: { value: historic } });
  assert.deepEqual((await (await fetch(publicSettingsUrl)).json()).settings, historic);
  assert.deepEqual((await request(200, { target: publicAdmin, auth: adminCookie })).settings, historic);
  const publicOriginal = fixtures[0];
  async function uploadPublic(fixture, auth, expected, extra = {}) {
    const res = await fetch(publicAdmin, { method: "POST", headers: { ...(auth ? { cookie: auth } : {}), "content-type": fixture.mime, "x-image-name": encodeURIComponent(fixture.name), ...extra }, body: fixture.data, signal: AbortSignal.timeout(90000) });
    assert.equal(res.status, expected, "public upload " + fixture.name);
    return expected === 404 ? null : res.json();
  }
  // Small bodies for denial tests avoid sending unnecessarily large unauthenticated uploads.
  await uploadPublic(fixtures[1], undefined, 401);
  await uploadPublic(fixtures[1], kitchenCookie, 403);
  await uploadPublic(fixtures[1], adminCookie, 404, { "next-action": "invalid" });
  await uploadPublic({ ...fixtures[1], mime: "image/png" }, adminCookie, 400);
  await uploadPublic(fixtures[1], cookie(admin, admin.sessionVersion + 1), 401);
  const uploadedPublic = await uploadPublic(publicOriginal, adminCookie, 201);
  const publicHash = createHash("sha256").update(publicOriginal.data).digest("hex");
  assert.equal(uploadedPublic.original.sha256, publicHash);
  const originalUrl = publicAdmin + "?image=" + publicHash;
  assert.equal((await fetch(originalUrl)).status, 401);
  assert.equal((await fetch(originalUrl, { headers: { cookie: kitchenCookie } })).status, 403);
  const originalResponse = await fetch(originalUrl, { headers: { cookie: adminCookie } });
  assert.equal(originalResponse.status, 200);
  assert.equal(originalResponse.headers.get("content-type"), publicOriginal.mime);
  assert.deepEqual(Buffer.from(await originalResponse.arrayBuffer()), publicOriginal.data);
  const publicRow = await prisma.publicVisualImage.findUnique({ where: { id: publicHash } });
  assert.deepEqual(Buffer.from(publicRow.data), publicOriginal.data);
  assert.equal((await fetch(origin + uploadedPublic.imageUrl)).status, 404);
  assert.deepEqual((await (await fetch(publicSettingsUrl)).json()).settings, historic);
  assert.equal((await uploadPublic(publicOriginal, adminCookie, 201)).original.sha256, publicHash);
  assert.equal(await prisma.publicVisualImage.count(), 1);
  const savePublic = changes => request(200, { target: publicAdmin, auth: adminCookie, method: "PUT", body: JSON.stringify({ changes }) });
  await request(400, { target: publicAdmin, auth: adminCookie, method: "PUT", body: JSON.stringify({ changes: { menuHero: "/api/public-visual-images/" + "0".repeat(64) } }) });
  const published = (await savePublic({ landingDesktop: uploadedPublic.imageUrl, menuHero: uploadedPublic.imageUrl })).settings;
  assert.deepEqual(published, { landing: { ...historic.landing, desktopImageUrl: uploadedPublic.imageUrl }, menuHero: { active: true, imageUrl: uploadedPublic.imageUrl } });
  assert.deepEqual((await (await fetch(publicSettingsUrl)).json()).settings, published);
  for (const [variant, limit, width] of [["small", 2, 1080], ["standard", 3, 1920], ["high", 5, 3840]]) {
    const res = await fetch(origin + uploadedPublic.imageUrl + "?variant=" + variant);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("content-type"), "image/webp");
    const bytes = Buffer.from(await res.arrayBuffer());
    assert.ok(bytes.length <= limit * 1024 * 1024);
    assert.equal((await sharp(bytes).metadata()).width, width);
    assert.ok(res.headers.get("cache-control").includes("immutable"));
    assert.equal((await fetch(origin + uploadedPublic.imageUrl + "?variant=" + variant, { headers: { "if-none-match": res.headers.get("etag") } })).status, 304);
  }
  assert.equal((await fetch(origin + uploadedPublic.imageUrl + "?variant=original")).status, 404);
  const reset = (await savePublic({ menuHero: "" })).settings;
  assert.deepEqual(reset.menuHero, { active: false, imageUrl: "" });
  assert.equal(reset.landing.desktopImageUrl, uploadedPublic.imageUrl);
  assert.deepEqual((await prisma.appSetting.findUnique({ where: { key: "public.home" } })).value, historic);
  assert.deepEqual((await prisma.appSetting.findUnique({ where: { key } })).value, mixed);
  const publicAudit = await prisma.auditLog.findFirst({ where: { action: "PUBLIC_HOME_SETTINGS_UPDATED", entityId: "public.home.v2" }, orderBy: { id: "desc" } });
  assert.ok(publicAudit);
  assert.ok(!JSON.stringify(publicAudit.after).includes("data:image"));
  assert.equal(publicAudit.after.menuHero, "");
  console.log("Public visual HTTP regression passed: original SHA-256, staged publishing, variants, roles, historical compatibility and independent TV settings.");
  console.log("Kitchen display HTTP regression passed: legacy " + Buffer.byteLength(body) + " bytes, original PNG " + png.length + " bytes, SHA-256 verified.");
} finally {
  server.kill("SIGTERM");
  await prisma.$disconnect();
}
