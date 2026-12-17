"use client";

import { usePathname } from "next/navigation";
import CustomerPushControl from "@/components/CustomerPushControl";

// Solo una invitación comercial explícita en el menú. Seguimiento, compra y perfil
// tienen su propio control contextual; no superponer permisos ni sincronizar Staff como cliente.
export default function CustomerPushPrompt() {
  const pathname = usePathname();
  if (pathname !== "/menu") return null;
  return <CustomerPushControl mode="marketing" />;
}
