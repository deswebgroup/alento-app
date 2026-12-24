// Runs before hydration, including login and SPA navigation.
(() => {
  if (location.origin !== "https://pro.alentopizza.com") return;
  if (new URLSearchParams(location.search).get("nativePro") === "1" ||
      document.referrer.startsWith("android-app://com.alentopizza.mobile.pro.pilot")) {
    sessionStorage.setItem("alento-pro-native", "1");
  }
  window.addEventListener("message", event => {
    if (event.origin !== location.origin || !event.ports[0]) return;
    const port = event.ports[0];
    port.onmessage = message => {
      let data;
      try { data = JSON.parse(message.data); } catch { return; }
      if (data.version !== 1) return;
      if (data.type === "ALENTO_PRO_READY") {
        port.postMessage(JSON.stringify({ type: "BRIDGE_ACK", version: 1 }));
      } else if (data.type !== "BRIDGE_CONFIRMED") return;
      sessionStorage.setItem("alento-pro-native", "1");
      window.alentoProPort = port;
      window.dispatchEvent(new Event("alento-pro-ready"));
    };
    port.start();
  });
})();
