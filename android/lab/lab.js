"use strict";
const allowedOrigin = "https://mobile-lab.alentopizza.com";
const status = document.getElementById("status");
let port;
window.addEventListener("message", (event) => {
  if (location.origin !== allowedOrigin || event.origin !== allowedOrigin ||
      event.data !== "alento.hello.v1" || event.ports.length !== 1) return;
  port?.close();
  port = event.ports[0];
  port.onmessage = (reply) => {
    if (reply.data === "alento.pong.v1:customer") status.textContent = "Canal de clientes confirmado.";
    else if (reply.data === "alento.pong.v1:staff") status.textContent = "Canal de colaboradores confirmado.";
  };
  port.postMessage("alento.ping.v1");
});
window.addEventListener("pagehide", () => { port?.close(); port = undefined; });
