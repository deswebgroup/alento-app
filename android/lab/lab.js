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
const status = $("status");
const retry = $("retry");
let port, timer, expectedAudience;
let waiting = false, greeted = false, closed = false;
function state(id, label, result) {
  $(id).textContent = label;
  $(id).dataset.state = result;
}
function notice(label, result) {
  status.textContent = label;
  status.dataset.state = result;
}
function stopTimer() { clearTimeout(timer); }
function expire() {
  waiting = false;
  state("reply-state", "Sin respuesta", "error");
  notice("No se recibió respuesta de Kotlin. Regresa a la aplicación y vuelve a abrir la prueba.", "error");
  retry.disabled = !port || !greeted;
}
function ping() {
  if (!port || !greeted || waiting || closed) return;
  stopTimer();
  waiting = true;
  retry.disabled = true;
  state("reply-state", "Esperando", "pending");
  notice("Enviando prueba a Kotlin…", "pending");
  try {
    port.postMessage("alento.ping.v1");
    timer = setTimeout(expire, 10000);
  } catch { expire(); }
}
const correctOrigin = location.origin === allowedOrigin && window.isSecureContext;
state("origin-state", correctOrigin ? "Correcto" : "No permitido", correctOrigin ? "ok" : "error");
if (correctOrigin) timer = setTimeout(() => {
  if (!port) notice("Sin puerto Android. Abre esta página desde la aplicación LAB conectada.", "error");
}, 12000);
else notice("Origen incorrecto. Prueba bloqueada.", "error");

// Chromium transfers an empty message with the port, then sends HELLO over that port.
// A browser-generated event without a Window source is required; no arbitrary origins.
window.addEventListener("message", (event) => {
  if (!correctOrigin || closed || port || !event.isTrusted || event.source !== null ||
      !sources.has(event.origin) || event.ports.length !== 1 ||
      (event.data !== "" && event.data !== "alento.hello.v1")) return;
  stopTimer();
  port = event.ports[0];
  expectedAudience = sources.get(event.origin);
  const current = port;
  state("dal-state", "Origen recibido", "pending");
  state("channel-state", "Puerto recibido", "ok");
  notice("Puerto recibido. Esperando saludo de Kotlin…", "pending");
  function hello() {
    if (greeted) return;
    greeted = true;
    state("dal-state", "Origen recibido", "ok");
    ping();
  }
  port.onmessage = (reply) => {
    if (current !== port || closed) return;
    if (reply.data === "alento.hello.v1") { hello(); return; }
    if (!greeted || !waiting) return;
    const audience = reply.data === "alento.pong.v1:customer" ? "customer" :
      reply.data === "alento.pong.v1:staff" ? "staff" : null;
    if (!audience || (expectedAudience && audience !== expectedAudience)) return;
    stopTimer();
    waiting = false;
    $("app-title").textContent = audience === "customer" ? "Alentó Pizza · Clientes" : "Alentó Pro · Colaboradores";
    state("reply-state", "Confirmada", "ok");
    notice("Comunicación Kotlin confirmada", "ok");
    retry.disabled = false;
  };
  if (event.data === "alento.hello.v1") hello();
  else timer = setTimeout(() => {
    if (!greeted) notice("Puerto recibido, pero no llegó el saludo Kotlin. Regresa y vuelve a abrir la prueba.", "error");
  }, 10000);
});
retry.addEventListener("click", ping);
window.addEventListener("pagehide", () => {
  closed = true;
  stopTimer(); port?.close(); port = undefined; waiting = false; greeted = false;
  retry.disabled = true;
  $("app-title").textContent = "Sin confirmar";
  state("dal-state", "Pendiente", "pending");
  state("channel-state", "Cerrado", "pending");
  state("reply-state", "Pendiente", "pending");
  notice("Canal cerrado. Regresa a la aplicación para repetir la prueba.", "pending");
});
