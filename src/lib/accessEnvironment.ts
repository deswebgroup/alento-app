export type AccessEnvironment = "web" | "customer" | "pro";

export function accessEnvironment(host: string | null): AccessEnvironment {
  const normalized = (host ?? "").trim().toLowerCase().replace(/:\d+$/, "");
  if (normalized === "clientes.alentopizza.com") return "customer";
  if (normalized === "pro.alentopizza.com") return "pro";
  return "web";
}

export function blocksAuthentication(environment: AccessEnvironment, pathname: string): boolean {
  const path = pathname.replace(/\/+$/, "");
  const under = (prefix: string) => path === prefix || path.startsWith(prefix + "/");
  return (environment === "customer" && (under("/api/auth/staff") || under("/setup"))) ||
    (environment === "pro" && under("/api/auth/customer"));
}

const STAFF_PAGES = ["/interno", "/pedidos", "/cocina", "/clientes", "/cupones", "/caja", "/inventario", "/turnos", "/club-alento", "/notificaciones", "/metricas", "/auditoria", "/salud-sistema", "/configuracion", "/personalizacion", "/usuarios", "/masa", "/repartidor", "/setup", "/integraciones"];
const CUSTOMER_PAGES = ["/menu", "/cart", "/club", "/cuenta", "/seguimiento", "/ubicacion", "/domicilios", "/home2"];

export function blockedPage(environment: AccessEnvironment, pathname: string): boolean {
  const prefixes = environment === "customer" ? STAFF_PAGES : environment === "pro" ? CUSTOMER_PAGES : [];
  return prefixes.some(prefix => pathname === prefix || pathname.startsWith(prefix + "/"));
}

export function sessionAllowed(environment: AccessEnvironment, kind: "staff" | "customer", audience?: string): boolean {
  if (environment === "customer" && kind === "staff") return false;
  if (environment === "pro" && kind === "customer") return false;
  return audience === environment || (environment === "web" && audience === undefined);
}

export function crossOriginMutation(environment: AccessEnvironment, method: string, host: string | null, origin: string | null, fetchSite: string | null): boolean {
  if (environment === "web" || ["GET", "HEAD", "OPTIONS"].includes(method)) return false;
  if (fetchSite === "cross-site" || fetchSite === "same-site") return true;
  if (!origin) return false;
  try { const url = new URL(origin); return url.protocol !== "https:" || url.host.toLowerCase() !== host?.toLowerCase(); }
  catch { return true; }
}

export function blocksMixedApi(environment: AccessEnvironment, pathname: string, method: string, scope?: string | null): boolean {
  const path = pathname.replace(/\/+$/, "");
  if (environment === "web") return false;
  if (path === "/api/push") return environment === "pro" ? scope !== "staff" : scope === "staff";
  if (path === "/api/club-settings") return environment === "customer" && !["GET", "HEAD", "OPTIONS"].includes(method);
  if (path === "/api/public-checkout/eligibility") return environment === "pro";
  return false;
}
