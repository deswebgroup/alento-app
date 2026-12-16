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
