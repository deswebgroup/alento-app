"use strict";
const allowedOrigin = "https://mobile-lab.alentopizza.com";
const $ = (id) => document.getElementById(id);
const status = $("status");
const retry = $("retry");
let port;
let timer;
let waiting = false;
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
  notice("No se recibió respuesta. Regresa a la aplicación y vuelve a abrir la prueba.", "error");
  retry.disabled = !port;
}
function ping() {
  if (!port || waiting) return;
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
  if (!port) notice("Sin canal Android. Abre esta página desde la aplicación LAB conectada.", "error");
}, 12000);
else notice("Origen incorrecto. Prueba bloqueada.", "error");

window.addEventListener("message", (event) => {
  if (!correctOrigin || event.origin !== allowedOrigin ||
      event.data !== "alento.hello.v1" || event.ports.length !== 1) return;
  stopTimer();
  port?.close();
  waiting = false;
  port = event.ports[0];
  const current = port;
  $("app-title").textContent = "Sin confirmar";
  state("dal-state", "Origen recibido", "ok");
  state("channel-state", "Recibido", "ok");
  port.onmessage = (reply) => {
    if (current !== port || !waiting) return;
    if (reply.data !== "alento.pong.v1:customer" && reply.data !== "alento.pong.v1:staff") return;
    stopTimer();
    waiting = false;
    $("app-title").textContent = reply.data.endsWith(":customer") ? "Alentó Pizza · Clientes" : "Alentó Pro · Colaboradores";
    state("reply-state", "Confirmada", "ok");
    notice("Comunicación Kotlin confirmada", "ok");
    retry.disabled = false;
  };
  ping();
});
retry.addEventListener("click", ping);
window.addEventListener("pagehide", () => {
  stopTimer(); port?.close(); port = undefined; waiting = false;
  retry.disabled = true;
  $("app-title").textContent = "Sin confirmar";
  state("dal-state", "Pendiente", "pending");
  state("channel-state", "Cerrado", "pending");
  state("reply-state", "Pendiente", "pending");
  notice("Canal cerrado. Regresa a la aplicación para repetir la prueba.", "pending");
});
