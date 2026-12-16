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
