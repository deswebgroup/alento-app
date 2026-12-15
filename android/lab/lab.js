"use strict";
const allowedOrigin = "https://mobile-lab.alentopizza.com";
const androidOrigin = "android-app://mobile-lab.alentopizza.com";
const sources = new Map([
  [allowedOrigin, null],
  [androidOrigin, null],
  [androidOrigin + "/", null],
  [androidOrigin + "/com.alentopizza.mobile.customer.lab", "customer"],
  [androidOrigin + "/com.alentopizza.mobile.staff.lab", "staff"]
]);
const $ = (id) => document.getElementById(id);
const status = $("status"), retry = $("retry");
let port, timer, expectedAudience, challenge;
let closed = false, replaceAllowed = false;
let tries = 0;
const MAX_TRIES = 3;
const revisionMatches = $("web-revision").textContent === "2A.3";
let offline = navigator.onLine === false;
const correctOrigin = location.origin === allowedOrigin && window.isSecureContext;
function state(id, label, result) {
  $(id).textContent = label;
  $(id).dataset.state = result;
}
function notice(label, result) {
  status.textContent = label;
  status.dataset.state = result;
}
function stopTimer() { clearTimeout(timer); }
function invalidateProof() {
  stopTimer();
  challenge = undefined;
  tries = 0;
  $("protocol-state").textContent = "Sin confirmar";
  $("attempt-state").textContent = "0/3";
  $("app-title").textContent = "Sin confirmar";
  retry.disabled = true;
  state("reply-state", "Pendiente", "pending");
}
function showOffline() {
  invalidateProof();
  replaceAllowed = true;
  state("channel-state", "Suspendido", "pending");
  notice("Sin conexión a Internet. Esperando que regrese la red.", "error");
}
function awaitPort() {
  invalidateProof();
  state("dal-state", "Pendiente", "pending");
  state("channel-state", "Pendiente", "pending");
  notice("Esperando canal verificado…", "pending");
  timer = setTimeout(() => {
    if (!port && !closed && !offline) {
      notice("Sin puerto Android. Regresa al inicio de la aplicación y abre la prueba nuevamente.", "error");
    }
  }, 12000);
}
function expire() {
  stopTimer();
  challenge = undefined;
  replaceAllowed = true;
  if (closed || offline || !port) return;
  if (tries < MAX_TRIES) {
    sendChallenge();
    return;
  }
  state("reply-state", "Sin respuesta", "error");
  notice("Puerto recibido, pero Kotlin no responde. Reintenta o vuelve al inicio de la aplicación.", "error");
  retry.disabled = false;
}
function sendChallenge() {
  if (!correctOrigin || !revisionMatches || !port || closed || offline || tries >= MAX_TRIES) return;
  tries++;
  $("attempt-state").textContent = tries + "/" + MAX_TRIES;
  try {
    challenge = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, "0")).join("");
    state("channel-state", "Puerto recibido", "ok");
    state("reply-state", "Esperando", "pending");
    notice("Verificando comunicación con Kotlin · intento " + tries + " de " + MAX_TRIES, "pending");
    port.postMessage("alento.ping.v2:" + challenge);
    timer = setTimeout(expire, 4000);
  } catch {
    timer = setTimeout(expire, 4000);
  }
}
function ping() {
  if (!correctOrigin || !revisionMatches || !port || challenge || closed || offline) return;
  invalidateProof();
  sendChallenge();
}
state("origin-state", correctOrigin ? "Correcto" : "No permitido", correctOrigin ? "ok" : "error");
if (!correctOrigin) notice("Origen incorrecto. Prueba bloqueada.", "error");
else if (!revisionMatches) notice("Revisión web incompatible. Vuelve al inicio de la aplicación.", "error");
else if (offline) showOffline();
else awaitPort();

// Accept only the verified browser-provided port, or a replacement after recovery/failure.
window.addEventListener("message", (event) => {
  if (!correctOrigin || !revisionMatches || closed || (port && !replaceAllowed) || !event.isTrusted || event.source !== null ||
      !sources.has(event.origin) || event.ports.length !== 1 ||
      (event.data !== "" && event.data !== "alento.hello.v1")) return;
  invalidateProof();
  port?.close();
  port = event.ports[0];
  expectedAudience = sources.get(event.origin);
  replaceAllowed = false;
  const current = port;
  state("dal-state", "Origen recibido", "pending");
  state("channel-state", "Puerto recibido", "ok");
  port.onmessage = (reply) => {
    if (current !== port || closed) return;
    // The greeting is informational: the fresh pong is the proof.
    if (reply.data === "alento.hello.v1") return;
    if (!challenge || offline) return;
    const audience = reply.data === "alento.pong.v2:customer:" + challenge ? "customer" :
      reply.data === "alento.pong.v2:staff:" + challenge ? "staff" : null;
    if (!audience || (expectedAudience && audience !== expectedAudience)) return;
    stopTimer();
    challenge = undefined;
    replaceAllowed = false;
    $("app-title").textContent = audience === "customer" ? "Alentó Pizza · Clientes" : "Alentó Pro · Colaboradores";
    state("dal-state", "Origen recibido", "ok");
    $("protocol-state").textContent = "v2 confirmado";
    state("reply-state", "Confirmada", "ok");
    notice("Comunicación Kotlin confirmada", "ok");
    retry.disabled = false;
  };
  if (offline) showOffline();
  else ping();
});
retry.addEventListener("click", ping);
window.addEventListener("offline", () => {
  if (!correctOrigin || !revisionMatches || closed) return;
  offline = true;
  showOffline();
});
window.addEventListener("online", () => {
  if (!correctOrigin || !revisionMatches || closed || !offline) return;
  offline = false;
  replaceAllowed = true;
  if (port) ping();
  else awaitPort();
});
window.addEventListener("pagehide", () => {
  closed = true;
  invalidateProof();
  port?.close();
  port = undefined;
  replaceAllowed = false;
  state("dal-state", "Pendiente", "pending");
  state("channel-state", "Cerrado", "pending");
  notice("Canal cerrado. Regresa al inicio de la aplicación para repetir la prueba.", "pending");
});
window.addEventListener("pageshow", (event) => {
  if (!correctOrigin || !revisionMatches || !event.persisted || !closed) return;
  closed = false;
  offline = navigator.onLine === false;
  if (offline) showOffline();
  else awaitPort();
});
