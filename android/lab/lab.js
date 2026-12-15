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
let greeted = false, closed = false, replaceAllowed = false;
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
function awaitHello() {
  invalidateProof();
  state("channel-state", "Puerto recibido", "ok");
  state("dal-state", "Origen recibido", "pending");
  notice("Puerto recibido. Esperando saludo de Kotlin…", "pending");
  timer = setTimeout(() => {
    if (!greeted && !closed && !offline) {
      replaceAllowed = true;
      notice("No llegó el saludo de Kotlin. Regresa al inicio de la aplicación y vuelve a abrir la prueba.", "error");
    }
  }, 10000);
}
function expire() {
  invalidateProof();
  replaceAllowed = true;
  state("reply-state", "Sin respuesta", "error");
  notice("No se recibió respuesta de Kotlin. Reintenta o regresa al inicio de la aplicación.", "error");
  retry.disabled = !port || !greeted || offline || closed;
}
function ping() {
  if (!correctOrigin || !port || !greeted || challenge || closed || offline) return;
  invalidateProof();
  try {
    challenge = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, "0")).join("");
    state("channel-state", "Puerto recibido", "ok");
    state("reply-state", "Esperando", "pending");
    notice("Verificando comunicación con Kotlin…", "pending");
    port.postMessage("alento.ping.v2:" + challenge);
    timer = setTimeout(expire, 10000);
  } catch { expire(); }
}
state("origin-state", correctOrigin ? "Correcto" : "No permitido", correctOrigin ? "ok" : "error");
if (!correctOrigin) notice("Origen incorrecto. Prueba bloqueada.", "error");
else if (offline) showOffline();
else awaitPort();

// Accept only the verified browser-provided port, or a replacement after recovery/failure.
window.addEventListener("message", (event) => {
  if (!correctOrigin || closed || (port && !replaceAllowed) || !event.isTrusted || event.source !== null ||
      !sources.has(event.origin) || event.ports.length !== 1 ||
      (event.data !== "" && event.data !== "alento.hello.v1")) return;
  invalidateProof();
  port?.close();
  port = event.ports[0];
  expectedAudience = sources.get(event.origin);
  greeted = false;
  replaceAllowed = false;
  const current = port;
  function hello() {
    if (greeted) return;
    greeted = true;
    state("dal-state", "Origen recibido", "ok");
    if (!offline) ping();
  }
  port.onmessage = (reply) => {
    if (current !== port || closed) return;
    if (reply.data === "alento.hello.v1") { hello(); return; }
    if (!greeted || !challenge || offline) return;
    const audience = reply.data === "alento.pong.v2:customer:" + challenge ? "customer" :
      reply.data === "alento.pong.v2:staff:" + challenge ? "staff" : null;
    if (!audience || (expectedAudience && audience !== expectedAudience)) return;
    stopTimer();
    challenge = undefined;
    replaceAllowed = false;
    $("app-title").textContent = audience === "customer" ? "Alentó Pizza · Clientes" : "Alentó Pro · Colaboradores";
    state("reply-state", "Confirmada", "ok");
    notice("Comunicación Kotlin confirmada", "ok");
    retry.disabled = false;
  };
  if (offline) showOffline();
  else awaitHello();
  if (event.data === "alento.hello.v1") hello();
});
retry.addEventListener("click", ping);
window.addEventListener("offline", () => {
  if (!correctOrigin || closed) return;
  offline = true;
  showOffline();
});
window.addEventListener("online", () => {
  if (!correctOrigin || closed || !offline) return;
  offline = false;
  replaceAllowed = true;
  if (port && greeted) ping();
  else if (port) awaitHello();
  else awaitPort();
});
window.addEventListener("pagehide", () => {
  closed = true;
  invalidateProof();
  port?.close();
  port = undefined;
  greeted = false;
  replaceAllowed = false;
  state("dal-state", "Pendiente", "pending");
  state("channel-state", "Cerrado", "pending");
  notice("Canal cerrado. Regresa al inicio de la aplicación para repetir la prueba.", "pending");
});
window.addEventListener("pageshow", (event) => {
  if (!correctOrigin || !event.persisted || !closed) return;
  closed = false;
  offline = navigator.onLine === false;
  if (offline) showOffline();
  else awaitPort();
});
