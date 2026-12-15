import {createServer} from "node:http";
import {readFileSync} from "node:fs";
import {join, dirname} from "node:path";
import {fileURLToPath} from "node:url";

const HOST = "mobile-lab.alentopizza.com";
const PACKAGES = ["com.alentopizza.mobile.customer.lab", "com.alentopizza.mobile.staff.lab"];
const RELATIONS = ["delegate_permission/common.handle_all_urls", "delegate_permission/common.use_as_origin"];
const FINGERPRINT = /^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/;
export function validateDal(data) {
  if (!Array.isArray(data) || data.length !== 2) throw new Error("DAL requiere exactamente dos aplicaciones LAB");
  const seen = new Set();
  for (const entry of data) {
    const target = entry?.target;
    if (!target || target.namespace !== "android_app" || !PACKAGES.includes(target.package_name) ||
        seen.has(target.package_name) || !Array.isArray(entry.relation) || entry.relation.length !== 2 ||
        !RELATIONS.every(r => entry.relation.includes(r)) ||
        !Array.isArray(target.sha256_cert_fingerprints) || target.sha256_cert_fingerprints.length !== 1 ||
        !FINGERPRINT.test(target.sha256_cert_fingerprints[0])) throw new Error("DAL de laboratorio inválido");
    seen.add(target.package_name);
  }
  return data;
}
export function createLabServer(root = dirname(fileURLToPath(import.meta.url))) {
  const dal = JSON.stringify(validateDal(JSON.parse(readFileSync(join(root, "assetlinks.json"), "utf8"))));
  const routes = new Map([
    ["/", ["text/html; charset=utf-8", readFileSync(join(root, "index.html"))]],
    ["/lab.js", ["text/javascript; charset=utf-8", readFileSync(join(root, "lab.js"))]],
    ["/lab.css", ["text/css; charset=utf-8", readFileSync(join(root, "lab.css"))]],
    ["/.well-known/assetlinks.json", ["application/json; charset=utf-8", dal]]
  ]);
  return createServer((req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; connect-src 'none'");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader("Permissions-Policy", "geolocation=(), camera=(), microphone=(), payment=()");
    res.setHeader("X-Frame-Options", "DENY");
    if (req.headers.host !== HOST && req.headers.host !== HOST + ":443") { res.writeHead(421); res.end(); return; }
    if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405, {Allow:"GET, HEAD"}); res.end(); return; }
    const route = routes.get(req.url);
    if (!route) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, {"Content-Type":route[0]});
    res.end(req.method === "HEAD" ? undefined : route[1]);
  });
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  createLabServer().listen(8080, "0.0.0.0", () => console.log("Alentó Mobile LAB · puerto 8080"));
}
